# 06 Switch the site to the new design styles

**After:** 05

## Why
The site moves to the look of the 2027 registration campaign. This job changes the shared styles only. Pages are redesigned in later jobs.

## Do
- Read `design-system/README.md`. Replace `src/styles/global.css` with `design-system/global.css`, keeping its `@source not` lines.
- Keep a temporary `kicker` class (14px, medium, cobra blue, sentence case), because about 30 files still use it. Job 25 removes it.
- `page-title` no longer sets a colour. On white pages add `text-cobra-blue` until that page is redesigned.
- Fix what the change breaks: on phones, the email address button on `/sponsorship` runs 23px off the screen.
- Change `rounded-2xl` and `rounded-lg` to `rounded-xl` in shared components.
- Update any `ring`, `text` or `muted` variables the old stylesheet defined if something still uses them.

## Tried already
Swapping the stylesheet and adding `kicker` builds cleanly, all 61 existing tests pass, and the sponsorship page is the only one that overflows at 375px.

## Leave alone
Page layouts and wording. Light grey text and small text are fixed page by page.

## Done when
- No page scrolls sideways at 375px or 1280px.
- Keyboard focus is clearly visible: blue on white, yellow on blue.
- Screenshots of home, register, junior, sponsorship, survey and the summer schedule at both widths show nothing broken.
