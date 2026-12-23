# 27 Make the search for a club sponsor visible across the site

**After:** 03

## Why
The club's biggest sponsorship is still open. The only way to find it now is to scroll to a price card on the sponsorship page. Local business owners who are already Cobras parents should see it without looking.

## Do
Everything here shows only while `SPONSORSHIP.clubSponsor.seeking` is true, so one change turns it off when a sponsor signs.

**Home page:** a full-width band after the three cards.
- Heading: "Club sponsor wanted"
- Text: "One local business. Every Cobras jersey, junior and senior. The 2026/27 spot is open."
- Button: "See what's included" to `/sponsorship/club`

**`/sponsorship`:** the same offer directly under the introduction, above the current sponsors, with the price from the config. The Club tier card is marked "Available".

**`/sponsorship/club`:** make it a pitch, then a form.
1. "Be the name on every Cobras jersey"
2. What's included, from the config
3. Who sees it: the four club figures
4. "We take one club sponsor each season, and the 2026/27 spot is open."
5. The form, then an email link for people who would rather talk first

**`/sponsorship/how-to-ask`:** a line above the message templates: "We're looking for a club sponsor right now. Know a business that would suit?" Add a message template for club sponsorship, with the price and link.

**Footer:** "Become our club sponsor", on every page.

## Leave alone
- `/register` and `/survey-2027` get the footer link only. Parents are there to sign up.
- What club sponsorship includes and costs.
- Don't add deadlines, or claims about results for the sponsor.

## Style
Runs before the redesign, so match the existing pages. Jobs 07, 10 and 18 carry it into the new design.

## Done when
- A test with `seeking: false` finds no trace of the offer on any page. The Club tier card stays, without "Available".
- From the home page, the form is two taps away on a phone.
- The band sits below the registration message, and doesn't compete with it on the first screen.
