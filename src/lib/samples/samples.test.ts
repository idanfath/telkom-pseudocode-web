import { describe, it, expect } from 'vitest';
import { analyze, runProgram } from 'telkom-pseudocode';
import { samples, getSample } from './index';

describe('samples', () => {
	it('contains at least 6 samples with unique ids', () => {
		expect(samples.length).toBeGreaterThanOrEqual(6);
		const ids = samples.map((s) => s.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const sample of samples) {
			expect(getSample(sample.id)).toBe(sample);
		}
		expect(getSample('nonexistent')).toBeUndefined();
	});

	it.each(samples)('$id passes analyze and runProgram cleanly', (sample) => {
		const diagnostics = analyze(sample.code);
		expect(diagnostics.filter((d) => d.sev === 0)).toEqual([]);
		expect(diagnostics).toEqual([]);

		const result = runProgram(sample.code, sample.input ?? '');
		expect(result.staticErrors).toBeNull();
		expect(result.error).toBeNull();
		expect(result.leaks).toBe(0);
	});
});
