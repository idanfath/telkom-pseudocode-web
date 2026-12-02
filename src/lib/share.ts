// Shared code lives in the link itself: compressed into the URL hash, so it never reaches a
// server (the hash is not sent) and needs none.
// lz-string is UMD CommonJS: only its default export works both in the browser and when prerendering
import LZString from 'lz-string';
const { compressToEncodedURIComponent, decompressFromEncodedURIComponent } = LZString;

/** Past this many characters some chat apps and browsers cut a link short. */
export const LONG_LINK = 8000;

export type HashView = { kind: 'code'; code: string } | { kind: 'sample'; id: string } | { kind: 'bad' } | null;

/** The hash for a link that opens this code: '#code=...'. */
export const encodeShare = (code: string): string => '#code=' + compressToEncodedURIComponent(code);

/** What a hash asks the editor to show: shared code, a sample, nothing, or a broken link. */
export function parseHash(hash: string): HashView {
	const h = hash.replace(/^#/, '');
	if (!h) return null;
	const params = new URLSearchParams(h);
	const sample = params.get('sample');
	if (sample) return { kind: 'sample', id: sample };
	// read the raw value: URLSearchParams would turn the '+' of lz-string's alphabet into spaces
	const m = /(?:^|&)code=([^&]*)/.exec(h);
	if (!m) return null;
	const code = decodeShare(m[1]);
	return code === null ? { kind: 'bad' } : { kind: 'code', code };
}

/** The code in a '#code=' value, or null when the link is damaged. */
export function decodeShare(value: string): string | null {
	if (!value) return null;
	try {
		const code = decompressFromEncodedURIComponent(value);
		return typeof code === 'string' && code.length > 0 ? code : null;
	} catch {
		return null;
	}
}
