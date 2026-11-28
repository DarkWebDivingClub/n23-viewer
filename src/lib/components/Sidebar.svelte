<script lang="ts">
	import type { Post, Profile } from '$lib/types.js';
	import { formatDate } from '$lib/utils.js';

	// authorPubkey: whose bio heads the sidebar (the site admin on the home
	// page, the article's author on article pages). currentId highlights the
	// article being read in the recent-posts list.
	let { posts, profiles, allTags, authorPubkey, currentId = '' }: {
		posts: Post[];
		profiles: Record<string, Profile>;
		allTags: string[];
		authorPubkey: string;
		currentId?: string;
	} = $props();

	const adminProfile = $derived(profiles[authorPubkey]);
	const recentPosts = $derived(posts.slice(0, 5));
</script>

<aside class="sidebar">
	{#if adminProfile}
		<section class="bio">
			<a href="/author/{authorPubkey}" class="bio-link">
				{#if adminProfile.picture}
					<img src={adminProfile.picture} alt={adminProfile.displayName || adminProfile.name} class="bio-avatar" />
				{/if}
				<h3>{adminProfile.displayName || adminProfile.name}</h3>
			</a>
			{#if adminProfile.about}
				<p class="bio-text">{adminProfile.about}</p>
			{/if}
		</section>
	{/if}

	{#if recentPosts.length > 0}
		<section>
			<h4>Recent posts</h4>
			<ul class="post-list">
				{#each recentPosts as post}
					<li class:current={post.id === currentId}>
						<a href="/post/{post.slug || post.id}">{post.title}</a>
						<span class="date">{formatDate(post.publishedAt)}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if allTags.length > 0}
		<section>
			<h4>Tags</h4>
			<div class="tags">
				{#each allTags as tag}
					<a href="/tag/{tag}" class="tag">{tag}</a>
				{/each}
			</div>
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

	.bio-link {
		color: inherit;
		text-decoration: none;
	}

	.date {
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.tag {
		display: inline-block;
		background: var(--tag-bg);
		color: var(--tag-text);
		padding: 0.15rem 0.6rem;
		border-radius: 3px;
		font-size: 0.8rem;
		text-decoration: none;
	}

	.tag:hover {
		text-decoration: none;
		opacity: 0.8;
	}
</style>
