<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import type { HeaderInfo } from '$lib/types.js';

	let { data, children } = $props();

	// Pages may return `header`; otherwise the site name, linking home.
	const header: HeaderInfo = $derived(
		(page.data.header as HeaderInfo | undefined) ?? { title: data.config.siteName, href: '/' }
	);
</script>

<Header {header} />

<main class="container">
	{@render children()}
</main>

<Footer copyright={data.config.footerCopyright} />

<style>
	.container {
		max-width: var(--max-width);
		margin: 0 auto;
		padding: 2rem 1rem;
		min-height: calc(100vh - 120px);
	}
</style>
