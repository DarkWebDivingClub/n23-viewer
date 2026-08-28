import { loadConfig } from '$lib/config.js';
import { fetchPosts, fetchProfiles } from '$lib/nostr.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const config = loadConfig();
	const posts = await fetchPosts(config.relay, config.authorPubkeys, { tag: params.tag });

	const pubkeys = [...new Set(posts.map((p) => p.pubkey))];
	const profiles = await fetchProfiles(config.relay, pubkeys);

	return {
		tag: params.tag,
		posts,
		profiles: Object.fromEntries(profiles)
	};
};
