import type { ParamMatcher } from '@sveltejs/kit';

// Bech32 NIP-19 identifiers the viewer serves at the root.
export const match: ParamMatcher = (param) =>
	/^(npub|nprofile|naddr|nevent|note)1[02-9ac-hj-np-z]+$/.test(param);
