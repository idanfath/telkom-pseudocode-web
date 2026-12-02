import { fileURLToPath } from 'node:url';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Connect, type Plugin } from 'vite';

// Interactive input() blocks the run's Web Worker on a SharedArrayBuffer, which browsers only
// allow on a cross-origin isolated page. Production sets the same headers in static/_headers.
const isolation = {
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Embedder-Policy': 'require-corp'
};

// Vite's server.headers skips the pages SvelteKit renders, so set them on every response.
const setIsolation: Connect.NextHandleFunction = (_req, res, next) => {
	for (const [k, v] of Object.entries(isolation)) res.setHeader(k, v);
	next();
};
const crossOriginIsolation: Plugin = {
	name: 'cross-origin-isolation',
	configureServer: (server) => void server.middlewares.use(setIsolation),
	configurePreviewServer: (server) => void server.middlewares.use(setIsolation)
};

export default defineConfig({
	plugins: [
		crossOriginIsolation,
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Fully static: every page is prerendered, unknown paths get the 404 page.
			adapter: adapter({ fallback: '404.html' }),
			prerender: {
				// '/editor#sample=hello' and '#code=...' are editor state, not element ids
				handleMissingId: ({ id, message }) => {
					if (!/^(sample|code)=/.test(id)) throw new Error(message);
				}
			}
		})
	],
	// the run worker is an ES module, so it can share chunks with the page
	worker: { format: 'es' },
	resolve: {
		// RunSession's Node runner is never used here (the site passes its own startRun)
		alias: { worker_threads: fileURLToPath(new URL('./src/lib/run/no-worker-threads.ts', import.meta.url)) }
	}
});
