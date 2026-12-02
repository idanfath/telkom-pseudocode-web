<script lang="ts">
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Samples · Telkom Pseudocode</title>
	<meta name="description" content="Example Telkom University pseudocode programs, from a first greeting to linked lists. Open any of them in the editor and run it." />
	<meta property="og:title" content="Samples · Telkom Pseudocode" />
	<meta property="og:description" content="Example pseudocode programs, from a first greeting to linked lists." />
</svelte:head>

<div class="wrap">
	<header class="intro">
		<h1>Samples</h1>
		<p>
			Complete programs that pass the checker, in roughly the order the course teaches them. Open one in the editor to run
			it, then choose <em>Edit a copy</em> to change it.
		</p>
	</header>

	<ol class="list">
		{#each data.samples as s (s.id)}
			<li id={s.id}>
				<div class="about">
					<h2>{s.title}</h2>
					<p>{s.summary}</p>
					{#if s.asks}<p class="asks">Asks you for input when it runs.</p>{/if}
					<a class="btn" href="/editor#sample={s.id}">Open in the editor</a>
				</div>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex (a scrollable box must take focus to scroll by keyboard) -->
				<pre class="code" tabindex="0" role="region" aria-label="{s.title} program, {s.lines} lines"><code>{@html s.html}</code></pre>
			</li>
		{/each}
	</ol>
</div>

<style>
	.wrap {
		max-width: 1100px;
		margin: 0 auto;
		padding: 40px 16px 72px;
	}
	.intro {
		max-width: 40rem;
		margin-bottom: 32px;
	}
	h1 {
		margin: 0 0 8px;
		font-size: 34px;
	}
	.intro p {
		margin: 0;
		color: var(--pencil);
		font-size: 17px;
	}
	.list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--rule-strong);
	}
	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.7fr);
		gap: 32px;
		padding: 28px 0;
		border-bottom: 1px solid var(--rule);
		scroll-margin-top: 16px;
	}
	h2 {
		font-size: 21px;
		margin: 0 0 6px;
	}
	.about p {
		margin: 0 0 12px;
		color: var(--pencil);
		max-width: 30rem;
	}
	.about .asks {
		color: var(--ink);
		font-size: 14px;
	}
	.asks::before {
		content: '';
		display: inline-block;
		width: 7px;
		height: 7px;
		margin-right: 8px;
		border-radius: 50%;
		background: var(--red);
		vertical-align: 0.1em;
	}
	.code {
		margin: 0;
		max-height: 340px;
		overflow: auto;
		padding: 14px 18px;
		background: var(--code-bg);
		border: 1px solid var(--rule);
		border-radius: 6px;
		font-size: 13px;
		line-height: 1.6;
	}
	@media (max-width: 760px) {
		li {
			grid-template-columns: 1fr;
			gap: 14px;
		}
		.code {
			max-height: 260px;
		}
	}
</style>
