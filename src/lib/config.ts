import type { SiteConfig } from './types.js';

export function loadConfig(): SiteConfig {
	const authorPubkeys: string[] = [];

	// Collect AUTHOR_PUBKEY_1, AUTHOR_PUBKEY_2, etc.
	for (const [key, value] of Object.entries(process.env)) {
		if (key.startsWith('AUTHOR_PUBKEY_') && value) {
			authorPubkeys.push(value);
		}
	}

	const adminPubkey = process.env.ADMIN_PUBKEY ?? '';
	if (adminPubkey && !authorPubkeys.includes(adminPubkey)) {
		authorPubkeys.unshift(adminPubkey);
	}

	return {
		relay: process.env.RELAY_URL ?? 'wss://relay.damus.io',
		siteName: process.env.SITE_NAME ?? 'n23',
		siteTagline: process.env.SITE_TAGLINE ?? '',
		siteUrl: process.env.SITE_URL ?? 'http://localhost:3000',
		footerCopyright: process.env.FOOTER_COPYRIGHT ?? 'n23',
		rssEnabled: process.env.RSS_ENABLED === 'true',
		hideSidebar: process.env.HIDE_SIDEBAR === 'true',
		adminPubkey,
		authorPubkeys
	};
}
