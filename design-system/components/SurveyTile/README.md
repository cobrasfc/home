A large tappable answer for one-question-at-a-time forms.

- **Source:** `src/pages/survey-2027.astro`. Shapes: two-up with an icon, full-width rows (`sv-tile-row`), and squares for sizes and ages (`sv-tile-sq`).
- At least 56px tall, `sv-radius-tile`, 1.5px border. Selected is solid cobra blue with a yellow tick; ranked rows show a yellow number instead.
- Picking an answer moves to the next question, unless the screen has two parts.
- Titles are one to three words; the sub-label adds warmth or detail: "Boots on, ready to run".
- Use `aria-pressed`. The small pop when selected is off under Reduce Motion.
