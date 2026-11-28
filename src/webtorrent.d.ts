// The browser bundle of webtorrent ships without type declarations.
declare module 'webtorrent/dist/webtorrent.min.js' {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const WebTorrent: any;
	export default WebTorrent;
}
