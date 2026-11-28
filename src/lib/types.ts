export interface SiteConfig {
	relay: string;
	siteName: string;
	/** Front-page header text (SITE_WELCOME); default 'Welcome to <siteName>'. */
	siteWelcome: string;
	/** Optional smaller line under it (SITE_WELCOME_SUBTITLE). */
	siteWelcomeSubtitle: string;
	siteUrl: string;
	rssEnabled: boolean;
	hideSidebar: boolean;
	/** Optional allowlist. Empty = everything on the relay. */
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
	/** Coordinates of blogs this article claims (`a` tags with kind 30026). */
	blogRefs: string[];
	/** Cover: the `image` tag plus a matching `imeta` (alt, caption). */
	cover: Cover | null;
}

export interface Cover {
	url: string;
	/** Accessibility description (NIP-94 `alt`). */
	alt: string;
	/** Visible text shown with the cover (`caption`, n23 NIP-23 amendment). */
	caption: string;
}

/** NIP-XX blog definition (kind 30026). */
export interface Blog {
	id: string;
	pubkey: string;
	d: string;
	title: string;
	summary: string;
	image: string;
	about: string;
	/** Owner plus every `p … author`. */
	authors: string[];
	createdAt: number;
}

/** A blog as listed on the front page. */
export interface BlogListing {
	blog: Blog;
	articleCount: number;
	latest: number;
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

/** What the layout header shows; set per page. */
export interface HeaderInfo {
	title: string;
	subtitle?: string;
	href: string;
}
