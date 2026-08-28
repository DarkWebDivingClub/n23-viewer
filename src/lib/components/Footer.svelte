<script lang="ts">
	let { copyright }: { copyright: string } = $props();
</script>

<footer>
	<p>&copy; {new Date().getFullYear()} {copyright}</p>
</footer>

<style>
	footer {
		border-top: 1px solid var(--border);
		padding: 1.5rem 1rem;
		text-align: center;
		color: var(--text-muted);
		font-size: 0.85rem;
	}
</style>
