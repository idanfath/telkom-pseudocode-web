<script lang="ts">
	// Unknown pages (the static 404.html) and anything that fails to load, reported the way
	// the checker reports a problem.
	import { page } from '$app/state';
	const missing = $derived(page.status === 404);
	const path = $derived(page.url.pathname);
</script>

<svelte:head>
	<title>{missing ? 'Page not found' : 'Something went wrong'} · Telkom Pseudocode</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="paper-grid band">
	<div class="wrap">
		<p class="status">{page.status}</p>
		{#if missing}
			<pre class="diag" aria-hidden="true"><span class="tok-keyword">output</span><span class="tok-punct">(</span><span class="bad">{path}</span><span class="tok-punct">)</span>
<span class="squiggle">{' '.repeat(7)}{'~'.repeat(Math.min(Math.max(path.length, 1), 40))}</span></pre>
			<h1>Undeclared page '{path}'</h1>
			<p>There is no page at this address. It may have moved, or the link has a typo.</p>
		{:else}
			<h1>Something went wrong</h1>
			<p>{page.error?.message ?? 'The page could not be shown.'} Reloading usually fixes it.</p>
		{/if}
		<p class="actions">
			<a class="btn btn-run" href="/editor">Open the editor</a>
			<a class="btn" href="/">Home</a>
		</p>
	</div>
</div>

<style>
	.band {
		min-height: calc(100dvh - var(--header-h));
	}
	.wrap {
		max-width: 720px;
		margin: 0 auto;
		padding: 72px 16px;
	}
	.status {
		font-family: var(--font-hand);
		font-size: 20px;
		color: var(--red);
		margin: 0 0 12px;
	}
	.diag {
		margin: 0 0 20px;
		padding: 12px 16px;
		background: var(--code-bg);
		border: 1px solid var(--rule);
		border-radius: 6px;
		font-size: 15px;
		line-height: 1.3;
		overflow: hidden;
	}
	.bad {
		color: var(--ink);
	}
	.squiggle {
		color: var(--danger);
	}
	h1 {
		font-family: var(--font-mono);
		font-size: clamp(22px, 4vw, 30px);
		word-break: break-word;
		margin: 0 0 10px;
	}
	p {
		color: var(--pencil);
		font-size: 17px;
	}
	.actions {
		display: flex;
		gap: 10px;
		margin-top: 24px;
	}
</style>
