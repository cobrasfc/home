# 04 Close out 2026 wording across the site

**After:** 01

## Why
The Summer Comp finished on 15 December but its page says the competition is "now underway". Other pages advertise filled roles, or send people who are ready to register to a contact page.

## Do
**`/play-football/summer`**
- Title and heading: "Summer Comp 2026 is finished".
- Text: "Thanks to the 312 people who played Summer 6s with us. Subscribe and we'll tell you when registrations open for next summer."
- First button: "Play winter with us" to `/register`. Second: "Subscribe for updates".
- Remove the start-date tiles and the draw button. Label fees "2026 fees, as a guide".
- Make this a third state in `SUMMER_COMP` (`status: 'open' | 'underway' | 'finished'`) in place of `registrationsOpen`, so next season is one change.

**`/get-involved`**
- Remove roles filled at the December 2026 AGM: Vice President, Grounds / Facilities Coordinator, Equipment / Gear Steward.
- Change "General Committee" to "General Committee (two places)".

**`/play-football/senior`**
- "We currently offer Over 35s" isn't true yet. List All Age Men and All Age Women, then: "Over 35s? Register your interest. We'll enter a team when we have the numbers." Link to `/survey-2027`.
- Remove "We offer family discounts where possible". The club no longer offers them.
- "Train with us" goes to `/contact-us`. Change it to "See fees and register", to `/register`.

**`/play-football/junior`**
- "Register interest" goes to `/contact-us`. Change it to "See fees and register", to `/register`.

**Home page**
- "U6's to Over 35's" becomes "Minis to all age seniors".

**`/club/history`**
- The founding secretary is Cheryl Sucker. The page says "Cherly".

**Every page: remove the club phone number**
- The club doesn't want a phone number on the website. Take it off `/register` ("or call …"), delete `contact.phone` from the config, and remove it from the README.
- Email becomes the only direct contact.
- Keep phone fields that visitors fill in on forms.

## Done when
- Tests cover all three `SUMMER_COMP` states.
- No built page contains "now underway", "family discount", "Cherly", a `tel:` link or the club's phone number.
- The junior and senior pages each have a link to `/register` above the fold on a 375px screen.
