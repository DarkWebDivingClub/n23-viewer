import type { SiteConfig } from './types.js';

export function loadConfig(): SiteConfig {
	// Optional allowlist: AUTHOR_PUBKEY_1, AUTHOR_PUBKEY_2, … (hex).
	// Empty = list everything on the relay.
	const authorPubkeys: string[] = [];
	for (const [key, value] of Object.entries(process.env)) {
		if (key.startsWith('AUTHOR_PUBKEY_') && value) authorPubkeys.push(value);
	}

	const siteName = process.env.SITE_NAME || 'n23';

	return {
		relay: process.env.RELAY_URL ?? 'wss://relay.damus.io',
		siteName,
		siteWelcome: process.env.SITE_WELCOME || `Welcome to ${siteName}`,
		siteWelcomeSubtitle: process.env.SITE_WELCOME_SUBTITLE ?? '',
		siteUrl: process.env.SITE_URL ?? 'http://localhost:3000',
		rssEnabled: process.env.RSS_ENABLED === 'true',
		hideSidebar: process.env.HIDE_SIDEBAR === 'true',
		authorPubkeys
	};
}
