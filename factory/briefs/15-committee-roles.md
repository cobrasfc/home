# 15 Redesign the committee page and get involved page

**After:** 07, 08

## Why
The club wants more committee members, with defined roles and projects. Open roles are listed in three places that disagree.

## Follow
`design-system/components/PersonCard`, `RoleCard`.

## Do
- Add an `open` field to each role in the config (now under `AGM.roleGroups`) and move roles to their own `ROLES` block. `/committee`, `/get-involved` and `/agm` read from it.
- **Open now:** General Committee member (two places), Coach and Ref Co-Ordinator, Sponsorship and Fundraising Coordinator, Club Referee, Member Protection Information Officer. **Everything else is filled.** Bring over wording for roles that aren't in the config yet from `/get-involved` and the old committee draft in git history.
- **`/committee`:** page band "Meet the committee", team photo, people, then one callout to `/get-involved`. Remove its second and third contact boxes.
- **`/get-involved`:** page band "Lend a hand". Three groups: join the committee, help a team (coach, manager), help on game day (canteen, set-up, refereeing). Each role shows what's involved in two or three points.
- Coaches and managers link to their PlayFootball registration, already in the config.
- Club referee: "This is a paid role. The club provides and pays for training." Drop the phrase "paid volunteer".
- Replace "email us these four things" with a short form: name, email, phone (optional), role, message. Send it the way the AGM form does.

## Done when
- Setting `open: false` on a role removes it from both pages, proved by a test.
- The form shows clear errors, a sending state, a success message, and an email fallback if sending fails.
- Existing committee tests pass, changed only where wording moved.
