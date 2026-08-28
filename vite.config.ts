import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	ssr: {
		noExternal: ['nostr-tools', 'feed', 'unified', 'remark-parse', 'remark-rehype', 'rehype-raw', 'rehype-stringify', 'reading-time', 'xml-js']
	}
});
