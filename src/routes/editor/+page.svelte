<script lang="ts">
	// Step 4 scaffold: editor + run panel. The full editor page replaces this.
	import type { Diagnostic } from 'telkom-pseudocode';
	import Editor from '#lib/editor/Editor.svelte';
	import RunPanel from '#lib/run/RunPanel.svelte';
	import { getSample } from '#lib/samples/index.ts';

	let text = $state(getSample('hello')?.code ?? '');
	let diags: Diagnostic[] = $state([]);
	let running = $state(false);
	let panel: RunPanel;
</script>

<svelte:head><title>Editor · Telkom Pseudocode</title></svelte:head>

<p>
	<button onclick={() => panel.run(text)}>Run</button>
	<button onclick={() => panel.stop()} disabled={!running}>Stop</button>
	<span data-testid="state">{running ? 'running' : 'idle'}</span>
</p>
<div style="display: grid; grid-template-columns: 1fr 1fr; height: 420px; gap: 8px">
	<Editor bind:value={text} onDiagnostics={(d) => (diags = d)} onRun={() => panel.run(text)} />
	<RunPanel bind:this={panel} code={text} onStateChange={(r) => (running = r)} />
</div>
<ul data-testid="problems">{#each diags as d, i (i)}<li>{d.line + 1}:{d.col + 1} {d.msg}</li>{/each}</ul>
