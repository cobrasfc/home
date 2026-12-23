import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomePage from '../src/pages/index.astro';
import * as rolePage from '../src/pages/agm/roles/[role].astro';
import SponsorshipPage from '../src/pages/sponsorship.astro';
import ClubPage from '../src/pages/sponsorship/club.astro';
import HowToAskPage from '../src/pages/sponsorship/how-to-ask.astro';
import TeamPage from '../src/pages/sponsorship/team.astro';
import { SITE, SPONSORSHIP as S } from '../src/site.config';
import { shown, text as plain } from './html';

type Page = typeof HomePage;

// Apostrophes are straightened, so copy can be compared as it reads.
const straight = (s: string) => s.replace(/&#(39|8217);|’/g, "'");
const text = (html: string) => plain(straight(html));
const render = async (page: Page, options = {}) => (await AstroContainer.create()).renderToString(page, options);
const TERM = S.term;
const setSeeking = (seeking: boolean) => Object.assign(S.clubSponsor, { seeking });

afterEach(() => {
	vi.useRealTimers();
	setSeeking(true);
	Object.assign(S, { term: TERM });
	Object.assign(S.tiers.club, { price: 5000 });
});

const PRICE = '$5,000';
const OFFER = 'Club sponsor wanted One local business. Every Cobras jersey, junior and senior. The 2026/27 spot is open.';
const PITCH = 'Be the name on every Cobras jersey';
const PRICE_LINE = `${PRICE} for the 2026/27 season`;
const TAKEN = 'The 2026/27 club sponsor spot is taken. You can still register your interest for a future season, or see our other sponsorships.';
const FUTURE = 'Interested in a future season?';
const ASK_LINE = "We're looking for a club sponsor right now. Know a business that would suit?";
const FOOTER_LINK = /<a [^>]*href="\/sponsorship\/club"[^>]*>Become our club sponsor<\/a>/g;

function expectInOrder(page: string, parts: string[]) {
	const positions = parts.map((part) => page.indexOf(part));
	parts.forEach((part, i) => expect(positions[i], part).toBeGreaterThan(-1));
	expect(positions).toEqual([...positions].sort((a, b) => a - b));
}

// The heading at the start of the jump target, which has to come straight before the form
const formHeading = (html: string) =>
	text(html.match(/<div id="express-interest"[^>]*>\s*<h2[^>]*>([^<]*)<\/h2>\s*<form\s+id="club-sponsor-form"/)?.[1] ?? '');
const main = (html: string) => html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const clubCard = (html: string) => {
	const tiers = html.slice(html.indexOf('id="tiers"'));
	return tiers.slice(tiers.indexOf('Club Sponsorship'), tiers.indexOf('Team Sponsorship'));
};

describe('home page band', () => {
	it.each([
		['before opening day', '2026-12-23T12:00:00+11:00', '2027 registrations open 1 January'],
		['during early bird', '2027-01-15T12:00:00+11:00', 'Early bird prices until'],
		['after early bird', '2027-03-01T12:00:00+11:00', 'New players welcome']
	])('comes after the three cards and the registration message %s', async (_, time, message) => {
		vi.useFakeTimers({ now: new Date(time), toFake: ['Date'] });
		const html = shown(await render(HomePage));
		expectInOrder(text(html), [message, 'Sponsorship opportunities →', `${OFFER} See what's included`, 'What we stand for']);
		expect(straight(main(html))).toMatch(/<a [^>]*href="\/sponsorship\/club"[^>]*>See what's included<\/a>/);
	});
});

describe('/sponsorship', () => {
	it('shows the offer and its price between the introduction and the current sponsors', async () => {
		const html = await render(SponsorshipPage);
		expectInOrder(text(html), ['Sponsoring the Cobras supports', `${OFFER} ${PRICE} See what's included`, 'Current sponsors']);
		expect(straight(main(html))).toMatch(/<a [^>]*href="\/sponsorship\/club"[^>]*>See what's included<\/a>/);
	});

	it('marks only the Club tier as available', async () => {
		const html = await render(SponsorshipPage);
		expect(text(html).match(/\bAvailable\b/g)).toHaveLength(1);
		expect(text(clubCard(html))).toContain(`${PRICE} Available`);
	});
});

describe('/sponsorship/club', () => {
	it('makes the pitch, then shows the form, then the email link', async () => {
		const html = await render(ClubPage);
		expect(text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1])).toBe(PITCH);
		expectInOrder(straight(html), [
			PITCH,
			"What's included",
			...S.tiers.club.benefits.map(straight),
			'Who sees it',
			...Object.values(S.figures).flatMap((figure) => [`>${figure.value}<`, `>${figure.label}<`]),
			'We take one club sponsor each season, and the 2026/27 spot is open.',
			'does not guarantee Club Sponsorship.',
			'id="club-sponsor-form"',
			'Rather talk first? Email <a'
		]);
		expect(html.slice(html.indexOf('Rather talk first?'))).toContain(`href="mailto:${SITE.contact.email}"`);
		expect(text(main(html))).not.toMatch(/deadline|closes|closing|flagship/i);
	});

	it('has a link above the pitch that jumps to the form', async () => {
		const html = await render(ClubPage);
		const jump = html.indexOf('href="#express-interest"');
		expect(jump).toBeGreaterThan(html.indexOf('<h1'));
		expect(jump).toBeLessThan(html.indexOf('What&#8217;s included'));
		// The target starts with the form's heading, and the form comes straight after it
		expect(formHeading(html)).toBe('Express your interest');
	});

	it('shows the config price and term between the heading and the jump link', async () => {
		expectInOrder(text(main(await render(ClubPage))), [PITCH, PRICE_LINE, 'Express your interest &#8595;', "What's included"]);
		Object.assign(S, { term: '2030/31' });
		Object.assign(S.tiers.club, { price: 6500 });
		const changed = text(main(await render(ClubPage)));
		expectInOrder(changed, [PITCH, '$6,500 for the 2030/31 season', 'Express your interest &#8595;']);
		expect(changed).not.toMatch(/\$5,000|2026\/27/);
	});

	it('says nothing about the spot being taken while it is open', async () => {
		// The whole page, so hidden parts count too
		expect(await render(ClubPage)).not.toMatch(/spot is taken|future season|other sponsorships/i);
	});

	// Runs the page's own form script with just enough of a browser, and a stand-in for the form service.
	async function submit(valid: boolean, send = async () => ({ ok: true })) {
		const html = await render(ClubPage);
		const script = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((code) => code.includes('club-sponsor-form'))!;
		let onSubmit = (_: { preventDefault(): void }) => {};
		const element = () => ({ style: { display: '' }, disabled: false, textContent: '' });
		const form = {
			...element(),
			addEventListener: (_: string, handler: typeof onSubmit) => { onSubmit = handler; },
			checkValidity: () => valid,
			reportValidity: vi.fn()
		};
		const elements: Record<string, ReturnType<typeof element>> = {
			'club-sponsor-form': form, 'submit-btn': element(), 'form-error': element(), 'success-msg': element()
		};
		const fetch = vi.fn(send);
		new Function('document', 'fetch', 'FormData', script)({ getElementById: (id: string) => elements[id] }, fetch, class {});
		onSubmit({ preventDefault() {} });
		await new Promise((resolve) => setTimeout(resolve));
		return { form, fetch, button: elements['submit-btn'], error: elements['form-error'], success: elements['success-msg'] };
	}

	it.each([true, false])('does not send an invalid form (seeking: %s)', async (seeking) => {
		setSeeking(seeking);
		const { form, fetch } = await submit(false);
		expect(form.reportValidity).toHaveBeenCalledOnce();
		expect(fetch).not.toHaveBeenCalled();
	});

	it.each([
		['refused', true, async () => ({ ok: false })],
		['refused', false, async () => ({ ok: false })],
		['unreachable', true, async () => { throw new Error('offline'); }],
		['unreachable', false, async () => { throw new Error('offline'); }]
	])('shows the error and keeps the form when sending is %s (seeking: %s)', async (_, seeking, send) => {
		setSeeking(seeking);
		const { form, fetch, button, error, success } = await submit(true, send);
		expect(fetch).toHaveBeenCalledOnce();
		expect(error.style.display).toBe('block');
		expect(form.style.display).toBe('');
		expect(success.style.display).toBe('');
		expect(button.disabled).toBe(false);
	});

	it.each([true, false])('swaps the form for the confirmation once it is sent (seeking: %s)', async (seeking) => {
		setSeeking(seeking);
		const { form, fetch, success } = await submit(true);
		expect(fetch).toHaveBeenCalledOnce();
		expect(form.style.display).toBe('none');
		expect(success.style.display).toBe('block');
	});
});

describe('/sponsorship/how-to-ask', () => {
	it.each([true, false])('says how each sponsorship is paid for in step 2 (seeking: %s)', async (seeking) => {
		setSeeking(seeking);
		const page = text(await render(HowToAskPage));
		expect(page.slice(page.lastIndexOf('What happens next'))).toContain(
			'2 They choose a sponsorship on our site and send us their details. Digital and Field are paid online straight after. For Team and Club, we get in touch first. 3 '
		);
		expect(page).not.toMatch(/choose a tier, and pay online|5 minutes/);
	});

	// <wbr> lets the long link wrap on a phone. It isn't part of the copied text.
	const template = (html: string) => straight(html.match(/<pre id="tpl-club"[^>]*>([\s\S]*?)<\/pre>/)![1]).replace(/<wbr[^>]*>/g, '');

	it('asks for a club sponsor above the templates, and has a template for it', async () => {
		const html = await render(HowToAskPage);
		expectInOrder(text(html), [ASK_LINE, 'Ready-made message templates']);
		expect(template(html)).toContain(`Would you consider being our 2026/27 club sponsor?`);
		expect(template(html)).toContain('your logo goes on the back of every junior and senior jersey');
		expect(template(html)).toContain(PRICE);
		expect(template(html)).toContain('metfordcobras.com.au/sponsorship/club\n');
	});

	it('copies the club template from its own button', async () => {
		const html = await render(HowToAskPage);
		const script = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((code) => code.includes('data-copy-btn'))!;
		const targets = [...html.matchAll(/<button[^>]*data-copy-target="([^"]+)"/g)].map((m) => m[1]);
		expect(targets.filter((id) => id === 'tpl-club')).toHaveLength(1);

		let click = () => {};
		const button = { textContent: 'Copy', getAttribute: () => 'tpl-club', addEventListener: (_: string, handler: () => void) => { click = handler; } };
		const writeText = vi.fn(async (_: string) => {});
		new Function('document', 'navigator', 'setTimeout', script)(
			{ querySelectorAll: () => [button], getElementById: (id: string) => (id === 'tpl-club' ? { innerText: template(html) } : null) },
			{ clipboard: { writeText } },
			() => {}
		);
		click();
		expect(writeText).toHaveBeenCalledExactlyOnceWith(template(html));
	});
});

// Every page that uses the shared layout, and so the shared footer
const sources = import.meta.glob<{ default: Page }>('../src/pages/**/*.astro');
const withFooter = Object.keys(sources).filter((path) => readFileSync(new URL(path, import.meta.url), 'utf8').includes('<BaseLayout'));

async function renderPath(path: string) {
	if (!path.includes('[')) return render((await sources[path]()).default);
	// The only page made from a list: any one of its entries will do
	expect(path).toContain('agm/roles/[role].astro');
	const { getStaticPaths } = rolePage as unknown as { getStaticPaths(): { params: object; props: object }[] };
	return render(rolePage.default as Page, getStaticPaths()[0]);
}

describe('every page with the shared footer', () => {
	it('is found', () => {
		expect(withFooter.length).toBeGreaterThan(20);
		for (const page of ['index', 'register', 'survey-2027', 'sponsorship/club']) expect(withFooter).toContain(`../src/pages/${page}.astro`);
	});

	it.each(withFooter)('%s links to the club sponsor page from its footer, only while seeking', async (path) => {
		const seeking = await renderPath(path);
		expect(seeking.match(FOOTER_LINK)).toHaveLength(1);
		expect(seeking.slice(seeking.indexOf('<footer')).match(FOOTER_LINK)).toHaveLength(1);

		setSeeking(false);
		// The whole page, so descriptions and hidden parts count too
		expect(straight(await renderPath(path))).not.toMatch(
			/club sponsor wanted|spot is open|one club sponsor|name on every Cobras jersey|looking for a club sponsor|become our club sponsor|becoming the [^"]*club sponsor|tpl-club|\/sponsorship\/club\s/i
		);
	});
});

describe('once the club sponsor spot is taken', () => {
	it('the Club tier card stays, without "Available"', async () => {
		setSeeking(false);
		const html = await render(SponsorshipPage);
		expect(text(html)).not.toMatch(/\bAvailable\b/);
		const card = text(clubCard(html));
		expect(card).toContain(PRICE);
		for (const benefit of S.tiers.club.benefits) expect(card).toContain(straight(benefit));
		expect(clubCard(html)).toContain('href="/sponsorship/club"');
	});

	it('/sponsorship/club keeps what is included, the figures, the form and the email link', async () => {
		setSeeking(false);
		const html = await render(ClubPage);
		expect(text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1])).toBe('Club Sponsorship');
		expect(formHeading(html)).toBe(FUTURE);
		expectInOrder(straight(html), ["What's included", ...S.tiers.club.benefits.map(straight), 'Who sees it', 'id="club-sponsor-form"', 'Rather talk first?']);
	});

	it('/sponsorship/club says so above the price, and links to the other sponsorships', async () => {
		setSeeking(false);
		const html = await render(ClubPage);
		expect(text(main(html))).toContain(`Club Sponsorship ${TAKEN} ${PRICE_LINE} Express your interest &#8595;`);
		expect(main(html)).toMatch(/<a [^>]*href="\/sponsorship"[^>]*>see our other sponsorships<\/a>/);
		// The whole page, description included
		expect(straight(html)).not.toMatch(/spot is open|we take one|does not guarantee|for the 2026\/27 season\./i);
	});

	it('open teams still say "Available"', async () => {
		setSeeking(false);
		expect(text(await render(TeamPage)).match(/\bAvailable\b/g)).toHaveLength(2);
	});
});

describe.each([true, false])('prime placement benefit (seeking: %s)', (seeking) => {
	// Written out rather than read from the config, so a change to the promise has to be made on purpose
	const JERSEYS = 'Your logo on the back of all team jerseys for both junior and senior teams';
	const PRIME = 'Prime placement across all social media posts, email newsletters, and signage throughout the season';
	// Each list item without the dash or arrow in front of it
	const items = (html: string) =>
		[...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1].replace(/<span[^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/, '')));

	it.each([
		['under "What\'s included" on /sponsorship/club', ClubPage, (html: string) => html.slice(html.indexOf('What&#8217;s included'), html.indexOf('Who sees it'))],
		['on only the Club card on /sponsorship', SponsorshipPage, clubCard]
	])('comes once, straight after the jersey logo, %s', async (_, page, part) => {
		setSeeking(seeking);
		const html = await render(page);
		const list = items(part(html));
		expect(list).toContain(JERSEYS);
		expect(list[list.indexOf(JERSEYS) + 1]).toBe(PRIME);
		// The whole page, so another tier's card or a second mention counts too
		expect(text(html).match(/prime placement/gi)).toHaveLength(1);
	});
});
