import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import SummerPage from '../src/pages/play-football/summer.astro';
import { SUMMER_COMP } from '../src/site.config';

// Summer registrations are closed. Open them here, because that is when the dual registration links used to show.
vi.mock('../src/site.config', async (importOriginal) => {
	const config = await importOriginal<typeof import('../src/site.config')>();
	return { ...config, SUMMER_COMP: { ...config.SUMMER_COMP, registrationsOpen: true } };
});

const REMOVED = {
	'/committee-draft': '/committee',
	'/club/location': '/contact-us',
	'/sponsorship/thankyou': '/sponsorship',
	'/play-football/summer-dual-registration': '/play-football/summer',
	'/gala-day': '/news',
	'/gala-day/register': '/news',
	'/gala-day/dashboard': '/news'
};
const REDIRECTS = { ...REMOVED, '/play-football/summer-eoi': '/play-football/summer' };

// Redirect pages only exist in a real build, so build the site into a temporary folder.
const dist = mkdtempSync(join(tmpdir(), 'cobras-dist-'));
const pageFile = (path: string) => join(dist, path, 'index.html');
const read = (path: string) => readFileSync(pageFile(path), 'utf8');

beforeAll(() => {
	const astroBin = join(dirname(createRequire(import.meta.url).resolve('astro/package.json')), 'astro.js');
	const run = spawnSync(process.execPath, [astroBin, 'build', '--outDir', dist], {
		encoding: 'utf8',
		// Vitest sets these for itself; the build should behave like npm run build at the site root.
		env: { ...process.env, NODE_ENV: 'production', VITEST: undefined, ASTRO_BASE: '/' }
	});
	expect(run.status, `${run.stdout}${run.stderr}`).toBe(0);
}, 120_000);

afterAll(() => rmSync(dist, { recursive: true, force: true }));

describe('finished pages', () => {
	it.each(Object.entries(REDIRECTS))('%s goes to %s without JavaScript', (from, to) => {
		const html = read(from);
		expect(html).toContain(`<meta http-equiv="refresh" content="0;url=${to}">`);
		expect(html).toContain(`<a href="${to}">`);
		expect(html).not.toMatch(/<form|<script|square\.link/);
		expect(existsSync(pageFile(to)), `${to} exists`).toBe(true);
		expect(read(to), `${to} is a real page`).not.toContain('http-equiv="refresh"');
	});

	it('are not linked from any built page', () => {
		const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
		expect(pages.length).toBeGreaterThan(Object.keys(REDIRECTS).length);
		const bad = pages.flatMap((file) =>
			[...readFileSync(join(dist, file), 'utf8').matchAll(/\s(?:href|action)="([^"]*)"/g)]
				.map((m) => new URL(m[1].replaceAll('&amp;', '&'), 'https://metfordcobras.com.au'))
				.filter((url) => url.hostname.endsWith('metfordcobras.com.au') && url.pathname.replace(/\/$/, '') in REMOVED)
				.map((url) => `${file} -> ${url.pathname}`)
		);
		expect(bad).toEqual([]);
	});

	it('leave the gala day code of conduct in place, unindexed, with no registration link', () => {
		const html = read('/gala-day/code-of-conduct');
		expect(html).toMatch(/<meta name="robots" content="noindex/);
		expect(html).toContain('Expected Behaviour');
		expect(html).toContain('On-Day Action at Gala Day');
		expect(html).not.toContain('Back to registration');
	});

	it('leave no dual registration on the Summer page or menus when registrations are open', async () => {
		expect(SUMMER_COMP.registrationsOpen).toBe(true);
		const html = await (await AstroContainer.create()).renderToString(SummerPage);
		expect(html).toContain('Ready to play? Register via PlayFootball');
		expect(html).toContain('aria-label="Mobile navigation"');
		expect(html).not.toMatch(/dual/i);
		expect(html).not.toContain('<em>and</em> Mixed?');
	});
});
