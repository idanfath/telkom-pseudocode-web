// The run's Web Worker. The first message describes the run; serveRun runs it and reports
// back (output lines, requests for input, the result). input() blocks this thread with
// Atomics.wait until the page hands over a line, so the interpreter stays synchronous.
import { serveRun } from 'telkom-pseudocode/lang/run-protocol';

self.addEventListener('message', (e: MessageEvent) => serveRun(e.data, (m) => self.postMessage(m)), { once: true });
