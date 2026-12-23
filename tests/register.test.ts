import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RegisterPage from '../src/pages/register.astro';
import { REGISTRATION_2027 as R, SITE } from '../src/site.config';

// Render /register as it would be built at a given moment.
async function renderAt(isoTime: string) {
	vi.useRealTimers(); // a second fake time in the same test is ignored otherwise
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

// What shows on screen before anything is opened: closed parts and anything inside a hidden element are dropped.
function shown(html: string) {
	const noContent = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
	let out = '';
	let depth = 0; // how many elements deep we are inside a dropped one
	for (const [part, closing, name, attributes = ''] of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|[^<]+|</g)) {
		const opens = name && !closing && !attributes.endsWith('/') && !noContent.test(name);
		const dropped = name && !closing && (name === 'details' || /\shidden(?=[\s=/]|$)/.test(attributes.replace(/"[^"]*"/g, '""')));
		if (depth === 0 && !dropped) out += part;
		if (opens && (depth > 0 || dropped)) depth++;
		if (closing && depth > 0) depth--;
	}
	return out;
}

// The page after the voucher switch is turned on: what the browser script does to the data-voucher parts.
function switchOn(html: string) {
	return html
		.replace(/(data-voucher="on"[^>]*?)\shidden(="[^"]*")?/g, '$1')
		.replace(/data-voucher="off"/g, 'data-voucher="off" hidden');
}

// Every dollar amount on screen, leaving out the "Save $20" badge and the "$50" in the voucher label
function pricesShown(html: string) {
	return text(shown(html)).replace(/Save \$\d+|Includes \$\d+/g, '').match(/\$\d+|TBC/g) ?? [];
}

const originalVoucher = R.activeKidsVoucher;
const originalPrices =R.players.map((p) => ({ ...p.prices }));

// Change one group's prices for a single test (afterEach puts them back).
function setPrices(id: string, prices: { earlyBird?: number | null; full?: number | null }) {
	Object.assign(R.players.find((p) => p.id === id)!.prices, prices);
}

afterEach(() => {
	vi.useRealTimers();
	R.players.forEach((p, i) => Object.assign(p.prices, originalPrices[i]));
	Object.assign(R, { activeKidsVoucher: originalVoucher });
});

describe('registration prices', () => {
	it.each([...R.players])('$label: early bird is cheaper than full price', ({ prices }) => {
		expect(prices.earlyBird).toBeLessThan(prices.full);
	});

	it.each([...R.players])('$label: Active Kids price is the early bird price less the voucher', async ({ id, prices, activeKids }) => {
		// The config only says who is eligible, so read the price from the card with the voucher switch on
		const c = `<${card(switchOn(await renderAt('2027-01-10T12:00:00+11:00')), id)}`;
		expect(pricesShown(c)).toEqual([`$${activeKids ? prices.earlyBird - R.activeKidsVoucher : prices.earlyBird}`]);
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
			expect(c.includes(`Includes $${R.activeKidsVoucher} Active Kids voucher`)).toBe(p.activeKids);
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
	const groups = [
		{ id: 'minis', early: '$125', earlyWithVoucher: '$75', full: '$145', fullWithVoucher: '$95' },
		{ id: 'juniors', early: '$195', earlyWithVoucher: '$145', full: '$215', fullWithVoucher: '$165' },
		{ id: 'youth', early: '$245', earlyWithVoucher: '$195', full: '$265', fullWithVoucher: '$215' },
		{ id: 'seniors', early: '$365', earlyWithVoucher: '$365', full: '$385', fullWithVoucher: '$385' }
	];

	// card() starts inside the opening tag; the '<' makes it a whole tag again
	const wholeTag = (html: string, id: string) => `<${card(html, id)}`;
	const section = (html: string, from: string, to: string) => {
		const start = html.indexOf(from);
		expect(start, from).toBeGreaterThan(-1);
		return text(html.slice(start, html.indexOf(to, start)));
	};

	it('comes off the early bird price up to the end of 12 February, only with the switch on', async () => {
		const html = await renderAt(lastMinute);
		for (const { id, early, earlyWithVoucher } of groups) {
			expect(pricesShown(wholeTag(html, id))).toEqual([early]);
			expect(pricesShown(wholeTag(switchOn(html), id))).toEqual([earlyWithVoucher]);
			// The saving stays either way
			expect(savings(shown(wholeTag(switchOn(html), id)))).toEqual(['$20']);
		}
	});

	it('comes off the full price from 13 February, only with the switch on', async () => {
		const html = await renderAt(dayAfter);
		for (const { id, full, fullWithVoucher } of groups) {
			expect(pricesShown(wholeTag(html, id))).toEqual([full]);
			expect(text(shown(wholeTag(html, id)))).toContain(`${full} for the season`);
			expect(pricesShown(wholeTag(switchOn(html), id))).toEqual([fullWithVoucher]);
		}
	});

	it('follows the configured prices', async () => {
		setPrices('minis', { earlyBird: 130, full: 160 });
		expect(pricesShown(wholeTag(switchOn(await renderAt(lastMinute)), 'minis'))).toEqual(['$80']);
		expect(pricesShown(wholeTag(switchOn(await renderAt(dayAfter)), 'minis'))).toEqual(['$110']);
	});

	it.each([lastMinute, dayAfter])('is labelled on the cards only while the switch is on, at %s', async (time) => {
		const html = await renderAt(time);
		for (const p of R.players) {
			expect(text(shown(wholeTag(html, p.id)))).not.toMatch(/voucher/i);
			expect(text(shown(wholeTag(switchOn(html), p.id)))).toContain(
				p.activeKids ? 'Includes $50 Active Kids voucher' : 'Active Kids voucher doesn’t apply'
			);
		}
	});

	it('has a switch above the cards that starts off, and hidden until the script can work it', async () => {
		const html = await renderAt(lastMinute);
		const start = html.indexOf('<label');
		expect(start).toBeGreaterThan(-1);
		expect(start).toBeLessThan(html.indexOf('<div id="rego-minis"'));
		const label = html.slice(start, html.indexOf('</label>', start));
		expect(text(label)).toBe('Show pricing with Active Kids Voucher applied');
		expect(label).toMatch(/^<label[^>]*\shidden[\s>]/);
		const input = label.match(/<input[^>]*>/)?.[0] ?? '';
		expect(input).toContain('type="checkbox"');
		expect(input).toContain('role="switch"');
		expect(input).not.toMatch(/\schecked[\s=/>]/);
	});

	it.each([lastMinute, dayAfter])('is explained the same way, and never offered to seniors, at %s', async (time) => {
		const html = await renderAt(time);
		expect(text(wholeTag(html, 'seniors'))).not.toContain('Includes');

		const comesOff = 'The $50 comes off the early bird price or, after 12 February, the full price.';
		const faq = section(html, 'Can I use an Active Kids voucher?', '</details>');
		expect(faq).toContain(comesOff);
		expect(faq).toContain('All age players aren’t eligible.');
		expect(text(html).split(comesOff)).toHaveLength(2); // said once on the page
	});

	it.each([
		{ time: lastMinute, minis: ['$75'], juniors: ['$145'] },
		{ time: dayAfter, minis: ['TBC'], juniors: ['$165'] }
	])('shows TBC, without claiming a voucher, on a card whose price is TBC, at $time', async ({ time, minis, juniors }) => {
		setPrices('minis', { full: null });
		const html = switchOn(await renderAt(time));
		expect(pricesShown(wholeTag(html, 'minis'))).toEqual(minis);
		expect(text(shown(wholeTag(html, 'minis'))).includes('Includes')).toBe(minis[0] !== 'TBC');
		expect(pricesShown(wholeTag(html, 'juniors'))).toEqual(juniors);
		expect(html).not.toContain('NaN');
	});
});

describe('price increase note', () => {
	const during = '2027-02-12T23:59:00+11:00';
	const after = '2027-02-13T00:00:00+11:00';
	const sameForAll = /All prices go up by/;

	it('says once, below the cards, how much prices go up and when', async () => {
		const html = await renderAt(during);
		const page = text(shown(html));
		expect(page.split('All prices go up by $20 after 12 February.')).toHaveLength(2);
		expect(html.search(sameForAll)).toBeGreaterThan(html.indexOf(`href="${R.players[3].url}"`));
	});

	it('is gone from 13 February, along with the savings', async () => {
		const page = shown(await renderAt(after));
		expect(text(page)).not.toMatch(sameForAll);
		expect(savings(page)).toEqual([]);
	});

	it('is in a part the browser script hides, for a page built before the early bird ends', async () => {
		expect(await renderAt(during)).toMatch(/<p[^>]*data-phase="early"[^>]*>All prices go up by/);
	});

	it('follows the configured prices', async () => {
		for (const p of R.players) setPrices(p.id, { full: p.prices.earlyBird + 35 });
		expect(text(shown(await renderAt(during)))).toContain('All prices go up by $35 after 12 February.');
	});

	it.each([
		{ problem: 'the increases differ', prices: { full: 155 } },
		{ problem: 'a price is TBC', prices: { full: null } },
		{ problem: 'one price does not go up', prices: { full: 125 } }
	])('names no amount when $problem', async ({ prices }) => {
		setPrices('minis', prices);
		const page = text(shown(await renderAt(during)));
		expect(page).not.toMatch(sameForAll);
		expect(page).toContain('Early bird prices end on 12 February. Full prices apply from the next day.');
	});
});

describe('PlayFootball price pop-up', () => {
	const link = (html: string, url: string) => {
		const found = html.match(new RegExp(`<a [^>]*href="${url}"[^>]*>`, 'g')) ?? [];
		expect(found, url).toHaveLength(1);
		return found[0] ?? '';
	};

	it('comes first only for groups whose price differs, and every link works without it', async () => {
		const html = await renderAt('2027-01-10T12:00:00+11:00');
		for (const p of R.players) {
			// The script picks links by this attribute being there at all, whatever its value
			expect(link(html, p.url).includes('data-price-first')).toBe(p.playFootballPriceDiffers);
			expect(link(html, p.url)).toContain('target="_blank"');
		}
		for (const o of R.officials) expect(link(html, o.url)).not.toContain('data-price-first');
	});

	it('explains the price, and has no continue button until a group is chosen', async () => {
		const html = await renderAt('2027-01-10T12:00:00+11:00');
		const popUp = html.slice(html.indexOf('<dialog id="price"'), html.indexOf('</dialog>'));
		expect(text(popUp)).toContain('PlayFootball shows a different price at first');
		expect(text(popUp)).toContain('At checkout, the fees will adjust to match what you have been quoted by Metford Cobras.');
		const button = popUp.match(/<a [^>]*data-continue[^>]*>([^<]*)/);
		expect(button?.[1].trim()).toBe('Continue to PlayFootball');
		expect(button?.[0]).toMatch(/\shidden[\s=>]/);
		expect(button?.[0]).toContain('target="_blank"');
		expect(button?.[0]).not.toContain('href');
	});
});

describe('checkout wording', () => {
	const during = '2027-01-10T12:00:00+11:00';
	const popUp = (html: string) => text(html.slice(html.indexOf('<dialog id="price"'), html.indexOf('</dialog>')));
	// The text of one PlayFootball step, from its title to the end of its list item
	const step = (html: string, title: string) => {
		const start = html.indexOf(title);
		expect(start, title).toBeGreaterThan(-1);
		return text(html.slice(start, html.indexOf('</li>', start)));
	};

	const question = 'PlayFootball shows a different price. Which one is right?';
	// The text of the FAQ answer about the price, without its question
	const faqAnswer = (html: string) => {
		const start = html.indexOf('</summary>', html.indexOf(question));
		expect(html).toContain(question);
		return text(html.slice(start, html.indexOf('</details>', start)));
	};
	const higherFirst = 'For Minis, Juniors and Youth, the first price you see will be higher than ours, and it will come down at checkout.';
	const reason = 'This is because PlayFootball does not apply the correct affiliation fees or discounts until all of your details have been entered. At checkout, the fees will adjust to match what you have been quoted by Metford Cobras.';
	const voucher = 'With an Active Kids voucher, the total is $50 less than the price without it.';

	it.each([during, '2027-02-13T12:00:00+11:00'])('says in full, in the pop-up, that the first price is higher and comes down, at %s', async (time) => {
		expect(popUp(await renderAt(time))).toBe([
			'PlayFootball shows a different price at first',
			'As you continue your registration on PlayFootball, the quoted fees will not match what is advertised by Metford Cobras.',
			higherFirst,
			reason,
			'Contact us if you need additional support with registration.',
			voucher,
			'Close Continue to PlayFootball'
		].join(' '));
	});

	it.each([during, '2027-02-13T12:00:00+11:00'])('gives the same explanation in the FAQ, and says not to pay a wrong total, at %s', async (time) => {
		expect(faqAnswer(await renderAt(time))).toBe(
			`The price on this page. ${higherFirst} ${reason} ${voucher} If the checkout total still doesn’t match, don’t pay. Contact us and we’ll sort it out.`
		);
	});

	it('links “Contact us” in the pop-up to the contact page', async () => {
		const html = await renderAt(during);
		const dialog = html.slice(html.indexOf('<dialog id="price"'), html.indexOf('</dialog>'));
		expect(dialog).toMatch(/<a [^>]*href="[^"]*\/contact-us\/?"[^>]*>Contact us<\/a>/);
	});

	it.each([50, 40])('gives the voucher exception in the pop-up, the FAQ and step 4, for a $%i voucher', async (amount) => {
		Object.assign(R, { activeKidsVoucher: amount });
		const html = await renderAt(during);
		// "Than the price without it", so it's right when the cards already have the voucher taken off
		const exception = `With an Active Kids voucher, the total is $${amount} less than the price without it.`;
		expect(step(html, 'Check the total')).toContain(exception);
		expect(popUp(html)).toContain(exception);
		expect(faqAnswer(html)).toContain(exception);
	});

	it('mentions the pop-up in step 1 only as something that may appear', async () => {
		const first = step(await renderAt(during), 'Pick your link');
		expect(first).toContain('If a note about prices pops up, read it, then choose “Continue to PlayFootball”.');
		expect(first).toContain('PlayFootball opens in a new tab.');
	});

	it('spells PlayFootball the same way everywhere', async () => {
		expect(text(await renderAt(during))).not.toContain('Playfootball');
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
	it.each([
		{ time: duringEarlyBird, early: true },
		{ time: afterEarlyBird, early: false }
	])('cards show what people need to choose without opening anything, at $time', async ({ time, early }) => {
		const html = content(await renderAt(time));
		for (const p of R.players) {
			const seen = shown(wholeCard(html, p.id));
			const words = decode(text(seen));
			expect(words).toContain(p.ages);
			expect(words).toContain(p.blurb);
			expect(pricesShown(card(seen, p.id))).toEqual([`$${early ? p.prices.earlyBird : p.prices.full}`]);
			expect(savings(seen)).toEqual(early ? [`$${p.prices.full - p.prices.earlyBird}`] : []);
			expect(words.includes(`Early bird until ${R.earlyBird.label}`)).toBe(early);
			expect(words).not.toContain('PlayFootball shows a different price');
			expect(seen).toContain(`href="${p.url}"`);
			expect(seen.match(/<svg/g)).toHaveLength(4);
			for (const { value, note } of Object.values(p.format.labels)) {
				expect(words).toContain(text(value)); // text() also evens out non-breaking spaces
				expect(words).toContain(text(note));
			}
			if ('key' in p.format) expect(words).toContain(p.format.key);
		}
	});

	it('shows volunteer links and contact details without opening anything', async () => {
		const seen = shown(content(await renderAt(duringEarlyBird)));
		for (const o of R.officials) expect(seen).toContain(`href="${o.url}"`);
		expect(seen).toContain(`href="mailto:${SITE.contact.email}"`);
		expect(seen).toContain(SITE.contact.phone);
	});

	it('keeps every detail', async () => {
		const html = content(await renderAt(duringEarlyBird));
		const words = decode(text(html));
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
