# H5 Move committee planning tools off the public site

**Waiting for:** a yes from the committee that nobody still uses them.

## Why
`/committee/rego-planner/` and `/summer-soccer/admin` are hidden from search but open to anyone with the address. Fees are set and the competition is over.

## Do
- Remove both pages, their data files in `src/summer-soccer/admin`, and the link to the admin view in `SchedulePage.astro`.
- Keep the public schedule working.
- Take the three matching lines out of `scripts/lint-baseline.txt`.
- Update the README. Note that the planner can live on the club computer instead.

## Done when
Both addresses show the not found page, and the schedule tests and page still work.
