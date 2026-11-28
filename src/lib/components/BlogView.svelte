<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';
	import { renderedAbout } from '$lib/utils.js';
	import { authorHref } from '$lib/links.js';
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

<div class="layout" class:with-sidebar={!data.config.hideSidebar}>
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

	{#if !data.config.hideSidebar}
		<!-- Who writes this blog: the owner first, then co-authors. -->
		<aside class="sidebar">
			<section>
				<h4>{data.blog.authors.length > 1 ? 'Authors' : 'Author'}</h4>
				<ul class="authors">
					{#each data.blog.authors as pk (pk)}
						{@const p = data.profiles[pk]}
						<li>
							<a href={authorHref(pk)} class="author">
								{#if p?.picture}
									<img src={p.picture} alt="" class="avatar" />
								{/if}
								<span class="name">{p?.displayName || p?.name || pk.slice(0, 12) + '…'}</span>
							</a>
							{#if p?.about}
								<p class="about-author">{p.about}</p>
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		</aside>
	{/if}
</div>

<style>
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

		.sidebar {
			position: sticky;
			top: 5.5rem;
		}
	}

	.sidebar section {
		padding: 1.25rem;
	}

	h4 {
		font-size: 0.9rem;
		margin-bottom: 0.75rem;
		color: var(--text-secondary);
	}

	.authors {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.author {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		color: var(--text);
		font-weight: 600;
	}

	.avatar {
		width: 48px;
		height: 48px;
		border-radius: 50%;
		object-fit: cover;
	}

	.about-author {
		font-size: 0.85rem;
		color: var(--text-secondary);
		margin-top: 0.35rem;
	}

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

	/* One article per row. */
	.grid {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.empty {
		color: var(--text-muted);
	}
</style>
