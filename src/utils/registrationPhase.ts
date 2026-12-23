// Which stage winter registrations are at, in Sydney time. The build picks the starting phase; RegistrationPhase.astro
// corrects it in the browser as the dates pass, so nobody has to rebuild the site on the day.
import { REGISTRATION_2027 as R } from '../site.config';
import { zonedTimeToInstant } from '../summer-soccer/utils/timezone';

export type Phase = 'before' | 'early' | 'full' | 'closed';

/** The start of a 'YYYY-MM-DD' day in Sydney, or of a day soon after it. */
function startOfDay(day: string, daysLater = 0) {
	const [year, month, date] = day.split('-').map(Number);
	return zonedTimeToInstant({ year, month, day: date + daysLater }, 0).getTime();
}

function dayLabel(day: string, options: Intl.DateTimeFormatOptions) {
	return new Intl.DateTimeFormat('en-AU', { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
}

/** Work this out while a page renders, not on import, so it follows the clock and the config at that moment. */
export function registrationPhase() {
	const closes: string = R.closes; // typed as '' while no date is set
	const opensAt = startOfDay(R.opens);
	// When each phase starts, in order. Before the first one it is 'before'.
	const starts: { phase: Phase; from: number }[] = [
		{ phase: 'early', from: opensAt },
		// Never before opening day, even if opening day is moved past the early bird
		{ phase: 'full', from: Math.max(opensAt, startOfDay(R.earlyBird.lastDay, 1)) }
	];
	if (closes) starts.push({ phase: 'closed', from: startOfDay(closes, 1) });

	const builtAt = Date.now();
	const phase = starts.filter((s) => s.from <= builtAt).pop()?.phase ?? 'before';

	return {
		phase,
		starts,
		builtAt,
		// e.g. '1 January' and '1 January 2027'
		opensLabel: dayLabel(R.opens, { day: 'numeric', month: 'long' }),
		opensLabelWithYear: dayLabel(R.opens, { day: 'numeric', month: 'long', year: 'numeric' }),
		// e.g. 'Saturday 27 February 2027'. Empty while no closing date is set.
		closesLabel: closes && `${dayLabel(closes, { weekday: 'long' })} ${dayLabel(closes, { day: 'numeric', month: 'long', year: 'numeric' })}`,
		/** Attributes for an element that only shows in these phases. */
		showIn: (first: Phase, ...also: Phase[]) => ({
			'data-phase': first,
			'data-phase-also': also.join(' ') || undefined,
			hidden: ![first, ...also].includes(phase)
		})
	};
}
