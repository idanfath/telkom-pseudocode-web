// Telkom pseudocode for CodeMirror. Highlighting uses the core's own lexer, line by line, so
// the editor colours words exactly as the checker reads them (wrong-case keywords, '<-').
import { StreamLanguage, LanguageSupport, indentService, indentUnit, getIndentUnit } from '@codemirror/language';
import type { StringStream } from '@codemirror/language';
import { tags as t, tagHighlighter } from '@lezer/highlight';
import { tokenizeLine, BASE_TYPES, UNIT_OPEN, UNIT_CLOSE, SECTION, MODES } from 'telkom-pseudocode/lang/lexer';
import type { Token } from 'telkom-pseudocode';

interface State {
	inComment: boolean; // a { comment } carries on to the next line
	toks: Token[]; // the current line's tokens, from the core lexer
	i: number;
}

const TYPE_WORDS = new Set([...BASE_TYPES, 'array', 'pointer', 'type', 'constant']);
const STRUCTURE = new Set([...UNIT_OPEN, ...UNIT_CLOSE, ...SECTION]);
const WORD_OPS = new Set(['div', 'mod', 'and', 'or', 'not']);
const MODE_WORDS = new Set(MODES);

const tokLen = (tok: Token) => (tok.badCase || tok.text).length;

/** The style name for one token; see tokenTable below. */
function styleOf(tok: Token, next: Token | undefined, prev: Token | undefined): string | null {
	switch (tok.kind) {
		case 'comment':
			return 'comment';
		case 'string':
			return 'string';
		case 'char':
			return 'character';
		case 'number':
			return 'number';
		case 'constant':
			return 'atom';
		case 'error':
			return 'invalid';
		case 'sep':
			return 'punctuation';
		case 'op':
			return tok.text === '(' || tok.text === ')' || tok.text === '[' || tok.text === ']' ? 'bracket' : 'operator';
		case 'keyword':
			if (STRUCTURE.has(tok.text)) return 'structure';
			if (TYPE_WORDS.has(tok.text)) return 'typeName';
			if (WORD_OPS.has(tok.text)) return 'operatorKeyword';
			if (MODE_WORDS.has(tok.text)) return 'modifier';
			return 'keyword';
		case 'ident':
			// the name right after program/function/procedure, or a call
			if (prev && prev.kind === 'keyword' && UNIT_OPEN.includes(prev.text)) return 'definitionName';
			if (next && next.kind === 'op' && next.text === '(') return 'functionName';
			return 'variableName';
	}
	return null;
}

const parser = {
	name: 'telkom-pseudocode',
	startState: (): State => ({ inComment: false, toks: [], i: 0 }),
	copyState: (s: State): State => ({ inComment: s.inComment, toks: s.toks, i: s.i }),
	token(stream: StringStream, state: State): string | null {
		if (stream.sol()) {
			const lex = { inComment: state.inComment };
			state.toks = tokenizeLine(stream.string, 0, lex);
			state.inComment = lex.inComment;
			state.i = 0;
		}
		const tok = state.toks[state.i];
		if (!tok) {
			stream.skipToEnd();
			return null;
		}
		if (stream.pos < tok.col) {
			stream.pos = tok.col; // whitespace before the token
			return null;
		}
		stream.pos = Math.max(stream.pos + 1, tok.col + tokLen(tok));
		state.i++;
		return styleOf(tok, state.toks[state.i], state.toks[state.i - 2]);
	},
	blankLine(state: State) {
		state.toks = [];
	},
	tokenTable: {
		structure: t.definitionKeyword,
		typeName: t.typeName,
		operatorKeyword: t.operatorKeyword,
		modifier: t.modifier,
		definitionName: t.definition(t.function(t.variableName)),
		functionName: t.function(t.variableName),
		character: t.character,
		bracket: t.bracket,
		punctuation: t.punctuation
	},
	languageData: {
		commentTokens: { block: { open: '{', close: '}' } },
		closeBrackets: { brackets: ['(', '[', '"', "'", '{'] },
		indentOnInput: /^\s*(end\w+|else|until|kamus|algoritma|dictionary|algorithm|>)$/,
		wordChars: '_'
	}
};

export const pseudoLanguage = StreamLanguage.define(parser);

// ---------- indentation ----------
// Unit headers and their sections sit at column 0; a line opening a block (then, do, of,
// repeat, else, a case label, a struct '<') indents the next; end words step back out.
const TOP = /^\s*(program|function|procedure|kamus|algoritma|dictionary|algorithm|endprogram|endfunction|endprocedure)\b/i;
const SECTION_LINE = /^\s*(kamus|algoritma|dictionary|algorithm)\s*(\{.*)?$/i;
const OPENS = /(\bthen|\bdo|\bof|^\s*repeat|^\s*else|:|<)\s*(\{.*\})?\s*$/i;
const CLOSES = /^\s*(endif|endfor|endwhile|endcase|until|else|>)\b/i;
const indentOf = (line: string, tab: number) => {
	let n = 0;
	for (const ch of line) {
		if (ch === ' ') n++;
		else if (ch === '\t') n += tab - (n % tab);
		else break;
	}
	return n;
};

const pseudoIndent = indentService.of((cx, pos) => {
	const line = cx.lineAt(pos);
	const after = cx.textAfterPos(pos).trim() || line.text.slice(pos - line.from).trim();
	if (TOP.test(after)) return 0;
	const unit = getIndentUnit(cx.state);
	let prev = line.from > 0 ? cx.lineAt(line.from - 1) : null;
	while (prev && !prev.text.trim() && prev.from > 0) prev = cx.lineAt(prev.from - 1);
	if (!prev || !prev.text.trim()) return 0;
	if (SECTION_LINE.test(prev.text)) return unit;
	if (/^\s*(program|function|procedure)\b/i.test(prev.text)) return unit; // the { spec } comment
	let n = indentOf(prev.text, cx.state.tabSize);
	if (OPENS.test(prev.text) && !/^\s*(endif|endfor|endwhile|endcase)\b/i.test(prev.text)) n += unit;
	if (CLOSES.test(after)) n -= unit;
	return Math.max(0, n);
});

export function pseudocode(): LanguageSupport {
	return new LanguageSupport(pseudoLanguage, [pseudoIndent, indentUnit.of('  ')]);
}

/** CSS classes for each kind of word (styled in styles/editor.css), most specific first. */
export const pseudoHighlighter = tagHighlighter([
	{ tag: t.definitionKeyword, class: 'tok-structure' },
	{ tag: t.operatorKeyword, class: 'tok-opword' },
	{ tag: t.modifier, class: 'tok-modifier' },
	{ tag: t.keyword, class: 'tok-keyword' },
	{ tag: t.typeName, class: 'tok-type' },
	{ tag: t.atom, class: 'tok-atom' },
	{ tag: t.number, class: 'tok-number' },
	{ tag: t.character, class: 'tok-char' },
	{ tag: t.string, class: 'tok-string' },
	{ tag: t.comment, class: 'tok-comment' },
	{ tag: t.definition(t.function(t.variableName)), class: 'tok-def' },
	{ tag: t.function(t.variableName), class: 'tok-fn' },
	{ tag: t.variableName, class: 'tok-var' },
	{ tag: [t.bracket, t.punctuation], class: 'tok-punct' },
	{ tag: t.operator, class: 'tok-op' },
	{ tag: t.invalid, class: 'tok-invalid' }
]);
