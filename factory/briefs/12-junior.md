# 12 Redesign the junior football page

**After:** 07, 08, 09

## Follow
`design-system/components/InnerPage`, `PhotoFeature`, `TickTiles`.

## Sections
1. **Page band.** "Junior football". Subline "Boys and girls, 5 to 18." Sponsor strip for `juniors`.
2. **Minis, Juniors, Youth.** One photo feature each, with an id so the home page can link to it. Two or three sentences, the price from the config, and "Register minis" (and so on) to that card on `/register`.
3. **Good to know.** Season April to September, games on Saturdays, training once a week on a Wednesday or Thursday, half the games away around the Hunter. Read these from the config.
4. **What's included.** Ticks from `REGISTRATION_2027.included`.
5. **Girls' football.** "For girls under 12 we recommend mixed teams. Girls-only teams depend on how many sign up." Link to the survey.
6. **Callout.** "New to football? No experience needed."

## Cut
Repeated "welcoming and inclusive" paragraphs. Aim for half the current words.

## Photos
`minis-ball`, `junior-kick`, `youth-tackle`. A missing photo becomes a navy tile. The cartoon illustrations are retired.

## Done when
- Prices on this page and `/register` come from the same place, in every phase.
- `/play-football/junior#youth` lands on the youth section.
