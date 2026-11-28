import { Relay } from 'nostr-tools/relay';
import type { Filter, Event } from 'nostr-tools';
import type { Blog, BlogListing, Cover, Post, Profile } from './types.js';
import { ARTICLE_KIND, BLOG_KIND, blogCoord } from './links.js';

let relayInstance: Relay | null = null;
let relayUrl = '';

async function getRelay(url: string): Promise<Relay> {
	if (relayInstance && relayUrl === url) {
		try {
			// Check if still connected
			if (relayInstance.connected) return relayInstance;
		} catch {
			// Fall through to reconnect
		}
	}

	relayUrl = url;
	relayInstance = await Relay.connect(url);
	return relayInstance;
}

/** Close the shared relay connection (on server shutdown). */
export function closeRelay(): void {
	try {
		relayInstance?.close();
	} catch {
		// already closed
	}
	relayInstance = null;
}

async function queryRelay(url: string, filter: Filter): Promise<Event[]> {
	const relay = await getRelay(url);
	return new Promise<Event[]>((resolve) => {
		const events: Event[] = [];
		// Timeout fallback; cleared on EOSE so it does not hold the process.
		const timer = setTimeout(() => {
			sub.close();
			resolve(events);
		}, 10000);
		const sub = relay.subscribe([filter], {
			onevent(event: Event) {
				events.push(event);
			},
			oneose() {
				clearTimeout(timer);
				sub.close();
				resolve(events);
			}
		});
	});
}

const tagValue = (event: Event, name: string): string =>
	event.tags.find((t) => t[0] === name)?.[1] ?? '';

/** NIP-92 `imeta` entries ("key value") as a map; first value per key wins. */
function parseImeta(tag: string[]): Record<string, string> {
	const fields: Record<string, string> = {};
	for (const entry of tag.slice(1)) {
		const space = entry.indexOf(' ');
		if (space <= 0) continue;
		const key = entry.slice(0, space);
		if (!(key in fields)) fields[key] = entry.slice(space + 1);
	}
	return fields;
}

/**
 * The article cover: the `image` tag, described by an `imeta` tag whose
 * `url` equals it exactly (as NIP-92 does for kind 0 picture/banner).
 */
function parseCover(event: Event): Cover | null {
	const url = tagValue(event, 'image');
	if (!url) return null;
	const meta = event.tags
		.filter((t) => t[0] === 'imeta')
		.map(parseImeta)
		.find((m) => m.url === url);
	return { url, alt: meta?.alt ?? '', caption: meta?.caption ?? '' };
}

export function parsePost(event: Event): Post {
	const publishedAt = parseInt(tagValue(event, 'published_at') || '0', 10) || event.created_at;
	return {
		id: event.id,
		pubkey: event.pubkey,
		slug: tagValue(event, 'd'),
		title: tagValue(event, 'title'),
		summary: tagValue(event, 'summary'),
		content: event.content,
		image: tagValue(event, 'image'),
		publishedAt,
		tags: event.tags.filter((t) => t[0] === 't').map((t) => t[1]),
		createdAt: event.created_at,
		blogRefs: event.tags
			.filter((t) => t[0] === 'a' && t[1]?.startsWith(`${BLOG_KIND}:`))
			.map((t) => t[1]),
		cover: parseCover(event)
	};
}

export function parseBlog(event: Event): Blog {
	const coAuthors = event.tags
		.filter((t) => t[0] === 'p' && t[3] === 'author' && /^[0-9a-f]{64}$/.test(t[1] ?? ''))
		.map((t) => t[1]);
	return {
		id: event.id,
		pubkey: event.pubkey,
		d: tagValue(event, 'd'),
		title: tagValue(event, 'title') || tagValue(event, 'd'),
		summary: tagValue(event, 'summary'),
		image: tagValue(event, 'image'),
		about: event.content,
		authors: [...new Set([event.pubkey, ...coAuthors])],
		createdAt: event.created_at
	};
}

/** Keep the newest event per addressable coordinate (pubkey + d). */
function latestByAddress(events: Event[]): Event[] {
	const byAddr = new Map<string, Event>();
	for (const event of events) {
		const key = `${event.kind}:${event.pubkey}:${tagValue(event, 'd')}`;
		const existing = byAddr.get(key);
		if (!existing || event.created_at > existing.created_at) byAddr.set(key, event);
	}
	return [...byAddr.values()];
}

function toPosts(events: Event[]): Post[] {
	return latestByAddress(events)
		.map(parsePost)
		.filter((p) => p.title) // skip untitled events
		.sort((a, b) => b.publishedAt - a.publishedAt);
}

/** NIP-XX membership: the article tags the blog and its author is listed. */
export function isMember(post: Post, blog: Blog): boolean {
	return post.blogRefs.includes(blogCoord(blog)) && blog.authors.includes(post.pubkey);
}

/** Articles, newest first. `authors` empty = everyone on the relay. */
export async function fetchPosts(
	relayUrl: string,
	authors: string[],
	opts: { limit?: number } = {}
): Promise<Post[]> {
	const filter: Filter = { kinds: [ARTICLE_KIND], limit: opts.limit ?? 100 };
	if (authors.length > 0) filter.authors = authors;
	return toPosts(await queryRelay(relayUrl, filter));
}

