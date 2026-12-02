import { afterEach, describe, it, expect, vi } from 'vitest';
import { fileNameFor, loadCode, saveCode } from './storage';

const memoryStorage = () => {
	const values = new Map<string, string>();
	return {
		getItem: (key: string) => values.get(key) ?? null,
		setItem: (key: string, value: string) => { values.set(key, value); },
	};
};

afterEach(() => vi.unstubAllGlobals());

describe('code storage', () => {
	it('loads and saves code with local storage', () => {
		vi.stubGlobal('localStorage', memoryStorage());
		expect(loadCode()).toBeNull();
		expect(saveCode('program test')).toBe(true);
		expect(loadCode()).toBe('program test');
	});

	it('handles storage methods that throw', () => {
		vi.stubGlobal('localStorage', {
			getItem() { throw new Error('blocked'); },
			setItem() { throw new Error('blocked'); },
		});
		expect(() => loadCode()).not.toThrow();
		expect(loadCode()).toBeNull();
		expect(() => saveCode('x')).not.toThrow();
		expect(saveCode('x')).toBe(false);
	});
});

describe('fileNameFor', () => {
	it('uses the program name', () => expect(fileNameFor('program halo\n...')).toBe('halo.pseudo'));
	it('skips blank lines and comments', () => expect(fileNameFor('\n{ comment }\n\nprogram halo\n')).toBe('halo.pseudo'));
	it('accepts uppercase PROGRAM', () => expect(fileNameFor('PROGRAM Abc\n')).toBe('Abc.pseudo'));
	it('uses the default when there is no program line', () => expect(fileNameFor('output "hello"')).toBe('program.pseudo'));
});
