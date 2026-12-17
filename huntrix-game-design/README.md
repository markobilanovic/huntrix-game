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

The [campaign outline](00-game-design-brief.md#campaign-direction) covers Chapters 2–8, including the Saja Boys, musical bonus stages and the Soda Pop power-up. The numbered scene briefs cover the playable first chapter.

## Implementation progress

- [x] 01: Opening apartment
- [x] 02: Seoul rooftops
- [x] 03: Construction site
- [x] 04: Rooftop machinery
- [x] 05: Derpy's rooftop garden
- [x] 06: Restoring harmony
- [x] 07: Mysterious portal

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
- The group count reflects who is currently at the fence, including riders. Everyone can backtrack until all three regroup. Choose **Enter site** at the fence to continue into Scene 03.
- Verified all six acceptance checks with visual review, 15 passing simulation tests and Chromium keyboard and emulated touch playthroughs. Covered early jumps, misses from both sides, blocked crossings, switching during extension, returning across the bridge, carrying both riders, both notes and replay. The apartment and original four-floor Skyway regressions passed.
- Progress lives in the current session. Restart resets both rooftop notes and the bridge. Reloading the default page starts the apartment again. Physical phones and other browser engines remain untested.

### 03 · The construction site

- [Start at the site](../index.html?site) or enter from the rooftop fence. The group arrives on foot with the selected hunter, shield position and rooftop note count. Site restarts retain that count. Direct entry has no prior notes.
- The scaffold shakes and sheds dust before each drop. Zoey’s existing 62-unit raised shield covers one debris lane. After she catches rubble, park her there. Both teammates can walk through independently. The scaffold settles when both reach safety, letting Zoey leave last.
- The horizontal device warns with a dashed line. A front block exposes the device while Zoey guards the cyan marks. Mira can fire from behind her. The pink firing mark is exposed if Zoey turns away. Safe waiting stops prevent accidental entry, avoiding a timed dash. Hits use the existing hearts and recovery rules.
- Mira kicks the boards within her normal 38-unit reach. Her stars travel through the gate slot to the wired target. Equipment stays off, boards stay broken and the shutter finishes opening across switches. When everyone regroups, choose **To the crane** to enter Scene 04.
- Verified all six acceptance checks. All 19 simulation tests and the Chromium suites passed, including failed attempts, backtracking, replay and earlier scenes. Reviewed hazard warnings, shield coverage, the gate animation and crane at phone size. Touch testing covered entry and raising the shield via the prior scene. The full site route used simulated time and game inputs. Physical phones and other browser engines remain untested.

### 04 · Rooftop machinery

The layout uses world coordinates. The crane lowers the suspended deck into the gap, placing the guard and firing marks in line with the device.

```text
                               booth 437–553     hoist
 y147                         ┌────────────┐      ↓
 y188 ── boards ── debris ────┴────────────┴─┐                ┌── device ─ gate ─ walkway
           202      329                     566  636   689  742   814     882     996
                                                 fire  guard
```

- [Start at the crane](../index.html?machinery) or continue from the construction site with the selected hunter, shield orientation and rooftop tally. Restart resets only the machinery scene and keeps the tally.
- Mira’s kick opens the maintenance path. To shorten the repeated debris challenge, only Rumi needs to cross under Zoey’s overhead cover. The scaffold then stabilises. Rumi rises 52.3 units and travels 76.5 before landing on the 41-unit booth. Jumping in place at the stop also works.
- Landing in the booth automatically lowers the platform over 1.65 seconds. It locks into the floor before anyone can board, keeping the return path safe. The 176-unit gap exceeds Rumi’s 104.5-unit level jump. The screen blocks shots from the near roof. Zoey blocks a bolt on the deck, then Mira fires from behind her at the exposed device. Disabling it raises the wired gate.
- The motor pulses fade as the gate opens. When everyone reaches the plants, choose **Enter garden** to continue into Scene 05.
- All six acceptance checks passed. The quiet full suite passed with 24 simulation tests and all Chromium routes. Checks included failed approaches, wrong-order attacks, lost cover, heart recovery, switching during motion, repeat activation, leaving teammates behind, backtracking, restart and replay. Reviewed phone-size frames of the booth, moving platform, firing lane and entrance.
- The Scene 04 browser route used keyboard events and a fixed simulation clock in a mobile viewport. Physical devices, touch-only completion of this scene, other browser engines and audio quality remain unverified.

### 05 · Derpy’s rooftop garden

- [Start in the garden](../index.html?garden) or enter from Scene 04 with the rooftop note count, selected hunter and shield orientation. A single screen keeps the table, butterfly, companion and secluded path visible. [Backdrop and generation prompt](garden-art.md).
- Derpy retreats once. The existing lift keys **↑** and **W** are free here, so they double as a contextual interaction near the table. Touch players can tap **Offer ramyeon**. An early offer during the retreat queues once. There is no timer, combat or inventory.
- Any hunter can walk up to recover the crystal. It stays with the collector and points to the glow. An optional left-side detour reveals a gold note. Restart resets the local note and encounter. All three can backtrack before regrouping at the glow. Choose **Enter clearing** to follow the crystal into Scene 06.
- All six checks passed. The full quiet suite passed with 27 simulation tests and all Chromium routes. Verified all nine giver and collector combinations, repeated inputs, waiting, switching, backtracking, resets, the Scene 04 handoff and hidden **Shift + 1–5** shortcuts. Reviewed desktop and phone-size frames. Real-time desktop keyboard and emulated touch interaction were tested. Physical phones and other browser engines remain unverified.

### 06 · Restoring harmony

- [Start in the clearing](../index.html?harmony) or use **Shift + 6** for a fresh puzzle. Entering from Scene 05 keeps the crystal with its collector and carries over the notes, selected hunter and shield orientation. Direct starts give Rumi the crystal.
- The clearing reuses the garden backdrop facing the other way so the path enters from the left. Three wide rings share a level deck. Any hunter can take any ring. Only feet on the deck count. Colour, musical cues, the staff map and the HUD show occupancy.
- Harmony starts automatically and uses an original three-part phrase on the existing synth. Movement resumes at pickup after 2.8 seconds. Flowers and lanterns brighten, one sky strand mends and four stay broken. Dialogue plays during free movement. The final ripple starts Scene 07 in the same clearing.
- Restart before pickup to retry. After pickup, restart returns to the restored garden with one fragment and skips the sequence. As in earlier scenes, the checkpoint lasts only for this run. Reloading or using a scene shortcut starts fresh.
- All six acceptance checks passed. The full quiet suite passed with 30 simulation tests and all Chromium routes, including earlier scenes and Seoul Skyway. Checked all six placements, leaving and sharing rings, shield passengers, interruption, backtracking, one-time recovery and the Scene 05 handoff. Playtested desktop keyboard and emulated phone touch and inspected the reveal, restoration and ripple. Physical devices and other browser engines remain unverified.

### 07 · The mysterious portal

- The ripple opens the portal in place so positions, health, shield riders, notes, the crystal carrier and the one recovered fragment persist. [Direct entry](../index.html?portal) or **Shift + 7** starts at the restored checkpoint with Rumi holding the crystal, one fragment and no notes.
- Derpy looks at the station, turns back and jumps. The original canvas illustration uses receding rails, a platform, tiled columns, a bench, distant lights and purple mist. The existing synth supplies the cues. No temporary art or missing assets. The Midnight Subway is labelled unavailable and has no playable destination.
- Movement and switching stay available. Each hunter lights a star at the threshold and can walk back. Completion waits for the dialogue, fragment and all three hunters together, including shield riders. Restart during the reveal retries it. Restart after the dialogue keeps the portal open and skips the story. Replay chapter resets the run.
- The full quiet suite passed with 33 simulation tests and all Chromium routes. The [chapter playtest](../tests/chapter.cjs) ran from a fresh apartment using keyboard controls and accelerated frames, with a missed jump, damage, a site restart, wrong-order fire, both shield orientations, kick, switching, backtracking, all three notes, one fragment, all three safe and replay. Earlier checkpoint rules remain intact. Each new room starts at its entry positions with full health. Mechanisms reset on local retries and prior note tallies carry forward.
- Reviewed the opening, bridge, hazard and crane routes, garden cooldown, partial repair and portal. The scripted solution took 196 seconds of simulated play with no time spent finding solutions or reading menus. First-time pacing against the 5–10 minute target remains unmeasured. Verified cue order, dialogue, steady framing, real-time desktop pause and recovery, and emulated 568 × 320 touch completion and Skyway navigation. Physical phones and non-Chromium browsers remain untested.

## Progress tracking rules

- Mark a scene as complete only after its acceptance criteria have been met and verified.
- Document partially implemented functionality.
- Do not silently skip requirements.
- Keep the game design brief unchanged unless an intentional design decision has been made.
- Review this progress tracker before starting a new implementation session.
