<script lang="ts">
	import { links } from '#lib/content/links.ts';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>About · Telkom Pseudocode</title>
	<meta property="og:title" content="About · Telkom Pseudocode" />
	<meta name="description" content="About the Telkom Pseudocode online editor: what runs where, credits, versions and the changelog." />
</svelte:head>

<div class="wrap">
	<h1>About</h1>

	<section>
		<p>
			An online editor for the pseudocode taught at Telkom University. It checks your program as you type and runs it
			right in this page: nothing is sent anywhere, there is no account and no server. Your code stays in this browser
			until you download it or share a link.
		</p>
		<p>
			The checker and runner are <a href={links.github}>telkom-pseudocode</a>, the same ones behind the VS Code extension
			and the <code>tpseudo</code> command line, so a program behaves the same in all three. Found a program it gets wrong?
			<a href={links.issues}>Open an issue</a>.
		</p>
	</section>

	<dl class="versions">
		<div><dt>Checker and runner</dt><dd><a href={links.npm}>telkom-pseudocode {data.coreVersion}</a></dd></div>
		<div><dt>This site</dt><dd><a href={links.site}>{data.siteVersion}</a></dd></div>
		<div><dt>License</dt><dd>MIT</dd></div>
	</dl>

	<section>
		<h2>Credits</h2>
		<p>
			Made by <a href="https://github.com/idanfath">idanfath</a>. Built with <a href="https://svelte.dev">SvelteKit</a>,
			<a href="https://codemirror.net">CodeMirror</a>, <a href="https://xtermjs.org">xterm.js</a> and
			<a href="https://github.com/pieroxy/lz-string">lz-string</a>. Not an official Telkom University project.
		</p>
	</section>

	<section class="changelog">
		<h2>Changelog</h2>
		<p class="note">What changed in the checker and runner, release by release.</p>
		{@html data.changelog}
	</section>
</div>

<style>
	.wrap {
		max-width: 720px;
		margin: 0 auto;
		padding: 40px 16px 72px;
		line-height: 1.65;
	}
	h1 {
		font-size: 34px;
	}
	h1 {
		margin: 0 0 12px;
	}
	section > p:first-child {
		font-size: 18px;
	}
	h2 {
		margin: 40px 0 8px;
	}
	.versions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 12px;
		margin: 24px 0;
	}
	.versions div {
		padding: 2px 0 2px 14px;
		border-left: 2px solid var(--red);
	}
	dt {
		font-size: 12px;
		color: var(--muted);
	}
	dd {
		margin: 2px 0 0;
		font-weight: 600;
	}
	.note {
		color: var(--muted);
		margin-top: 0;
	}
	code,
	.changelog :global(code) {
		font-family: var(--font-mono);
		font-size: 0.9em;
		background: var(--code-active);
		padding: 0.05em 0.3em;
		border-radius: 3px;
	}
	.changelog {
		overflow-wrap: anywhere; /* runs like a/b/c with no break, on a phone */
	}
	.changelog :global(h3) {
		margin: 32px 0 4px;
		padding-top: 16px;
		border-top: 1px solid var(--rule);
		font-family: var(--font-mono);
	}
	.changelog :global(ul) {
		padding-left: 1.2em;
	}
	.changelog :global(li) {
		margin: 4px 0;
	}
</style>
