<script lang="ts">
	// The checker's findings under the editor; picking one puts the cursor there.
	import type { Diagnostic } from 'telkom-pseudocode';

	interface Props {
		diags: Diagnostic[];
		onPick: (d: Diagnostic) => void;
		open?: boolean;
	}
	let { diags, onPick, open = $bindable(true) }: Props = $props();

	const errors = $derived(diags.filter((d) => d.sev === 0).length);
	const warnings = $derived(diags.filter((d) => d.sev === 1).length);
	const sorted = $derived([...diags].sort((a, b) => a.sev - b.sev || a.line - b.line || a.col - b.col));
	const SEV = ['error', 'warning', 'info'];
</script>

<section class="problems" class:open aria-label="Problems">
	<button class="head" onclick={() => (open = !open)} aria-expanded={open}>
		<span class="title">Problems</span>
		{#if diags.length === 0}
			<span class="count ok">none</span>
		{:else}
			{#if errors}<span class="count error">{errors} error{errors === 1 ? '' : 's'}</span>{/if}
			{#if warnings}<span class="count warning">{warnings} warning{warnings === 1 ? '' : 's'}</span>{/if}
			{#if diags.length - errors - warnings}<span class="count info">{diags.length - errors - warnings} note{diags.length - errors - warnings === 1 ? '' : 's'}</span>{/if}
		{/if}
		<span class="chev" aria-hidden="true">{open ? '▾' : '▸'}</span>
	</button>
	{#if open && diags.length}
		<ul>
			{#each sorted as d, i (i)}
				<li>
					<button class="item {SEV[d.sev] ?? 'info'}" onclick={() => onPick(d)}>
						<span class="dot" aria-label={SEV[d.sev] ?? 'info'}></span>
						<span class="msg">{d.msg}</span>
						<span class="where">line {d.line + 1}, col {d.col + 1}</span>
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.problems {
		border-top: 1px solid var(--line);
		background: var(--surface);
		font-size: 13px;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	.problems.open {
		max-height: 34%;
	}
	button {
		font: inherit;
		color: inherit;
		background: none;
		border: 0;
		cursor: pointer;
		text-align: left;
	}
	.head {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 12px;
		width: 100%;
	}
	.title {
		font-weight: 600;
		letter-spacing: 0.02em;
	}
	.chev {
		margin-left: auto;
		color: var(--muted);
	}
	.count {
		font-size: 12px;
		padding: 0 6px;
		border-radius: 999px;
		border: 1px solid currentColor;
	}
	.count.ok {
		color: var(--ok);
	}
	.count.error,
	.error .dot {
		color: var(--danger);
	}
	.count.warning,
	.warning .dot {
		color: var(--warn);
	}
	.count.info,
	.info .dot {
		color: var(--muted);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0 0 6px;
		overflow: auto;
	}
	.item {
		display: grid;
		grid-template-columns: 10px 1fr auto;
		align-items: baseline;
		gap: 8px;
		width: 100%;
		padding: 3px 12px;
	}
	.item:hover,
	.item:focus-visible {
		background: var(--code-active);
	}
	.dot::before {
		content: '';
		display: inline-block;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: currentColor;
	}
	.where {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
</style>
