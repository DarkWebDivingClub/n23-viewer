<script lang="ts">
	import type { HeaderInfo } from '$lib/types.js';

	// Site name on the front page and author pages; a blog's title and
	// summary on that blog and on its member articles.
	let { header }: { header: HeaderInfo } = $props();

	let theme = $state('dark');

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.setAttribute('data-theme', theme);
	}
</script>

<header>
	<div class="header-inner">
		<a href={header.href} class="brand">
			<span class="name">{header.title}</span>
			{#if header.subtitle}<span class="subtitle">{header.subtitle}</span>{/if}
		</a>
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
		max-width: var(--max-width);
		margin: 0 auto;
		padding: 0.75rem 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.brand {
		display: flex;
		flex-direction: column;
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
