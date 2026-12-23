# 25 Remove the old styles and check every page

**After:** 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24

## Do
- Remove the temporary `kicker` class and every use of it.
- Remove `font-semibold` and `font-bold` outside the summer schedule. The site doesn't load those weights, so browsers fake them.
- Raise reading text to 16px and replace text greys lighter than `slate-600`.
- Remove unused classes, components and `/dev/pieces` if nothing needs it.
- Extend `scripts/check-site.mjs` so these can't come back.
- Update the README, and delete `style-guide.md` guidance that conflicts with `design-system/README.md`.

## Then review the whole site
Screenshot every page at 375px and 1280px. Compare with `design-system/README.md`. Fix small inconsistencies here and list anything larger as new backlog items, without fixing it.

## Done when
- The job 05 baseline is empty, or each line left has a reason.
- No page scrolls sideways, and every page has one `h1`.
