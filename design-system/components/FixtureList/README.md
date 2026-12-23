Compact rows for upcoming and past games, kept much quieter than the next-game card.

- **Source:** `src/summer-soccer/ui/FixtureList.ts`. Date and time on the left, teams in the middle, field on the right. On phones the field drops under the teams.
- Badges: ✕ Cancelled (red), ⏸ Postponed (amber), ↻ Catch-up (green), ⇄ Moved (yellow), Bye (grey). Each has a symbol and a word.
- Cancelled and postponed rows get a hatched background, and cancelled details are struck through, so the change shows without colour.
- Missing details read "Time TBC" or "Field TBC" in amber italic. Never leave a gap.
- Past games sit in a closed "Previous games" row.