/** Latest version of one article (naddr). */
export async function fetchPostByAddress(
	relayUrl: string,
	pubkey: string,
	d: string
): Promise<Post | null> {
	const events = await queryRelay(relayUrl, {
		kinds: [ARTICLE_KIND],
		authors: [pubkey],
		'#d': [d]
	});
	return toPosts(events)[0] ?? null;
}

/** One exact article version (nevent / note). */
export async function fetchPostById(relayUrl: string, id: string): Promise<Post | null> {
	const events = await queryRelay(relayUrl, { kinds: [ARTICLE_KIND], ids: [id] });
	const event = events.find((e) => e.id === id);
	return event ? parsePost(event) : null;
}

/** Blog definitions, newest version of each. `authors` empty = all. */
export async function fetchBlogs(relayUrl: string, authors: string[] = []): Promise<Blog[]> {
	const filter: Filter = { kinds: [BLOG_KIND], limit: 200 };
	if (authors.length > 0) filter.authors = authors;
	return latestByAddress(await queryRelay(relayUrl, filter)).map(parseBlog);
}

export async function fetchBlog(relayUrl: string, pubkey: string, d: string): Promise<Blog | null> {
	const events = await queryRelay(relayUrl, { kinds: [BLOG_KIND], authors: [pubkey], '#d': [d] });
	const [latest] = latestByAddress(events);
	return latest ? parseBlog(latest) : null;
}

/** Resolve `30026:<pubkey>:<d>` coordinates to blog definitions. */
export async function fetchBlogsByCoords(relayUrl: string, coords: string[]): Promise<Blog[]> {
	const wanted = new Set(coords);
	if (wanted.size === 0) return [];
	const parts = [...wanted].map((c) => c.split(':'));
	const events = await queryRelay(relayUrl, {
		kinds: [BLOG_KIND],
		authors: [...new Set(parts.map((p) => p[1]))],
		'#d': [...new Set(parts.map((p) => p.slice(2).join(':')))]
	});
	return latestByAddress(events)
		.map(parseBlog)
		.filter((b) => wanted.has(blogCoord(b)));
}

/** Member articles of the given blogs, in one relay query. */
export async function fetchBlogPosts(relayUrl: string, blogs: Blog[]): Promise<Map<string, Post[]>> {
	const result = new Map<string, Post[]>(blogs.map((b) => [blogCoord(b), []]));
	if (blogs.length === 0) return result;
	const posts = toPosts(
		await queryRelay(relayUrl, { kinds: [ARTICLE_KIND], '#a': blogs.map(blogCoord), limit: 500 })
	);
	for (const blog of blogs) {
		result.set(blogCoord(blog), posts.filter((p) => isMember(p, blog)));
	}
	return result;
}

export function listBlogs(blogs: Blog[], postsByBlog: Map<string, Post[]>): BlogListing[] {
	return blogs
		.map((blog) => {
			const posts = postsByBlog.get(blogCoord(blog)) ?? [];
			return { blog, articleCount: posts.length, latest: posts[0]?.publishedAt ?? 0 };
		})
		.sort((a, b) => b.latest - a.latest || b.blog.createdAt - a.blog.createdAt);
}

/**
 * For each post, the first blog (in its own `a` tag order) that it is a
 * real member of. Posts tagging blogs they are not members of get none.
 */
export async function resolvePostBlogs(
	relayUrl: string,
	posts: Post[],
	known: Blog[] = []
): Promise<Record<string, Blog>> {
	const byCoord = new Map(known.map((b) => [blogCoord(b), b]));
	const missing = [...new Set(posts.flatMap((p) => p.blogRefs))].filter((c) => !byCoord.has(c));
	for (const blog of await fetchBlogsByCoords(relayUrl, missing)) byCoord.set(blogCoord(blog), blog);
	const result: Record<string, Blog> = {};
	for (const post of posts) {
		for (const coord of post.blogRefs) {
			const blog = byCoord.get(coord);
			if (blog && isMember(post, blog)) {
				result[post.id] = blog;
				break;
			}
		}
	}
	return result;
}

export function parseProfile(event: Event): Profile {
	try {
		const data = JSON.parse(event.content);
		return {
			pubkey: event.pubkey,
			name: data.name ?? '',
			displayName: data.display_name ?? data.displayName ?? '',
			picture: data.picture ?? '',
			about: data.about ?? '',
			lud16: data.lud16 ?? '',
			nip05: data.nip05 ?? ''
		};
	} catch {
		return {
			pubkey: event.pubkey,
			name: '',
			displayName: '',
			picture: '',
			about: '',
			lud16: '',
			nip05: ''
		};
	}
}

export async function fetchProfiles(
	relayUrl: string,
	pubkeys: string[]
): Promise<Map<string, Profile>> {
	if (pubkeys.length === 0) return new Map();
	const events = await queryRelay(relayUrl, { kinds: [0], authors: [...new Set(pubkeys)] });
	// Newest kind 0 per pubkey.
	const newest = new Map<string, Event>();
	for (const event of events) {
		const existing = newest.get(event.pubkey);
		if (!existing || event.created_at > existing.created_at) newest.set(event.pubkey, event);
	}
	return new Map([...newest].map(([pk, e]) => [pk, parseProfile(e)]));
}
