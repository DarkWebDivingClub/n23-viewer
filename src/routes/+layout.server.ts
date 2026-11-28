import { loadConfig } from '$lib/config.js';
import type { LayoutServerLoad } from './$types.js';

export const load: LayoutServerLoad = async () => {
	return { config: loadConfig() };
};
