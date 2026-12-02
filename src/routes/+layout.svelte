<script lang="ts">
	import '../app.css';
	import '#lib/styles/editor.css';
	import favicon from '#lib/assets/favicon.svg';
	import ThemeSwitch from '#lib/ThemeSwitch.svelte';
	import { SITE_URL } from '#lib/content/links.ts';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const links = [
		{ href: '/editor', label: 'Editor' },
		{ href: '/samples', label: 'Samples' },
		{ href: '/about', label: 'About' }
	];
	const canonical = $derived(SITE_URL + (page.url.pathname === '/' ? '/' : page.url.pathname));
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Telkom Pseudocode" />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content="{SITE_URL}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>
<header class="site">
	<a class="brand" href="/" aria-label="Telkom Pseudocode, home">
		<img src={favicon} alt="" width="26" height="26" />
		<span>Telkom Pseudocode</span>
	</a>
	<nav aria-label="Site">
		{#each links as l (l.href)}
			<a href={l.href} aria-current={page.url.pathname === l.href ? 'page' : undefined}>{l.label}</a>
		{/each}
	</nav>
	<ThemeSwitch />
</header>

<main id="main">
	{@render children()}
</main>

<style>
	:global(:root) {
		--header-h: 52px;
	}
	.skip {
		position: absolute;
		left: 8px;
		top: -40px;
		z-index: 10;
		padding: 6px 10px;
		background: var(--surface);
		border-radius: var(--radius);
	}
	.skip:focus {
		top: 8px;
	}
	.site {
		position: relative;
		height: var(--header-h);
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 0 max(16px, env(safe-area-inset-left));
		border-bottom: 1px solid var(--rule);
		background: var(--surface);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 9px;
		color: var(--ink);
		text-decoration: none;
		font-weight: 760;
		letter-spacing: -0.01em;
	}
	.brand img {
		display: block;
		border-radius: 6px;
	}
	nav {
		display: flex;
		gap: 4px;
		margin-left: auto;
	}
	nav a {
		color: var(--pencil);
		text-decoration: none;
		padding: 6px 10px;
		border-radius: var(--radius);
		font-size: 15px;
	}
	nav a:hover {
		color: var(--ink);
	}
	nav a[aria-current='page'] {
		color: var(--ink);
		font-weight: 650;
		box-shadow: inset 0 -2px 0 var(--red);
		border-radius: 0;
	}
	@media (max-width: 520px) {
		.brand span {
			display: none;
		}
		nav {
			gap: 0;
		}
		nav a {
			padding: 6px 8px;
		}
	}
</style>
