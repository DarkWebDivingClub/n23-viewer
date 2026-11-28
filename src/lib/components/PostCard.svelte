<script lang="ts">
	import type { Blog, Post, Profile } from '$lib/types.js';
	import { formatDate } from '$lib/utils.js';
	import { articleHref } from '$lib/links.js';

	// `blog`: the blog this article is a verified member of, if any.
	let { post, profile, blog, featured = false }: {
		post: Post;
		profile?: Profile;
		blog?: Blog;
		featured?: boolean;
	} = $props();

	const authorName = $derived(
		profile?.displayName || profile?.name || post.pubkey.slice(0, 12) + '...'
	);
</script>

<article class:featured>
	<a href={articleHref(post)} class="card-link">
		{#if post.image}
			<div class="image">
				<img src={post.image} alt={post.cover?.alt || post.title} />
			</div>
		{/if}
		<div class="content">
			{#if post.tags.length > 0}
				<span class="tag">{post.tags[0]}</span>
			{/if}
			<h2>{post.title}</h2>
			{#if post.summary}
				<p class="summary">{post.summary}</p>
			{/if}
			<div class="meta">
				{#if profile?.picture}
					<img src={profile.picture} alt={authorName} class="avatar" />
				{/if}
				<span class="author">{authorName}</span>
				{#if blog}
					<span class="blog">in {blog.title}</span>
				{/if}
				<span class="date">{formatDate(post.publishedAt)}</span>
			</div>
		</div>
	</a>
</article>

<style>
	.blog {
		color: var(--text-muted);
		font-style: italic;
	}

	article {
		background: var(--card-bg);
		border: 1px solid var(--border);
		border-radius: 12px;
		overflow: hidden;
		transition: box-shadow 0.2s;
	}

	article:hover {
		box-shadow: var(--card-shadow);
	}

	/* One row per article, like the blog entries: a small thumbnail of
	   the whole cover (no crop) next to the text. */
	.card-link {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.75rem 1rem;
		color: inherit;
		text-decoration: none;
	}

	.card-link:hover {
		text-decoration: none;
	}

	.image {
		flex-shrink: 0;
		width: 160px;
	}

	.image img {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 8px;
	}

	.content {
		flex: 1;
		min-width: 0;
	}

	h2 {
		font-size: 1rem;
		margin-bottom: 0.2rem;
		color: var(--text);
	}

	.summary {
		color: var(--text-secondary);
		font-size: 0.85rem;
		line-height: 1.5;
		margin-bottom: 0.35rem;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	@media (max-width: 560px) {
		.image {
			width: 104px;
		}
	}

	.tag {
		display: inline-block;
		background: var(--tag-bg);
		color: var(--tag-text);
		padding: 0 0.45rem;
		border-radius: 6px;
		font-size: 0.7rem;
		margin-bottom: 0.25rem;
	}

	.meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.avatar {
		width: 20px;
		height: 20px;
		border-radius: 50%;
		object-fit: cover;
	}

	.date::before {
		content: '·';
		margin-right: 0.5rem;
	}
</style>
