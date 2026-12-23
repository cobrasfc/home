# 02 Make registration wording change by itself on opening day

**After:** 00

## Why
Registrations open on 1 January 2027. The home page says "2027 registrations open 1st January 2027" and `/register` says "Registrations open 1 January 2027". Both will be wrong that morning unless someone rebuilds the site.

## Do
- Add `opens: '2027-01-01'` to `REGISTRATION_2027`, next to `earlyBird`. Work out the label ("1 January") from it.
- Use four phases, in Sydney time: `before`, `early` (from opening day to the end of 12 February), `full`, and `closed` (only once a closing date is set; there isn't one yet).
- Extend the existing `data-phase` method on `/register` rather than adding a second one. The build picks the starting phase and a small inline script corrects it in the browser, so no rebuild is needed.
- Use the same phases on the home page.

## Copy
| Phase | Home headline | Home text |
|---|---|---|
| before | 2027 registrations open 1 January | See the fees, the early bird prices and what to expect when you sign up on PlayFootball. |
| early | 2027 registrations are open | Early bird prices until 12 February. Minis, juniors, youth and all age seniors. |
| full | 2027 registrations are open | Minis, juniors, youth and all age seniors. New players welcome. |

On `/register`, the line above the heading becomes "Season 2027 • Registrations are open" from opening day.

## Also fix
- `/survey-2027` is live but nothing links to it. Add a link on `/register`, under the volunteer buttons: "Haven't told us your preferred days or jersey size? Take the one-minute survey".
- The survey's "How do I register?" answer says fees will be confirmed when registrations open. They are already on `/register`, so link there.
- The home page has two `h1` headings, one hidden at each width. Keep one.

## Done when
- Tests render both pages at 31 December 23:59, 1 January 00:00, 12 February 23:59 and 13 February 00:00 (Sydney), and each shows the right wording.
- Screenshots with `--at` for the same times show that a page built earlier corrects itself.
- With JavaScript off, the page shows the phase it was built in and every register link works.
