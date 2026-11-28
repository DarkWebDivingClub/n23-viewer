<script lang="ts">
	import ArticleView from '$lib/components/ArticleView.svelte';
	import AuthorView from '$lib/components/AuthorView.svelte';
	import BlogView from '$lib/components/BlogView.svelte';

	let { data } = $props();
</script>

{#if data.view === 'article'}
	<ArticleView {data} />
{:else if data.view === 'blog'}
	<BlogView {data} />
{:else}
	<AuthorView {data} />
{/if}
