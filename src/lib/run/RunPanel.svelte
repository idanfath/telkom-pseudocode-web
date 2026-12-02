<script lang="ts">
	// The run panel: a terminal driven by the core's RunSession. Output appears as the program
	// prints it; when it calls input(), what is typed here goes to it. Ctrl+C or Stop ends it.
	//
	// On a page that is not cross-origin isolated input() cannot wait for typing, so the panel
	// asks for all input before the run instead (an "Input" box above the terminal).
	import { onMount } from 'svelte';
	import type { Terminal } from '@xterm/xterm';
	import type { FitAddon } from '@xterm/addon-fit';
	import '@xterm/xterm/css/xterm.css';
	import { RunSession } from 'telkom-pseudocode';
	import type { RunControl, RunHandlers, RunOptions, RunResult } from 'telkom-pseudocode';
	import { callsInput, canInteract, runOnce, startRun } from './runner';

	interface Props {
		/** the program as it stands, to know whether it will ask for input */
		code?: string;
		/** called when a run starts and ends */
		onStateChange?: (running: boolean) => void;
		/** the run ended; null when it was stopped */
		onEnd?: (result: RunResult | null) => void;
		/** a short line shown before anything has run */
		hint?: string;
		class?: string;
	}
	let { code = '', onStateChange, onEnd, hint = 'Press Run to start your program.', class: className = '' }: Props = $props();

	const CLEAR = '\x1b[2J\x1b[3J\x1b[H';

	let host: HTMLDivElement;
	let term: Terminal | undefined;
	let fit: FitAddon | undefined;
	let session: RunSession | null = null;

	let running = $state(false);
	let waiting = $state(false); // the program is blocked in input()
	let interactive = $state(true);
	const needsUpfront = $derived(!interactive && callsInput(code));
	let upfront = $state('');
	let line = $state('');
	let touch = $state(false);

	export function isRunning() {
		return running;
	}

	function setRunning(r: boolean) {
		if (running === r) return;
		running = r;
		if (!r) waiting = false;
		onStateChange?.(r);
	}

	/** Without isolation: the whole run happens with the input box's text, on a worker. */
	function startRunUpfront(text: string, handlers: RunHandlers, opts?: RunOptions): RunControl {
		let stopped = false;
		runOnce(text, upfront, opts).then((r) => {
			if (stopped) return;
			for (const l of r.output) handlers.onOutput(l);
			handlers.onDone(r);
		});
		return {
			sendLine() {},
			endInput() {},
			kill() {
				// runOnceWith keeps its worker; the step limit ends an endless one soon enough
				stopped = true;
				handlers.onDone(null);
			}
		};
	}

	/** Start the program; a running one is stopped first. */
	export function run(text: string) {
		if (!term) return;
		session?.kill();
		term.write(CLEAR);
		interactive = canInteract();
		const wantsInput = callsInput(text);
		const start = interactive ? startRun : startRunUpfront;
		const s: RunSession = new RunSession(text, (data) => term?.write(data), {
			startRun: (t, h, o) => {
				setRunning(true);
				const ctl = start(t, { ...h, onNeedInput: () => { waiting = true; h.onNeedInput(); } }, o);
				return { ...ctl, sendLine: (l: string) => { waiting = false; ctl.sendLine(l); } };
			},
			onEnd: (r) => {
				if (session !== s) return; // a newer run took over
				setRunning(false);
				onEnd?.(r);
			}
		});
		session = s;
		s.start();
		if (interactive && wantsInput && !touch) term.focus();
	}

	/** Stop the running program, as Ctrl+C does. */
	export function stop() {
		if (!session || !running) return;
		session.handleInput('\x03');
	}

	export function clear() {
		term?.write(CLEAR);
	}

	function sendLine(e: SubmitEvent) {
		e.preventDefault();
		if (!session || !running) return;
		session.handleInput(line + '\r');
		line = '';
	}

	function themeFromCss(): Record<string, string> {
		const css = getComputedStyle(host);
		const v = (name: string) => css.getPropertyValue(name).trim();
		return {
			background: v('--term-bg') || v('--code-bg'),
			foreground: v('--term-fg') || v('--code-fg'),
			cursor: v('--accent'),
			cursorAccent: v('--code-bg'),
			selectionBackground: v('--code-selection'),
			red: v('--danger'),
			brightRed: v('--danger')
		};
	}

	onMount(() => {
		touch = matchMedia('(pointer: coarse)').matches;
		interactive = canInteract();
		let cleanup = () => {};
		let gone = false;
		// xterm needs a browser, so it loads here and never during prerendering
		// the font first: xterm measures its cell size once, when it opens
		const font = document.fonts?.load('14px "Recursive Mono"').catch(() => {});
		Promise.all([import('@xterm/xterm'), import('@xterm/addon-fit'), font]).then(([x, f]) => {
			if (!gone) cleanup = mountTerminal(x.Terminal, f.FitAddon);
		});
		return () => {
			gone = true;
			cleanup();
		};
	});

	function mountTerminal(TerminalClass: typeof Terminal, FitClass: typeof FitAddon) {
		term = new TerminalClass({
			convertEol: false,
			cursorBlink: true,
			fontFamily: getComputedStyle(host).getPropertyValue('--font-mono') || 'monospace',
			fontSize: 14,
			lineHeight: 1.2,
			scrollback: 5000,
			theme: themeFromCss()
		});
		fit = new FitClass();
		term.loadAddon(fit);
		term.open(host);
		if (import.meta.env.DEV) Object.assign(host, { term }); // lets browser checks read the screen
		fit.fit();
		term.write(`\x1b[2m${hint}\x1b[0m\r\n`);
		// Ctrl+C copies when text is selected, and stops the program otherwise
		term.attachCustomKeyEventHandler((e) => {
			if (e.type === 'keydown' && (e.ctrlKey || e.metaKey) && e.key === 'c' && term?.hasSelection()) {
				navigator.clipboard?.writeText(term.getSelection());
				return false;
			}
			return true;
		});
		const data = term.onData((d) => session?.handleInput(d));
		const ro = new ResizeObserver(() => {
			try {
				fit?.fit();
			} catch {
				// hidden (zero size): nothing to fit
			}
		});
		ro.observe(host);
		// follow the site theme
		const scheme = matchMedia('(prefers-color-scheme: dark)');
		const retheme = () => term && (term.options.theme = themeFromCss());
		scheme.addEventListener('change', retheme);
		const themeObserver = new MutationObserver(retheme);
		themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		return () => {
			session?.kill();
			data.dispose();
			ro.disconnect();
			scheme.removeEventListener('change', retheme);
			themeObserver.disconnect();
			term?.dispose();
		};
	}
