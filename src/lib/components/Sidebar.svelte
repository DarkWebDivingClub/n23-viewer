<script lang="ts">
	import type { Post, Profile } from '$lib/types.js';
	import { formatDate } from '$lib/utils.js';
	import { articleHref, authorHref } from '$lib/links.js';

	// The author's bio and their recent articles; `currentSlug` is highlighted.
	let { pubkey, profile, posts, currentSlug = '' }: {
		pubkey: string;
		profile?: Profile | null;
		posts: Post[];
		currentSlug?: string;
	} = $props();

	const name = $derived(profile?.displayName || profile?.name || pubkey.slice(0, 12) + '…');
	const recentPosts = $derived(posts.slice(0, 5));
</script>

<aside class="sidebar">
	<section class="bio">
		<a href={authorHref(pubkey)} class="bio-link">
			{#if profile?.picture}
				<img src={profile.picture} alt={name} class="bio-avatar" />
			{/if}
			<h3>{name}</h3>
		</a>
		{#if profile?.about}
			<p class="bio-text">{profile.about}</p>
		{/if}
	</section>

	{#if recentPosts.length > 0}
		<section>
			<h4>Recent posts</h4>
			<ul class="post-list">
				{#each recentPosts as post (post.id)}
					<li class:current={post.slug === currentSlug}>
						<a href={articleHref(post)}>{post.title}</a>
						<span class="date">{formatDate(post.publishedAt)}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</aside>

<style>
	.sidebar {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}

	section {
		border: 1px solid var(--border);
		border-radius: 6px;
		padding: 1rem;
	}

	h3 {
		font-size: 1rem;
		margin-bottom: 0.25rem;
	}

	h4 {
		font-size: 0.9rem;
		margin-bottom: 0.75rem;
		color: var(--text-secondary);
	}

	.bio-link {
		color: inherit;
		text-decoration: none;
	}

	.bio-avatar {
		width: 64px;
		height: 64px;
		border-radius: 50%;
		object-fit: cover;
		margin-bottom: 0.5rem;
	}

	.bio-text {
		font-size: 0.85rem;
		color: var(--text-secondary);
	}

	.post-list {
		list-style: none;
	}

	.post-list li {
		margin-bottom: 0.5rem;
	}

	.post-list a {
		font-size: 0.85rem;
		display: block;
	}

	.post-list li.current a {
		font-weight: 600;
		color: var(--text);
	}

	.date {
		font-size: 0.75rem;
		color: var(--text-muted);
	}
</style>
