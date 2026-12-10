// Team photos with Santa (Round 10, Dec 2026): a row in the games list, a block in the hero card, and a card of its
// own when that night's games are no longer listed (e.g. after a wave 1 game finishes, Santa is still there).
import { SUMMER_SCHEDULE } from '../../site.config';
import { formatLongDate, formatShortDate, formatTimeRange, relativeDayLabel } from '../domain/dates';
import type { SantaNight } from '../domain/santa';
import { esc } from '../utils/html';

const SANTA = SUMMER_SCHEDULE.santa;
const time = (night: SantaNight) => formatTimeRange(night) ?? '';

export function SantaRow(night: SantaNight): string {
	return `<li class="ss-item ss-item--santa">
		<div class="ss-item__when">
			<p class="ss-item__date">${esc(formatShortDate(night.date))}</p>
			<p class="ss-item__time">${esc(time(night))}</p>
		</div>
		<div class="ss-item__main">
			<p class="ss-item__meta"><span class="ss-badge ss-badge--santa"><span aria-hidden="true">🎅</span> Christmas special</span></p>
			<p class="ss-item__teams"><strong>${esc(SANTA.title)}</strong></p>
			<p class="ss-item__note">${esc(SANTA.details.slice(0, 2).join(' '))}</p>
		</div>
		<p class="ss-item__field">${esc(SANTA.where)}</p>
	</li>`;
}

/** Red badge in the hero's field-badge spot, so Santa's time can't be mistaken for the game's */
export function SantaBadge(): string {
	return `<p class="ss-fieldbadge ss-fieldbadge--santa"><span class="ss-fieldbadge__emoji" aria-hidden="true">🎅</span><span class="ss-fieldbadge__word">Santa</span></p>`;
}

/** Time + badge + details, laid out like a game block in the hero. `head` is the hero's date heading, if first. */
export function SantaHeroBlock(night: SantaNight, label: string, head: string, later: boolean): string {
	return `<div class="ss-hero__game${later ? ' ss-hero__game--later' : ''}">
		<div class="ss-hero__whenwhere">
			<div class="ss-hero__when">
				${head}
				<p class="ss-hero__gamelabel">${esc(label)}</p>
				<p class="ss-hero__time">${esc(time(night))}</p>
			</div>
			${SantaBadge()}
		</div>
		<div class="ss-santa">
			<p class="ss-santa__title">${esc(SANTA.title)}</p>
			<p class="ss-santa__where">${esc(SANTA.where)} — look for <span aria-hidden="true">🎅</span> on the map.</p>
			<ul class="ss-santa__details">${SANTA.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
		</div>
	</div>`;
}

/** Santa on a night that isn't otherwise on screen (the night's game has finished, or it's a bye night). */
export function SantaCard(night: SantaNight, now: Date): string {
	const relative = relativeDayLabel(night, now);
	const when = [relative, formatLongDate(night.date), time(night)].filter(Boolean).join(' · ');
	return `<section class="ss-santacard" aria-labelledby="${night.id}-title">
		<h2 class="ss-santacard__title" id="${night.id}-title"><span aria-hidden="true">🎅</span> ${esc(SANTA.title)}</h2>
		<p class="ss-santacard__when">${esc(when)}</p>
		<p class="ss-santacard__where">${esc(SANTA.where)}</p>
		<ul class="ss-santa__details">${SANTA.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
	</section>`;
}
