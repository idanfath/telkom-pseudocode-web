// The user's own code, kept in this browser. Storage can be missing or refuse writes (private
// windows, full quota, blocked site data); the editor then still works, it just won't remember.
const KEY = 'tpseudo:code';

export function loadCode(): string | null {
	try {
		return localStorage.getItem(KEY);
	} catch {
		return null;
	}
}

/** false when the browser would not keep it */
export function saveCode(code: string): boolean {
	try {
		localStorage.setItem(KEY, code);
		return true;
	} catch {
		return false;
	}
}

/** A file name for the code: the program's name, else 'program'. */
export function fileNameFor(code: string): string {
	const m = /^\s*program\s+([A-Za-z_]\w*)/im.exec(code);
	return (m ? m[1] : 'program') + '.pseudo';
}
