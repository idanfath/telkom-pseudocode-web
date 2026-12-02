// Types for the parts of the telkom-pseudocode package this site uses (it ships plain CommonJS).
declare module 'telkom-pseudocode' {
	/** 0-based positions; sev 0 = error, 1 = warning, 2 = info */
	export interface Diagnostic { line: number; col: number; endCol: number; sev: number; msg: string }
	export interface Span { line: number; col: number; endCol: number; endLine?: number }
	export interface RunResult {
		output: string[];
		error: { line: number; msg: string } | null;
		staticErrors: Diagnostic[] | null;
		leaks: number;
	}
	export interface RunOptions { maxSteps?: number; [k: string]: unknown }
	export interface RunHandlers {
		onOutput: (line: string) => void;
		onNeedInput: () => void;
		/** the run result, or null when the run was killed */
		onDone: (result: RunResult | null) => void;
	}
	export interface RunControl { sendLine(line: string): void; endInput(): void; kill(): void }
	export interface RunData { text: string; input?: string; opts?: RunOptions; shared?: SharedArrayBuffer | null }
	export interface SpawnEvents { message: (m: { type: string; [k: string]: unknown }) => void; failure: (msg: string) => void }
	export type Spawn = (data: RunData, events: SpawnEvents) => { terminate(): void };
	export type StartRun = (text: string, handlers: RunHandlers, opts?: RunOptions) => RunControl;

	export interface Token { kind: 'comment' | 'string' | 'char' | 'number' | 'keyword' | 'constant' | 'ident' | 'op' | 'sep' | 'error'; text: string; line: number; col: number; badCase?: string }
	export interface CompletionItem { label: string; kind: 'var' | 'const' | 'func' | 'proc' | 'builtin' | 'keyword' | 'type' | 'field'; detail?: string; doc?: string; insert?: string; isSnippet?: boolean; sort?: string }
	export interface Hover { range: Span; code: string; note: string }
	export interface OutlineItem { name: string; detail: string; kind: 'program' | 'function' | 'procedure' | 'var' | 'const' | 'type'; range: Required<Span>; selection: Span; children: OutlineItem[] }

	export const version: string;
	export const KEYWORDS: Set<string>;
	export const BASE_TYPES: string[];
	export const BUILTIN_FUNCTIONS: string[];
	export function tokenize(text: string): { lines: Token[][]; unclosedComment: boolean };
	export function analyze(text: string): Diagnostic[];
	export function runProgram(text: string, input?: string, opts?: RunOptions): RunResult;
	export function serveRun(data: RunData, post: (m: object) => void): void;
	export function runOnceWith(spawn: Spawn, text: string, input?: string, opts?: RunOptions): Promise<RunResult>;
	export function startRunWith(spawn: Spawn, text: string, handlers: RunHandlers, opts?: RunOptions): RunControl;
	export class RunSession {
		constructor(text: string, write: (data: string) => void, options?: { onEnd?: (result: RunResult | null) => void; opts?: RunOptions; limitHint?: string; startRun?: StartRun });
		running: boolean;
		waiting: boolean;
		start(): void;
		handleInput(data: string): void;
		kill(): void;
	}
	export function getCompletions(text: string, line: number, col: number): CompletionItem[];
	export function definitionAt(text: string, line: number, char: number): Span | null;
	export function referencesAt(text: string, line: number, char: number, includeDeclaration?: boolean): Span[];
	export function hoverAt(text: string, line: number, char: number): Hover | null;
	export function documentSymbols(text: string): OutlineItem[];
	export function findRenameRanges(text: string, line: number, char: number): { name: string; ranges: Span[] } | null;
	export function isValidNewName(name: string): string | null;
}

declare module 'telkom-pseudocode/lang/run-protocol' {
	export { serveRun, runOnceWith, startRunWith } from 'telkom-pseudocode';
}

declare module 'telkom-pseudocode/lang/lexer' {
	import type { Token } from 'telkom-pseudocode';
	export { tokenize, KEYWORDS, BASE_TYPES, BUILTIN_FUNCTIONS } from 'telkom-pseudocode';
	export function tokenizeLine(line: string, lineNo: number, state: { inComment: boolean }): Token[];
	export const UNIT_OPEN: string[];
	export const UNIT_CLOSE: string[];
	export const SECTION: string[];
	export const STATEMENT: string[];
	export const MODES: string[];
}
