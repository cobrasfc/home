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

describe('shared links that name an age group', () => {
	const duringEarlyBird = '2027-01-10T12:00:00+11:00';

	// Every notice in the built page: which group it's for, where it goes, whether it starts hidden, and its words.
	function notices(html: string) {
		return [...html.matchAll(/<a\b([^>]*\sdata-group-notice="([^"]*)"[^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, id, body]) => ({
			id,
			href: attrs.match(/\shref="([^"]*)"/)?.[1],
			hidden: /\shidden(?=[\s=]|$)/.test(attrs),
			text: body.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
		}));
	}

	// Run the page's own notice script against a given address, and return the ids of the notices left showing.
	// The stand-in elements only allow reading the id and setting `hidden`; anything else (such as writing text or HTML
	// into the notice) throws, because nothing from the address may reach the page.
	function shownAt(html: string, search: string) {
		const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('data-group-notice'));
		expect(script, 'notice script').toBeDefined();
		const refuse = (_: object, key: string | symbol): never => {
			throw new Error(`The notice script touched "${String(key)}"`);
		};
		const elements = notices(html).map((n) => {
			const allowed = { id: n.id, hidden: n.hidden, getAttribute: () => n.id };
			return new Proxy(allowed, {
				get: (el, key) => (key in el ? Reflect.get(el, key) : refuse(el, key)),
				set: (el, key, value) => (key === 'hidden' ? Reflect.set(el, key, value) : refuse(el, key))
			});
		});
		new Function('location', 'document', script ?? '')({ search }, { querySelectorAll: () => elements });
		return elements.filter((el) => !el.hidden).map((el) => el.id);
	}

	it('has one notice per player group, naming its label and ages and going to its card', async () => {
		const html = await renderAt(duringEarlyBird);
		const all = notices(html);
		expect(all.map((n) => n.id)).toEqual(R.players.map((p) => p.id));
		R.players.forEach((p, i) => {
			expect(all[i].text).toContain(`Looking for ${p.label} (${p.ages}`);
			expect(all[i].text).toContain(`Go to the ${p.label} card`);
			expect(all[i].text).not.toContain('$');
			for (const other of R.players) if (other !== p) expect(all[i].text).not.toContain(other.label);
			expect(all[i].href).toBe(`#rego-${p.id}`);
			expect(html.split(`id="rego-${p.id}"`)).toHaveLength(2);
			expect(html.indexOf(`data-group-notice="${p.id}"`)).toBeLessThan(html.indexOf('<h1'));
		});
	});

	it('keeps every notice hidden in the built page, for visitors without JavaScript', async () => {
		const all = notices(await renderAt(duringEarlyBird));
		expect(all).toHaveLength(R.players.length);
		expect(all.every((n) => n.hidden)).toBe(true);
	});

	it.each([...R.players])('?group=$id shows only that notice, in both price states', async ({ id }) => {
		for (const time of [duringEarlyBird, '2027-02-13T00:01:00+11:00']) {
			expect(shownAt(await renderAt(time), `?group=${id}`)).toEqual([id]);
		}
	});

	it.each(['?group=Juniors', '?group=%20juniors%20', '?fbclid=abc&group=juniors', '?group=juniors&group=minis'])(
		'%s shows the Juniors notice',
		async (search) => {
			expect(shownAt(await renderAt(duringEarlyBird), search)).toEqual(['juniors']);
		}
	);

	it.each(['', '?group=', '?group=u9', '?group=junior', '?group=coach', '?group=<b>hi</b>', '?group=&group=juniors'])(
		'"%s" shows no notice',
		async (search) => {
			expect(shownAt(await renderAt(duringEarlyBird), search)).toEqual([]);
		}
	);

	it.each(['?group=juniors&from=<b>hi</b>', '?group=juniors&from=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', '?group=juniors&from=Coach%20Sam'])(
		'%s shows the Juniors notice without writing anything from the address',
		async (search) => {
			expect(shownAt(await renderAt(duringEarlyBird), search)).toEqual(['juniors']);
		}
	);
});
