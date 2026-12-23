Four small drawings that compare how each age group plays: players, game time, field and goal.

- **Source:** `src/components/FormatPictographs.astro`. Prop: `format` with `from`, optional `to`, optional `key`, and `labels` for each of the four.
- Every card is drawn to the same scale, and the dashed outline is always a full-size field or goal. That is what makes them comparable, so never resize one alone.
- Solid blue is the format, or the youngest group's. The 35% tint shows how far it grows for the older group on the same card; explain that in `key`.
- The value and note under each drawing carry the same facts in words. The drawings are hidden from screen readers.
- One colour only: `currentColor` in cobra blue, on `cobra-blue-5` cells with `radius-xl`.
