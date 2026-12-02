// The editor's look, from the site tokens (app.css), so it follows light and dark with the
// page. A CodeMirror theme rather than plain CSS: its rules outrank CodeMirror's own defaults.
import { EditorView } from '@codemirror/view';

export const pseudoTheme = EditorView.theme({
	'&': { backgroundColor: 'var(--code-bg)', color: 'var(--code-fg)', fontSize: '14px', height: '100%' },
	'&.cm-focused': { outline: 'none' },
	'.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
	'.cm-content': { caretColor: 'var(--red)', padding: '12px 0' },
	'.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid var(--red)' },
	'.cm-gutters': { backgroundColor: 'var(--code-bg)', color: 'var(--code-muted)', borderRight: '1px solid var(--rule)' },
	'.cm-lineNumbers .cm-gutterElement': { padding: '0 10px 0 12px', fontVariantNumeric: 'tabular-nums' },
	'.cm-activeLine': { backgroundColor: 'var(--code-active)' },
	'.cm-activeLineGutter': { backgroundColor: 'var(--code-active)', color: 'var(--code-fg)' },
	'&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
		{ backgroundColor: 'var(--code-selection)' },
	'.cm-selectionMatch': { backgroundColor: 'var(--code-match)' },
	'&.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--code-match)', outline: '1px solid var(--code-muted)' },
	'&.cm-focused .cm-nonmatchingBracket': { backgroundColor: 'transparent', outline: '1px solid var(--danger)' },
	'.cm-pseudo-ref': { backgroundColor: 'var(--code-match)', borderRadius: '2px' },
	'.cm-placeholder': { color: 'var(--code-muted)' },

	// tooltips: hover, completion, problems
	'.cm-tooltip': {
		backgroundColor: 'var(--surface)',
		color: 'var(--ink)',
		border: '1px solid var(--rule-strong)',
		borderRadius: '6px',
		boxShadow: 'var(--shadow)',
		fontFamily: 'var(--font-ui)',
		overflow: 'hidden'
	},
	'.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--font-mono)', maxHeight: '16em' },
	'.cm-tooltip-autocomplete > ul > li': { padding: '2px 8px !important' },
	'.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--ink)', color: 'var(--paper)' },
	'.cm-completionDetail': { color: 'var(--pencil)', fontStyle: 'normal', marginLeft: '1em' },
	'.cm-tooltip-autocomplete > ul > li[aria-selected] .cm-completionDetail': { color: 'inherit', opacity: '0.8' },
	'.cm-completionMatchedText': { textDecoration: 'none', color: 'var(--red)' },
	'.cm-tooltip-autocomplete > ul > li[aria-selected] .cm-completionMatchedText': { color: 'inherit' },
	'.cm-completionInfo': { padding: '6px 10px', maxWidth: '320px' },
	'.cm-pseudo-hover': { padding: '8px 12px', maxWidth: '520px' },
	'.cm-pseudo-hover pre': { margin: '0', fontFamily: 'var(--font-mono)', fontSize: '13px', whiteSpace: 'pre-wrap' },
	'.cm-pseudo-hover p': { margin: '6px 0 0', color: 'var(--pencil)', fontSize: '13px' },
	'.cm-diagnostic': { padding: '6px 10px', fontFamily: 'var(--font-ui)', borderLeftWidth: '3px' },
	'.cm-diagnostic-error': { borderLeftColor: 'var(--danger)' },
	'.cm-diagnostic-warning': { borderLeftColor: 'var(--warn)' },
	'.cm-diagnostic-info': { borderLeftColor: 'var(--pencil)' },

	// problems in the code: a wavy underline, as the checker's squiggle
	'.cm-lintRange-error': { backgroundImage: 'none', textDecoration: 'underline wavy var(--danger) 1.5px', textDecorationSkipInk: 'none', textUnderlineOffset: '4px' },
	'.cm-lintRange-warning': { backgroundImage: 'none', textDecoration: 'underline wavy var(--warn) 1.5px', textDecorationSkipInk: 'none', textUnderlineOffset: '4px' },
	'.cm-lintRange-info': { backgroundImage: 'none', textDecoration: 'underline dotted var(--pencil)', textUnderlineOffset: '4px' },
	'.cm-gutter-lint': { width: '12px' },
	'.cm-lint-marker': { width: '8px', height: '8px', borderRadius: '50%', margin: '6px 2px 0' },
	'.cm-lint-marker-error': { content: 'none', backgroundColor: 'var(--danger)' },
	'.cm-lint-marker-warning': { content: 'none', backgroundColor: 'var(--warn)' },
	'.cm-lint-marker-info': { content: 'none', backgroundColor: 'var(--pencil)' },

	// panels: rename, find
	'.cm-panels': { backgroundColor: 'var(--surface)', color: 'var(--ink)' },
	'.cm-panels-top': { borderBottom: '1px solid var(--rule)' },
	'.cm-panels-bottom': { borderTop: '1px solid var(--rule)' },
	'.cm-panel.cm-search': { fontFamily: 'var(--font-ui)', padding: '6px 10px' },
	'.cm-panel.cm-search label': { fontSize: '13px' },
	'.cm-textfield': {
		fontFamily: 'var(--font-mono)',
		backgroundColor: 'var(--code-bg)',
		color: 'var(--ink)',
		border: '1px solid var(--rule-strong)',
		borderRadius: '4px'
	},
	'.cm-button': {
		backgroundImage: 'none',
		backgroundColor: 'var(--surface)',
		color: 'var(--ink)',
		border: '1px solid var(--rule-strong)',
		borderRadius: '4px'
	},
	'.cm-pseudo-rename': {
		display: 'flex',
		flexWrap: 'wrap',
		alignItems: 'center',
		gap: '8px',
		padding: '6px 10px',
		fontFamily: 'var(--font-ui)',
		fontSize: '13px'
	},
	'.cm-pseudo-rename input': {
		font: 'inherit',
		fontFamily: 'var(--font-mono)',
		backgroundColor: 'var(--code-bg)',
		color: 'var(--ink)',
		border: '1px solid var(--rule-strong)',
		borderRadius: '4px',
		padding: '2px 6px'
	},
	'.cm-pseudo-rename-error': { color: 'var(--danger)' }
});
