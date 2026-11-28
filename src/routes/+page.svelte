<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';
	import { blogHref } from '$lib/links.js';
	import { formatDate } from '$lib/utils.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.config.siteName}</title>
	{#if data.config.rssEnabled}
		<link rel="alternate" type="application/rss+xml" title="{data.config.siteName} RSS" href="/feed" />
	{/if}
</svelte:head>

<div class="panel">
	<h1 class="welcome">Welcome to {data.config.siteName}</h1>

	<section>
		<h2>Blogs</h2>
		{#if data.blogs.length > 0}
			<ul class="blogs">
				{#each data.blogs as { blog, articleCount, latest } (blog.id)}
					{@const owner = data.profiles[blog.pubkey]}
					<li>
						<a href={blogHref(blog)} class="blog">
							{#if blog.image || owner?.picture}
								<img src={blog.image || owner?.picture} alt="" class="blog-avatar" />
							{/if}
							<div class="blog-text">
								<span class="blog-title">{blog.title}</span>
								{#if blog.summary}
									<span class="blog-summary">{blog.summary}</span>
								{/if}
							</div>
							<span class="blog-meta">
								{articleCount} article{articleCount === 1 ? '' : 's'}
								{#if latest}· latest {formatDate(latest)}{/if}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="empty">No blogs yet.</p>
		{/if}
	</section>

	<section>
		<h2>Latest articles</h2>
		{#if data.posts.length > 0}
			<div class="grid">
				{#each data.posts as post (post.id)}
					<PostCard {post} profile={data.profiles[post.pubkey]} blog={data.postBlogs[post.id]} />
				{/each}
			</div>
		{:else}
			<p class="empty">No articles yet.</p>
		{/if}
	</section>
</div>

<style>
	.welcome {
		font-size: 1.8rem;
		margin-bottom: 2rem;
	}

	section {
		margin-bottom: 2.5rem;
	}

	h2 {
		font-size: 1rem;
		color: var(--text-secondary);
		margin-bottom: 1rem;
	}

	.blogs {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.blog {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.75rem 1rem;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--card-bg);
		color: inherit;
		text-decoration: none;
	}

	.blog:hover {
		box-shadow: var(--card-shadow);
		text-decoration: none;
	}

	.blog-avatar {
		width: 48px;
		height: 48px;
		border-radius: 50%;
		object-fit: cover;
		flex-shrink: 0;
	}

	.blog-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		flex: 1;
	}

	.blog-title {
		font-weight: 600;
		color: var(--text);
	}

	.blog-summary {
		font-size: 0.85rem;
		color: var(--text-secondary);
	}

	.blog-meta {
		font-size: 0.75rem;
		color: var(--text-muted);
		white-space: nowrap;
	}

	@media (max-width: 560px) {
		.blog {
			flex-wrap: wrap;
		}
		.blog-meta {
			width: 100%;
		}
	}

	.grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1.5rem;
	}

	@media (min-width: 640px) {
		.grid {
			grid-template-columns: 1fr 1fr;
		}
	}

	.empty {
		color: var(--text-muted);
	}
</style>
