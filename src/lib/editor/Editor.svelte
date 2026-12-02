<script lang="ts">
	// CodeMirror with Telkom pseudocode: highlighting, problems, completion, hover,
	// go to definition (F12 / Ctrl+click), highlighted references and rename (F2).
	import { onMount } from 'svelte';
	import { Compartment, EditorState } from '@codemirror/state';
	import {
		EditorView, keymap, lineNumbers, highlightActiveLineGutter, highlightActiveLine,
		drawSelection, dropCursor, rectangularSelection, highlightSpecialChars, placeholder as cmPlaceholder
	} from '@codemirror/view';
	import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
	import { indentOnInput, bracketMatching, syntaxHighlighting } from '@codemirror/language';
	import { closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
	import { lintGutter, lintKeymap } from '@codemirror/lint';
	import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
	import type { Diagnostic } from 'telkom-pseudocode';
	import { pseudocode, pseudoHighlighter } from './language';
	import { pseudoFeatures, pseudoLint, toPos } from './features';
	import { pseudoTheme } from './theme';

	interface Props {
		value: string;
		readonly?: boolean;
		/** the checker's findings, each time they are refreshed */
		onDiagnostics?: (diags: Diagnostic[]) => void;
		/** Ctrl+Enter / Cmd+Enter */
		onRun?: () => void;
		label?: string;
		placeholder?: string;
		class?: string;
	}

	let {
		value = $bindable(),
		readonly = false,
		onDiagnostics,
		onRun,
		label = 'Pseudocode editor',
		placeholder = '',
		class: className = ''
	}: Props = $props();

	let host: HTMLDivElement;
	let view: EditorView | undefined;
	const editable = new Compartment();

	const readonlyExt = (ro: boolean) => [EditorState.readOnly.of(ro), EditorView.editable.of(!ro)];

	onMount(() => {
		view = new EditorView({
			parent: host,
			state: EditorState.create({
				doc: value,
				extensions: [
					lineNumbers(),
					highlightActiveLineGutter(),
					highlightSpecialChars(),
					history(),
					drawSelection(),
					dropCursor(),
					rectangularSelection(),
					indentOnInput(),
					bracketMatching(),
					closeBrackets(),
					highlightActiveLine(),
					highlightSelectionMatches(),
					pseudoTheme,
					syntaxHighlighting(pseudoHighlighter),
					lintGutter(),
					pseudocode(),
					pseudoLint((d) => onDiagnostics?.(d)),
					pseudoFeatures(),
					keymap.of([
						{ key: 'Mod-Enter', run: () => (onRun ? (onRun(), true) : false), preventDefault: true },
						...closeBracketsKeymap,
						...defaultKeymap,
						...searchKeymap,
						...historyKeymap,
						...completionKeymap,
						...lintKeymap,
						indentWithTab
					]),
					cmPlaceholder(placeholder),
					editable.of(readonlyExt(readonly)),
					EditorView.contentAttributes.of({ 'aria-label': label }),
					EditorView.updateListener.of((u) => {
						if (u.docChanged) value = u.state.doc.toString();
					})
				]
			})
		});
		return () => view?.destroy();
	});

	// the parent replaced the code (a sample, an opened file, a fork)
	$effect(() => {
		const next = value;
		if (view && next !== view.state.doc.toString()) {
			view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: next } });
		}
	});

	$effect(() => {
		const ro = readonly;
		view?.dispatch({ effects: editable.reconfigure(readonlyExt(ro)) });
	});

	/** Put the cursor at a 0-based line and column and show it. */
	export function goto(line: number, col = 0) {
		if (!view) return;
		const pos = toPos(view.state.doc, line, col);
		view.dispatch({ selection: { anchor: pos }, scrollIntoView: true });
		view.focus();
	}

	export function focus() {
		view?.focus();
	}
</script>

<div class="editor {className}" bind:this={host}></div>

<style>
	.editor {
		min-height: 0;
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.editor :global(.cm-editor) {
		flex: 1;
		min-height: 0;
	}
</style>
