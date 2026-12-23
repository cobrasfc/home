import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import SponsorshipPage from '../src/pages/sponsorship.astro';
import ClubPage from '../src/pages/sponsorship/club.astro';
import DigitalPage from '../src/pages/sponsorship/digital.astro';
import FieldPage from '../src/pages/sponsorship/field.astro';
import HowToAskPage from '../src/pages/sponsorship/how-to-ask.astro';
import TeamPage from '../src/pages/sponsorship/team.astro';
import EnquirePage from '../src/pages/sponsorship/team/enquire.astro';
import { SPONSORSHIP as S } from '../src/site.config';
import { text as plain } from './html';

const PAGES = {
	'sponsorship': SponsorshipPage,
	'sponsorship/club': ClubPage,
	'sponsorship/digital': DigitalPage,
	'sponsorship/field': FieldPage,
	'sponsorship/how-to-ask': HowToAskPage,
	'sponsorship/team': TeamPage,
	'sponsorship/team/enquire': EnquirePage
};
type PageName = keyof typeof PAGES;
const names = Object.keys(PAGES) as PageName[];
const html = {} as Record<PageName, string>;

beforeAll(async () => {
	const container = await AstroContainer.create();
	for (const name of names) html[name] = await container.renderToString(PAGES[name]);
});

// Numeric entities are decoded and curly apostrophes straightened, so copy can be compared as it reads.
const decode = (s: string) =>
	s.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/’/g, "'");
const text = (s: string) => plain(decode(s));

// The words inside one element, by id. Only for elements with no nested element of the same kind.
function byId(page: string, id: string) {
	const match = page.match(new RegExp(`<(\\w+)[^>]*\\sid="${id}"[^>]*>([\\s\\S]*?)</\\1>`));
	expect(match, `#${id}`).not.toBeNull();
	return text(match![2]);
}

const OFFER = 'one free registration, of any type, in the year the sponsorship takes effect.';
const dollarAmounts = (s: string) => s.match(/\$[\d,]*\d/g) ?? [];

describe('every sponsorship page', () => {
	it.each(names)('%s has none of the old facts, even in hidden parts', (name) => {
		for (const old of ['$200', '$2,000', '$350', '70k', '70,000', '15,000', 'November 2026', 'Windsor', '25/26']) {
			expect(decode(html[name])).not.toContain(old);
		}
	});

	it.each(names)('%s has no price, club figure or payment link typed into its source', (name) => {
		const source = readFileSync(new URL(`../src/pages/${name}.astro`, import.meta.url), 'utf8');
		expect(source).not.toMatch(/\$\d|square\.link|\b500k\b|\b130\b|\b312\b|half a million/i);
	});
});

describe('club figures', () => {
	it.each(['sponsorship', 'sponsorship/digital', 'sponsorship/field'] as const)('%s shows the four figures, then who follows us', (name) => {
		const page = text(html[name]);
		expect(page).toContain(
			'500k Facebook views a year 130 Winter members 312 Summer 6s players 14 Finals matches hosted in 2026 ' +
				'Four in five of our Facebook followers are aged 25 to 54, and 60% are women.'
		);
		expect(page).not.toMatch(/Registered members|Games per season|Years in the community/);
	});
});

