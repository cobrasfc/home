// npm run lint: runs `astro check` and fails on any type error not already listed in lint-baseline.txt.
// When an old error is fixed, take its line out of the baseline. Never add lines to get a pass.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

const astroBin = join(dirname(createRequire(import.meta.url).resolve('astro/package.json')), 'astro.js');
const run = spawnSync(process.execPath, [astroBin, 'check'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const output = stripVTControlCharacters(`${run.stdout}${run.stderr}`);

// "src/a.ts:11:14 - error ts(2322): message" -> "src/a.ts error ts(2322): message" (line numbers move around)
const found = [...output.matchAll(/^(.+?):\d+:\d+ - (error .+)$/gm)].map((m) => `${m[1].replaceAll('\\', '/')} ${m[2].trim()}`);
const total = Number(output.match(/^- (\d+) errors?\s*$/m)?.[1] ?? NaN);
if (total !== found.length || output.includes('error transforming')) {
	console.error(output, '\nastro check did not finish cleanly.');
	process.exit(1);
}

const baseline = readFileSync(new URL('./lint-baseline.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean);
const fresh = found.filter((e) => {
	const known = baseline.indexOf(e);
	if (known >= 0) baseline.splice(known, 1);
	return known < 0;
});
if (fresh.length) {
	console.error(output, `\n${fresh.length} new type error(s):\n${fresh.join('\n')}`);
	process.exit(1);
}
console.log(`No new type errors (${found.length} known, listed in scripts/lint-baseline.txt).`);
if (baseline.length) console.log(`Fixed, take out of the baseline:\n${baseline.join('\n')}`);
