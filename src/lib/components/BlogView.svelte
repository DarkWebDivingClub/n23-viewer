<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';
	import { renderedAbout } from '$lib/utils.js';
	import type { Blog, Post, Profile, SiteConfig } from '$lib/types.js';

	let { data }: {
		data: {
			config: SiteConfig;
			blog: Blog;
			posts: Post[];
			profiles: Record<string, Profile>;
		};
	} = $props();
</script>

<svelte:head>
	<title>{data.blog.title}</title>
	{#if data.blog.summary}
		<meta name="description" content={data.blog.summary} />
	{/if}
</svelte:head>

<div class="panel">
	{#if data.blog.image}
		<div class="banner"><img src={data.blog.image} alt="" /></div>
	{/if}

	{#if data.blog.about}
		<p class="about">{renderedAbout(data.blog.about)}</p>
	{/if}

	{#if data.posts.length > 0}
		<div class="grid">
			{#each data.posts as post (post.id)}
				<PostCard {post} profile={data.profiles[post.pubkey]} />
			{/each}
		</div>
	{:else}
		<p class="empty">No articles in this blog yet.</p>
	{/if}
</div>

<style>
	.banner img {
		width: 100%;
		max-height: 240px;
		object-fit: cover;
		border-radius: 6px;
		margin-bottom: 1.5rem;
	}

	.about {
		color: var(--text-secondary);
		margin-bottom: 2rem;
		white-space: pre-line;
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
