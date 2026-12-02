<script lang="ts">
	// Landing: what this is, and a sheet of squared paper with a program you can run on it.
	import Editor from '#lib/editor/Editor.svelte';
	import RunPanel from '#lib/run/RunPanel.svelte';
	import { getSample } from '#lib/samples/index.ts';
	import { fileNameFor } from '#lib/storage.ts';
	import { links } from '#lib/content/links.ts';

	let code = $state(getSample('hello')?.code ?? '');
	let running = $state(false);
	let panel: RunPanel | undefined = $state();
</script>

<svelte:head>
	<title>Telkom Pseudocode: write, check and run it in the browser</title>
	<meta name="description" content="Write, check and run Telkom University pseudocode in your browser. Errors show as you type, input() waits for you, and nothing needs installing." />
	<meta property="og:title" content="Telkom Pseudocode" />
	<meta property="og:description" content="Write, check and run Telkom University pseudocode in your browser." />
</svelte:head>

<div class="paper-grid hero-band">
	<div class="wrap">
		<section class="hero">
			<h1>Write, check and run Telkom pseudocode in the browser.</h1>
			<p class="lead">
				Mistakes are underlined as you type, with the reason. Programs run right here, and <code>input()</code> waits for
				you to type. No install, no account, and your code stays in this browser.
			</p>
			<p class="cta">
				<a class="btn btn-run" href="/editor">Open the editor</a>
				<a class="btn" href="/samples">See the samples</a>
			</p>
		</section>

		<section class="sheet" aria-label="Try it here">
			<div class="bar">
				<span class="file">{fileNameFor(code)}</span>
				<span class="tip">Edit it, then run. Try a typo too.</span>
				{#if running}
					<button class="btn btn-stop" onclick={() => panel?.stop()}><span class="glyph" aria-hidden="true">■</span> Stop</button>
				{:else}
					<button class="btn btn-run" onclick={() => panel?.run(code)}><span class="glyph" aria-hidden="true">▶</span> Run</button>
				{/if}
			</div>
			<div class="panes">
				<div class="pane"><Editor bind:value={code} onRun={() => panel?.run(code)} label="Try-it editor" /></div>
				<div class="pane"><RunPanel bind:this={panel} {code} onStateChange={(r) => (running = r)} hint="Press Run, then type your name and Enter." /></div>
			</div>
		</section>
	</div>
</div>

<div class="wrap">
	<section class="elsewhere" aria-labelledby="elsewhere">
		<h2 id="elsewhere">The same checker, elsewhere</h2>
		<div class="ways">
			<div>
				<h3>VS Code</h3>
				<p>Live checking, completion, rename and a Run button in your editor.</p>
				<a href={links.releases}>Get the extension (.vsix)</a>
			</div>
			<div>
				<h3>Terminal</h3>
				<p>Check and run files with <code>tpseudo</code>, with or without Node.</p>
				<code class="cmd">npx telkom-pseudocode halo.pseudo</code>
			</div>
			<div>
				<h3>Source</h3>
				<p>MIT licensed. Found a program it reads wrong? Report it.</p>
				<a href={links.github}>idanfath/telkom-pseudocode</a>
			</div>
		</div>
	</section>
</div>

<style>
	.wrap {
		max-width: 1180px;
		margin: 0 auto;
		padding: 0 16px;
	}
	.hero-band {
		border-bottom: 1px solid var(--rule);
		padding: 48px 0 72px;
	}
	.hero {
		max-width: 46rem;
	}
	/* set on the paper's lines: 24px squares */
	h1 {
		font-family: var(--font-hand);
		font-weight: 620;
		font-size: clamp(30px, 4.6vw, 46px);
		line-height: 1.25;
		letter-spacing: -0.02em;
		margin: 0 0 24px;
		text-wrap: balance;
	}
	.lead {
		font-size: 18px;
		line-height: 1.6;
		color: var(--pencil);
		max-width: 38rem;
		margin: 0 0 24px;
	}
	.lead code {
		color: var(--ink);
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin: 0;
	}
	.cta .btn {
		font-size: 15px;
		padding: 10px 18px;
	}
	.sheet {
		margin-top: 48px;
		background: var(--surface);
		border: 1px solid var(--rule-strong);
		border-radius: 8px;
		box-shadow: var(--shadow);
		overflow: hidden;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 10px 8px 14px;
		border-bottom: 1px solid var(--rule);
	}
	.file {
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 600;
	}
	.tip {
		color: var(--pencil);
		font-size: 13px;
		margin-right: auto;
	}
	.panes {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		height: 384px;
	}
	.pane {
		min-height: 0;
		background: var(--code-bg);
	}
	.pane + .pane {
		border-left: 1px solid var(--rule);
	}
	.elsewhere {
		padding: 48px 0 72px;
	}
	.elsewhere h2 {
		font-size: 20px;
		margin: 0 0 20px;
	}
	.ways {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	.ways > div {
		padding: 0 24px;
		border-left: 1px solid var(--rule);
	}
	.ways > div:first-child {
		padding-left: 0;
		border-left: 0;
	}
	.ways h3 {
		font-size: 16px;
		margin: 0 0 6px;
	}
	.ways p {
		margin: 0 0 10px;
		color: var(--pencil);
		font-size: 15px;
	}
	.cmd {
		font-size: 13px;
		word-break: break-all;
	}
	@media (max-width: 800px) {
		.hero-band {
			padding: 32px 0 48px;
		}
		.tip {
			display: none;
		}
		.file {
			margin-right: auto;
		}
		.panes {
			grid-template-columns: 1fr;
			height: auto;
		}
		.pane {
			height: 264px;
		}
		.pane + .pane {
			border-left: 0;
			border-top: 1px solid var(--rule);
		}
		.ways {
			grid-template-columns: 1fr;
			gap: 24px;
		}
		.ways > div {
			padding: 0;
			border-left: 0;
		}
	}
</style>
