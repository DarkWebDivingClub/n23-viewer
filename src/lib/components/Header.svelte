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
	<!-- The site name sits in the window's top-left corner when there is room
	     beside the content frame; on narrower windows it leads the header. -->
	<a href="/" class="home corner">{siteName}</a>
	<div class="header-inner frame">
		<div class="brand">
			<a href="/" class="home inline">{siteName}</a>
			{#if blog}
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

	.header-inner {
		padding: 0.75rem 0;
		min-height: 3.5rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		min-width: 0;
	}

	.home {
		font-size: 1.2rem;
		font-weight: 500;
		color: var(--text);
		text-decoration: none;
		flex-shrink: 0;
	}

	.corner {
		display: none;
		position: absolute;
		left: var(--gutter);
		top: 50%;
		transform: translateY(-50%);
	}

	/* Room beside the 1400px frame: n23 goes to the corner. */
	@media (min-width: 1600px) {
		.corner {
			display: block;
		}

		.inline {
			display: none;
		}
	}

	.blog {
		display: flex;
		flex-direction: column;
		min-width: 0;
		color: var(--text);
		text-decoration: none;
	}

	.name {
		font-size: 1.2rem;
		font-weight: 500;
	}

	.subtitle {
		font-size: 0.85rem;
		color: var(--text-muted);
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
