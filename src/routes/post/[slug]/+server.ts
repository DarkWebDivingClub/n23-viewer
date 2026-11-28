import { error, redirect } from '@sveltejs/kit';
import { loadConfig } from '$lib/config.js';
import { fetchPostByAddress } from '$lib/nostr.js';
import { articleHref } from '$lib/links.js';
import type { RequestHandler } from './$types.js';

// Old /post/<slug> links (n23-viewer < 0.4). A slug alone does not name
// an article — any author can use it — so only the configured authors'
// articles are redirected; everything else is 404.
export const GET: RequestHandler = async ({ params }) => {
	const config = loadConfig();
	for (const pubkey of config.authorPubkeys) {
		const post = await fetchPostByAddress(config.relay, pubkey, params.slug);
		if (post) redirect(301, articleHref(post));
	}
	error(404, 'Not found');
};
