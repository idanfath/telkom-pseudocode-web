<script lang="ts">
	// System, light or dark. The choice is kept in this browser; app.html applies it before
	// the first paint.
	import { onMount } from 'svelte';

	type Theme = 'system' | 'light' | 'dark';
	const ORDER: Theme[] = ['system', 'light', 'dark'];
	const LABEL: Record<Theme, string> = { system: 'Theme: system', light: 'Theme: light', dark: 'Theme: dark' };
	let theme: Theme = $state('system');

	onMount(() => {
		const t = document.documentElement.dataset.theme;
		theme = t === 'light' || t === 'dark' ? t : 'system';
	});

	function next() {
		theme = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
		const root = document.documentElement;
		if (theme === 'system') delete root.dataset.theme;
		else root.dataset.theme = theme;
		try {
			if (theme === 'system') localStorage.removeItem('tpseudo:theme');
			else localStorage.setItem('tpseudo:theme', theme);
		} catch {
			// not kept: the switch still works for this visit
		}
	}
</script>

<button class="switch" onclick={next} title="{LABEL[theme]} (click to change)" aria-label={LABEL[theme]}>
	<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
		{#if theme === 'light'}
			<circle cx="10" cy="10" r="4" fill="currentColor" />
			<g stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
				<path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" />
			</g>
		{:else if theme === 'dark'}
			<path d="M15.5 12.8A6.5 6.5 0 0 1 7.2 4.5a6.5 6.5 0 1 0 8.3 8.3Z" fill="currentColor" />
		{:else}
			<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="1.6" />
			<path d="M10 3a7 7 0 0 1 0 14Z" fill="currentColor" />
		{/if}
	</svg>
</button>

<style>
	.switch {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: var(--radius);
		border: 1px solid transparent;
		background: none;
		color: var(--pencil);
		cursor: pointer;
	}
	.switch:hover {
		color: var(--ink);
		border-color: var(--rule);
	}
</style>
