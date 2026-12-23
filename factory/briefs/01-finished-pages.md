# 01 Take down pages the club has finished with

**After:** 00

## Why
Several pages from 2026 still work for anyone with the link. One still accepts gala day teams for an event that was in September, and one still sells a $30 add-on for a competition that ended on 15 December.

## Remove, and send old links somewhere useful
| Remove | Redirect to |
|---|---|
| `/committee-draft` (old committee, open to search engines) | `/committee` |
| `/club/location` (an empty page) | `/contact-us` |
| `/sponsorship/thankyou` (its form has a placeholder address, so nothing it collects arrives) | `/sponsorship` |
| `/play-football/summer-dual-registration` | `/play-football/summer` |
| `/gala-day`, `/gala-day/register`, `/gala-day/dashboard` | `/news` |

- Add redirects to the `redirects` map in `astro.config.mjs`. Keep the existing one for `/play-football/summer-eoi`.
- Keep the behaviour wording from `/gala-day/code-of-conduct`: leave that page where it is, but take out its link to gala day registration.
- Remove code only these pages used: `GALA_DAY`, `SUMMER_DUAL_REGISTRATION`, `src/data/gala-day-clubs.ts`, the dual registration links in `Header.astro` and `summer.astro`, and the matching README sections. The code stays in git history for next year's gala day.
- `scripts/lint-baseline.txt` lists an error in `gala-day-clubs.ts`. Take that line out when the file goes.

## Leave alone
`google-apps-script/`, `/agm`, `/summer-soccer/*`, `/committee/rego-planner/`.

## Done when
- Each old address lands on its new page in the built site.
- No built page links to a removed page.
- Tests, lint and build pass.
