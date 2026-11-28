import { error } from '@sveltejs/kit';
import { loadConfig } from '$lib/config.js';
import { fetchPost, fetchPosts, fetchProfiles } from '$lib/nostr.js';
import { renderMarkdown } from '$lib/markdown.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const config = loadConfig();
	const post = await fetchPost(config.relay, { slug: params.slug });

	if (!post) {
		error(404, 'Post not found');
	}

	// Sidebar: the author's bio, their recent posts and their tags.
	const [profiles, authorPosts, html] = await Promise.all([
		fetchProfiles(config.relay, [post.pubkey]),
		config.hideSidebar ? Promise.resolve([]) : fetchPosts(config.relay, [post.pubkey]),
		renderMarkdown(post.content, post.title)
	]);
	const profile = profiles.get(post.pubkey);
	const authorTags = [...new Set(authorPosts.flatMap((p) => p.tags))].sort();

	return {
		post,
		profile: profile ?? null,
		html,
		authorPosts,
		authorProfiles: Object.fromEntries(profiles),
		authorTags
	};
};
