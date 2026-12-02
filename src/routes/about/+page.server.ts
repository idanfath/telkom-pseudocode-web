// Read at build time: the core's changelog (it ships in the npm package) and both versions.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { marked } from 'marked';
import site from '../../../package.json' with { type: 'json' };

const require = createRequire(import.meta.url);

export function load() {
	const coreDir = dirname(require.resolve('telkom-pseudocode/package.json'));
	const core = JSON.parse(readFileSync(join(coreDir, 'package.json'), 'utf8')) as { version: string };
	const changelog = readFileSync(join(coreDir, 'CHANGELOG.md'), 'utf8')
		.replace(/^# Changelog\s*/, '') // the page has its own heading
		.replace(/^## /gm, '### ');
	return {
		coreVersion: core.version,
		siteVersion: site.version,
		changelog: marked.parse(changelog, { async: false, gfm: true }) as string
	};
}
