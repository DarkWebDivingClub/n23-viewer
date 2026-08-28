<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>#{data.tag} — {data.config.siteName}</title>
</svelte:head>

<h1>#{data.tag}</h1>

{#if data.posts.length > 0}
	<div class="grid">
		{#each data.posts as post}
			<PostCard
				post={post}
				profile={data.profiles[post.pubkey]}
			/>
		{/each}
	</div>
{:else}
	<p class="empty">No posts tagged with #{data.tag}.</p>
{/if}

<style>
	h1 {
		font-size: 1.5rem;
		margin-bottom: 1.5rem;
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