</script>

<div class="run {className}">
	{#if needsUpfront}
		<label class="upfront">
			<span>Input <small>(this browser can't pause for typing: give it all before running, one value per line)</small></span>
			<textarea bind:value={upfront} rows="3" spellcheck="false"></textarea>
		</label>
	{/if}
	<div class="term" bind:this={host}></div>
	{#if touch && interactive && running}
		<form class="line" onsubmit={sendLine}>
			<input
				bind:value={line}
				placeholder={waiting ? 'Type input, then Enter' : 'Program is running…'}
				aria-label="Program input"
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
				enterkeyhint="send"
			/>
			<button type="submit">Send</button>
		</form>
	{/if}
</div>

<style>
	.run {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		background: var(--term-bg, var(--code-bg));
	}
	.term {
		flex: 1;
		min-height: 0;
		padding: 8px 0 0 10px;
		overflow: hidden;
	}
	.upfront {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 8px 10px;
		border-bottom: 1px solid var(--line);
		font-size: 13px;
	}
	.upfront small {
		color: var(--muted);
	}
	.upfront textarea {
		font-family: var(--font-mono);
		font-size: 13px;
		background: var(--surface);
		color: var(--fg);
		border: 1px solid var(--line);
		border-radius: 4px;
		padding: 4px 6px;
		resize: vertical;
	}
	.line {
		display: flex;
		gap: 6px;
		padding: 6px;
		border-top: 1px solid var(--line);
	}
	.line input {
		flex: 1;
		min-width: 0;
		font-family: var(--font-mono);
		font-size: 16px; /* no zoom on iOS focus */
		background: var(--surface);
		color: var(--fg);
		border: 1px solid var(--line);
		border-radius: 4px;
		padding: 6px 8px;
	}
	.line button {
		font: inherit;
	}
	.run :global(.xterm-viewport) {
		background: transparent !important;
	}
</style>
