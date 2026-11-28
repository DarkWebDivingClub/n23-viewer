import { json } from '@sveltejs/kit';
import { loadConfig } from '$lib/config.js';
import type { RequestHandler } from './$types.js';

export const GET: RequestHandler = async () => {
	const config = loadConfig();

	return json({
		relay: config.relay,
		siteName: config.siteName,
		siteTagline: config.siteTagline,
		footerCopyright: config.footerCopyright,
		rssEnabled: config.rssEnabled,
		hideSidebar: config.hideSidebar,
		adminPubkey: config.adminPubkey,
		siteUrl: config.siteUrl
	}, {
		headers: {
			'Cache-Control': 'public, max-age=300'
		}
	});
};
