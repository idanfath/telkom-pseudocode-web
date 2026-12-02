<script lang="ts">
	import '../app.css';
	import '#lib/styles/editor.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const links = [
		{ href: '/editor', label: 'Editor' },
		{ href: '/samples', label: 'Samples' },
		{ href: '/about', label: 'About' }
	];
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header class="site">
	<a class="brand" href="/">Telkom Pseudocode</a>
	<nav>
		{#each links as l (l.href)}
			<a href={l.href} aria-current={page.url.pathname === l.href ? 'page' : undefined}>{l.label}</a>
		{/each}
	</nav>
</header>

<main>
	{@render children()}
</main>
