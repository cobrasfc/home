import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '../src/pages/index.astro';
import RegisterPage from '../src/pages/register.astro';
import SurveyPage from '../src/pages/survey-2027.astro';
import { PLAYER_SURVEY_2027 as S, REGISTRATION_2027 as R } from '../src/site.config';
import { shown, text } from './html';

const pages = { home: HomePage, register: RegisterPage, survey: SurveyPage };

// Render a page as it would be built at a given moment.
async function renderAt(page: keyof typeof pages, isoTime: string) {
	vi.useRealTimers(); // a second fake time in the same test is ignored otherwise
	vi.useFakeTimers({ now: new Date(isoTime), toFake: ['Date'] });
	return (await AstroContainer.create()).renderToString(pages[page]);
}

// The same HTML after its phase script has run in a browser at a later moment. The tests have no browser, so this gives
// the page's own script just enough of one: the data-phase elements, with their attributes.
function openedAt(html: string, isoTime: string) {
	const script = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((s) => s.includes("'[data-phase]'"));
	expect(script).toHaveLength(1);
	vi.useRealTimers();
	vi.useFakeTimers({ now: new Date(isoTime), toFake: ['Date'] });

	const phasedTag = /<\w+(?=[^>]*\sdata-phase=")[^>]*>/g;
	const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
	const elements = [...html.matchAll(phasedTag)].map(([tag]) => ({
		dataset: { phase: attribute(tag, 'data-phase'), phaseAlso: attribute(tag, 'data-phase-also') },
		hidden: /\shidden(?=[\s=>])/.test(tag)
	}));
	const document = {
		querySelectorAll(selector: string) {
			expect(selector).toBe('[data-phase]');
			return elements;
		}
	};
	new Function('document', script[0])(document);

	let i = 0;
	return html.replace(phasedTag, (tag) => tag.replace(/\shidden(="[^"]*")?(?=[\s>])/, '').replace(/>$/, elements[i++].hidden ? ' hidden>' : '>'));
}

const hero = (html: string) => text(shown(html.slice(html.indexOf('<h1'), html.indexOf('Explore football'))));
const cardPrice = (html: string, id: string) => {
	const start = html.indexOf(`<div id="rego-${id}"`);
	return text(shown(html.slice(start, html.indexOf('</a>', start)))).match(/\$\d+/)?.[0];
};
// The line above the /register heading
const topLine = (html: string) => {
	const start = html.indexOf('<p', html.indexOf('<section id="register"'));
	return text(shown(html.slice(start, html.indexOf('</p>', start))));
};

const BUTTON = 'Fees and how to register →';
const BEFORE = `2027 registrations open 1 January See the fees, the early bird prices and what to expect when you sign up on PlayFootball. ${BUTTON}`;
const EARLY = `2027 registrations are open Early bird prices until 12 February. Minis, juniors, youth and all age seniors. ${BUTTON}`;
const FULL = `2027 registrations are open Minis, juniors, youth and all age seniors. New players welcome. ${BUTTON}`;
const OPEN_LINE = 'Season 2027 • Registrations are open';
const times = [
	{ time: '2026-12-31T23:59:00+11:00', home: BEFORE, line: 'Season 2027 • Registrations open 1 January 2027', prices: 'earlyBird' },
	{ time: '2027-01-01T00:00:00+11:00', home: EARLY, line: OPEN_LINE, prices: 'earlyBird' },
	{ time: '2027-02-12T23:59:00+11:00', home: EARLY, line: OPEN_LINE, prices: 'earlyBird' },
	{ time: '2027-02-13T00:00:00+11:00', home: FULL, line: OPEN_LINE, prices: 'full' }
] as const;

function expectPhase(home: string, register: string, expected: { home: string; line: string; prices: 'earlyBird' | 'full' }) {
	expect(hero(home)).toBe(expected.home);
	expect(topLine(register)).toBe(expected.line);
	for (const p of R.players) expect(cardPrice(register, p.id), p.id).toBe(`$${p.prices[expected.prices]}`);
	expect(text(shown(register)).includes('All prices go up by')).toBe(expected.prices === 'earlyBird');
}

const original = { opens: R.opens, closes: R.closes };
const setDates = (dates: { opens?: string; closes?: string }) => Object.assign(R, dates);

afterEach(() => {
	vi.useRealTimers();
	Object.assign(R, original);
});

describe('registration phases', () => {
	it.each(times)('are built with the right wording at $time', async (expected) => {
		expectPhase(await renderAt('home', expected.time), await renderAt('register', expected.time), expected);
	});

	it.each(times)('are corrected in the browser at $time, on pages built before opening day', async (expected) => {
		const built = '2026-12-23T12:00:00+11:00';
		const home = await renderAt('home', built);
		const register = await renderAt('register', built);
		expectPhase(openedAt(home, expected.time), openedAt(register, expected.time), expected);
	});

	it('do not go backwards on a device with a slow clock', async () => {
		const full = times[3];
		expectPhase(
			openedAt(await renderAt('home', full.time), times[0].time),
			openedAt(await renderAt('register', full.time), times[0].time),
			full
		);
	});

	it.each(times)('leave plain PlayFootball links on /register at $time', async ({ time }) => {
		const seen = shown(await renderAt('register', time));
		for (const { url } of [...R.players, ...R.officials]) expect(seen.split(`<a class=`).filter((a) => a.includes(`href="${url}"`))).toHaveLength(1);
	});

	it('follow the opening date in the config', async () => {
		setDates({ opens: '2027-01-20' });
		const [home, register] = [await renderAt('home', '2027-01-19T23:59:00+11:00'), await renderAt('register', '2027-01-19T23:59:00+11:00')];
		expect(hero(home)).toContain('2027 registrations open 20 January');
		expect(topLine(register)).toBe('Season 2027 • Registrations open 20 January 2027');
		const opening = '2027-01-20T00:00:00+11:00';
		expectPhase(openedAt(home, opening), openedAt(register, opening), times[1]);
		expectPhase(await renderAt('home', opening), await renderAt('register', opening), times[1]);
	});

	it.each(['index', 'register'])('have no opening date typed into %s.astro', (page) => {
		expect(readFileSync(new URL(`../src/pages/${page}.astro`, import.meta.url), 'utf8')).not.toMatch(/\b1(st)? January/);
	});
});

describe('closing date', () => {
	it('never closes registrations while none is set', async () => {
		const late = '2027-12-30T12:00:00+11:00';
		const [home, register] = [await renderAt('home', late), await renderAt('register', late)];
		expectPhase(home, register, times[3]);
		expect(home).not.toContain('Home of the Cobras!');
		expect(register).not.toContain('Registrations have closed');
		expect(register).not.toContain('Registrations close');
	});

	it.each([
		{ closes: '2027-02-27', lastMinute: '2027-02-27T23:59:00+11:00', dayAfter: '2027-02-28T00:00:00+11:00', label: 'Saturday 27 February 2027' },
		// Daylight saving has ended by May
		{ closes: '2027-05-31', lastMinute: '2027-05-31T23:59:00+10:00', dayAfter: '2027-06-01T00:00:00+10:00', label: 'Monday 31 May 2027' }
	])('closes registrations the day after $closes', async ({ closes, lastMinute, dayAfter, label }) => {
		setDates({ closes });
		const [home, register] = [await renderAt('home', lastMinute), await renderAt('register', lastMinute)];
		expectPhase(home, register, times[3]);
		expect(text(shown(register))).toContain(`Registrations close ${label}.`);

		const closed = [
			[await renderAt('home', dayAfter), await renderAt('register', dayAfter)],
			[openedAt(home, dayAfter), openedAt(register, dayAfter)]
		];
		for (const [closedHome, closedRegister] of closed) {
			expect(hero(closedHome)).toMatch(/^Home of the Cobras! Metford Cobras is a club for .* Get involved →$/);
			expect(text(shown(closedHome))).toContain('Community football • Metford');
			expect(text(shown(closedHome))).not.toContain('Season 2027');
			expect(topLine(closedRegister)).toBe('Season 2027 • Registrations have closed');
			expect(text(shown(closedRegister))).not.toContain('Registrations close ');
			for (const p of R.players) {
				expect(cardPrice(closedRegister, p.id)).toBe(`$${p.prices.full}`);
				expect(shown(closedRegister)).toContain(`href="${p.url}"`);
			}
		}
	});
});

describe('home page heading', () => {
	it.each([...times.map((t) => t.time), '2027-06-01T12:00:00+10:00'])('is the only h1, at %s', async (time) => {
		setDates({ closes: '2027-05-31' });
		const html = await renderAt('home', time);
		expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
		expect(shown(html).match(/<h1[\s>]/g)).toHaveLength(1);
	});
});

describe('survey and /register links', () => {
	afterEach(() => { Object.assign(S, { live: true }); });

	it.each(times)('/register links to the survey under the volunteer buttons at $time', async ({ time }) => {
		const html = shown(await renderAt('register', time));
		const afterButtons = html.slice(html.indexOf(`href="${R.officials[R.officials.length - 1].url}"`));
		expect(text(afterButtons)).toContain('Haven’t told us your preferred days or jersey size? Take the one-minute survey');
		expect(afterButtons).toMatch(/<a [^>]*href="\/survey-2027"[^>]*>Take the one-minute survey<\/a>/);
	});

	it('/register has no survey link once the survey is over', async () => {
		Object.assign(S, { live: false });
		expect(await renderAt('register', times[0].time)).not.toContain('one-minute survey');
	});

	it('the survey says how to register without timing that goes stale, and links to the fees', async () => {
		const html = await renderAt('survey', times[0].time);
		const start = html.indexOf('How do I register?');
		const answer = html.slice(start, html.indexOf('</details>', start));
		expect(text(answer)).toContain("This survey isn't your registration. It helps us plan teams.".replace("'", '&#39;'));
		expect(text(answer)).toContain('You sign up on PlayFootball. New players choose');
		expect(text(answer)).toContain('The 2027 fees are on our registration page.');
		expect(answer).toMatch(/<a [^>]*href="\/register"[^>]*>registration page<\/a>/);
		expect(html).not.toMatch(/when registrations open|before registrations open|when they open/i);
	});
});
