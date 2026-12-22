import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RegisterPage from '../src/pages/register.astro';
import { REGISTRATION_2027 as R } from '../src/site.config';

// Render /register as it would be built at a given moment.
async function renderAt(isoTime: string) {
	vi.useFakeTimers({ now: new Date(isoTime), toFake: ['Date'] });
	const container = await AstroContainer.create();
	return container.renderToString(RegisterPage);
}

// The HTML of one player card, from its id to the end of its register button.
function card(html: string, id: string) {
	const start = html.indexOf(`id="rego-${id}"`);
	expect(start, `card for ${id}`).toBeGreaterThan(-1);
	return html.slice(start, html.indexOf('</a>', start));
}

function isHidden(cardHtml: string, phase: 'early' | 'full') {
	const tag = cardHtml.match(new RegExp(`<\\w+[^>]*data-phase="${phase}"[^>]*>`))?.[0] ?? '';
	expect(tag, `${phase} price block`).not.toBe('');
	return /\shidden(?=[\s=>])/.test(tag);
}

// The early bird part of a card: from its opening tag to where the full price part starts.
function earlyPart(cardHtml: string) {
	const start = cardHtml.indexOf('data-phase="early"');
	const end = cardHtml.indexOf('data-phase="full"');
	expect(start, 'early bird part').toBeGreaterThan(-1);
	expect(end, 'full price part').toBeGreaterThan(start);
	return cardHtml.slice(start, end);
}

// Every "Save ..." amount in some HTML, e.g. ['$20']. Tags are dropped so the markup around it doesn't matter.
function savings(html: string) {
	return [...html.replace(/<[^>]*>/g, ' ').matchAll(/\bSave\s+(\S+)/g)].map((m) => m[1]);
}

const originalPrices = R.players.map((p) => ({ ...p.prices }));

// Change one group's prices for a single test (afterEach puts them back).
function setPrices(id: string, prices: { earlyBird?: number | null; full?: number | null }) {
	Object.assign(R.players.find((p) => p.id === id)!.prices, prices);
}

afterEach(() => {
	vi.useRealTimers();
	R.players.forEach((p, i) => Object.assign(p.prices, originalPrices[i]));
});

describe('registration prices', () => {
	it.each([...R.players])('$label: early bird is cheaper than full price', ({ prices }) => {
		expect(prices.earlyBird).toBeLessThan(prices.full);
	});

	it.each([...R.players])('$label: Active Kids price is the early bird price less the voucher', ({ prices }) => {
		if (prices.activeKids != null) expect(prices.activeKids).toBe(prices.earlyBird - R.activeKidsVoucher);
	});
});

describe('registration links', () => {
	const products = [...R.players, ...R.officials];

	it('all go to a PlayFootball product page', () => {
		for (const p of products) {
			expect(p.url).toMatch(/^https:\/\/registration\.playfootball\.com\.au\/participant\/product-details\/\d+$/);
		}
	});

	it('are different for every age group and role', () => {
		expect(new Set(products.map((p) => p.url)).size).toBe(products.length);
	});
});

describe('/register page', () => {
	it('shows each age group with its own prices and link', async () => {
		const html = await renderAt('2027-01-10T12:00:00+11:00');
		for (const p of R.players) {
			const c = card(html, p.id);
			expect(c).toContain(`$${p.prices.earlyBird}`);
			expect(c).toContain(`$${p.prices.full}`);
			expect(c).toContain(`href="${p.url}"`);
			expect(c.includes('with an Active Kids voucher')).toBe(p.prices.activeKids != null);
		}
	});

	it('shows early bird prices until the end of the last day, Sydney time', async () => {
		const html = await renderAt(`${R.earlyBird.lastDay}T23:59:00+11:00`);
		for (const p of R.players) {
			expect(isHidden(card(html, p.id), 'early')).toBe(false);
			expect(isHidden(card(html, p.id), 'full')).toBe(true);
		}
	});

	it('shows full prices once the early bird has ended', async () => {
		const html = await renderAt('2027-02-13T00:01:00+11:00');
		for (const p of R.players) {
			expect(isHidden(card(html, p.id), 'early')).toBe(true);
			expect(isHidden(card(html, p.id), 'full')).toBe(false);
		}
	});
});

describe('early bird saving', () => {
	const duringEarlyBird = '2027-01-10T12:00:00+11:00';

	it('shows on every card, in the visible early bird part', async () => {
		const html = await renderAt(duringEarlyBird);
		for (const p of R.players) {
			const c = card(html, p.id);
			expect(isHidden(c, 'early')).toBe(false);
			expect(savings(earlyPart(c))).toEqual([`$${p.prices.full - p.prices.earlyBird}`]);
		}
	});

	it('follows the configured prices', async () => {
		setPrices('minis', { earlyBird: 125, full: 155 });
		const html = await renderAt(duringEarlyBird);
		expect(savings(card(html, 'minis'))).toEqual(['$30']);
		for (const p of R.players.filter((p) => p.id !== 'minis')) {
			expect(savings(card(html, p.id))).toEqual([`$${p.prices.full - p.prices.earlyBird}`]);
		}
	});

	it.each([
		{ time: '2027-02-12T23:59:00+11:00', hidden: false },
		{ time: '2027-02-13T00:00:00+11:00', hidden: true }
	])('is in the early bird part of the card at $time (hidden: $hidden)', async ({ time, hidden }) => {
		const html = await renderAt(time);
		for (const p of R.players) {
			const c = card(html, p.id);
			expect(isHidden(c, 'early')).toBe(hidden);
			// Once, and only in the early bird part, so it always hides along with the early bird price
			expect(savings(earlyPart(c))).toHaveLength(1);
			expect(savings(c)).toHaveLength(1);
		}
	});

	it.each([
		{ problem: 'the early bird price is TBC', prices: { earlyBird: null } },
		{ problem: 'the full price is TBC', prices: { full: null } },
		{ problem: 'both prices are the same', prices: { earlyBird: 145, full: 145 } },
		{ problem: 'the full price is lower', prices: { earlyBird: 145, full: 125 } }
	])('is left off when $problem', async ({ prices }) => {
		setPrices('minis', prices);
		const html = await renderAt(duringEarlyBird);
		expect(savings(card(html, 'minis'))).toEqual([]);
		expect(card(html, 'minis')).not.toContain('NaN');
		expect(savings(card(html, 'juniors'))).toHaveLength(1);
	});
});
