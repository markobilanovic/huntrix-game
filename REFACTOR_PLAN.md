# Engine refactor plan

**Goal** — Reduce the code and context an agent needs to read, write and test when building a chapter. A familiar puzzle should take a layout change and a focused test. Keep the existing simulation, Canvas 2D renderer and offline launch.

**Complete** — All five tasks passed verification. For the next layout, read [AGENTS.md](AGENTS.md) and start with the [working preview example](README.md#previewing-a-layout). The [development guide](README.md#where-to-make-changes) maps other systems to files.

## Pilot and task order

Use the construction site and rooftop machinery as the pilot. They already share `createSite` and drawing helpers. Their differences make useful tests for reuse. The site requires two teammates to cross under cover and a separate gate target. Machinery requires one crossing, a moving deck and a gate wired to the device.

- [x] **1. Establish the baseline.** Review [simulation tests](tests/simulation.test.cjs) and the [site](tests/site.cjs) and [machinery](tests/machinery.cjs) routes. Trace one change, such as moving the debris lane, from definition through collision, drawing, guide and map. Record which files need edits. Add tests only for missing behavior, especially retries, lost cover and different crossing counts.
- [x] **2. Define the smallest reusable layout.** Start with [site](src/core/site.js) and [machinery](src/core/machinery.js). Keep existing coordinates where possible. Make the crossing requirement and gate trigger explicit in plain JavaScript data. Document field meanings, units and defaults. Check bounds and required references in tests. Keep live timers, damage and completion flags in the session. Both existing layouts must retain their timing and puzzle order.
- [x] **3. Separate reusable mechanics from scene events.** Start with debris coverage and clearing. Let both scenes use one rule for cover, crossing and reset. Keep dialogue, crane movement and story transitions in scene code. Review [simulation selection](src/core/simulation.js) so a new layout can opt into the shared behavior without comparing object identity. Verify wrong-order actions, backtracking, switching, riders and two independent sessions. Extract boards, emitters or gates in separate changes only where reuse simplifies the callers.
- [x] **4. Share scenery and effects.** Reuse the helpers in [site drawing](src/render/site.js) and [machinery drawing](src/render/machinery.js). Draw hazards, warning states and the [map](src/render/scenery.js) from the same layout and session state as collision logic. Check [renderer selection](src/render/renderer.js) and menu previews. Compare desktop and phone-size screenshots before and after. Consider caching static layers only if profiling shows a benefit.
- [x] **5. Prove reuse and write the reference.** Add a test-only layout with a relocated hazard and a different crossing requirement. Exercise it through normal simulation inputs and preview it with the existing renderer. It should need no new branch in shared mechanics, rendering or guidance. Keep the fixture out of saves and chapter selection. Add a short, working authoring example to the development guide with field names, component entry points and relevant test commands.

## Task 1 baseline — moving the debris lane

This records the original implementation. For current layout fields and rules, see [Editing the construction puzzles](README.md#editing-the-construction-puzzles).

Moving the lane within the existing route takes **one production file per scene**. Change `debris`, the world-space x coordinate, in [site.js](src/core/site.js) (222) or [machinery.js](src/core/machinery.js) (329). The following consumers already follow it. Changing **who must cross** is the part that needs edits in several places.

| Path | Current behavior |
| --- | --- |
| Movement and collision | [Travel bounds](src/core/travel.js) call `site.limit`. Both site and crane limits stop Zoey at the lane and uncovered teammates 41 units before it, without pulling anyone back. `site.advance` drops rocks there. [Combat](src/core/combat.js) checks the shield hit. Cover requires a previous catch and a raised shield still spanning the lane. |
| Completion | `site.visit` checks the first two hunters at the site, only Rumi at the crane. All required hunters must currently have a floor and be at least 36 units past the lane while covered. Once clear, backtracking is safe. |
| Drawing | [Site drawing](src/render/site.js) supplies `dropZone` to [machinery](src/render/machinery.js). It repeats the one-or-two rule and the 36-unit threshold. Individual lights check position alone, so they can turn green in midair. |
| Chapter 1 guide | [Guide logic](src/core/guidance.js) repeats the count, distance and floor checks. It points to the shield at the lane, then 49 units beyond it. [Markers](src/render/guidance.js) and [HUD controls](src/browser/hud.js) consume that result. |
| Map | [Scenery](src/render/scenery.js) scales `tower.debris` to the map and removes its marker when `site.clear` becomes true. |

For a relocation, review the site test's fixed 222 and 258 assertions in [simulation.test.cjs](tests/simulation.test.cjs) and the timed inputs in [site](tests/site.cjs), [machinery](tests/machinery.cjs) and [chapter](tests/chapter.cjs). A layout change may require adjusting test inputs. No coordinates were moved for this baseline.

## Behavior to preserve

- Keep `index.html` playable directly from disk. Register new classic scripts in dependency order. Headless tests load `src/core/` in page order without a DOM.
- Preserve the 120 Hz simulation, read-only level definitions and stable `world.state` identity across restarts. Keep browser effects optional. Preserve keyboard and touch controls, saves, note IDs, checkpoints, scene shortcuts and Skyway.
- Keep tutorial guidance opt-in for Chapter 1. Review [guide logic](src/core/guidance.js), [markers](src/render/guidance.js) and [HUD](src/browser/hud.js). Test the same mechanic outside Chapter 1 without hunter portraits, action icons, jump paths, suggested positions or control highlights. Environmental clues must work without text. Team meeting glows can appear independently in every chapter.

## Verification and handoff

For gameplay changes, start with `npm run -s test:quiet -- unit`. Run a single affected route directly, such as `node tests/site.cjs` or `node tests/machinery.cjs`. Use `npm run -s test:quiet -- progression` for story integration unless the full run is next. Finish with `npm run -s test:quiet`. Read only the relevant log section on failure. Use screenshots for visual edits or failures needing inspection.

After each task, check it off once verified and append a short note below with the changed files, checks run, open issues and next task. Compare the pilot change with the baseline using files edited and repeated code removed. Record token use only when comparable measurements exist. Revisit PixiJS separately if visual requirements or measured rendering costs justify it.

### Handoff log

**Task 1 complete.** Recorded the trace in `REFACTOR_PLAN.md`. Existing tests cover both crossing counts. Added two cases in `tests/simulation.test.cjs` for backtracking and a partial retry at the site, plus lost cover and landing at the crane. Unit and full quiet suites passed. No gameplay changes. Task 2 is next. Preserve the current light timing unless a visual change is requested.

**Task 2 complete.** [Layout fields](README.md#editing-the-construction-puzzles) live in `src/core/site.js` and `src/core/machinery.js`. The simulation, `src/core/guidance.js` and `src/render/site.js` now read one list of crossers. The gate wiring follows the trigger, and `src/browser/hud.js` checks when the gate opens. Changing either rule now takes one layout edit. `tests/simulation.test.cjs` checks bounds, references and a crane variant with Mira and a separate target. Unit, both browser routes and the full suite passed. All 16 controlled screenshot comparisons matched in the puzzle areas. Three differed slightly at control edges. Tasks 3 and 4 are ready. The 36-unit threshold and the movement limits still have multiple callers to reconcile.

**Task 3 complete.** [Debris rules](src/core/debris.js) now own the movement stops previously in both scene files and the crossing threshold previously in three files. The simulation and renderer select `kind:"site"` layouts. Guidance, shield tips, HUD and site drawing reserve automatic prompts for Chapter 1. Added independent-session and two-rider tests in `tests/simulation.test.cjs`. Unit and full suites passed, including wrong-order actions, backtracking and switching. Both routes also passed as temporary Chapter 2 layouts. All 16 Chapter 1 screenshot pairs matched in the puzzle areas, with small differences at control edges. Task 4 is next. Review scenery, warning states, map and menu previews. Keep [PixiJS experiments](PIXIJS_UPGRADE_IDEAS.md) separate.

**Task 4 complete.** [Site scenery](src/render/siteScenery.js) supplies both scenes. [Site geometry and hazard state](src/core/site.js) replace repeated activation checks and separate firing coordinates. The map uses the booth’s actual width. Menu previews read `previewX` from the layout. See the [field reference](README.md#editing-the-construction-puzzles) and [simulation tests](tests/simulation.test.cjs) for the relocated screen and hazard transitions. Unit, site, machinery and full suites passed. Compared 34 Chromium screenshot pairs across desktop and emulated phones. Both menus and all puzzle areas matched. Twelve pairs differed slightly at control edges. No profiling evidence justified caching. Task 5 is next. Combine a moved hazard with different crossers in a test-only layout and verify gameplay and preview together.

**Task 5 complete.** The [fixture](tests/fixtures/solo-crossing.json) overrides three fields. The [unit route](tests/simulation.test.cjs) moves the lane from 222 to 184, verifies that only Mira is required and finishes with all three hunters. The [browser route](tests/site.cjs) checks one amber lamp in the preview and verifies that the active scene and saves stay unchanged. Unit, site and full suites passed. The [README example](README.md#previewing-a-layout) also ran and closed successfully from the main menu.

At baseline, changing the required hunters involved the simulation, guide and drawing code. The pilot now uses one data file and two test files, with zero production edits or new story entries. It demonstrates reuse of the existing site mechanics. No comparable token measurements were collected.
