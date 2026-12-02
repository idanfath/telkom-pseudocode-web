<script lang="ts">
	// Step 2 scaffold: proves runs on a Web Worker, with input() typed while the program waits.
	// The real editor replaces this page.
	import { onMount } from 'svelte';
	import type { Diagnostic, RunControl } from 'telkom-pseudocode';
	import Editor from '#lib/editor/Editor.svelte';
	let diags: Diagnostic[] = $state([]);

	let runner: typeof import('#lib/run/runner.ts') | null = $state(null);
	let text = $state(`program sapa
kamus
  nama : string
  n : integer
algoritma
  output("Siapa namamu?")
  input(nama)
  output("Berapa umurmu?")
  input(n)
  output("Halo", nama, "tahun depan", n + 1)
endprogram`);
	let out: string[] = $state([]);
	let waiting = $state(false);
	let line = $state('');
	let upfront = $state('');
	let run: RunControl | null = null;

	onMount(async () => {
		runner = await import('#lib/run/runner.ts');
	});

	function start() {
		if (!runner) return;
		run?.kill();
		out = [];
		if (!runner.canInteract()) {
			runner.runOnce(text, upfront).then((r) => {
				out = [...r.output, r.error ? `Runtime error at line ${r.error.line + 1}: ${r.error.msg}` : '--- done ---'];
			});
			return;
		}
		run = runner.startRun(text, {
			onOutput: (l) => (out = [...out, l]),
			onNeedInput: () => (waiting = true),
			onDone: (r) => {
				waiting = false;
				out = [...out, !r ? '--- stopped ---' : r.error ? `Runtime error at line ${r.error.line + 1}: ${r.error.msg}` : '--- done ---'];
			}
		});
	}
	function send(e: SubmitEvent) {
		e.preventDefault();
		if (!run || !waiting) return;
		out = [...out, '> ' + line];
		waiting = false;
		run.sendLine(line);
		line = '';
	}
</script>

<svelte:head><title>Editor · Telkom Pseudocode</title></svelte:head>

<h1>Editor</h1>
<p data-testid="isolation">isolated: {runner ? String(runner.canInteract()) : '…'}</p>
<div style="height: 360px; border: 1px solid var(--line)"><Editor bind:value={text} onDiagnostics={(d) => (diags = d)} onRun={start} /></div>
<ul data-testid="problems">{#each diags as d, i (i)}<li>{d.line + 1}:{d.col + 1} {d.msg}</li>{/each}</ul>
<p>
	<button onclick={start} disabled={!runner}>Run</button>
	<button onclick={() => run?.kill()}>Stop</button>
</p>
{#if runner && !runner.canInteract()}
	<label>Input (all of it, before running) <textarea bind:value={upfront} rows="3"></textarea></label>
{/if}
<pre data-testid="out">{out.join('\n')}</pre>
<form onsubmit={send}>
	<input bind:value={line} disabled={!waiting} placeholder={waiting ? 'type a line, Enter' : ''} />
</form>
