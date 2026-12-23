# 03 Correct the sponsorship facts and put them in one place

**After:** 01

## Why
Sponsorship pages disagree with each other and with the club's 2026 reports. The ready-made messages members send to businesses quote prices that don't exist.

| Page says | Correct |
|---|---|
| Sponsorship "starts from $200", "up to $2,000" (`how-to-ask`) | $300 to $5,000 |
| "for the 2026 season" (`how-to-ask`, twice) | 2027 season |
| 15,000+ monthly Facebook views on one page, 70,000 on three others | About half a million a year |
| Free registration "worth up to $350" | One free registration of any type. No amount. |
| Club sponsor interest "closes November 2026", outcome "before the end of November 2026" | That date has passed. Use the copy below. |
| The Windsor Castle as a 25/26 sponsor (`team`) | Remove last season's sponsor from every team card |

## Do
Add a `SPONSORSHIP` block to `src/site.config.ts` with tier prices, benefits, payment links, club figures and team sponsors. Every sponsorship page reads from it, message templates included. No price or figure is typed into a page.

## Club figures (replace the four on the site now)
| Number | Label |
|---|---|
| 500k | Facebook views a year |
| 130 | Winter members |
| 312 | Summer 6s players |
| 14 | Finals matches hosted in 2026 |

The first two are rounded. In sentences, write "about half a million Facebook views a year" and "approx. 130 members".

Supporting line: "Four in five of our Facebook followers are aged 25 to 54, and 60% are women."

## Refer a sponsor
"Refer a business that becomes a sponsor and you get one free registration, of any type, in the year the sponsorship takes effect."

Use this wording on `/sponsorship` and `/sponsorship/how-to-ask`, including "What happens next".

## Club sponsorship
The club is still looking for its club sponsor. Remove every closing date, and use: "We take one club sponsor each season, and the 2026/27 spot is open."

Confirmation: "Thanks, we've got your details. Someone from the committee will be in touch."

Add `clubSponsor: { seeking: true }` to the config. Job 27 uses it.

## Leave alone
Tier prices, what each tier includes, Square payment links, the "2026/27 season" term that sponsors pay for, and which teams show as available.

## Done when
- A test checks that the message templates quote the lowest and highest tier prices from the config.
- Searching the built sponsorship pages for "$200", "$2,000", "$350", "70k", "70,000", "15,000", "November 2026" and "Windsor" finds nothing.
