import { afterEach, describe, it, expect, vi } from 'vitest';

const mockState = vi.hoisted(() => ({ crashNext: false }));

vi.mock('./worker?worker', () => {
	const { Worker } = require('node:worker_threads');
	const path = require('node:path');
	return {
		default: class TestWorker {
			onmessage: ((event: { data: unknown }) => void) | null = null;
			onerror: ((event: { message: string; preventDefault(): void }) => void) | null = null;
			onmessageerror: (() => void) | null = null;
			worker: InstanceType<typeof Worker>;
			constructor() {
				if (mockState.crashNext) {
					mockState.crashNext = false;
					this.worker = new Worker('setImmediate(() => { throw new Error("forced crash"); });', { eval: true });
				} else {
					const protocolPath = path.resolve(process.cwd(), 'node_modules/telkom-pseudocode/lang/run-protocol.js');
					const script = `const { parentPort } = require('node:worker_threads'); parentPort.once('message', d => require(${JSON.stringify(protocolPath)}).serveRun(d, m => parentPort.postMessage(m)));`;
					this.worker = new Worker(script, { eval: true });
				}
				this.worker.on('message', (data: unknown) => this.onmessage?.({ data }));
				this.worker.on('error', (err: Error) => this.onerror?.({ message: err.message, preventDefault() {} }));
			}
			postMessage(data: unknown) { this.worker.postMessage(data); }
			terminate() { void this.worker.terminate(); }
		},
	};
});

import { canInteract, callsInput, runOnce, startRun } from './runner';

const prog = (decls: string, body: string) => `program t\nkamus${decls ? `\n${decls}` : ''}\nalgoritma\n${body}\nendprogram`;
afterEach(() => {
	mockState.crashNext = false;
	vi.unstubAllGlobals();
});

describe('runner', () => {
	it('streams interactive output and requests input', async () => {
		const events: string[] = [];
		let run: ReturnType<typeof startRun>;
		const done = new Promise<any>((resolve) => {
		run = startRun(prog('  s : string', '  output("Nama?")\n  input(s)\n  output("Halo " + s)'), {
				onOutput: (line) => events.push(`out ${line}`),
				onNeedInput: () => { events.push('need'); run.sendLine('Siti'); },
				onDone: resolve,
			});
		});
		const result = await done;
		expect(events).toEqual(['out Nama?', 'need', 'out Halo Siti']);
		expect(result.error).toBeNull();
	}, 10_000);

	it('kills an endless loop promptly and reports null', async () => {
		const done = new Promise((resolve) => {
			const run = startRun(prog('  n : integer', '  while true do\n    n = 1\n  endwhile'), { onOutput() {}, onNeedInput() {}, onDone: resolve }, { maxSteps: Infinity });
			setTimeout(() => run.kill(), 30);
		});
		expect(await done).toBeNull();
	}, 10_000);

	it('runs with input supplied up front', async () => {
		const result = await runOnce(prog('  n : integer', '  input(n)\n  output(n * 2)'), '21');
		expect(result.output).toEqual(['42']);
		expect(result.error).toBeNull();
	}, 10_000);

	it('reports a worker crash as an interpreter error', async () => {
		mockState.crashNext = true;
		const result = await runOnce(prog('', 'output "x"'));
		expect(result.error?.msg).toMatch(/^Interpreter crash/);
	}, 10_000);

	it('detects input keywords only in code', () => {
		expect(callsInput(prog('  x : string', '  input(x)'))).toBe(true);
		expect(callsInput(prog('', '{ input(x) }\noutput("input")'))).toBe(false);
	});

	it('requires cross-origin isolation for interactive input', () => {
		vi.stubGlobal('crossOriginIsolated', false);
		expect(canInteract()).toBe(false);
		vi.stubGlobal('crossOriginIsolated', true);
		expect(canInteract()).toBe(typeof SharedArrayBuffer !== 'undefined');
	});
});
