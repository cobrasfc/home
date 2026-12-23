# 09 Shrink images and make room for real photos

**After:** 05

## Why
The built site is 59 MB. The history page downloads 6.4 MB, Summer 3.3 MB, Values 2.6 MB and Junior 2.2 MB, mostly for parents on phones.

## Do
- Move images used on pages into `src/assets` and show them with Astro's built-in image component: modern format, several widths, and width and height set.
- Delete files no page uses: `cobra-committee.png` (8.6 MB), `committee.jpg`, `home-hero.png`, `summer6s/06c94ace-….png`, `sponsors/oCWac0….png`, `sponsors/windsor-logo.png`, `committee/candice.png`, `committee/toni.png`, `placeholders/`, and one of the two identical community hub images. Check each is unused first.
- Write real alt text for every image marked "Placeholder image…" or named after its file. Illustrations that only decorate get empty alt text.

## Campaign photos
Create `src/assets/photos/` with a README listing the names pages will look for: `youth-tackle`, `minis-ball`, `junior-kick`, `junior-game`, `women-team`, `men-huddle`.

**Do not add photos of children.** The club adds each one after a parent agrees to website use. `women-team` has a child in it too. Pages must build and look finished when a photo is missing.

## Done when
- No page downloads more than 1 MB of images at 375px.
- `dist` is under 15 MB.
- The placeholder and file-size lines are gone from the job 05 baseline.
