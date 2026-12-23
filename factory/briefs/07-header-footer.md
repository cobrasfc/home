# 07 Rebuild the header, menu and footer

**After:** 06

## Follow
`design-system/components/Header`, `MobileMenu`, `Footer`.

## Do
- Blue header that runs into the page opening. Subscribe becomes an outlined button.
- Full menu from 1024px. Below that, the Menu button.
- The current page has a yellow underline and `aria-current="page"`. Pages inside a menu underline its name. (Now, the current page's colour is overridden and never shows.)
- One list of links feeds the desktop menu, phone menu and footer.
- Footer: navy, with email, ground address, Facebook, and every page the menu leaves out (Contact, Merch, Survey). No phone number.
- Keep the "Become our club sponsor" footer link from job 27, in yellow.
- Write the copyright year so it doesn't go stale between builds.

## Menu
- Home
- News
- **Club:** Committee, Get involved, Values, History
- **Play football:** 2027 registrations, Juniors, Seniors, Summer
- Sponsorship
- Subscribe

Later jobs add 2026 season, Women and girls, Behaviour and Membership. Adding a page should take one line.

## Done when
- Menus open and close by mouse, touch and keyboard, close on Escape, and work with JavaScript off.
- Every tap target is at least 44px high.
- A test checks that each menu link exists as a page.
