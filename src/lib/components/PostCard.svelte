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

	.card-link {
		display: block;
		color: inherit;
		text-decoration: none;
	}

	/* Whole picture at its own aspect ratio: covers often carry lettering
	   near the edges, so cropping cuts the artwork. */
	.image img {
		display: block;
		width: 100%;
		height: auto;
	}

	.content {
		padding: 1rem;
	}

	h2 {
		font-size: 1.2rem;
		margin-bottom: 0.5rem;
	}

	.featured h2 {
		font-size: 1.5rem;
	}

	.summary {
		color: var(--text-secondary);
		font-size: 0.9rem;
		margin-bottom: 0.75rem;
	}

	.tag {
		display: inline-block;
		background: var(--tag-bg);
		color: var(--tag-text);
		padding: 0.1rem 0.5rem;
		border-radius: 3px;
		font-size: 0.75rem;
		margin-bottom: 0.5rem;
	}

	.meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
		color: var(--text-muted);
	}

	.avatar {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		object-fit: cover;
	}

	.date::before {
		content: '·';
		margin-right: 0.5rem;
	}
</style>
