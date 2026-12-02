// Highlighted, read-only code as an HTML string: works while prerendering (no DOM), so
// pages like /samples ship coloured code without loading the editor.
import { highlightCode } from '@lezer/highlight';
import { pseudoHighlighter, pseudoLanguage } from './language';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlightToHtml(code: string): string {
	let html = '';
	highlightCode(
		code,
		pseudoLanguage.parser.parse(code),
		pseudoHighlighter,
		(text, classes) => (html += classes ? `<span class="${classes}">${escape(text)}</span>` : escape(text)),
		() => (html += '\n')
	);
	return html;
}
