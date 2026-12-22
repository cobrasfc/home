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

afterEach(() => {
	vi.useRealTimers();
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
