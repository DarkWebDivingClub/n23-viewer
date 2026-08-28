<script lang="ts">
	let { siteName }: { siteName: string } = $props();

	let theme = $state('dark');

	function toggleTheme() {
		theme = theme === 'dark' ? 'light' : 'dark';
		document.documentElement.setAttribute('data-theme', theme);
	}
</script>

<header>
	<div class="header-inner">
		<a href="/" class="brand">{siteName}</a>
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
		font-size: 1.2rem;
		font-weight: 500;
		color: var(--text);
		text-decoration: none;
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
