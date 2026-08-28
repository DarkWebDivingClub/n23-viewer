<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';

	let { data } = $props();

	const authorName = $derived(
		data.profile?.displayName || data.profile?.name || data.authorPubkey.slice(0, 12) + '...'
	);
</script>

<svelte:head>
	<title>{authorName} — {data.config.siteName}</title>
</svelte:head>

<div class="author-page">
	{#if data.profile}
		<div class="profile">
			{#if data.profile.picture}
				<img src={data.profile.picture} alt={authorName} class="avatar" />
			{/if}
			<div>
				<h1>{authorName}</h1>
				{#if data.profile.about}
					<p class="about">{data.profile.about}</p>
				{/if}
			</div>
		</div>
	{:else}
		<h1>{authorName}</h1>
	{/if}

	<h2 class="section-title">Posts</h2>

	{#if data.posts.length > 0}
		<div class="grid">
			{#each data.posts as post}
				<PostCard post={post} profile={data.profile ?? undefined} />
			{/each}
		</div>
	{:else}
		<p class="empty">No posts from this author.</p>
	{/if}
</div>

<style>
	.profile {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		margin-bottom: 2rem;
	}

	.avatar {
		width: 80px;
		height: 80px;
		border-radius: 50%;
		object-fit: cover;
	}

	h1 {
		font-size: 1.5rem;
	}

	.about {
		color: var(--text-secondary);
		font-size: 0.9rem;
	}

	.section-title {
		font-size: 1rem;
		color: var(--text-secondary);
		margin-bottom: 1rem;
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
		text-align: center;
		padding: 2rem 0;
	}
</style>
