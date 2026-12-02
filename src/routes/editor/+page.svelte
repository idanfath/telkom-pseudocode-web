<script lang="ts">
	// The editor: code on the left, the run on the right (stacked on phones).
	// Your own code is saved in this browser as you type. A shared link or a sample opens
	// read-only above it, so it never replaces your work unless you choose "Edit a copy".
	import { onMount, tick } from 'svelte';
	import { replaceState } from '$app/navigation';
	import type { Diagnostic } from 'telkom-pseudocode';
	import Editor from '#lib/editor/Editor.svelte';
	import Problems from '#lib/editor/Problems.svelte';
	import RunPanel from '#lib/run/RunPanel.svelte';
	import { samples, getSample } from '#lib/samples/index.ts';
	import { encodeShare, parseHash, LONG_LINK } from '#lib/share.ts';
	import { fileNameFor, loadCode, saveCode } from '#lib/storage.ts';

	type View = { kind: 'own' } | { kind: 'shared'; label: string };

	const STARTER = getSample('hello')?.code ?? 'program halo\nkamus\nalgoritma\n  output("Halo")\nendprogram\n';

	let code = $state('');
	let view: View = $state({ kind: 'own' });
	let ready = $state(false);
	let diags: Diagnostic[] = $state([]);
	let running = $state(false);
	let problemsOpen = $state(true);
	let notice = $state(''); // a short message in the toolbar
	let noticeTone: 'ok' | 'warn' = $state('ok');
	let canSave = $state(true);

	let editor: Editor | undefined = $state();
	let panel: RunPanel;
	let fileInput: HTMLInputElement;
	let noticeTimer: ReturnType<typeof setTimeout> | undefined;

	const readonly = $derived(view.kind !== 'own');

	function say(msg: string, tone: 'ok' | 'warn' = 'ok', ms = 3500) {
		notice = msg;
		noticeTone = tone;
		clearTimeout(noticeTimer);
		noticeTimer = setTimeout(() => (notice = ''), ms);
	}

	/** Show what the address asks for: shared code, a sample, or your own code. */
	function applyHash() {
		if (view.kind === 'own' && ready) canSave = saveCode(code); // keep the last keystrokes
		const h = parseHash(location.hash);
		if (h?.kind === 'code') {
			view = { kind: 'shared', label: 'Shared code' };
			code = h.code;
		} else if (h?.kind === 'sample' && getSample(h.id)) {
			const s = getSample(h.id)!;
			view = { kind: 'shared', label: `Sample: ${s.title}` };
			code = s.code;
		} else {
			if (h) say('That link is damaged or incomplete, so your own code is shown.', 'warn', 6000);
			if (h) replaceState(location.pathname, {});
			view = { kind: 'own' };
			code = loadCode() ?? STARTER;
		}
		ready = true;
	}

	// autosave your own code shortly after typing stops
	$effect(() => {
		const c = code;
		if (!ready || view.kind !== 'own') return;
		const t = setTimeout(() => (canSave = saveCode(c)), 300);
		return () => clearTimeout(t);
	});

	function leaveShared() {
		replaceState(location.pathname, {});
	}

	/** Make the shared code or sample your own, replacing what is saved here. */
	function fork() {
		const saved = loadCode();
		if (saved && saved.trim() && saved !== code && saved !== STARTER) {
			if (!confirm('Editing a copy replaces the code saved in this browser. Download your code first if you want to keep it.\n\nReplace it?')) return;
		}
		leaveShared();
		view = { kind: 'own' };
		canSave = saveCode(code);
		say('This is your copy now. Changes are saved in this browser.');
		tick().then(() => editor?.focus());
	}

	function backToMine() {
		leaveShared();
		applyHash();
	}

	function run() {
		panel.run(code);
	}

	async function share() {
		const url = location.origin + location.pathname + encodeShare(code);
		const long = url.length > LONG_LINK;
		try {
			await navigator.clipboard.writeText(url);
			say(long ? 'Link copied. It is long: some apps may cut it short.' : 'Link copied. Anyone with it sees this code.', long ? 'warn' : 'ok', 5000);
		} catch {
			prompt('Copy this link:', url);
		}
	}

	function download() {
		const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = fileNameFor(code);
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	}

	async function openFile(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		if (file.size > 1_000_000) {
			say('That file is over 1 MB; it does not look like a program.', 'warn');
			return;
		}
		const text = (await file.text()).replace(/^﻿/, '');
		const mine = view.kind === 'own' ? code : loadCode();
		if (mine && mine.trim() && mine !== text && mine !== STARTER) {
			if (!confirm(`Open ${file.name}? It replaces the code saved in this browser.`)) return;
		}
		leaveShared();
		view = { kind: 'own' };
		code = text;
		canSave = saveCode(text);
		say(`Opened ${file.name}.`);
	}

	// ---------- the samples menu: a button that opens a list, below it ----------
	let samplesBtn = $state<HTMLButtonElement>();
	let samplesMenu = $state<HTMLDivElement>();

	function placeSamples(e: ToggleEvent) {
		if (e.newState !== 'open' || !samplesBtn || !samplesMenu) return;
		const r = samplesBtn.getBoundingClientRect();
		samplesMenu.style.top = `${r.bottom + 6}px`;
		samplesMenu.style.left = `${Math.max(12, Math.min(r.left, innerWidth - samplesMenu.offsetWidth - 12))}px`;
		samplesMenu.querySelector<HTMLButtonElement>('button')?.focus();
	}

	function samplesKeys(e: KeyboardEvent) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		const items = [...samplesMenu!.querySelectorAll<HTMLButtonElement>('button')];
		const at = items.indexOf(document.activeElement as HTMLButtonElement);
		const next = e.key === 'ArrowDown' ? at + 1 : at - 1;
		items[(next + items.length) % items.length]?.focus();
	}

	function pickSample(id: string) {
		samplesMenu?.hidePopover();
		location.hash = 'sample=' + id;
	}

	function onKey(e: KeyboardEvent) {
		const mod = e.ctrlKey || e.metaKey;
		if ((mod && e.key === 'Enter') || (mod && e.key === 'F5')) {
			e.preventDefault();
			e.stopPropagation();
			run();
		} else if (mod && e.key.toLowerCase() === 's' && !e.shiftKey && !e.altKey) {
			e.preventDefault();
			if (view.kind === 'own') say(canSave ? 'Saved in this browser. Use Download for a file.' : 'This browser is not keeping data for this site.', canSave ? 'ok' : 'warn');
			else say('This is not your code yet: choose "Edit a copy" to keep it.', 'warn');
		}
	}

	onMount(() => {
		applyHash();
		window.addEventListener('hashchange', applyHash);
		return () => window.removeEventListener('hashchange', applyHash);
	});
