<script lang="ts">
	import { formatDate, readingTime } from '$lib/utils.js';
	import { attachMagnetVideos } from '$lib/magnetVideo.js';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import { authorHref, pinnedHref } from '$lib/links.js';
	import type { Blog, Post, Profile, SiteConfig } from '$lib/types.js';

	let { data }: {
		data: {
			config: SiteConfig;
			post: Post;
			html: string;
			profile: Profile | null;
			authorPosts: Post[];
			blog: Blog | null;
			pinned: boolean;
			newerHref: string | null;
		};
	} = $props();

	let contentEl: HTMLElement | undefined = $state();

	// Re-run when the article HTML changes (client-side navigation).
	$effect(() => {
		void data.html;
		if (contentEl) return attachMagnetVideos(contentEl);
	});

	const authorName = $derived(
		data.profile?.displayName || data.profile?.name || data.post.pubkey.slice(0, 12) + '...'
	);
</script>

<svelte:head>
	<title>{data.post.title} — {data.blog?.title ?? data.config.siteName}</title>
	<meta name="description" content={data.post.summary} />
	<meta property="og:title" content={data.post.title} />
	<meta property="og:description" content={data.post.summary} />
	{#if data.post.image}
		<meta property="og:image" content={data.post.image} />
		{#if data.post.cover?.alt}
			<meta property="og:image:alt" content={data.post.cover.alt} />
		{/if}
	{/if}
</svelte:head>

<div class="layout" class:with-sidebar={!data.config.hideSidebar}>
<article class="panel">
	<!-- Title, date, tags, then the cover (the `image` tag), then the author's text. -->
	<h1>{data.post.title}</h1>

	<div class="meta">
		<!-- Author and tags live in the sidebar; show them here only without it. -->
		{#if data.config.hideSidebar}
			{#if data.profile?.picture}
				<a href={authorHref(data.post.pubkey)}>
					<img src={data.profile.picture} alt={authorName} class="avatar" />
				</a>
			{/if}
			<a href={authorHref(data.post.pubkey)} class="author">{authorName}</a>
			<span class="sep">·</span>
		{/if}
		{#if data.pinned}
			<a href={pinnedHref(data.post)} title="This exact version"><time>{formatDate(data.post.publishedAt)}</time></a>
		{:else}
			<time>{formatDate(data.post.publishedAt)}</time>
		{/if}
		{#if data.newerHref}
			<span class="sep">·</span>
			<a href={data.newerHref} class="newer">Newer version →</a>
		{/if}
		<span class="sep">·</span>
		<span>{readingTime(data.post.content)}</span>
	</div>

	{#if data.post.tags.length > 0}
		<div class="tags">
			{#each data.post.tags as tag}
				<span class="tag">{tag}</span>
			{/each}
		</div>
	{/if}

	{#if data.post.cover}
		<figure class="cover">
			<img src={data.post.cover.url} alt={data.post.cover.alt || data.post.title} />
			{#if data.post.cover.caption}
				<figcaption>{data.post.cover.caption}</figcaption>
			{/if}
		</figure>
	{/if}

	<div class="content" bind:this={contentEl}>
		{@html data.html}
	</div>

	{#if data.profile?.lud16}
		<div class="lightning">
			<a href="lightning:{data.profile.lud16}">⚡ Tip {authorName}</a>
		</div>
	{/if}
</article>

	{#if !data.config.hideSidebar}
		<Sidebar
			pubkey={data.post.pubkey}
			profile={data.profile}
			posts={data.authorPosts}
			currentSlug={data.post.slug}
		/>
	{/if}
</div>

<style>
	/* Article fills the frame; the sidebar has a fixed width and stays in
	   view while scrolling. Below 900px the sidebar drops under the article. */
	.layout {
		display: grid;
		gap: clamp(1.5rem, 3vw, 3rem);
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
	}

	@media (min-width: 900px) {
		.with-sidebar {
			grid-template-columns: minmax(0, 1fr) var(--sidebar-width);
		}

		.with-sidebar > :global(.sidebar) {
			position: sticky;
			top: 5.5rem;
		}
	}


	.cover {
		margin: 0 0 1.5rem;
	}

	.cover img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 12px;
	}

	.cover figcaption {
		font-size: 0.85rem;
		color: var(--text-secondary);
		margin-top: 0.5rem;
		line-height: 1.5;
	}

	h1 {
		font-size: 2rem;
		margin-bottom: 1rem;
	}

	.meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		margin-bottom: 1rem;
	}

	.avatar {
		width: 28px;
		height: 28px;
		border-radius: 50%;
		object-fit: cover;
	}

	.author {
		color: var(--text-secondary);
	}

	.sep {
		color: var(--text-muted);
	}

	.newer {
		font-weight: 600;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 2rem;
	}

	.tag {
		display: inline-block;
		background: var(--tag-bg);
		color: var(--tag-text);
		padding: 0.15rem 0.6rem;
		border-radius: 6px;
		font-size: 0.8rem;
		text-decoration: none;
	}

	.content {
		line-height: 1.8;
	}

	.content :global(h2) {
		margin-top: 2rem;
	}

	.content :global(h3) {
		margin-top: 1.5rem;
	}

	.content :global(a) {
		color: var(--link);
	}

	.content :global(figure.magnet-video) {
		margin: 1.5em 0;
	}

	.content :global(figure.magnet-video video) {
		width: 100%;
		aspect-ratio: 16 / 9;
		background: #000;
		border-radius: 10px;
	}

	.content :global(.magnet-status) {
		font-size: 0.75rem;
		color: var(--text-muted);
		margin-top: 0.3rem;
		font-variant-numeric: tabular-nums;
	}

	.content :global(figure.magnet-video figcaption) {
		font-size: 0.85rem;
		color: var(--text-secondary);
		margin-top: 0.2rem;
	}

	.content :global(img) {
		max-width: 100%;
		height: auto;
		border-radius: 10px;
		margin: 1em 0;
	}

	.content :global(ul),
	.content :global(ol) {
		padding-left: 1.5rem;
		margin-bottom: 1em;
	}

	/* Tables scroll sideways inside the column instead of widening it. */
	.content :global(table) {
		display: block;
		max-width: 100%;
		overflow-x: auto;
		border-collapse: collapse;
		margin: 1.5em 0;
		font-size: 0.85em;
		line-height: 1.5;
	}

	.content :global(th),
	.content :global(td) {
		border: 1px solid var(--panel-border);
		padding: 0.4em 0.75em;
		text-align: left;
		vertical-align: top;
	}

	.content :global(th) {
		color: var(--strong);
		background: var(--bg-secondary);
	}

	.content :global(li) {
		margin-bottom: 0.25em;
	}

	.lightning {
		margin-top: 2rem;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		text-align: center;
	}
</style>