describe('prices and payment', () => {
	it('/sponsorship shows each tier with its price and benefits', () => {
		const page = text(html['sponsorship']);
		const prices = { club: '$5,000', team: '$500–$1,000', field: '$600', digital: '$300' };
		for (const [id, price] of Object.entries(prices)) {
			const tier = S.tiers[id as keyof typeof S.tiers];
			expect(page).toContain(`${tier.name} Sponsorship ${price}`);
			for (const benefit of tier.benefits) expect(page).toContain(decode(benefit));
		}
		expect(page).toContain('about half a million Facebook views a year');
	});

	it.each([
		['sponsorship/digital', '$300', 'https://square.link/u/RBK0ikK1'],
		['sponsorship/field', '$600', 'https://square.link/u/vRimv3Dv']
	] as const)('%s asks for %s and goes to its own Square page', (name, price, url) => {
		expect(dollarAmounts(text(html[name]))).toEqual([price, price]);
		expect(html[name].match(/https:\/\/square\.link[^"'\s]*/g)).toEqual([url]);
		expect(html[name]).toContain(`paymentUrl = "${url}"`);
		expect(html[name]).toContain('window.location.href = paymentUrl;');
	});
});

describe('message templates', () => {
	const teamPrices = S.teamGroups.flatMap((group) => group.teams.map((team) => team.price));
	const prices = [S.tiers.club.price, S.tiers.field.price, S.tiers.digital.price, ...teamPrices];
	const lowest = `$${Math.min(...prices).toLocaleString('en-AU')}`;
	const highest = `$${Math.max(...prices).toLocaleString('en-AU')}`;

	it('quote the lowest and highest prices in the config', () => {
		expect([lowest, highest]).toEqual(['$300', '$5,000']);
		const page = html['sponsorship/how-to-ask'];
		expect(dollarAmounts(byId(page, 'tpl-whatsapp'))).toEqual([lowest]);
		expect(dollarAmounts(byId(page, 'tpl-email'))).toEqual([lowest, highest]);
		expect(dollarAmounts(byId(page, 'tpl-social'))).toEqual([]);
	});

	it('name the 2027 season and the member figure', () => {
		const page = html['sponsorship/how-to-ask'];
		expect(byId(page, 'tpl-email')).toContain('for the 2027 season');
		expect(byId(page, 'tpl-email')).toContain('approx. 130 members');
		expect(byId(page, 'tpl-social')).toContain('for the 2027 season');
	});
});

describe('refer a sponsor', () => {
	it.each(['sponsorship', 'sponsorship/how-to-ask'] as const)('%s makes the offer in full', (name) => {
		const page = text(html[name]);
		expect(page).toContain(`Refer a business that becomes a sponsor and you get ${OFFER}`);
		expect(html[name]).not.toMatch(/free rego|worth up to/i);
	});

	it('how-to-ask makes the same offer in "What happens next" and uses the figures in words', () => {
		const page = text(html['sponsorship/how-to-ask']);
		const next = page.slice(page.lastIndexOf('What happens next'));
		expect(next).toContain(`You get ${OFFER} We'll reach out to confirm`);
		const why = page.slice(0, page.indexOf('Who to think about'));
		expect(why).toContain('approx. 130 members');
		expect(why).toContain('about half a million Facebook views a year');
	});
});

describe('club sponsorship', () => {
	it('is open, with no closing date', () => {
		expect(S.clubSponsor.seeking).toBe(true);
		const page = text(html['sponsorship/club']);
		expect(page).toContain(
			'We take one club sponsor each season, and the 2026/27 spot is open. Submitting an expression of interest does not guarantee Club Sponsorship.'
		);
		expect(page).not.toMatch(/Expressions of interest close|until November/i);
	});

	it('confirms with only the agreed words and the link back', () => {
		expect(byId(html['sponsorship/club'], 'success-msg')).toBe(
			"Thanks, we've got your details. Someone from the committee will be in touch. Back to sponsorship →"
		);
	});
});

describe('teams', () => {
	it("show name, price and this season's sponsor, as before", () => {
		const page = html['sponsorship/team'];
		const cards = page.split('<div class="card flex flex-col').slice(1).map((card) => text(card.slice(card.indexOf('>') + 1)));
		const taken = (sponsor: string) => `26/27 Sponsor ${sponsor} (secured) Not available`;
		const open = '26/27 Sponsor Available Enquire now →';
		const expected = [
			`All Age Men $1,000 ${taken('KFC Thornton')}`,
			`All Age Women $1,000 ${taken('Easts')}`,
			`Under 12/13s $1,000 ${open}`,
			`Under 10/11s $800 ${open}`,
			...[6, 7, 8, 9].map((age) => `Under ${age}'s $500 ${taken('Swirl n Dip')}`)
		];
		// Cut to length, because the last card in a group is followed by the rest of the page
		expect(cards.map((card, i) => card.slice(0, expected[i]?.length))).toEqual(expected);
		expect([...page.matchAll(/enquire\?team=(\w+)/g)].map((m) => m[1])).toEqual(['u12', 'u10']);
	});

	// Runs the enquiry page's own script at an address, and returns what it wrote into the page.
	function enquireAt(search: string) {
		const script = [...html['sponsorship/team/enquire'].matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
			.map((m) => m[1])
			.find((code) => code.includes('team-heading'))!;
		const elements: Record<string, { textContent?: string; value?: string }> = {
			'team-heading': {}, 'team-intro': {}, 'team-hidden': {}, 'subject-hidden': {}
		};
		new Function('window', 'document', script)(
			{ location: { search } },
			{ getElementById: (id: string) => elements[id] ?? null }
		);
		return elements;
	}

	it('fill in the enquiry form from the link', () => {
		const page = enquireAt('?team=u10');
		expect(page['team-heading'].textContent).toBe('Under 10/11s — Sponsorship Enquiry');
		expect(page['team-intro'].textContent).toContain('your Under 10/11s sponsorship ($800)');
		expect(page['team-hidden'].value).toBe('Under 10/11s');
		expect(page['subject-hidden'].value).toBe('Team Sponsorship Enquiry — Under 10/11s');
	});

	it.each(['', '?team=nope', '?team=constructor'])('leave the general enquiry wording for "%s"', (search) => {
		for (const element of Object.values(enquireAt(search))) expect(element).toEqual({});
		expect(byId(html['sponsorship/team/enquire'], 'team-heading')).toBe('Team Sponsorship Enquiry');
	});
});
