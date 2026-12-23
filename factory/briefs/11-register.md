# 11 Redesign the registration page

**After:** 02, 07, 08

## Follow
`design-system/components/RegistrationPage`, `RegistrationCard`, `JumpChips`, `Switch`, `Dialog`.

This is the page that matters most. Change how it looks, not what it does.

## Do
- Page opening: "Regos open 1 January", or "Regos are open" from opening day. Subline "Join the Cobras."
- White cards on blue, with no photos on phones, so prices come sooner. Price, saving and register button come before the format pictures.
- Reading text 16px, buttons and jump links at least 44px high.
- Two columns of questions become one on phones, with the PlayFootball steps first.
- Add the survey link from job 02 in the new style.

## Must keep working
Every existing test in `tests/register.test.ts`, the phases, the voucher switch, the price pop-up, `#steps` and `#price` links, and plain links with JavaScript off.

## Leave alone
Prices, PlayFootball links, and the meaning of any sentence about price.

## Done when
- No existing test is removed or loosened.
- Screenshots at both widths cover each phase, the voucher switch on, and the pop-up open.
- On a 375px screen the first price and its register button are visible within one and a half screens.
