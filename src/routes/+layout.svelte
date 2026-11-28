<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import type { HeaderInfo } from '$lib/types.js';

	let { data, children } = $props();

	// Blog pages and member articles return `header` (the blog); the site
	// name is always shown and links home.
	const blogHeader = $derived(page.data.header as HeaderInfo | undefined);
</script>

<div class="page">
	<Header siteName={data.config.siteName} blog={blogHeader} />

	<main class="container frame">
		{@render children()}
	</main>
</div>

<style>
	.container {
		padding: clamp(1.25rem, 3vw, 2.5rem) 0 4rem;
	}
</style>
