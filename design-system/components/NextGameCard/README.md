The one card that answers "when, where, who?" for a player's next summer game.

- **Source:** `src/summer-soccer/ui/NextGameCard.ts`. The order is deliberate: when, where, who, what colour, then the map.
- Designed for a phone held in one hand in a car park, so it uses weights 600 and 700, which the rest of the site does not: `ss-relative` for the day, `ss-field-number` for the field.
- The yellow field badge is the only large yellow shape. If the field is not known, it becomes a white outline reading TBC.
- Each team has a colour dot and the colour's name in words, so people know who to look for.
- On the map, the field in play is yellow with a blue edge that pulses six times, then stops. The caption names the field too.
- While a game is on, a yellow "Playing now" chip appears above the time.
- Team names here are examples.
