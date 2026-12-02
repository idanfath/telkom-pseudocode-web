<script lang="ts">
	// The editor: code on the left, the run on the right (stacked on phones).
	// Your own code is saved in this browser as you type. A shared link or a sample opens
	// read-only above it, so it never replaces your work unless you choose "Edit a copy".
	import { onMount, tick } from 'svelte';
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
			if (h) history.replaceState(history.state, '', location.pathname);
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
		history.replaceState(history.state, '', location.pathname);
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

	function pickSample(e: Event) {
		const select = e.currentTarget as HTMLSelectElement;
		const id = select.value;
		select.value = '';
		if (id) location.hash = 'sample=' + id;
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
		<div class="group">
			{#if running}
				<button class="primary stop" onclick={() => panel.stop()} title="Stop (Ctrl+C in the run panel)">
					<span class="icon" aria-hidden="true">■</span> Stop
				</button>
			{:else}
				<button class="primary" onclick={run} disabled={!ready} title="Run (Ctrl+Enter)">
					<span class="icon" aria-hidden="true">▶</span> Run
				</button>
			{/if}
		</div>
		<div class="group">
			<label class="select">
				<span class="sr">Samples</span>
				<select onchange={pickSample} aria-label="Open a sample">
					<option value="">Samples…</option>
					{#each samples as s (s.id)}
						<option value={s.id}>{s.title}</option>
					{/each}
				</select>
			</label>
			<button onclick={() => fileInput.click()} title="Open a .pseudo file">Open</button>
			<input bind:this={fileInput} type="file" accept=".pseudo,.tpseudo,.txt,text/plain" onchange={openFile} hidden />
			<button onclick={download} title="Download as {fileNameFor(code)}">Download</button>
			<button onclick={share} disabled={!ready} title="Copy a link to this code">Share</button>
		</div>
		<p class="notice {noticeTone}" role="status" aria-live="polite">{notice}</p>
	</div>

	{#if view.kind === 'shared'}
		<div class="banner" role="region" aria-label="Read-only code">
			<p><strong>{view.label}</strong> · read-only. Your own code is safe.</p>
			<div class="group">
				<button class="primary" onclick={fork}>Edit a copy</button>
				<button onclick={backToMine}>Back to my code</button>
			</div>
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
		min-height: 420px;
	}
	.toolbar {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px 12px;
		padding: 8px 12px;
		border-bottom: 1px solid var(--line);
		background: var(--surface);
	}
	.group {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}
	button,
	select {
		font: inherit;
		font-size: 14px;
		color: var(--fg);
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: 6px;
		padding: 5px 12px;
		cursor: pointer;
	}
	button:hover:not(:disabled),
	select:hover {
		border-color: var(--muted);
	}
	button:disabled {
		opacity: 0.5;
		cursor: default;
	}
	.primary {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-fg);
		font-weight: 600;
	}
	.primary:hover:not(:disabled) {
		border-color: var(--accent);
		filter: brightness(1.08);
	}
	.stop {
		background: var(--fg);
		border-color: var(--fg);
		color: var(--bg);
	}
	.icon {
		font-size: 11px;
		margin-right: 2px;
	}
	.notice {
		margin: 0 0 0 auto;
		font-size: 13px;
		color: var(--muted);
		min-height: 1.2em;
	}
	.notice.warn {
		color: var(--warn);
	}
	.banner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 8px;
		padding: 8px 12px;
		background: var(--code-match);
		border-bottom: 1px solid var(--line);
		font-size: 14px;
	}
	.banner p {
		margin: 0;
	}
	.work {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
	}
	.code {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-right: 1px solid var(--line);
	}
	.editor-wrap {
		flex: 1;
		min-height: 0;
		background: var(--code-bg);
	}
	.out {
		min-height: 0;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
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
			border-bottom: 1px solid var(--line);
		}
		.editor-wrap {
			height: 55dvh;
			flex: none;
		}
		.out {
			height: 45dvh;
		}
		.notice {
			flex-basis: 100%;
			margin: 0;
		}
	}
</style>
