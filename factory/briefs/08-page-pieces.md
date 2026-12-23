# 08 Build the shared page pieces

**After:** 06

## Why
Pages repeat the same markup by hand. The page jobs that follow need shared pieces to stay consistent.

## Do
Build these as Astro components in `src/components`, using the markup in `design-system/components/<name>/preview.html` and the rules in each `README.md`:

`PageBand`, `Hero`, `OfferBar`, `SponsorStrip`, `StatTile`, `TickTiles`, `PriceTiles`, `AgeGroupLinks`, `PhotoFeature`, `Callout`, `PersonCard`, `RoleCard`, `ListRows`, `NumberedList`.

- `Disclosure` and `FormatPictographs` exist. Restyle them, don't replace them.
- `SponsorStrip` takes `group: 'juniors' | 'men' | 'women' | 'all'`. Swirl N Dip shows for juniors, KFC for men, Easts for women, all three for `all`. Read sponsors from `SPONSORSHIP`. For `all`, while the club is looking for a club sponsor, add a last tile the same size: a dashed yellow outline, "Your logo here", linking to `/sponsorship/club`.
- Any piece that shows a photo must also work without one: use a plain navy tile.
- Copy sponsor logo tiles from `design-system/assets/Sponsors`.

## Leave alone
Pages. Nothing visible changes in this job.

## Done when
- Each piece has a test that renders it, including without a photo where that applies.
- A preview page, `/dev/pieces`, shows them all at once for review. It appears in local builds only and never in the published site.
