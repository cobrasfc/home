# 05 Add automatic checks for broken links, headings and images

**After:** 01, 02, 03, 04, 27

## Why
The verify step proves the site builds, not that it is healthy. This job gives every later job a safety net, so fewer mistakes reach review.

## Do
Add `scripts/check-site.mjs` and run it at the end of `npm run build`, so a failure also stops publishing. It reads the built pages in `dist` and reports:
1. Internal links, `#anchors`, images and files that don't exist.
2. Pages without exactly one `h1`, a title and a description.
3. Images with no `alt`, or with alt text containing "placeholder" or a file name such as "EPSON016".
4. Images over 400 KB.
5. Pages nothing links to, apart from a short list of allowed ones, each with a reason.
6. The words "Lorem", "TBA" or "PLACEHOLDER" in visible text or form addresses.

Handle existing problems the way `scripts/lint-baseline.txt` does: a baseline file that may only get shorter. Tell the user when a baseline line can be removed.

Use Node only. Add a package only if parsing HTML reliably needs one.

## Known starting point
The review found no broken internal links, ten images with placeholder or file-name alt text, and image files up to 8.6 MB.

## Done when
- Each check has a test with a small page that breaks it.
- The build passes with today's problems in the baseline, and fails when a new broken link is added.
- The README explains the check in a few lines.
