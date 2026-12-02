// Runs at build time only: the page ships highlighted HTML, not the checker or highlighter.
import { samples } from '#lib/samples/index.ts';
import { highlightToHtml } from '#lib/editor/highlight.ts';
import { callsInput } from '#lib/run/runner.ts';

export function load() {
	return {
		samples: samples.map((s) => ({
			id: s.id,
			title: s.title,
			summary: s.summary,
			lines: s.code.trimEnd().split('\n').length,
			asks: callsInput(s.code),
			html: highlightToHtml(s.code.trimEnd())
		}))
	};
}
