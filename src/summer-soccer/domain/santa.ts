// Team photos with Santa (Round 10, Dec 2026) — which nights apply to the followed teams, and where Santa sits among
// that night's games. Pure functions; the nights and wording live in SUMMER_SCHEDULE.santa.
import { SUMMER_SCHEDULE } from '../../site.config';
import type { CivilDate, Fixture } from './types';
import { zonedTimeToInstant } from '../utils/timezone';

export interface SantaNight {
	id: string;
	date: CivilDate;
	startMinutes: number;
	endMinutes: number;
	/** When Santa leaves — the entry disappears after this */
	end: Date;
}

const minutes = (hhmm: string) => {
	const [h, m] = hhmm.split(':').map(Number);
	return h * 60 + m;
};

const NIGHTS: SantaNight[] = SUMMER_SCHEDULE.santa.nights.map((n) => {
	const [year, month, day] = n.date.split('-').map(Number);
	const date = { year, month, day };
	return { id: `santa-${n.date}`, date, startMinutes: minutes(n.start), endMinutes: minutes(n.end), end: zonedTimeToInstant(date, minutes(n.end)) };
});

const civil = (iso: string): CivilDate => {
	const [year, month, day] = iso.split('-').map(Number);
	return { year, month, day };
};
const MAP_FROM = zonedTimeToInstant(civil(SUMMER_SCHEDULE.santa.mapFrom), 0);
const LAST_END = Math.max(...NIGHTS.map((n) => n.end.getTime()));

/** The Santa night on a date ("2026-12-14"), if any */
export function santaNightOn(isoDate: string): SantaNight | null {
	return NIGHTS.find((n) => sameDay(n.date, civil(isoDate))) ?? null;
}

/** Whether the map shows Santa's photo spot: from `mapFrom` until Santa leaves on the last night. */
export function santaOnMap(now: Date): boolean {
	return NIGHTS.length > 0 && now.getTime() >= MAP_FROM.getTime() && now.getTime() < LAST_END;
}

export const sameDay =(a: CivilDate | null | undefined, b: CivilDate | null | undefined) =>
	!!a && !!b && a.year === b.year && a.month === b.month && a.day === b.day;

/** Santa nights when a followed team is at the ground (a game going ahead, or a bye), until Santa leaves. */
export function santaNightsFor(fixtures: Fixture[], now: Date): SantaNight[] {
	return NIGHTS.filter((n) => now.getTime() < n.end.getTime() && fixtures.some((f) => f.status === 'scheduled' && sameDay(f.date, n.date)));
}

export type Entry = { kind: 'game'; fixture: Fixture } | { kind: 'santa'; night: SantaNight };

/**
 * Fixtures (chronological) with each Santa night slotted in among that night's games: before the first game that
 * kicks off once Santa has arrived (wave 2), otherwise after the night's last game (wave 1, or a bye).
 * A night with no fixture in the list is left out — the caller shows it on its own.
 */
export function withSanta(fixtures: Fixture[], nights: SantaNight[]): Entry[] {
	const out: Entry[] = [];
	const placed = new Set<SantaNight>();
	const place = (night: SantaNight | undefined) => {
		if (night && !placed.has(night)) {
			out.push({ kind: 'santa', night });
			placed.add(night);
		}
	};
	fixtures.forEach((fixture, i) => {
		const night = nights.find((n) => sameDay(n.date, fixture.date));
		if (night && fixture.startMinutes != null && fixture.startMinutes >= night.startMinutes) place(night);
		out.push({ kind: 'game', fixture });
		if (!sameDay(fixtures[i + 1]?.date, fixture.date)) place(night);
	});
	return out;
}
