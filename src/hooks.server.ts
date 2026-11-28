import { closeRelay } from '$lib/nostr.js';

// adapter-node emits this after the HTTP server has closed. The open
// relay WebSocket would otherwise keep the process alive until systemd
// kills it (TimeoutStopSec, 90 s).
process.on('sveltekit:shutdown', () => closeRelay());
