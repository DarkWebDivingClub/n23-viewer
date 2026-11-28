<script lang="ts">
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { data, children } = $props();
</script>

<Header siteName={data.config.siteName} tagline={data.config.siteTagline} />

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
