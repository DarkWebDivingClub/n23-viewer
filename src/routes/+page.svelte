<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';

	let { data } = $props();

	const featuredPost = $derived(data.posts[0]);
	const remainingPosts = $derived(data.posts.slice(1));
</script>

<svelte:head>
	<title>{data.config.siteTagline ? `${data.config.siteName} — ${data.config.siteTagline}` : data.config.siteName}</title>
	{#if data.config.siteTagline}
		<meta name="description" content={data.config.siteTagline} />
	{/if}
	{#if data.config.rssEnabled}
		<link rel="alternate" type="application/rss+xml" title="{data.config.siteName} RSS" href="/feed" />
	{/if}
</svelte:head>

<div class="layout" class:with-sidebar={!data.config.hideSidebar}>
	<div class="main">
		{#if featuredPost}
			<PostCard
				post={featuredPost}
				profile={data.profiles[featuredPost.pubkey]}
				featured={true}
			/>
		{/if}

		{#if remainingPosts.length > 0}
			<div class="grid">
				{#each remainingPosts as post}
					<PostCard
						post={post}
						profile={data.profiles[post.pubkey]}
					/>
				{/each}
			</div>
		{/if}

		{#if data.posts.length === 0}
			<p class="empty">No posts yet.</p>
		{/if}
	</div>

	{#if !data.config.hideSidebar}
		<Sidebar
			posts={data.posts}
			profiles={data.profiles}
			allTags={data.allTags}
			authorPubkey={data.config.adminPubkey}
		/>
	{/if}
</div>

<style>
	.layout {
		display: grid;
		gap: 2rem;
	}

	.with-sidebar {
		grid-template-columns: 1fr;
	}

	@media (min-width: 768px) {
		.with-sidebar {
			grid-template-columns: 3fr 1fr;
		}
	}

	.grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1.5rem;
		margin-top: 1.5rem;
	}

	@media (min-width: 640px) {
		.grid {
			grid-template-columns: 1fr 1fr;
		}
	}

	.empty {
		color: var(--text-muted);
		text-align: center;
		padding: 4rem 0;
	}
</style>
