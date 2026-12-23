# 18 Redesign the sponsorship pages

**After:** 27, 07, 08, 09

## Pages
`/sponsorship`, `/sponsorship/team`, `/sponsorship/how-to-ask`.

## Follow
`design-system/components/TierCard`, `TeamSponsorCard`, `SponsorCard`, `StatTile`.

## Do
- **Overview:** page band "Back the Cobras". Subline "Local business, local football." Then the club sponsor offer from job 27, current sponsors, four figures, tiers, refer a business. Remove the three filler cards ("Community impact", "Brand exposure", "Easy to support").
- **Where the money goes:** "Sponsorship pays for new equipment and jerseys." Put it near the tiers.
- **Team page:** available teams first. Show taken teams with their sponsor, at full strength, not faded. The faded text is too hard to read.
- **How to ask:** the message templates come first, then the advice.
- Remove the "Contact us" repeats. One contact route per page.

## Leave alone
Prices, benefits, payment links and sponsor wording in `SPONSORSHIP`.

## Done when
- All text meets contrast rules (4.5:1).
- Copy buttons confirm in words, and the text can be selected if copying fails.
- Two internal links that skip `withBase()` are fixed.
