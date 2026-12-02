<script lang="ts">
	// Landing: what this is, and a small editor you can run without going anywhere.
	import Editor from '#lib/editor/Editor.svelte';
	import RunPanel from '#lib/run/RunPanel.svelte';
	import { getSample } from '#lib/samples/index.ts';
	import { links } from '#lib/content/links.ts';

	let code = $state(getSample('hello')?.code ?? '');
	let running = $state(false);
	let panel: RunPanel | undefined = $state();
</script>

<svelte:head>
	<title>Telkom Pseudocode · write, check and run in the browser</title>
	<meta name="description" content="Write, check and run Telkom University pseudocode in your browser. Live error checking, a real runner with input(), share links. No install, no account." />
</svelte:head>

<div class="wrap">
	<section class="hero">
		<h1>Write, check and run Telkom University pseudocode in the browser.</h1>
		<p class="lead">
			Errors show up as you type. Programs run here, with <code>input()</code> waiting for you. Nothing to install, no
			account, and your code never leaves this browser.
		</p>
		<p class="cta">
			<a class="button primary" href="/editor">Open the editor</a>
			<a class="button" href="/samples">Browse samples</a>
		</p>
	</section>

	<section class="try" aria-label="Try it">
		<div class="bar">
			<span>Try it: edit, then run</span>
			{#if running}
				<button onclick={() => panel?.stop()}>■ Stop</button>
			{:else}
				<button class="primary" onclick={() => panel?.run(code)}>▶ Run</button>
			{/if}
		</div>
		<div class="panes">
			<div class="pane"><Editor bind:value={code} onRun={() => panel?.run(code)} label="Try-it editor" /></div>
			<div class="pane"><RunPanel bind:this={panel} {code} onStateChange={(r) => (running = r)} hint="Press Run, then type your name." /></div>
		</div>
	</section>

	<section class="more">
		<div>
			<h2>VS Code extension</h2>
			<p>The same checks, plus snippets, outline and a Run button, in VS Code.</p>
			<a href={links.releases}>Download the .vsix</a>
		</div>
		<div>
			<h2>Command line</h2>
			<p>Check and run files in any terminal with <code>tpseudo</code>.</p>
			<a href={links.npm}><code>npx telkom-pseudocode file.pseudo</code></a>
		</div>
		<div>
			<h2>Open source</h2>
			<p>The checker and runner are MIT licensed. Bugs and ideas welcome.</p>
			<a href={links.github}>GitHub</a>
		</div>
	</section>
</div>

<style>
	.wrap {
		max-width: 1180px;
		margin: 0 auto;
		padding: 40px 16px 64px;
	}
	.hero {
		max-width: 760px;
	}
	h1 {
		font-size: clamp(28px, 4.5vw, 44px);
		line-height: 1.1;
		margin: 0 0 16px;
	}
	.lead {
		font-size: 18px;
		color: var(--muted);
		line-height: 1.55;
		margin: 0 0 20px;
	}
	code {
		font-family: var(--font-mono);
		font-size: 0.92em;
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin: 0;
	}
	.button,
	button {
		display: inline-block;
		font: inherit;
		font-size: 15px;
		padding: 8px 16px;
		border-radius: 6px;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--fg);
		text-decoration: none;
		cursor: pointer;
	}
	.primary {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-fg);
		font-weight: 600;
	}
	.try {
		margin: 36px 0;
		border: 1px solid var(--line);
		border-radius: 10px;
		overflow: hidden;
		background: var(--surface);
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 8px 12px;
		border-bottom: 1px solid var(--line);
		font-size: 14px;
		color: var(--muted);
	}
	.bar button {
		font-size: 14px;
		padding: 4px 12px;
	}
	.panes {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		height: 360px;
	}
	.pane {
		min-height: 0;
		background: var(--code-bg);
	}
	.pane + .pane {
		border-left: 1px solid var(--line);
	}
	.more {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 16px;
	}
	.more h2 {
		font-size: 17px;
		margin: 0 0 4px;
	}
	.more p {
		margin: 0 0 6px;
		color: var(--muted);
	}
	@media (max-width: 800px) {
		.panes {
			grid-template-columns: 1fr;
			height: auto;
		}
		.pane {
			height: 280px;
		}
		.pane + .pane {
			border-left: 0;
			border-top: 1px solid var(--line);
		}
	}
</style>
