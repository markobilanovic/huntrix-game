# Chapter guidance

- Reserve automatic puzzle guidance for Chapter 1, where players learn the hunters and their abilities.
- From Chapter 2 onward, let players figure out which hunter to use, where to stand and which ability to try. Keep environmental clues readable without text. Omit solution prompts such as hunter portraits over obstacles, action icons, jump paths and suggested control highlights.
- Team meeting spots may glow in every chapter. In later chapters, use the glow independently of Chapter 1’s tutorial prompts.

# Testing game progression

- During gameplay edits, start with `npm run -s test:quiet -- unit`. For a single browser route, run its script directly, e.g. `node tests/site.cjs`.
- Use `npm run -s test:quiet -- progression` for story integration. Run `npm run -s test:quiet` before finishing gameplay changes. Skip a separate progression run if the full suite is already next.
- On failure, read only the relevant section of the reported log. Use screenshots for visual changes or when a failure needs visual inspection.
