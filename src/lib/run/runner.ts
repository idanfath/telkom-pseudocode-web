// Starting runs from the page. run-protocol.js in the core does the talking; this file only
// knows how to start its worker in a browser.
import { runOnceWith, startRunWith, tokenize } from 'telkom-pseudocode';
import type { RunHandlers, RunOptions, RunResult, Spawn } from 'telkom-pseudocode';
import RunWorker from './worker?worker';

/** The spawn function run-protocol.js expects, on a Web Worker. */
export const spawn: Spawn = (data, events) => {
	const w = new RunWorker();
	w.onmessage = (e) => events.message(e.data);
	w.onerror = (e) => {
		e.preventDefault();
		events.failure('Interpreter crash: ' + (e.message || 'the worker failed'));
	};
	w.onmessageerror = () => events.failure('Interpreter crash: a message could not be read');
	w.postMessage(data);
	return { terminate: () => w.terminate() };
};

/**
 * Whether input() can wait for typed lines. That needs SharedArrayBuffer, which a browser
 * only gives a cross-origin isolated page. Without it, all input is given before the run.
 */
export const canInteract = (): boolean =>
	typeof SharedArrayBuffer !== 'undefined' && globalThis.crossOriginIsolated === true;

/** Interactive run: output line by line, input asked for when the program needs it. */
export const startRun = (text: string, handlers: RunHandlers, opts?: RunOptions) =>
	startRunWith(spawn, text, handlers, opts);

/** Run with all input given up front. */
export const runOnce = (text: string, input = '', opts?: RunOptions): Promise<RunResult> =>
	runOnceWith(spawn, text, input, opts);

/** Whether the program calls input() as code (not inside a comment or string). */
export const callsInput = (text: string): boolean =>
	tokenize(text).lines.some((l) => l.some((t) => t.kind === 'keyword' && t.text === 'input'));
