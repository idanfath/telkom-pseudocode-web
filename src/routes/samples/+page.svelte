<script lang="ts">
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Samples · Telkom Pseudocode</title>
	<meta name="description" content="Example Telkom University pseudocode programs: input, control flow, arrays, structs, procedures, recursion and linked lists. Open any of them in the editor and run it." />
</svelte:head>

<div class="wrap">
	<header class="intro">
		<h1>Samples</h1>
		<p>Small, complete programs that pass the checker. Open one, run it, then edit a copy.</p>
	</header>

	<ol class="grid">
		{#each data.samples as s (s.id)}
			<li class="card" id={s.id}>
				<div class="meta">
					<h2>{s.title}</h2>
					<p>{s.summary}</p>
					<p class="facts">
						<span>{s.lines} lines</span>
						{#if s.asks}<span class="asks">asks for input</span>{/if}
					</p>
				</div>
				<pre class="code"><code>{@html s.html}</code></pre>
				<a class="open" href="/editor#sample={s.id}">Open in editor <span aria-hidden="true">→</span></a>
			</li>
		{/each}
	</ol>
</div>

<style>
	.wrap {
		max-width: 1180px;
		margin: 0 auto;
		padding: 32px 16px 64px;
	}
	.intro h1 {
		margin: 0 0 6px;
	}
	.intro p {
		margin: 0 0 24px;
		color: var(--muted);
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
		gap: 16px;
	}
	.card {
		display: flex;
		flex-direction: column;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 10px;
		overflow: hidden;
	}
	.meta {
		padding: 14px 16px 10px;
	}
	h2 {
		margin: 0 0 4px;
		font-size: 18px;
	}
	.meta p {
		margin: 0;
		color: var(--muted);
		font-size: 14px;
	}
	.facts {
		display: flex;
		gap: 10px;
		margin-top: 8px !important;
		font-size: 12px !important;
	}
	.asks {
		color: var(--accent);
	}
	.code {
		margin: 0;
		flex: 1;
		max-height: 260px;
		overflow: hidden;
		padding: 10px 16px;
		background: var(--code-bg);
		border-top: 1px solid var(--line);
		font-family: var(--font-mono);
		font-size: 12.5px;
		line-height: 1.5;
		mask-image: linear-gradient(to bottom, #000 75%, transparent);
	}
	.open {
		padding: 10px 16px;
		border-top: 1px solid var(--line);
		font-weight: 600;
		text-decoration: none;
	}
	.open:hover {
		background: var(--code-active);
	}
</style>
