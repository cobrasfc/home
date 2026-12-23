// Sponsorship prices and wording worked out from SPONSORSHIP, so no page has to repeat a number.
import { SPONSORSHIP as S } from '../site.config';

/** 1000 -> '$1,000' */
export const dollars = (amount: number) => `$${amount.toLocaleString('en-AU')}`;

export const sponsorTeams = S.teamGroups.flatMap((group) => [...group.teams]);

const teamPrices = sponsorTeams.map((team) => team.price);
const allPrices = [S.tiers.club.price, S.tiers.field.price, S.tiers.digital.price, ...teamPrices];

/** The cheapest and dearest a sponsorship can be, e.g. '$300' and '$5,000' */
export const lowestPrice = dollars(Math.min(...allPrices));
export const highestPrice = dollars(Math.max(...allPrices));

/** e.g. '$500–$1,000' */
export const teamPriceRange = `${dollars(Math.min(...teamPrices))}–${dollars(Math.max(...teamPrices))}`;

/** For sentences: 'approx. 130 members' */
export const membersInWords = `approx. ${S.figures.winterMembers.value} members`;
