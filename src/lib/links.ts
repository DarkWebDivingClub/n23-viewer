/**
 * NIP-19 links. The viewer addresses everything by bech32 identifier:
 *   author  → /npub1…
 *   blog    → /naddr1… (kind 30026)
 *   article → /naddr1… (kind 30023, latest version)
 *   pinned  → /nevent1… (one exact version)
 * No relay hints: the viewer only reads its configured relay.
 */
import { nip19 } from 'nostr-tools';
import type { Blog, Post } from './types.js';

export const BLOG_KIND = 30026;
export const ARTICLE_KIND = 30023;

export const authorHref = (pubkey: string) => `/${nip19.npubEncode(pubkey)}`;

export const blogHref = (blog: Pick<Blog, 'pubkey' | 'd'>) =>
	`/${nip19.naddrEncode({ kind: BLOG_KIND, pubkey: blog.pubkey, identifier: blog.d })}`;

export const articleHref = (post: Pick<Post, 'pubkey' | 'slug'>) =>
	`/${nip19.naddrEncode({ kind: ARTICLE_KIND, pubkey: post.pubkey, identifier: post.slug })}`;

export const pinnedHref = (post: Pick<Post, 'id' | 'pubkey'>) =>
	`/${nip19.neventEncode({ id: post.id, author: post.pubkey, kind: ARTICLE_KIND })}`;

export const blogCoord = (blog: Pick<Blog, 'pubkey' | 'd'>) =>
	`${BLOG_KIND}:${blog.pubkey}:${blog.d}`;
