<script lang="ts">
	import type { HeaderInfo } from '$lib/types.js';

	// The site name always sits top left and links to the front page. On a
	// blog page and on its member articles, the blog's title and summary
	// follow it, linking to the blog.
	let { siteName, blog }: { siteName: string; blog?: HeaderInfo } = $props();

	let theme = $state('dark');

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.setAttribute('data-theme', theme);
	}
</script>

<header>
	<div class="header-inner">
		<div class="brand">
			<a href="/" class="home">{siteName}</a>
			{#if blog}
				<span class="divider" aria-hidden="true">/</span>
				<a href={blog.href} class="blog">
					<span class="name">{blog.title}</span>
					{#if blog.subtitle}<span class="subtitle">{blog.subtitle}</span>{/if}
				</a>
			{/if}
		</div>
		<button class="theme-toggle" onclick={toggleTheme} aria-label="Toggle theme">
			{theme === 'dark' ? '☀' : '☾'}
		</button>
	</div>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		background: var(--header-bg);
		border-bottom: 1px solid var(--border);
		z-index: 100;
	}

	/* Full width: the site name sits in the top-left corner of the window,
	   not indented to the content frame. */
	.header-inner {
		padding: 0.75rem var(--gutter);
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
	}

	.home {
		font-size: 1.2rem;
		font-weight: 500;
		color: var(--text);
		text-decoration: none;
		flex-shrink: 0;
	}

	.divider {
		color: var(--text-muted);
		font-size: 1.2rem;
	}

	.blog {
		display: flex;
		flex-direction: column;
		min-width: 0;
		color: var(--text);
		text-decoration: none;
	}

	@media (max-width: 560px) {
		.subtitle {
			display: none;
		}
	}

	.home:hover,
	.blog:hover {
		text-decoration: none;
		opacity: 0.85;
	}

	.name {
		font-size: 1.2rem;
		font-weight: 500;
	}

	.subtitle {
		font-size: 0.85rem;
		color: var(--text-muted);
	}

	.theme-toggle {
		background: none;
		border: 1px solid var(--border);
		border-radius: 4px;
		padding: 0.25rem 0.5rem;
		cursor: pointer;
		font-size: 1rem;
		color: var(--text);
	}
</style>
