import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';

// Minimal hast shapes; avoids a direct dependency on @types/hast.
interface HastNode {
	type: string;
	tagName?: string;
	properties?: Record<string, unknown>;
	children?: HastNode[];
	value?: string;
}

function isMagnet(src: unknown): src is string {
	return typeof src === 'string' && src.toLowerCase().startsWith('magnet:?');
}

/**
 * Turn `![caption](magnet:?...)` into a WebTorrent video placeholder:
 *
 *   <figure class="magnet-video" data-magnet="magnet:?...">
 *     <video controls playsinline preload="none"></video>
 *     <figcaption>caption</figcaption>
 *   </figure>
 *
 * The browser-side player (src/lib/magnetVideo.ts) finds these and streams
 * the torrent into the <video>. Clients without that code see a captioned,
 * empty figure instead of a broken image.
 */
function rehypeMagnetVideo() {
	function walk(node: HastNode) {
		if (!node.children) return;
		node.children = node.children.map((child) => {
			if (child.type === 'element' && child.tagName === 'img' && isMagnet(child.properties?.src)) {
				const magnet = child.properties!.src as string;
				const caption = typeof child.properties?.alt === 'string' ? child.properties.alt : '';
				const figure: HastNode = {
					type: 'element',
					tagName: 'figure',
					properties: { className: ['magnet-video'], dataMagnet: magnet },
					children: [
						{
							type: 'element',
							tagName: 'video',
							properties: { controls: true, playsInline: true, preload: 'none' },
							children: []
						}
					]
				};
				if (caption) {
					figure.children!.push({
						type: 'element',
						tagName: 'figcaption',
						properties: {},
						children: [{ type: 'text', value: caption }]
					});
				}
				return figure;
			}
			walk(child);
			return child;
		});
		// A lone magnet image is wrapped in <p>; a <figure> inside <p> is invalid
		// HTML, so unwrap paragraphs whose only element child is the figure.
		node.children = node.children.flatMap((child) => {
			if (child.type === 'element' && child.tagName === 'p' && child.children) {
				const elements = child.children.filter((c) => c.type === 'element');
				const onlyWhitespaceText = child.children.every(
					(c) => c.type !== 'text' || !(c.value ?? '').trim()
				);
				if (
					elements.length === 1 &&
					onlyWhitespaceText &&
					elements[0].tagName === 'figure' &&
					(elements[0].properties?.className as string[] | undefined)?.includes('magnet-video')
				) {
					return elements;
				}
			}
			return [child];
		});
	}
	return (tree: HastNode) => walk(tree);
}

// NIP-23: clients "MUST NOT support adding HTML to Markdown". Raw HTML is
// dropped (no allowDangerousHtml / rehype-raw), and rehype-sanitize (GitHub
// schema) strips anything else unsafe, such as javascript: links. The only
// addition is the magnet: protocol on <img src>, which rehypeMagnetVideo then
// turns into a video figure after sanitizing.
const schema = {
	...defaultSchema,
	protocols: {
		...defaultSchema.protocols,
		src: [...(defaultSchema.protocols?.src ?? []), 'magnet'],
		href: [...(defaultSchema.protocols?.href ?? []), 'nostr']
	}
};

const NIP19_LINK = /^nostr:((?:npub|nprofile|naddr|nevent|note)1[02-9ac-hj-np-z]+)$/i;

/**
 * NIP-21/27 references (`nostr:naddr1…` etc.) become links into this
 * viewer (`/naddr1…`), which serves every NIP-19 identifier at the root.
 * Other `nostr:` URIs are left for the reader's Nostr client.
 */
function rehypeNostrLinks() {
	function walk(node: HastNode) {
		if (node.type === 'element' && node.tagName === 'a') {
			const href = node.properties?.href;
			const m = typeof href === 'string' ? NIP19_LINK.exec(href) : null;
			if (m) node.properties!.href = `/${m[1].toLowerCase()}`;
		}
		node.children?.forEach(walk);
	}
	return (tree: HastNode) => walk(tree);
}

const processor = unified()
	.use(remarkParse)
	// GitHub-flavoured Markdown: tables, strikethrough, task lists, autolinks.
	.use(remarkGfm)
	.use(remarkRehype)
	.use(rehypeSanitize, schema)
	.use(rehypeNostrLinks)
	.use(rehypeMagnetVideo)
	.use(rehypeStringify);

export async function renderMarkdown(content: string, title?: string): Promise<string> {
	// Strip leading h1 if it matches the event title (avoids double headline)
	let cleaned = content.replace(/^\s*/, '');
	if (title) {
		const h1Match = cleaned.match(/^#\s+(.+)\n*/);
		if (h1Match && h1Match[1].trim() === title.trim()) {
			cleaned = cleaned.slice(h1Match[0].length);
		}
	}
	const result = await processor.process(cleaned);
	return String(result);
}
