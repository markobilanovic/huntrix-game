# Engine refactor plan

**Goal** — Reduce the code and context an agent needs to read, write and test when building a chapter. A familiar puzzle should take a layout change and a focused test. Keep the existing simulation, Canvas 2D renderer and offline launch.

**Start here** — Read [AGENTS.md](AGENTS.md), pick the first available task below and inspect only its listed files and relevant tests. The [development guide](README.md#where-to-make-changes) maps other systems to files. All tasks are proposed. No engine migration or new chapter is part of this work.

## Pilot and task order

Use the construction site and rooftop machinery as the pilot. They already share `createSite` and drawing helpers. Their differences make useful tests for reuse. The site requires two teammates to cross under cover and a separate gate target. Machinery requires one crossing, a moving deck and a gate wired to the device.

Complete 1 and 2 in order. Tasks 3 and 4 can proceed independently once the layout fields are agreed. Coordinate edits to `index.html` and shared tests. Finish with 5.

- [ ] **1. Establish the baseline.** Review [simulation tests](tests/simulation.test.cjs) and the [site](tests/site.cjs) and [machinery](tests/machinery.cjs) routes. Trace one change, such as moving the debris lane, from definition through collision, drawing, guide and map. Record which files need edits. Add tests only for missing behavior, especially retries, lost cover and different crossing counts.
- [ ] **2. Define the smallest reusable layout.** Start with [site](src/core/site.js) and [machinery](src/core/machinery.js). Keep existing coordinates where possible. Make the crossing requirement and gate trigger explicit in plain JavaScript data. Document field meanings, units and defaults. Check bounds and required references in tests. Keep live timers, damage and completion flags in the session. Both existing layouts must retain their timing and puzzle order.
- [ ] **3. Separate reusable mechanics from scene events.** Start with debris coverage and clearing. Let both scenes use one rule for cover, crossing and reset. Keep dialogue, crane movement and story transitions in scene code. Review [simulation selection](src/core/simulation.js) so a new layout can opt into the shared behavior without comparing object identity. Verify wrong-order actions, backtracking, switching, riders and two independent sessions. Extract boards, emitters or gates in separate changes only where reuse simplifies the callers.
- [ ] **4. Share scenery and effects.** Reuse the helpers in [site drawing](src/render/site.js) and [machinery drawing](src/render/machinery.js). Draw hazards, warning states and the [map](src/render/scenery.js) from the same layout and session state as collision logic. Check [renderer selection](src/render/renderer.js) and menu previews. Compare desktop and phone-size screenshots before and after. Consider caching static layers only if profiling shows a benefit.
- [ ] **5. Prove reuse and write the reference.** Add a test-only layout with a relocated hazard and a different crossing requirement. Exercise it through normal simulation inputs and preview it with the existing renderer. It should need no new branch in shared mechanics, rendering or guidance. Keep the fixture out of saves and chapter selection. Add a short, working authoring example to the development guide with field names, component entry points and relevant test commands.

## Behavior to preserve

- Keep `index.html` playable directly from disk. Register new classic scripts in dependency order. Headless tests load `src/core/` in page order without a DOM.
- Preserve the 120 Hz simulation, read-only level definitions and stable `world.state` identity across restarts. Keep browser effects optional. Preserve keyboard and touch controls, saves, note IDs, checkpoints, scene shortcuts and Skyway.
- Keep tutorial guidance opt-in for Chapter 1. Review [guide logic](src/core/guidance.js), [markers](src/render/guidance.js) and [HUD](src/browser/hud.js). Test the same mechanic outside Chapter 1 without hunter portraits, action icons, jump paths, suggested positions or control highlights. Environmental clues must work without text. Team meeting glows can appear independently in every chapter.

## Verification and handoff

For gameplay changes, start with `npm run -s test:quiet -- unit`. Run a single affected route directly, such as `node tests/site.cjs` or `node tests/machinery.cjs`. Use `npm run -s test:quiet -- progression` for story integration unless the full run is next. Finish with `npm run -s test:quiet`. Read only the relevant log section on failure. Use screenshots for visual edits or failures needing inspection.

After each task, check it off once verified and append a short note below with the changed files, checks run, open issues and next task. Compare the pilot change with the baseline using files edited and repeated code removed. Record token use only when comparable measurements exist. Revisit PixiJS separately if visual requirements or measured rendering costs justify it.

### Handoff log

Planning only. Next up is task 1.
