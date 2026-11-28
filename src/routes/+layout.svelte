<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Header from '$lib/components/Header.svelte';
	import type { HeaderInfo } from '$lib/types.js';

	let { data, children } = $props();

	// Pages may return `header`; otherwise the site name, linking home.
	const header: HeaderInfo = $derived(
		(page.data.header as HeaderInfo | undefined) ?? { title: data.config.siteName, href: '/' }
	);
</script>

<div
	class="page"
	class:has-bg={!!data.config.pageBg}
	style:--page-bg={data.config.pageBg ? `url("${encodeURI(data.config.pageBg)}")` : undefined}
>
	<Header {header} />

	<main class="container frame">
		{@render children()}
	</main>
</div>

<style>
	.container {
		padding: clamp(1.25rem, 3vw, 2.5rem) 0 4rem;
	}
</style>
