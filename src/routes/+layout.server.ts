import { loadConfig } from '$lib/config.js';
import { fetchPosts, fetchProfiles } from '$lib/nostr.js';
import type { LayoutServerLoad } from './$types.js';

export const load: LayoutServerLoad = async () => {
	const config = loadConfig();
	const posts = await fetchPosts(config.relay, config.authorPubkeys);

	const pubkeys = [...new Set(posts.map((p) => p.pubkey))];
	const profiles = await fetchProfiles(config.relay, pubkeys);

	// Collect all tags
	const allTags = [...new Set(posts.flatMap((p) => p.tags))].sort();

	return {
		config,
		posts,
		profiles: Object.fromEntries(profiles),
		allTags
	};
};
