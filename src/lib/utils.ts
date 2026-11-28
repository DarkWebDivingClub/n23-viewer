export function formatDate(timestamp: number): string {
	const date = new Date(timestamp * 1000);
	// UTC, so the server-rendered date and the browser's agree and every
	// reader sees the same date as published_at.
	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	});
}

export function readingTime(content: string): string {
	const words = content.trim().split(/\s+/).length;
	const minutes = Math.ceil(words / 200);
	return `${minutes} min read`;
}

/** Blog "about" text as plain text (Markdown markers stripped, no HTML). */
export function renderedAbout(markdown: string): string {
	return markdown
		.replace(/^#+\s*/gm, '')
		.replace(/[*_`]/g, '')
		.trim();
}
