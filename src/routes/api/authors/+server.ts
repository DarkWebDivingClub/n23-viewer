import { json } from '@sveltejs/kit';
import { loadConfig } from '$lib/config.js';
import type { RequestHandler } from './$types.js';

export const GET: RequestHandler = async () => {
	const config = loadConfig();
	return json({ authors: config.authorPubkeys });
};
