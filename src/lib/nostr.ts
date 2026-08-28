import { Relay } from 'nostr-tools/relay';
import type { Filter, Event } from 'nostr-tools';
import type { Post, Profile } from './types.js';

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

async function queryRelay(url: string, filter: Filter): Promise<Event[]> {
	const relay = await getRelay(url);
	return new Promise<Event[]>((resolve) => {
		const events: Event[] = [];
		const sub = relay.subscribe([filter], {
			onevent(event: Event) {
				events.push(event);
			},
			oneose() {
				sub.close();
				resolve(events);
			}
		});
		// Timeout fallback
		setTimeout(() => {
			sub.close();
			resolve(events);
		}, 10000);
	});
}

export function parsePost(event: Event): Post {
	const getTag = (name: string): string => {
		const tag = event.tags.find((t) => t[0] === name);
		return tag?.[1] ?? '';
	};

	const tags = event.tags
		.filter((t) => t[0] === 't')
		.map((t) => t[1]);

	const publishedAt = parseInt(getTag('published_at') || '0', 10) || event.created_at;

	return {
		id: event.id,
		pubkey: event.pubkey,
		slug: getTag('d'),
		title: getTag('title'),
		summary: getTag('summary'),
		content: event.content,
		image: getTag('image'),
		publishedAt,
		tags,
		createdAt: event.created_at
	};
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

export async function fetchPosts(
	relayUrl: string,
	authors: string[],
	opts: { tag?: string; slug?: string; id?: string; limit?: number } = {}
): Promise<Post[]> {
	const filter: Filter = {
		kinds: [30023],
		limit: opts.limit ?? 50
	};

	if (authors.length > 0) {
		filter.authors = authors;
	}

	if (opts.tag) {
		filter['#t'] = [opts.tag];
	}

	if (opts.slug) {
		filter['#d'] = [opts.slug];
	}

	if (opts.id) {
		filter.ids = [opts.id];
		delete filter.authors;
	}

	const events = await queryRelay(relayUrl, filter);

	// Deduplicate by d-tag (keep latest version of each article)
	const bySlug = new Map<string, Event>();
	for (const event of events) {
		const slug = event.tags.find((t) => t[0] === 'd')?.[1] ?? event.id;
		const existing = bySlug.get(slug);
		if (!existing || event.created_at > existing.created_at) {
			bySlug.set(slug, event);
		}
	}

	const posts = Array.from(bySlug.values())
		.map(parsePost)
		.filter((p) => p.title) // Skip untitled events
		.sort((a, b) => b.publishedAt - a.publishedAt);

	return posts;
}

export async function fetchPost(
	relayUrl: string,
	opts: { slug?: string; id?: string }
): Promise<Post | null> {
	const filter: Filter = {
		kinds: [30023],
		limit: 1
	};

	if (opts.slug) {
		filter['#d'] = [opts.slug];
	} else if (opts.id) {
		filter.ids = [opts.id];
	} else {
		return null;
	}

	const events = await queryRelay(relayUrl, filter);
	if (events.length === 0) return null;

	return parsePost(events[0]);
}

export async function fetchProfiles(
	relayUrl: string,
	pubkeys: string[]
): Promise<Map<string, Profile>> {
	if (pubkeys.length === 0) return new Map();

	const events = await queryRelay(relayUrl, {
		kinds: [0],
		authors: pubkeys
	});

	const profiles = new Map<string, Profile>();
	for (const event of events) {
		const existing = profiles.get(event.pubkey);
		if (!existing) {
			profiles.set(event.pubkey, parseProfile(event));
		}
	}

	return profiles;
}
