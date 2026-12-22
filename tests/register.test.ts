import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RegisterPage from '../src/pages/register.astro';
import { REGISTRATION_2027 as R, SITE } from '../src/site.config';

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

// What a reader sees: tags dropped, whitespace collapsed.
function text(html: string) {
	return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim();
}

// The price in each "$X with a(n Active Kids) voucher".
function voucherPrices(html: string) {
	return [...text(html).matchAll(/(\S+) with an? (?:Active Kids )?voucher/g)].map((m) => m[1]);
}

const originalPrices =R.players.map((p) => ({ ...p.prices }));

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

	it.each([...R.players])('$label: Active Kids price is the early bird price less the voucher', async ({ id, prices, activeKids }) => {
		// The config only says who is eligible, so read the price from the card. The first one listed is the early bird's.
		const c = card(await renderAt('2027-01-10T12:00:00+11:00'), id);
		expect(voucherPrices(earlyPart(c))[0]).toBe(activeKids ? `$${prices.earlyBird - R.activeKidsVoucher}` : undefined);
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
			expect(c.includes('with an Active Kids voucher')).toBe(p.activeKids);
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

describe('Active Kids voucher', () => {
	const lastMinute = '2027-02-12T23:59:00+11:00';
	const dayAfter = '2027-02-13T00:00:00+11:00';
	const eligible = [
		{ id: 'minis', early: '$75', full: '$145', fullWithVoucher: '$95' },
		{ id: 'juniors', early: '$145', full: '$215', fullWithVoucher: '$165' },
		{ id: 'youth', early: '$195', full: '$265', fullWithVoucher: '$215' }
	];

	const fullPart = (cardHtml: string) => cardHtml.slice(cardHtml.indexOf('data-phase="full"'));
	const section = (html: string, from: string, to: string) => {
		const start = html.indexOf(from);
		expect(start, from).toBeGreaterThan(-1);
		return text(html.slice(start, html.indexOf(to, start)));
	};

	it('comes off the early bird price up to the end of 12 February, and says what it will be afterwards', async () => {
		const html = await renderAt(lastMinute);
		for (const { id, early, full, fullWithVoucher } of eligible) {
			const c = card(html, id);
			expect(isHidden(c, 'early')).toBe(false);
			expect(isHidden(c, 'full')).toBe(true);
			expect(voucherPrices(earlyPart(c))).toEqual([early, fullWithVoucher]);
			expect(text(earlyPart(c))).toContain(`Then ${full} after 12 February, or ${fullWithVoucher} with a voucher`);
		}
	});

	it('comes off the full price from 13 February', async () => {
		const html = await renderAt(dayAfter);
		for (const { id, full, fullWithVoucher } of eligible) {
			const c = card(html, id);
			expect(isHidden(c, 'early')).toBe(true);
			expect(isHidden(c, 'full')).toBe(false);
			expect(text(fullPart(c))).toContain(`${full} for the season`);
			expect(voucherPrices(fullPart(c))).toEqual([fullWithVoucher]);
		}
	});

	it('follows the configured prices', async () => {
		setPrices('minis', { earlyBird: 130, full: 160 });
		const c = card(await renderAt(lastMinute), 'minis');
		expect(voucherPrices(earlyPart(c))).toEqual(['$80', '$110']);
		expect(voucherPrices(fullPart(c))).toEqual(['$110']);
	});

	it.each([lastMinute, dayAfter])('is explained the same way, and never offered to seniors, at %s', async (time) => {
		const html = await renderAt(time);
		// card() starts inside the opening tag; the '<' lets text() drop that tag's attributes too
		expect(text(`<${card(html, 'seniors')}`)).not.toMatch(/voucher/i);

		const comesOff = 'The $50 comes off the early bird price or, after 12 February, the full price.';
		const faq = section(html, 'Can I use an Active Kids voucher?', '</details>');
		expect(faq).toContain(comesOff);
		expect(faq).toContain('All age players aren’t eligible.');
		expect(text(html).split(comesOff)).toHaveLength(2); // said once on the page
	});

	it.each([lastMinute, dayAfter])('has no later price on a card whose full price is TBC, at %s', async (time) => {
		setPrices('minis', { full: null });
		const html = await renderAt(time);
		const minis = card(html, 'minis');
		expect(voucherPrices(earlyPart(minis))).toEqual(['$75']);
		expect(voucherPrices(fullPart(minis))).toEqual([]);
		expect(text(fullPart(minis))).toContain('TBC for the season');
		expect(html).not.toContain('NaN');
		expect(voucherPrices(fullPart(card(html, 'juniors')))).toEqual(['$165']);
	});
});

describe('short page with details behind a tap', () => {
	const duringEarlyBird = '2027-01-10T12:00:00+11:00';
	const afterEarlyBird = '2027-02-13T12:00:00+11:00';

	const decode = (s: string) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&#38;|&amp;/g, '&');
	// The page's own content, without the shared header and footer (their menus use <details> too)
	const content = (html: string) => html.slice(html.indexOf('<section id="register"'), html.indexOf('<dialog id="price"'));
	const closedParts = (html: string) => [...html.matchAll(/<details[^>]*>[\s\S]*?<\/details>/g)].map((m) => m[0]);
	const count = (haystack: string, needle: string) => haystack.split(needle).length - 1;
	// One whole card, including what comes after its register button
	const wholeCard = (html: string, id: string) => {
		const start = html.indexOf(`<div id="rego-${id}"`);
		expect(start, `card for ${id}`).toBeGreaterThan(-1);
		return html.slice(start, html.indexOf('<div id="rego-', start + 1));
	};
	// What shows before anything is opened: no closed parts, and only the price block for the current phase
	const visible = (cardHtml: string, phase: 'early' | 'full') => {
		expect(isHidden(cardHtml, phase)).toBe(false);
		const other = phase === 'early'
			? cardHtml.slice(cardHtml.indexOf('<div class="mt-3" data-phase="full"'), cardHtml.indexOf('</div>', cardHtml.indexOf('data-phase="full"')))
			: cardHtml.slice(cardHtml.indexOf('<div class="mt-3" data-phase="early"'), cardHtml.indexOf('<div class="mt-3" data-phase="full"'));
		expect(other).not.toBe('');
		return cardHtml.replace(other, '').replace(/<details[^>]*>[\s\S]*?<\/details>/g, '');
	};

	it.each([
		{ time: duringEarlyBird, phase: 'early' as const },
		{ time: afterEarlyBird, phase: 'full' as const }
	])('cards show what people need to choose without opening anything, at $time', async ({ time, phase }) => {
		const html = content(await renderAt(time));
		for (const p of R.players) {
			const shown = visible(wholeCard(html, p.id), phase);
			const words = decode(text(shown));
			const price = phase === 'early' ? p.prices.earlyBird : p.prices.full;
			expect(words).toContain(p.ages);
			expect(words).toContain(p.blurb);
			expect(words).toContain(`$${price}`);
			expect(voucherPrices(shown)[0]).toBe(p.activeKids ? `$${price - R.activeKidsVoucher}` : undefined);
			expect(words.includes('PlayFootball shows a different price at first')).toBe(p.playFootballPriceDiffers);
			expect(shown).toContain(`href="${p.url}"`);
			if (phase === 'early') {
				expect(savings(shown)).toEqual([`$${p.prices.full - p.prices.earlyBird}`]);
				expect(words).toContain(`Then $${p.prices.full} after ${R.earlyBird.label}`);
			}
		}
	});

	it('shows volunteer links and contact details without opening anything', async () => {
		const shown = content(await renderAt(duringEarlyBird)).replace(/<details[^>]*>[\s\S]*?<\/details>/g, '');
		for (const o of R.officials) expect(shown).toContain(`href="${o.url}"`);
		expect(shown).toContain(`href="mailto:${SITE.contact.email}"`);
		expect(shown).toContain(SITE.contact.phone);
	});

	it('keeps every detail', async () => {
		const html = content(await renderAt(duringEarlyBird));
		const words = decode(text(html));
		for (const p of R.players) {
			const c = decode(text(closedParts(wholeCard(html, p.id)).join('')));
			for (const { value, note } of Object.values(p.format.labels)) {
				expect(c).toContain(text(value)); // text() also evens out non-breaking spaces
				expect(c).toContain(text(note));
			}
			if ('key' in p.format) expect(c).toContain(p.format.key);
		}
		for (const item of [...R.included, ...R.additional]) expect(words).toContain(item);
		for (const s of R.season) {
			expect(words).toContain(s.label);
			expect(words).toContain(s.value);
		}
		expect(words).toContain(R.seasonNote);
		expect(html).toContain('https://www.google.com/maps/search/');
		// Moved here from copy that was cut
		expect(words).toContain('Cobras club discount taken off');
		expect(words).toContain('it takes you to the Cobras registration you picked');
		expect(words).toContain('All our teams are travelling teams');
	});

	it('explains each thing once', async () => {
		const html = content(await renderAt(duringEarlyBird));
		const words = decode(text(html));
		expect(html).not.toContain('<table');
		expect(count(words, 'NSW Government Active Kids voucher')).toBe(1);
		expect(count(words, SITE.location.groundName)).toBe(1);
		expect(count(words, SITE.location.addressLine)).toBe(1);
		expect(count(words, 'Log in or sign up')).toBe(1);
		expect(count(words, 'login screen')).toBe(1);
	});

	it('uses native controls that start closed and have a label', async () => {
		const parts = closedParts(content(await renderAt(duringEarlyBird)));
		expect(parts.length).toBeGreaterThan(R.players.length);
		for (const part of parts) {
			expect(part).not.toMatch(/^<details[^>]*\sopen/);
			const label = part.match(/^<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? '';
			expect(text(label.replace(/<span aria-hidden[\s\S]*?<\/span>/, ''))).not.toBe('');
			expect(part).not.toMatch(/\son\w+=/);
		}
	});

	it('keeps the targets of existing links', async () => {
		const html = await renderAt(duringEarlyBird);
		expect(html).toContain('href="#steps"');
		// The id is on the closed part itself, so the label is reached with JavaScript off
		const steps = closedParts(html).find((d) => /^<details[^>]*\sid="steps"/.test(d));
		expect(steps).toContain('Pick your link');
		expect(html).toContain('<dialog id="price"');
		for (const p of [...R.players, { id: 'officials' }]) expect(count(html, `id="rego-${p.id}"`)).toBe(1);
	});
});
