# 19 Replace four sponsorship forms with one

**After:** 18

## Pages
`/sponsorship/club`, `/sponsorship/digital`, `/sponsorship/field`, `/sponsorship/team/enquire`.

## Why
The same form and script are copied four times. Digital and field collect details and then open a Square payment page, so if payment is abandoned the club can't tell.

## Follow
`design-system/components/FormField`, `FormMessage`.

## Do
- One form component with settings for each tier.
- Say what happens next before the button: for digital and field, "Next you'll pay $300 on Square" with the price from the config.
- Subject lines say "details received, payment not confirmed" for digital and field.
- After an error, keep what the person typed and show the message beside the field.
- Give team choices as a list on the enquiry form, filled in from the link. Now, opening it without a team shows a blank enquiry.
- Add the hidden spam field the AGM form uses.

## Leave alone
The form address and both Square links.

## Done when
- Tests cover each tier's price, subject line and next step.
- Screenshots show empty, error, sending and success states at 375px.
- No real submission is sent while testing.
