Pick a division, then a team, to follow its games without signing up.

- **Source:** `src/summer-soccer/ui/TeamSelector.ts`. Two numbered steps; step 2 appears once a division is chosen.
- Division chips are 44px tall. Selected is solid blue; a yellow tick shows a followed team in that division.
- Team buttons are 56px tall, with a kit colour dot, name and colour in words. Selected has a 2.5px blue edge and a filled tick.
- The action bar stays at the bottom of the screen. Until a team is chosen it reads "Choose a team to continue" and is disabled.
- Use `aria-pressed` on chips and team buttons.