</script>

<svelte:head>
	<title>Editor · Telkom Pseudocode</title>
	<meta name="description" content="Write, check and run Telkom University pseudocode in the browser." />
</svelte:head>

<svelte:window onkeydowncapture={onKey} />

<div class="page">
	<div class="toolbar" role="toolbar" aria-label="Editor">
		{#if running}
			<button class="btn btn-stop" onclick={() => panel.stop()} title="Stop the program (Ctrl+C in the run panel)">
				<span class="glyph" aria-hidden="true">■</span> Stop
			</button>
		{:else}
			<button class="btn btn-run" onclick={run} disabled={!ready} title="Run (Ctrl+Enter)">
				<span class="glyph" aria-hidden="true">▶</span> Run
			</button>
		{/if}
		<span class="sep" aria-hidden="true"></span>
		<button class="btn" bind:this={samplesBtn} popovertarget="samples-menu" title="Open an example program">
			Samples <span class="caret" aria-hidden="true"></span>
		</button>
		<div id="samples-menu" class="menu" role="dialog" aria-label="Samples" tabindex="-1" popover bind:this={samplesMenu} ontoggle={placeSamples} onkeydown={samplesKeys}>
			<p class="menu-note">Example programs. One opens read-only, and your own code stays saved.</p>
			<ul>
				{#each samples as s (s.id)}
					<li>
						<button onclick={() => pickSample(s.id)}>
							<span class="menu-title">{s.title}</span>
							<span class="menu-sum">{s.summary}</span>
						</button>
					</li>
				{/each}
			</ul>
		</div>
		<button class="btn" onclick={() => fileInput.click()} title="Open a .pseudo file from this device">Open</button>
		<input bind:this={fileInput} type="file" accept=".pseudo,.tpseudo,.txt,text/plain" onchange={openFile} hidden />
		<button class="btn" onclick={download} title="Save as {fileNameFor(code)}">Download</button>
		<button class="btn" onclick={share} disabled={!ready} title="Copy a link that opens this code">Share</button>
		<p class="notice {noticeTone}" role="status" aria-live="polite">{notice}</p>
		<button class="btn keys-toggle" popovertarget="keys" title="Keyboard shortcuts" aria-label="Keyboard shortcuts">?</button>
		<div id="keys" class="keys" popover>
			<h2>Keyboard</h2>
			<dl>
				<div><dt><kbd>Ctrl</kbd> <kbd>Enter</kbd></dt><dd>Run (also <kbd>Ctrl</kbd> <kbd>F5</kbd>)</dd></div>
				<div><dt><kbd>Ctrl</kbd> <kbd>C</kbd></dt><dd>Stop, in the run panel</dd></div>
				<div><dt><kbd>Ctrl</kbd> <kbd>Space</kbd></dt><dd>Suggest names and keywords</dd></div>
				<div><dt><kbd>F2</kbd></dt><dd>Rename everywhere</dd></div>
				<div><dt><kbd>F12</kbd></dt><dd>Go to the declaration (or <kbd>Ctrl</kbd>+click)</dd></div>
				<div><dt><kbd>Ctrl</kbd> <kbd>F</kbd></dt><dd>Find and replace</dd></div>
				<div><dt><kbd>Ctrl</kbd> <kbd>/</kbd></dt><dd>Comment lines in or out</dd></div>
				<div><dt><kbd>Ctrl</kbd> <kbd>Z</kbd></dt><dd>Undo</dd></div>
				<div><dt><kbd>Esc</kbd> <kbd>Tab</kbd></dt><dd>Leave the editor (Tab indents inside it)</dd></div>
			</dl>
			<p>On a Mac, <kbd>Cmd</kbd> instead of <kbd>Ctrl</kbd>.</p>
		</div>
	</div>

	{#if view.kind === 'shared'}
		<div class="banner" role="region" aria-label="Read-only code">
			<p><strong>{view.label}</strong>, read-only. Your own code is still saved.</p>
			<button class="btn btn-run" onclick={fork}>Edit a copy</button>
			<button class="btn" onclick={backToMine}>Back to my code</button>
		</div>
	{/if}

	<div class="work">
		<section class="code" aria-label="Code">
			<div class="editor-wrap">
				{#if ready}
					<Editor
						bind:this={editor}
						bind:value={code}
						{readonly}
						onDiagnostics={(d) => (diags = d)}
						onRun={run}
					/>
				{/if}
			</div>
			<Problems {diags} bind:open={problemsOpen} onPick={(d) => editor?.goto(d.line, d.col)} />
		</section>
		<section class="out" aria-label="Run">
			<RunPanel bind:this={panel} {code} onStateChange={(r) => (running = r)} />
		</section>
	</div>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		height: calc(100dvh - var(--header-h, 52px));
		min-height: 440px;
	}
	.toolbar {
		position: relative;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px;
		padding: 8px 12px;
		border-bottom: 1px solid var(--rule);
		background: var(--surface);
	}
	.sep {
		width: 1px;
		height: 22px;
		margin: 0 4px;
		background: var(--rule);
	}
	.caret {
		width: 0;
		height: 0;
		margin-left: 2px;
		border: 4px solid transparent;
		border-top: 5px solid currentColor;
		border-bottom: 0;
	}
	.menu {
		margin: 0;
		inset: auto;
		position: fixed;
		width: min(360px, calc(100vw - 24px));
		max-height: min(70dvh, 520px);
		overflow: auto;
		padding: 6px;
		border: 1px solid var(--rule-strong);
		border-radius: 8px;
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow);
	}
	.menu-note {
		margin: 4px 8px 8px;
		font-size: 13px;
		color: var(--pencil);
	}
	.menu ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.menu li button {
		display: grid;
		gap: 1px;
		width: 100%;
		padding: 7px 10px 7px 12px;
		border: 0;
		border-left: 3px solid transparent;
		border-radius: 4px;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.menu li button:hover,
	.menu li button:focus-visible {
		background: var(--red-soft);
		border-left-color: var(--red);
		outline: none;
	}
	.menu-title {
		font-weight: 620;
		font-size: 14px;
	}
	.menu-sum {
		font-size: 13px;
		color: var(--pencil);
	}
	.notice {
		margin: 0 4px 0 auto;
		font-size: 13px;
		color: var(--pencil);
		min-height: 1.2em;
		text-align: right;
	}
	.notice.warn {
		color: var(--warn);
	}
	.keys-toggle {
		width: 32px;
		justify-content: center;
		padding-inline: 0;
	}
	.keys {
		margin: 0;
		inset: auto;
		top: calc(var(--header-h) + 50px);
		right: 12px;
		left: auto;
		position: fixed;
		width: min(380px, calc(100vw - 24px));
		padding: 14px 16px;
		border: 1px solid var(--rule-strong);
		border-radius: 8px;
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow);
		font-size: 14px;
	}
	.keys h2 {
		font-size: 15px;
		margin: 0 0 8px;
	}
	.keys dl {
		margin: 0;
		display: grid;
		gap: 6px;
	}
	.keys dl div {
		display: grid;
		grid-template-columns: 9.5em 1fr;
		gap: 8px;
		align-items: baseline;
	}
	.keys dd {
		margin: 0;
		color: var(--pencil);
	}
	.keys p {
		margin: 10px 0 0;
		font-size: 13px;
		color: var(--pencil);
	}
	.banner {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px;
		padding: 8px 12px;
		background: var(--red-soft);
		border-bottom: 1px solid var(--rule);
		font-size: 14px;
	}
	.banner p {
		margin: 0 auto 0 0;
	}
	.work {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
	}
	.code {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-right: 1px solid var(--rule);
	}
	.editor-wrap {
		flex: 1;
		min-height: 0;
		background: var(--code-bg);
	}
	.out {
		min-height: 0;
	}

	@media (max-width: 800px) {
		.page {
			height: auto;
		}
		.work {
			display: flex;
			flex-direction: column;
		}
		.code {
			border-right: 0;
			border-bottom: 1px solid var(--rule);
		}
		.editor-wrap {
			height: 58dvh;
			min-height: 280px;
			flex: none;
		}
		.out {
			height: 42dvh;
			min-height: 220px;
		}
		.notice {
			order: 10;
			flex-basis: 100%;
			text-align: left;
			margin: 0;
		}
		.notice:empty {
			display: none;
		}
		.sep {
			display: none;
		}
	}
</style>
