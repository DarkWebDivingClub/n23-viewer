import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';

const processor = unified()
	.use(remarkParse)
	.use(remarkRehype, { allowDangerousHtml: true })
	.use(rehypeRaw)
	.use(rehypeStringify);

export async function renderMarkdown(content: string, title?: string): Promise<string> {
	// Strip leading h1 if it matches the event title (avoids double headline)
	let cleaned = content.replace(/^\s*/, '');
	if (title) {
		const h1Match = cleaned.match(/^#\s+(.+)\n*/);
		if (h1Match && h1Match[1].trim() === title.trim()) {
			cleaned = cleaned.slice(h1Match[0].length);
		}
	}
	const result = await processor.process(cleaned);
	return String(result);
}
