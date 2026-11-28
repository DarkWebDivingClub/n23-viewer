import { closeRelay } from '$lib/nostr.js';

// adapter-node emits this after the HTTP server has closed. The open
// relay WebSocket (and nostr-tools' timers) would otherwise keep the
// process alive until systemd kills it (TimeoutStopSec, 90 s), so close
// it and exit.
process.on('sveltekit:shutdown', (reason: string) => {
	console.log(`[n23] shutdown (${reason}): closing relay connection`);
	closeRelay();
	setTimeout(() => process.exit(0), 200).unref();
});
