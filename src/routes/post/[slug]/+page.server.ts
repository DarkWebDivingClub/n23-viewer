import { error } from '@sveltejs/kit';
import { loadConfig } from '$lib/config.js';
import { fetchPost, fetchProfiles } from '$lib/nostr.js';
import { renderMarkdown } from '$lib/markdown.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const config = loadConfig();
	const post = await fetchPost(config.relay, { slug: params.slug });

	if (!post) {
		error(404, 'Post not found');
	}

	const profiles = await fetchProfiles(config.relay, [post.pubkey]);
	const profile = profiles.get(post.pubkey);
	const html = await renderMarkdown(post.content, post.title);

	return {
		post,
		profile: profile ?? null,
		html
	};
};
