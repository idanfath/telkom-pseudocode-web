import { describe, it, expect } from 'vitest';
import { decodeShare, encodeShare, parseHash } from './share';

describe('share links', () => {
	it.each([
		['plain code', 'program halo\nkamus\nalgoritma\noutput "Halo"\nendprogram'],
		['unicode', 'program halo\n{ Selamat pagi 😊 日本語 }\nendprogram'],
		['reserved characters', 'a+b & c=d # e'],
		['newlines and CRLF', 'line one\nline two\r\nline three\r'],
		['50 KB program', 'x'.repeat(50 * 1024)],
	])('round trips %s', (_name, code) => {
		const hash = encodeShare(code);
		expect(parseHash(hash)).toEqual({ kind: 'code', code });
		expect(new URL(`https://x.test/editor${hash}`).hash).toBe(hash);
	});

	it.each(['', '#'])('treats %j as no hash', (hash) => expect(parseHash(hash)).toBeNull());
	it('parses sample links', () => expect(parseHash('#sample=hello')).toEqual({ kind: 'sample', id: 'hello' }));
	it.each(['#code=', '#code=garbage'])('marks damaged code links: %s', (hash) => expect(parseHash(hash)).toEqual({ kind: 'bad' }));
	it('ignores unrelated hashes', () => expect(parseHash('#foo=1')).toBeNull());
	it('returns null for garbage share data', () => expect(decodeShare('garbage')).toBeNull());
});
