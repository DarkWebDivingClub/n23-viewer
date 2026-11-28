/**
 * Browser-side WebTorrent player for `<figure class="magnet-video">`
 * placeholders produced by `rehypeMagnetVideo` (src/lib/markdown.ts).
 *
 * - webtorrent is imported dynamically, so pages without magnet videos never
 *   download it.
 * - Streaming uses webtorrent's service worker (/sw.min.js) and
 *   `file.streamURL`. Service workers need a secure context (HTTPS or
 *   localhost); elsewhere the figure shows an explanatory status instead.
 * - No ICE servers are configured: peers connect on host candidates only,
 *   which is enough for a seeder on the same LAN. A public deployment will
 *   need STUN/TURN here.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type WebTorrentClient = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Torrent = any;

const PLAYABLE = /\.(mp4|m4v|webm|ogv)$/i;

let clientPromise: Promise<WebTorrentClient> | null = null;

async function activeServiceWorker(): Promise<ServiceWorkerRegistration> {
	const reg = await navigator.serviceWorker.register('/sw.min.js', { scope: '/' });
	const worker = reg.installing ?? reg.waiting ?? reg.active;
	if (worker && worker.state !== 'activated') {
		await new Promise<void>((resolve) => {
			worker.addEventListener('statechange', () => {
				if (worker.state === 'activated') resolve();
			});
		});
	}
	return reg;
}

function getClient(): Promise<WebTorrentClient> {
	if (!clientPromise) {
		clientPromise = (async () => {
			const [{ default: WebTorrent }, reg] = await Promise.all([
				import('webtorrent/dist/webtorrent.min.js'),
				activeServiceWorker()
			]);
			const client = new WebTorrent({ tracker: { rtcConfig: { iceServers: [] } } });
			client.on('error', (err: unknown) => console.error('[n23] webtorrent error', err));
			client.createServer({ controller: reg });
			return client;
		})();
		clientPromise.catch(() => {
			clientPromise = null;
		});
	}
	return clientPromise;
}

function formatBytes(n: number): string {
	if (n < 1024) return `${n} B`;
	if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} kB`;
	return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function statusLine(t: Torrent): string {
	const pct = Math.round((t.progress ?? 0) * 100);
	const peers = t.numPeers ?? 0;
	const parts = [
		`WebTorrent · ${peers} peer${peers === 1 ? '' : 's'}`,
		`${pct}% of ${formatBytes(t.length ?? 0)}`
	];
	if (t.downloadSpeed > 0) parts.push(`↓ ${formatBytes(t.downloadSpeed)}/s`);
	if (peers === 0 && pct < 100) parts.push('waiting for peers…');
	return parts.join(' · ');
}

async function attachOne(figure: HTMLElement, timers: number[]): Promise<void> {
	const magnet = figure.dataset.magnet;
	const video = figure.querySelector('video');
	if (!magnet || !video) return;

	const status = document.createElement('div');
	status.className = 'magnet-status';
	status.textContent = 'WebTorrent · starting…';
	figure.insertBefore(status, video.nextSibling);

	if (!window.isSecureContext || !('serviceWorker' in navigator)) {
		status.textContent = 'WebTorrent playback needs HTTPS (service workers unavailable).';
		return;
	}

	let client: WebTorrentClient;
	try {
		client = await getClient();
	} catch (err) {
		console.error('[n23] webtorrent init failed', err);
		status.textContent = `WebTorrent failed to start: ${(err as Error).message ?? err}`;
		return;
	}

	const torrent: Torrent = (await client.get(magnet)) ?? client.add(magnet);

	const onReady = () => {
		const file = torrent.files.find((f: { name: string }) => PLAYABLE.test(f.name));
		if (!file) {
			status.textContent = 'WebTorrent: no playable video in this torrent.';
			return;
		}
		video.src = file.streamURL;
		video.preload = 'metadata';
	};
	if (torrent.ready) onReady();
	else torrent.once('ready', onReady);

	const tick = () => (status.textContent = statusLine(torrent));
	tick();
	timers.push(window.setInterval(tick, 1000));
}

/**
 * Attach players to all magnet-video figures under `root`.
 * Returns a cleanup function (stops status timers; torrents stay cached in
 * the client so navigating back resumes instantly).
 */
export function attachMagnetVideos(root: HTMLElement): () => void {
	const timers: number[] = [];
	const figures = root.querySelectorAll<HTMLElement>('figure.magnet-video:not([data-attached])');
	figures.forEach((figure) => {
		figure.dataset.attached = 'true';
		void attachOne(figure, timers);
	});
	return () => timers.forEach((t) => clearInterval(t));
}
