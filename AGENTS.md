# Testing game progression

- During gameplay edits, start with `npm run -s test:quiet -- unit`. For a single browser route, run its script directly, e.g. `node tests/site.cjs`.
- Use `npm run -s test:quiet -- progression` for story integration. Run `npm run -s test:quiet` before finishing gameplay changes. Skip a separate progression run if the full suite is already next.
- On failure, read only the relevant section of the reported log. Use screenshots for visual changes or when a failure needs visual inspection.
