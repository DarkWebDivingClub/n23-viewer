import { loadConfig } from '$lib/config.js';
import { fetchPosts, fetchProfiles } from '$lib/nostr.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const config = loadConfig();
	const posts = await fetchPosts(config.relay, [params.id]);
	const profiles = await fetchProfiles(config.relay, [params.id]);
	const profile = profiles.get(params.id) ?? null;

	return {
		authorPubkey: params.id,
		posts,
		profile
	};
};
