import { Feed } from 'feed';
import { loadConfig } from '$lib/config.js';
import { fetchPosts } from '$lib/nostr.js';
import { articleHref } from '$lib/links.js';
import type { RequestHandler } from './$types.js';

export const GET: RequestHandler = async () => {
	const config = loadConfig();

	if (!config.rssEnabled) {
		return new Response('RSS disabled', { status: 404 });
	}

	const posts = await fetchPosts(config.relay, config.authorPubkeys);

	const feed = new Feed({
		title: `${config.siteName} | RSS Feed`,
		description: `Posts from ${config.siteName}`,
		id: config.siteUrl,
		link: config.siteUrl,
		// Articles belong to their authors; the site claims no copyright.
		copyright: '',
		generator: 'n23-viewer'
	});

	for (const post of posts) {
		feed.addItem({
			title: post.title,
			id: `${config.siteUrl}${articleHref(post)}`,
			link: `${config.siteUrl}${articleHref(post)}`,
			description: post.summary,
			date: new Date(post.publishedAt * 1000)
		});
	}

	return new Response(feed.rss2(), {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
