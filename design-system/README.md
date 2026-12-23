# Metford Cobras website design system

A copy for coding agents of the design system in Claude, version of 23 December 2026. If that one changes, replace this folder.

Photos and illustrations are left out, because this repo is public and most campaign photos show children. Previews that use them show a gap.

This is the design system for **metfordcobras.com.au**. It takes the look of the club's 2027 registration posts and makes it the look of the whole site: real players, cobra blue, big capitals and one yellow thing to press. Most visitors are parents on a phone who have just tapped a post. The site should feel like the next slide, then get them to the right price, date or link.

Some live pages still use the older, lighter style. Where a page and this system differ, follow this system.

## The short version

- **Blue is the surface.** Header, hero and page openings are one block of `color-cobra-blue`. White sections below carry the reading.
- **Navy is the panel.** Offers, prices, ticks and sponsors sit on `color-cobra-navy`.
- **Yellow is the thing to press.** One yellow button on screen at a time. On navy, yellow also marks prices and key dates.
- **Headlines are short and in capitals**, with one line of Baskervville Italic under them.
- **Real Cobras lead.** Club photos come before illustration, and never stock.
- **One corner: 12px.** One text size for reading: 16px. One tap size: at least 44px.

## Page recipe

1. **Open in blue.** Hero with a photo for the home page and campaigns. PageBand for everything else.
2. **Read on white.** `section-heading` in sentence case, then text, cards or lists.
3. **Break with tint or blue.** `color-page-tint` for a quiet change, one blue band for a loud one.
4. **Ask once in yellow.** One Callout near the end.
5. **Close in navy.** The footer.

See the Templates group: HomePage, HomePagePhone, InnerPage and RegistrationPage.

## Voice

- Headlines are posts, not sentences: "Regos open 1 January", "Players wanted", "Meet the committee". Two to four words, no full stop.
- The subline says who it is for: "Minis to all age seniors." One line.
- Then be plain and useful. Say the number: "Early bird until 12 February, then $145."
- Write as the club: "we", "you", "your child". Warm and local. The Snake Pit is ours to joke about; prices, safety and errors are not.
- Warn people before a surprise: "PlayFootball shows a different price at first."
- Buttons are verbs in sentence case: "Register minis", "Choose a team". Add → when they lead somewhere.
- Write "regos" in headlines and "registration" in explanations. Dates are "12 February", never "12th". Prices are whole dollars. Spell out Active Kids in full.
- No emoji on the site. The summer schedule keeps a few, always beside words.

## Colour

- **On cobra blue:** white text, `white-90` for longer copy, navy panels, one yellow button.
- **On navy:** white text, yellow for the price or date, `white-85` for the detail.
- **On white and tint:** cobra-blue headings, slate-900 card headings, slate-700 copy, slate-600 notes. No grey lighter than slate-600 for words.
- **On yellow:** cobra blue only.
- Yellow text never goes on white. A yellow tick or badge on white needs its blue mark inside.
- Red means an error and green means available. Both always come with a word.

## Type

- `hero-title` 72px (44px on phones), `page-title` 56px (36px), `band-title` 40px (28px). Poppins Medium, capitals, tight.
- Only those three are in capitals. Section headings, cards, labels and buttons are sentence case, because capitals are slow to read in quantity.
- Type capitals with CSS, not the keyboard. Write "Regos open" in the HTML so screen readers read words.
- `subline` is Baskervville Italic, once per headline. Keep dates and prices out of it: its old-style numerals make "1" hard to read.
- Weights are 400 and 500. Do not use `font-semibold` or `font-bold`; the site does not load them outside the summer schedule.
- No small capitals labels above headings, apart from the ones in the summer schedule and survey. If a label is needed, use `label`: 14px Medium, sentence case.

## Layout

- `container-page` is 1152px wide, with a 16px gutter on phones and 24px from 768px.
- White sections have 48px above and below on phones and 80px from 768px. Give things room before adding a box.
- Nine spacing steps cover the site, from `space-2` to `space-20`.
- One column on phones. Two or three from 768px. The full navigation appears from 1024px.
- Left-align everything.

## Shape and depth

- `radius-xl` for buttons, cards, panels, photos, dialogs and menus. `radius-lg` for form fields and sponsor logos. `radius-full` for pills, ticks and portraits.
- Surfaces are flat. White cards have a hairline; navy panels need nothing.
- Shadows are for menus and dialogs only.
- Photos meet blue with a fade, never a hard edge or a tint over the whole picture. Keep text off faces.

## States and focus

- Hover: primary buttons turn navy, accent darkens 5%, outlined buttons fill lightly, links thicken their underline. 150ms.
- **Focus:** a 3px cobra-blue outline on light surfaces and a 3px yellow one on blue. Add `on-blue` to any blue or navy section, and `on-light` to a white card inside one, and the right colour follows.
- Current page: a yellow underline on the blue header, plus `aria-current="page"`.
- Everything stops moving under Reduce Motion.
- Menus, questions, prices and links work with JavaScript off.

## Photos

- Real Cobras in club kit, in play or looking at the camera, in natural light or under lights.
- Leave space on the left for a hero headline. Check the crop at 375px and 1100px.
- Get a parent's or guardian's consent for website use before showing a child. Consent for social media may not cover it.
- Match the photo to the page: minis on Minis, women's team on women's football.

## Sponsors

- Show the sponsors of the group the page is about. Pages for everyone show all of them.
- SponsorStrip once per page, in the first section. Logos stay in their own colours.

## What stays on social

Tilted photo prints, paint streaks, yellow offer bars and extra-bold prices belong to posts. On the site they would compete with the buttons, or slow the page down.

## Summer schedule and survey

Both now share the site's colours, corners and greys. The schedule (`ss-`) keeps weights 600 and 700 and larger numbers, because people read it outdoors. The survey (`sv-`) keeps its big tiles, rolling ball and confetti. Do not use `ss-` or `sv-` pieces on other pages.

## Using it in code

- The site is Astro with Tailwind 4. `design-system/global.css` is written to replace `src/styles/global.css`.
- **Shared classes:** `container-page`, `hero-title`, `page-title`, `band-title`, `subline`, `section-heading`, `card-heading`, `label`, `btn-primary`, `btn-secondary`, `btn-accent`, `btn-ghost`, `text-link`, `card`, `panel`, `field`, `photo-fade`, `photo-fade-side`, `photo-fade-deep`, `on-blue`, `on-light`.
- `kicker` is gone. `card`, `btn-*` and `page-title` keep their names but look different, so check each page when you switch.
- Token names match the CSS variables: `color-cobra-navy` is `--color-cobra-navy`, which gives `bg-cobra-navy`. Names such as `cobra-blue-5` stand for `bg-cobra-blue/5`.
- Each component's preview holds its full markup. `design-system/components/bundle.css` is the compiled stylesheet for the previews.
