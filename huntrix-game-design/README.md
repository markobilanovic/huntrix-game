# HUNTR/X: Shattered Harmony --- Chapter 1 prompt pack

Place this folder in `docs/game-design/` or another suitable repository location. The two reference images are included: `current-game.webp` defines visual identity; `rooftop-inspiration.webp` guides architectural composition.

Read `00-game-design-brief.md` as persistent context. Implement the numbered scene briefs individually, reviewing and playtesting each before continuing.

  File                          Scope
  ----------------------------- -------------------------------------
  00-game-design-brief.md       Persistent design context
  01-opening-apartment.md       Opening story
  02-seoul-rooftops.md          Exploration and Rumi's bridge
  03-construction-site.md       Both shields, kick and fire
  04-rooftop-machinery.md       Main cooperative puzzle
  05-derpys-rooftop-garden.md   Derpy and crystal recovery
  06-restoring-harmony.md       First Honmoon fragment
  07-mysterious-portal.md       Ending, integration and playtesting

## Suggested agent instruction

Read the game design brief, both references and the next numbered scene brief. Inspect the current implementation and completed scenes. Implement only the requested scene, adapting the layout to existing mechanics. Playtest it and report assumptions, limitations and placeholders before proceeding.

The remaining campaign chapters are deliberately not specified in detail. These documents are design prompts, not verified implementation specifications.

## Implementation progress

- [x] 01: Opening apartment
- [x] 02: Seoul rooftops
- [ ] 03: Construction site
- [ ] 04: Rooftop machinery
- [ ] 05: Derpy's rooftop garden
- [ ] 06: Restoring harmony
- [ ] 07: Mysterious portal

## Implementation notes

Record significant implementation decisions, deviations from the original design, known limitations and outstanding issues here.

Keep these notes concise and organised by scene.

### 01 · A quiet evening

- [Play the opening](../index.html). One safe floor and a fixed view keep the whole cast and the skyline visible. Any hunter can start the story by reaching the window on foot or on the shield. Jumping across the trigger starts the event on landing. Stop near the stove, poster or sofa for optional dialogue.
- The 17-second event pauses hunter input. Enter or Skip goes straight to **Follow Derpy!**. The fractured Honmoon and objective persist until restart. The first hunter at the terrace door takes the group into Scene 02, avoiding three trips across an empty room. The existing Seoul Skyway game remains separate via Pause or the rooftop ending.
- Reused the hunter art, abilities, HUD and simulation. Dialogue temporarily occupies the map strip. [Apartment art and prompt](apartment-art.md). No companion sprite was supplied, so Derpy has an original animated moon-fox design. The existing synthesizer provides event cues. There is no continuous ambience or voice track.
- Verified with `npm test` on Node 24. All three hunters can trigger and finish the scene. Tested jumping, carrying both riders, switching, pause, skip, backtracking, replay and restart. Reviewed the intact skyline, shadow, fracture, falling fragment, chase and door on desktop and phone layouts. The original four-floor playthrough and mobile regression tests passed.
- Testing was limited to Chromium with emulated touch devices. Physical phones, other browsers and audio playback quality remain unverified.

### 02 · Above Seoul

- [Start on the rooftops](../index.html?rooftops) or leave the apartment. The team arrives together on foot with the selected hunter, shield orientation, damaged Honmoon and Follow Derpy objective retained. Riders dismount so each hunter has a clear starting position. Scene 01 has no notes to transfer.
- Reused the Seoul skyline, tiles, hunters, companion, staff map and healing notes. The new terrace details, moving bridge and fence use Canvas drawing. Derpy waits, looks back, bounds across and slips behind the fence. There is no timer. The second optional note sits above a walkable ventilation unit.
- Rumi jumps 104.5 units horizontally and rises 52.3 units. A 64-unit gap allows early takeoff. Walking stops at the lip, including with riders, to avoid accidental falls. Misses use the existing safe-floor recovery without losing hearts or notes. Stepping on the amber control extends the bridge in 1.1 seconds. The green crossing stays open until restart. The existing hint button replaces the optional bird hint.
- The group count reflects who is currently at the fence, including riders. Everyone can backtrack until all three regroup. The fence, scaffold and warning lamp are the preview boundary. No construction gameplay is present.
- Verified all six acceptance checks with visual review, 15 passing simulation tests and Chromium keyboard and emulated touch playthroughs. Covered early jumps, misses from both sides, blocked crossings, switching during extension, returning across the bridge, carrying both riders, both notes and replay. The apartment and original four-floor Skyway regressions passed.
- Progress lives in the current session. Restart resets both rooftop notes and the bridge. Reloading the default page starts the apartment again. Physical phones and other browser engines remain untested.

## Progress tracking rules

- Mark a scene as complete only after its acceptance criteria have been met and verified.
- Document partially implemented functionality.
- Do not silently skip requirements.
- Keep the game design brief unchanged unless an intentional design decision has been made.
- Review this progress tracker before starting a new implementation session.
