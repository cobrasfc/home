# 10 Redesign the home page

**After:** 02, 07, 08, 09, 27

## Follow
`design-system/components/HomePage` and `HomePagePhone`.

## Sections, in order
1. **Hero.** Headline "Regos open 1 January", then "Regos are open" from opening day. Subline "Minis to all age seniors." Offer bar "Early bird pricing until **12 February**", hidden once the early bird ends. Buttons: "Fees and how to register", "Explore football". Uses the phases from job 02. Sponsor strip for `all`.
2. **Find your team.** Minis (5 to 7), Juniors (8 to 11), Youth (12 to 18), linking to that section of the junior page.
3. **Seniors.** "Social teams in community competitions. Trying football for the first time? You're welcome here."
4. **What we stand for.** The four values, linking to `/club/values`.
5. **2026 in numbers.** The four club figures from the config, with a link to the 2026 season page once job 23 has added it.
6. **Club sponsor wanted.** The offer from job 27 as a blue band with a `band-title`, a navy panel for what's included, and one yellow button. Shows only while the club is looking.
7. **Lend a hand.** One callout to `/get-involved`.

## Photos
Hero: `youth-tackle`. Without it, use `men-huddle`. Without either, use the hero with no photo. Never use the empty-ground photo as the hero.

## Done when
- Each registration phase has a screenshot at both widths.
- One yellow button is visible at a time.
- "Fees and how to register" is visible without scrolling at 375 × 812.
