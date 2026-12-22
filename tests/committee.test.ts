import { existsSync, statSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import CommitteePage from '../src/pages/committee.astro';

let html = '';

beforeAll(async () => {
	const container = await AstroContainer.create();
	html = await container.renderToString(CommitteePage);
});

// What a reader sees: tags dropped, entities decoded, whitespace collapsed.
function text(part: string) {
	return part.replace(/<[^>]*>/g, ' ').replace(/&(amp|#38);/g, '&').replace(/\s+/g, ' ').trim();
}

// The page from one section heading up to the next.
function section(heading: string, next: string) {
	const start = html.search(new RegExp(`<h2[^>]*>${heading}</h2>`));
	const end = html.search(new RegExp(`<h2[^>]*>${next}</h2>`));
	expect(start, heading).toBeGreaterThan(-1);
	expect(end, next).toBeGreaterThan(start);
	return html.slice(start, end);
}

// Each card's photo, alt text and full text, so any extra copy on a card shows up as a difference.
function people(part: string) {
	return [...part.matchAll(/<li[\s\S]*?<\/li>/g)].map(([card]) => ({
		photo: card.match(/<img[^>]*\ssrc="([^"]*)"/)?.[1],
		alt: card.match(/<img[^>]*\salt="([^"]*)"/)?.[1],
		text: text(card)
	}));
}

const person = (role: string, name: string, photo: string) => ({ photo: `/assets/committee/${photo}`, alt: name, text: `${role} ${name}` });

describe('/committee', () => {
	it('lists the executive committee in order, with photo, role and name only', () => {
		expect(people(section('Executive Committee', 'General Committee'))).toEqual([
			person('President & Treasurer', 'Mitchell Barwick', 'mitch.png'),
			person('Secretary & Registrar', 'Jasmine Callan', 'jaz.png'),
			person('Vice President & Grounds Officer', 'Brock Manevski', 'brock-2026.jpg')
		]);
	});

	it('lists the general committee in order, with nothing else under the heading', () => {
		const general = section('General Committee', 'Expressions of interest');
		const expected = [
			person('Canteen Officer', 'Candice Barwick', 'candice-2026.jpg'),
			person('Gear Steward', 'Chad Parsons', 'chad-2026.jpg'),
			person('General Committee', 'Toni Barwick', 'toni-2026.jpg'),
			person('General Committee', 'Sam Johns', 'sam-2026.jpg')
		];
		expect(people(general)).toEqual(expected);
		expect(text(general)).toBe(['General Committee', ...expected.map((p) => p.text)].join(' '));
	});

	it('keeps the Club Referee section', () => {
		expect(text(html)).toContain('Club Referee Club referees are paid volunteers');
	});

	it('shows the Christmas group photo with its caption, under 500 KB', () => {
		const figure = html.match(/<figure[\s\S]*?<\/figure>/)?.[0] ?? '';
		expect(figure).toContain('src="/assets/committee/committee-christmas-2026.jpg"');
		expect(figure).toMatch(/\salt="[^"]*Santa[^"]*"/);
		expect(text(figure)).toBe('Our committee at Christmas 2026, with a visit from Santa.');
		expect(statSync('public/assets/committee/committee-christmas-2026.jpg').size).toBeLessThan(500_000);
	});

	it('only uses committee photos that exist', () => {
		const photos = [...html.matchAll(/src="(\/assets\/committee\/[^"]*)"/g)].map((m) => m[1]);
		expect(photos).toHaveLength(8);
		for (const photo of photos) expect(existsSync(`public${photo}`), photo).toBe(true);
	});
});
