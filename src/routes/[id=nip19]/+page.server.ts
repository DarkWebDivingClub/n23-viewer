import { error } from '@sveltejs/kit';
import { nip19 } from 'nostr-tools';
import { loadConfig } from '$lib/config.js';
import {
	fetchBlog,
	fetchBlogPosts,
	fetchPostByAddress,
	fetchPostById,
	fetchPosts,
	fetchProfiles,
	resolvePostBlogs
} from '$lib/nostr.js';
import { renderMarkdown } from '$lib/markdown.js';
import { ARTICLE_KIND, BLOG_KIND, articleHref, blogCoord, blogHref } from '$lib/links.js';
import type { HeaderInfo, Post } from '$lib/types.js';
import type { PageServerLoad } from './$types.js';

type Decoded =
	| { kind: 'author'; pubkey: string }
	| { kind: 'blog'; pubkey: string; d: string }
	| { kind: 'article'; pubkey: string; d: string }
	| { kind: 'pinned'; id: string };

// Relay hints inside identifiers are ignored: the viewer only reads its
// configured relay.
function decode(id: string): Decoded {
	let result: ReturnType<typeof nip19.decode>;
	try {
		result = nip19.decode(id);
	} catch {
		error(404, 'Not a valid Nostr identifier');
	}
	switch (result.type) {
		case 'npub':
			return { kind: 'author', pubkey: result.data };
		case 'nprofile':
			return { kind: 'author', pubkey: result.data.pubkey };
		case 'note':
			return { kind: 'pinned', id: result.data };
		case 'nevent':
			return { kind: 'pinned', id: result.data.id };
		case 'naddr':
			if (result.data.kind === BLOG_KIND)
				return { kind: 'blog', pubkey: result.data.pubkey, d: result.data.identifier };
			if (result.data.kind === ARTICLE_KIND)
				return { kind: 'article', pubkey: result.data.pubkey, d: result.data.identifier };
	}
	error(404, 'Unsupported identifier');
}

export const load: PageServerLoad = async ({ params }) => {
	const config = loadConfig();
	const relay = config.relay;
	const target = decode(params.id);

	if (target.kind === 'author') {
		const [profiles, posts] = await Promise.all([
			fetchProfiles(relay, [target.pubkey]),
			fetchPosts(relay, [target.pubkey])
		]);
		return {
			view: 'author' as const,
			pubkey: target.pubkey,
			profile: profiles.get(target.pubkey) ?? null,
			posts,
			postBlogs: await resolvePostBlogs(relay, posts)
		};
	}

	if (target.kind === 'blog') {
		const blog = await fetchBlog(relay, target.pubkey, target.d);
		if (!blog) error(404, 'Blog not found');
		const posts = (await fetchBlogPosts(relay, [blog])).get(blogCoord(blog)) ?? [];
		const profiles = await fetchProfiles(relay, [...blog.authors, ...posts.map((p) => p.pubkey)]);
		const header: HeaderInfo = { title: blog.title, subtitle: blog.summary, href: blogHref(blog) };
		return {
			view: 'blog' as const,
			header,
			blog,
			posts,
			profiles: Object.fromEntries(profiles)
		};
	}

	// Article: latest version (naddr) or one pinned version (nevent / note).
	let post: Post | null;
	let newer: Post | null = null;
	if (target.kind === 'article') {
		post = await fetchPostByAddress(relay, target.pubkey, target.d);
	} else {
		post = await fetchPostById(relay, target.id);
		if (post) {
			const latest = await fetchPostByAddress(relay, post.pubkey, post.slug);
			if (latest && latest.id !== post.id && latest.createdAt > post.createdAt) newer = latest;
		}
	}
	if (!post) {
		// Relays keep only the newest version of an addressable event, so a
		// pinned link to a replaced version usually ends here.
		error(
			404,
			target.kind === 'pinned'
				? 'This version of the article is not on this relay. It may have been replaced by a newer version.'
				: 'Article not found'
		);
	}

	const [profiles, authorPosts, html, postBlogs] = await Promise.all([
		fetchProfiles(relay, [post.pubkey]),
		config.hideSidebar ? Promise.resolve([]) : fetchPosts(relay, [post.pubkey]),
		renderMarkdown(post.content, post.title),
		resolvePostBlogs(relay, [post])
	]);
	// The blog header only for verified members (NIP-XX membership rule).
	const blog = postBlogs[post.id] ?? null;
	const header: HeaderInfo | undefined = blog
		? { title: blog.title, subtitle: blog.summary, href: blogHref(blog) }
		: undefined;

	return {
		view: 'article' as const,
		header,
		post,
		pinned: target.kind === 'pinned',
		newerHref: newer ? articleHref(newer) : null,
		blog,
		profile: profiles.get(post.pubkey) ?? null,
		authorPosts,
		html
	};
};
