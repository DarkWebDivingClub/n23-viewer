import { loadConfig } from '$lib/config.js';
import {
	fetchBlogPosts,
	fetchBlogs,
	fetchPosts,
	fetchProfiles,
	listBlogs,
	resolvePostBlogs
} from '$lib/nostr.js';
import type { HeaderInfo } from '$lib/types.js';
import type { PageServerLoad } from './$types.js';

// Front page: "Welcome to n23", every blog, then the latest articles.
// Everything on the relay, or only AUTHOR_PUBKEY_n when that is set.
export const load: PageServerLoad = async () => {
	const config = loadConfig();
	const [blogs, posts] = await Promise.all([
		fetchBlogs(config.relay, config.authorPubkeys),
		fetchPosts(config.relay, config.authorPubkeys, { limit: 30 })
	]);
	const [postsByBlog, postBlogs] = await Promise.all([
		fetchBlogPosts(config.relay, blogs),
		resolvePostBlogs(config.relay, posts, blogs)
	]);
	const profiles = await fetchProfiles(config.relay, [
		...blogs.map((b) => b.pubkey),
		...posts.map((p) => p.pubkey)
	]);

	// The welcome sits in the header, where a blog's headline goes on
	// article pages.
	const header: HeaderInfo = {
		title: config.siteWelcome,
		subtitle: config.siteWelcomeSubtitle || undefined,
		href: '/'
	};

	return {
		header,
		blogs: listBlogs(blogs, postsByBlog),
		posts,
		postBlogs,
		profiles: Object.fromEntries(profiles)
	};
};
