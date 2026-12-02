import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// Interactive input() blocks the run's Web Worker on a SharedArrayBuffer, which browsers only
// allow on a cross-origin isolated page. Production sets the same headers in static/_headers.
const isolation = {
	'Cross-Origin-Opener-Policy': 'same-origin',
	'Cross-Origin-Embedder-Policy': 'require-corp'
};

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Fully static: every page is prerendered, unknown paths get the 404 page.
			adapter: adapter({ fallback: '404.html' })
		})
	],
	server: { headers: isolation },
	preview: { headers: isolation }
});
