// Editor features on top of the core: problems, completion, hover, go to definition,
// highlighted references and rename. The same calls the VS Code extension makes
// (extension.js in the core), mapped to CodeMirror.
import { EditorSelection, StateEffect, StateField, type Extension, type Text } from '@codemirror/state';
import { Decoration, EditorView, hoverTooltip, keymap, showPanel, ViewPlugin, type DecorationSet, type Panel, type ViewUpdate } from '@codemirror/view';
import { linter, type Diagnostic as CmDiagnostic } from '@codemirror/lint';
import { autocompletion, snippet, type Completion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import { highlightCode } from '@lezer/highlight';
import { analyze, definitionAt, findRenameRanges, getCompletions, hoverAt, isValidNewName, referencesAt } from 'telkom-pseudocode';
import type { CompletionItem, Diagnostic, Span } from 'telkom-pseudocode';
import { pseudoHighlighter, pseudoLanguage } from './language';

// ---------- positions: the core speaks 0-based line/column, CodeMirror offsets ----------
export const toPos = (doc: Text, line: number, col: number): number => {
	const l = doc.line(Math.min(Math.max(line, 0), doc.lines - 1) + 1);
	return l.from + Math.min(Math.max(col, 0), l.length);
};
const toLineCol = (doc: Text, pos: number) => {
	const l = doc.lineAt(pos);
	return { line: l.number - 1, col: pos - l.from };
};
const spanRange = (doc: Text, s: Span) => {
	const from = toPos(doc, s.line, s.col);
	return { from, to: Math.max(from, toPos(doc, s.endLine ?? s.line, s.endCol)) };
};

// ---------- problems ----------
const SEVERITY = ['error', 'warning', 'info'] as const;

/**
 * Squiggles from analyze(), re-run 300 ms after typing stops (as the extension does).
 * onResult gets the same list, for a problems panel.
 */
export function pseudoLint(onResult?: (diags: Diagnostic[]) => void): Extension {
	return linter(
		(view) => {
			const doc = view.state.doc;
			const found = analyze(doc.toString());
			onResult?.(found);
			return found.map((d): CmDiagnostic => {
				const from = toPos(doc, d.line, d.col);
				const end = toPos(doc, d.line, Math.max(d.col + 1, d.endCol || d.col + 1));
				return { from, to: Math.max(from, end), severity: SEVERITY[d.sev] ?? 'info', message: d.msg, source: 'pseudocode' };
			});
		},
		{ delay: 300 }
	);
}

// ---------- completion ----------
const KIND: Record<CompletionItem['kind'], string> = {
	var: 'variable', const: 'constant', func: 'function', proc: 'method', builtin: 'function',
	keyword: 'keyword', type: 'type', field: 'property'
};

function toCompletion(i: CompletionItem): Completion {
	const c: Completion = { label: i.label, type: KIND[i.kind] ?? 'text', detail: i.detail || undefined };
	if (i.doc) c.info = i.doc;
	if (i.isSnippet && i.insert) c.apply = snippet(i.insert.replace(/\$0/g, '${}'));
	else if (i.insert && i.insert !== i.label) c.apply = i.insert;
	// the core sorts with prefixes like '1_name' (fields) ... '4_algoritma'; lower comes first
	const rank = /^(\d)_/.exec(i.sort || '');
	if (rank) c.boost = 10 - Number(rank[1]) * 2;
	return c;
}

function completionSource(ctx: CompletionContext): CompletionResult | null {
	const word = ctx.matchBefore(/\w*/);
	const before = ctx.state.sliceDoc(Math.max(0, ctx.pos - 2), ctx.pos);
	const afterAccess = /\.$|->$/.test(before);
	if (!ctx.explicit && !afterAccess && (!word || word.from === word.to)) return null;
	const { line, col } = toLineCol(ctx.state.doc, ctx.pos);
	const items = getCompletions(ctx.state.doc.toString(), line, col);
	if (!items.length) return null;
	return { from: word ? word.from : ctx.pos, options: items.map(toCompletion), validFor: /^\w*$/ };
}

export const pseudoCompletion = (): Extension => autocompletion({ override: [completionSource], icons: true });

// ---------- hover ----------
/** Highlighted, read-only code: for hovers and code shown outside the editor. */
export function highlightedCode(code: string, into: HTMLElement): HTMLElement {
	highlightCode(
		code,
		pseudoLanguage.parser.parse(code),
		pseudoHighlighter,
		(text, classes) => {
			const span = document.createElement('span');
			span.textContent = text;
			if (classes) span.className = classes;
			into.appendChild(span);
		},
		() => into.appendChild(document.createTextNode('\n'))
	);
	return into;
}

const pseudoHover = hoverTooltip((view, pos) => {
	const { line, col } = toLineCol(view.state.doc, pos);
	const h = hoverAt(view.state.doc.toString(), line, col);
	if (!h) return null;
	const { from, to } = spanRange(view.state.doc, h.range);
	return {
		pos: from,
		end: to,
		above: true,
		create() {
			const dom = document.createElement('div');
			dom.className = 'cm-pseudo-hover';
			dom.appendChild(highlightedCode(h.code, document.createElement('pre')));
			if (h.note) {
				const note = document.createElement('p');
				note.textContent = h.note;
				dom.appendChild(note);
			}
			return { dom };
		}
	};
});

// ---------- go to definition: F12, or Ctrl/Cmd + click ----------
function goToDefinition(view: EditorView, pos = view.state.selection.main.head): boolean {
	const { line, col } = toLineCol(view.state.doc, pos);
	const s = definitionAt(view.state.doc.toString(), line, col);
	if (!s) return false;
	const { from, to } = spanRange(view.state.doc, s);
	view.dispatch({ selection: EditorSelection.range(from, to), scrollIntoView: true, userEvent: 'select.definition' });
	view.focus();
	return true;
}

const definitionClick = EditorView.domEventHandlers({
	mousedown(e, view) {
		if (!(e.ctrlKey || e.metaKey) || e.button !== 0) return false;
		const pos = view.posAtCoords({ x: e.clientX, y: e.clientY });
		if (pos === null) return false;
		if (!goToDefinition(view, pos)) return false;
		e.preventDefault();
		return true;
	}
});

// ---------- every place the name under the cursor is written ----------
const refMark = Decoration.mark({ class: 'cm-pseudo-ref' });

const referenceHighlight = ViewPlugin.fromClass(
	class {
		decorations: DecorationSet = Decoration.none;
		timer: ReturnType<typeof setTimeout> | undefined;
		constructor(readonly view: EditorView) {}
		update(u: ViewUpdate) {
			if (!u.selectionSet && !u.docChanged) return;
			if (u.docChanged) this.decorations = this.decorations.map(u.changes);
			clearTimeout(this.timer);
			this.timer = setTimeout(() => this.refresh(), 250);
		}
		refresh() {
			const { state } = this.view;
			const sel = state.selection.main;
			let deco = Decoration.none;
			if (sel.empty) {
				const { line, col } = toLineCol(state.doc, sel.head);
				const refs = referencesAt(state.doc.toString(), line, col);
				if (refs.length > 1) {
					deco = Decoration.set(
						refs.map((r) => spanRange(state.doc, r)).filter((r) => r.to > r.from).map((r) => refMark.range(r.from, r.to)),
						true
					);
				}
			}
			this.decorations = deco;
			this.view.dispatch({}); // redraw with the new marks
		}
		destroy() {
			clearTimeout(this.timer);
		}
	},
	{ decorations: (p) => p.decorations }
);

// ---------- rename: F2 opens a small panel above the code ----------
interface RenameTarget { name: string; ranges: Span[] }
const openRename = StateEffect.define<RenameTarget | null>();
const renameState = StateField.define<RenameTarget | null>({
	create: () => null,
	update(value, tr) {
		for (const e of tr.effects) if (e.is(openRename)) value = e.value;
		if (tr.docChanged && value) value = null; // the ranges are stale
		return value;
	},
	provide: (f) => showPanel.from(f, (target) => (target ? (view) => renamePanel(view, target) : null))
});

function renamePanel(view: EditorView, target: RenameTarget): Panel {
	const dom = document.createElement('form');
	dom.className = 'cm-pseudo-rename';
	const label = document.createElement('label');
	label.textContent = `Rename ${target.name} (${target.ranges.length} place${target.ranges.length === 1 ? '' : 's'}) to `;
	const input = document.createElement('input');
	input.value = target.name;
	input.spellcheck = false;
	input.setAttribute('aria-label', 'New name');
	label.appendChild(input);
	const error = document.createElement('span');
	error.className = 'cm-pseudo-rename-error';
	error.setAttribute('role', 'alert');
	const close = () => {
		view.dispatch({ effects: openRename.of(null) });
		view.focus();
	};
	dom.append(label, error);
	dom.addEventListener('submit', (e) => {
		e.preventDefault();
		const name = input.value.trim();
		if (name === target.name) return close();
		const invalid = isValidNewName(name);
		if (invalid) {
			error.textContent = invalid;
			return;
		}
		const doc = view.state.doc;
		view.dispatch({
			changes: target.ranges.map((r) => ({ ...spanRange(doc, r), insert: name })),
			effects: openRename.of(null),
			userEvent: 'rename'
		});
		view.focus();
	});
	input.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			e.preventDefault();
			close();
		}
	});
	input.addEventListener('input', () => (error.textContent = ''));
	return {
		dom,
		top: true,
		mount() {
			input.focus();
			input.select();
		}
	};
}

/** F2: rename the name under the cursor everywhere it is written. */
export function startRename(view: EditorView): boolean {
	if (view.state.readOnly) return false;
	const { line, col } = toLineCol(view.state.doc, view.state.selection.main.head);
	const r = findRenameRanges(view.state.doc.toString(), line, col);
	if (!r || !r.ranges.length) return false;
	view.dispatch({ effects: openRename.of(r) });
	return true;
}

export function pseudoFeatures(): Extension {
	return [
		pseudoCompletion(),
		pseudoHover,
		definitionClick,
		referenceHighlight,
		renameState,
		keymap.of([
			{ key: 'F12', run: (v) => goToDefinition(v) },
			{ key: 'F2', run: startRename }
		])
	];
}
