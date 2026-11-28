export interface SiteConfig {
	relay: string;
	siteName: string;
	siteTagline: string;
	siteUrl: string;
	footerCopyright: string;
	rssEnabled: boolean;
	hideSidebar: boolean;
	adminPubkey: string;
	authorPubkeys: string[];
}

export interface Post {
	id: string;
	pubkey: string;
	slug: string;
	title: string;
	summary: string;
	content: string;
	image: string;
	publishedAt: number;
	tags: string[];
	createdAt: number;
}

export interface Profile {
	pubkey: string;
	name: string;
	displayName: string;
	picture: string;
	about: string;
	lud16: string;
	nip05: string;
}
