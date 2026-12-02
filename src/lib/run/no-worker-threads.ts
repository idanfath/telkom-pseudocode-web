// Stands in for Node's worker_threads in the browser bundle. The core's RunSession only
// loads its Node runner (which needs worker_threads) when no startRun is given, and this
// site always gives one, so nothing here is ever called.
export const isMainThread = true;
export const parentPort = null;
export const workerData = null;
export class Worker {
	constructor() {
		throw new Error('worker_threads is not available in the browser');
	}
}
