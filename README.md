# HUNTR/X • Shattered Harmony

Open [index.html](index.html) in a browser. The game runs offline without a build step. Keep `src/`, `assets/`, `style.css`, `mobile.css` and `menu.css` beside the HTML file.

## Main menu and saves

Choose **Story Mode** and pick one of three slots. An empty slot starts a new story. Use the pencil on a saved game to rename it or confirm deletion. **Continue** opens the most recently played save. Once the chapter is complete, Continue opens its scene selection.

The game saves each scene entrance, the recovered fragment, the final regrouping and every gold note. Resuming starts at the latest checkpoint with the notes you found. Pausing lets you return to **Scene select** or the **Main menu**. Select a completed scene to play it once and return to the scene list. **Replay Chapter** starts with the opening movie. Both kinds of replay keep your furthest checkpoint and add any missed notes to that slot.

Saves live in this browser on this device. Clearing site data removes them. If the browser blocks storage, a warning appears and progress lasts only until the page closes or reloads. Direct scene links, playtesting shortcuts and Seoul Skyway run separately from your saves.

Open **Settings** for volume, fullscreen and controls. Use Tab or the arrow keys to move through menus, Enter to choose and Escape to go back.

### Music and sound

Menu music starts automatically when the browser allows it. If autoplay is blocked, a tap, click or keypress in the menu starts the music. Use the home screen player to cycle through *Golden*, *Takedown* and *What It Sounds Like*, pause and resume a track, or mute all sound. Returning from gameplay resets the player to *Golden*.

The player's music slider shares its setting with **Settings** and **Pause**, where you can also adjust **Sound effects**. Drag or use the left and right arrows to adjust the sliders. The browser remembers both levels across saves. Muting keeps your mix.

Chapter 1 uses a gentle instrumental arrangement of *What It Sounds Like*. It keeps playing across scenes, softens during the opening and garden, and dips under musical cues. *Takedown* remains available in the player. The standalone Seoul Skyway uses effects only.

## Chapter 1 · Trouble Above Seoul

Look for the portrait and action icon above each obstacle. A gold outline shows who to switch to or which action is ready. At the rooftop gap, hold right while jumping along the dotted arc. At a glowing meeting area, bring all three hunters into the light. A check appears on each portrait as she arrives.

A new story opens with a 28-second movie, [A quiet evening](index.html?apartment). Press **P** to pause or **Enter** to skip, or use the on-screen pause and **Skip** buttons. The movie leads straight into **Above Seoul** with Rumi ready to chase Derpy.

### Above Seoul

[Start on the rooftops](index.html?rooftops) to play Scene 02 directly. Follow Derpy across the terraces. Both gold notes are optional. Get everyone together at the striped fence and choose **Enter site**. Restart on the rooftops to retry the crossing without replaying the apartment.

<details>
<summary>Bridge hint</summary>

With Rumi, hold right at the edge and jump. Keep moving right onto the amber floor switch. When the lights turn green, Mira and Zoey can walk across. You can cross either way and bring riders on Zoey’s shield. A missed jump returns you to safety with your notes and hearts intact.

</details>

### The construction site

[Start at the site](index.html?site) to play Scene 03 directly. Entering from the rooftops keeps the note count and Zoey’s shield position. Follow the work lights through the unfinished building, bring all three hunters together and choose **To the crane**. Use **Q** or the light bulb for a hint about the current obstacle.

<details>
<summary>Construction site hints</summary>

1. Move Zoey right under the shaking beam and raise her shield. Once she catches debris, leave her there and walk Rumi and Mira through. When both lamps turn green, Zoey can leave.
2. Lower Zoey’s shield, face right and walk to the cyan marks. Block a purple shot. Switch to Mira, walk to the pink marks behind Zoey and fire right at the device.
3. Kick the cracked boards up close with Mira. Walk to the next pink arrows and fire right through the slot at the distant target. Bring everyone through the open gate.

</details>

### Rooftop machinery

[Start at the crane](index.html?machinery) to play Scene 04 directly. Lower the suspended platform and get everyone through the gate. Follow the amber lights from the booth to the hoist and the pink cable from the device to the gate. Restart retries this scene and keeps any notes brought from the rooftops.

<details>
<summary>Machinery hints</summary>

1. Kick the boards with Mira. Walk Zoey under the shaking beam, raise her shield and wait for it to catch debris.
2. Switch to Rumi. Walk right until she stops under the booth and jump straight up. The deck stays down once the lights turn green.
3. Bring Zoey onto the deck. Face right with the shield in front at the cyan marks. When the target turns pink, leave Zoey there and walk Mira onto the pink marks. Fire right.
4. Rumi can walk off the booth or drop through it. Bring all three hunters to the garden entrance and choose **Enter garden**.

</details>

### Derpy’s rooftop garden

[Start in the garden](index.html?garden) to play Scene 05 directly. Explore at your own pace. Any hunter can use **↑**, **W** or the **Offer ramyeon** button near the bowl. Walk up to the crystal after Derpy drops it. Bring everyone to the purple glow and choose **Enter clearing**.

### Restoring harmony

[Start in the clearing](index.html?harmony) to play Scene 06 directly. Walk one hunter onto each circle. When a ring takes on her colour and sounds a note, switch hunters to leave her there. Any order works. All three must stand on the deck together. Harmony starts automatically.

Once the first fragment reaches the team, you can move again and watch a strand of the Honmoon mend. A ripple in the garden leads straight into the final scene. Restart before pickup to retry or after pickup to revisit the restored clearing. To replay the puzzle from scratch, pick **Restoring harmony** in scene selection, use **Shift + 6** or reopen the direct link.

### The mysterious portal

[Start at the portal](index.html?portal) to play Scene 07 directly with one recovered fragment and no collected notes. Watch Derpy, then bring all three hunters to the light on the right. A check appears on each portrait as she arrives. You can switch, walk back or carry teammates on Zoey’s shield. The team stays together until the last line of dialogue and all three have arrived.

The ending shows the fragment, hunters and actual note tally. A full run has three optional notes. Choose **Replay chapter** to replay the opening movie or **Play Seoul Skyway** to visit the standalone game. The Midnight Subway is a glimpse through the portal only.

See the [scene progress tracker and implementation notes](huntrix-game-design/README.md).

## Seoul Skyway

Choose **Play Seoul Skyway** from Pause or the scene ending, or open [index.html?skyway](index.html?skyway) directly. This starts the original standalone four-floor game.

Guide all three hunters to the summit portal. Change hunters on solid ground or on Zoey’s shield. Each hunter stays where you leave her unless Zoey carries her.

## Mobile play

On touch devices the game opens in landscape. Turn the phone sideways to play. The first gameplay tap requests fullscreen and landscape locking where supported. If the browser keeps the screen in portrait, the game rotates its layout and controls together.

Hold a direction with your left thumb and slide between arrows to turn. Use your right thumb to jump, fire, kick or change the shield position while moving. Tap a portrait to switch hunters. **Use lift** appears when the active hunter reaches a lift.

Tap the light bulb for a hint. The pause menu includes instructions, sound, restart and fullscreen controls where available.

## Shared controls

| Hunter | Space | E |
| --- | --- | --- |
| Rumi | Jump once | Drop through an open balcony |
| Mira | Fire stars (hold to repeat) | Kick |
| Zoey | Toggle front and overhead shield | Turn in place |

Walk with **A / D** or the arrow keys. Choose a hunter with **1 / 2 / 3**, a portrait or **Tab**. The touch controls show the current hunter’s actions.

Zoey starts with her shield in front. Walk to change its direction or press **E** to turn without moving. Press **Space** beside one or both teammates to raise them on the shield. Walk to carry them. Landing on the raised shield starts riding automatically. Rumi can jump from it and Mira can kick from it. Press **Space** again to set the riders down and return the shield to the front. Zoey keeps her shield position when you switch hunters.

## Breaking guardian chains

A winged guardian protects each seal. Follow the chain to find the guardian and jump into it with Rumi. You can intercept it anywhere on its flight path. The chain stays broken, so Rumi is free to move on. Mira can then face the exposed pink seal and kick it. The balconies are for climbing and there are no pressure plates.

| Floor | How the team gets through |
| --- | --- |
| Lantern Market | Clear the demons with Mira. Carry Rumi under the high guardian on Zoey’s shield. Switch to Rumi and jump into it. Mira can then kick through the seal on the right. |
| Moonlight Terrace | Rumi can jump into this guardian from the street. Raise Mira on Zoey’s shield, carry her left and switch to Mira to kick the elevated seal. |
| The Spire | Climb the balconies with Rumi or take the right lift. Mira can clear the patrols while Zoey provides cover. |
| Starfall Summit | Block the guardian’s cyan shot with Zoey’s front or overhead shield to send it back. When the cyan armor breaks, jump into the guardian with Rumi. Use Mira’s kick to clear the lower path and bring everyone through the portal on the left. |

Regular demons telegraph their shots with red lines. Only the selected hunter takes damage. Zoey can protect teammates even while another hunter is selected. Gold notes heal the hunter who collects them.

## Travel and menus

On desktop, click the fullscreen icon in the top bar to enter or exit fullscreen.

In Seoul Skyway, the bottom map tracks all three hunters, guardians, seals and lifts. Press **↑** to go up, **↓** to go down or tap **Use lift** at a blue lift pad. Each hunter rides separately. Set down any shield riders first. You can also press **W** to ride up.

| Control | Action |
| --- | --- |
| Q / H | Puzzle hint or controls |
| P or Escape | Pause |
| R | Restart the level with confirmation |

## Development

See the [completed engine refactor plan](REFACTOR_PLAN.md) for the baseline, acceptance checks and handoff notes.
The separate [PixiJS visual upgrade proposal](PIXIJS_UPGRADE_IDEAS.md) describes a possible rendering experiment.

<details>
<summary>Hidden scene shortcuts for playtesting</summary>

Hold **Shift** and press a number on the top row to start a fresh run of that scene. This works during play, dialogue and menus. It starts a separate run with no collected notes and leaves the saved game and page URL unchanged. Normal progression keeps the rooftop tally.

| Keys | Scene |
| --- | --- |
| Shift + 1 | Opening movie |
| Shift + 2 | Seoul rooftops |
| Shift + 3 | Construction site |
| Shift + 4 | Rooftop machinery |
| Shift + 5 | Derpy’s rooftop garden |
| Shift + 6 | Restoring harmony |
| Shift + 7 | The mysterious portal |

</details>

Use Node.js 24 to run the tests. From the project root, install the test dependencies and run the full suite.

```sh
npm ci
npx playwright install chromium
npm test
```

- `npm run test:unit` runs the simulation in Node with no browser or installed packages. It checks all seven story scenes, both shields, attacks, recovery, switching, backtracking, independent sessions and the original tower.
- `npm run test:browser` opens the local HTML file in Chromium. It checks menu navigation, save persistence, independent slots, story progression, keyboard and touch controls, the construction and crane routes, the garden encounter, Harmony and its checkpoint, the complete apartment-to-portal route, scene shortcuts, a Skyway playthrough with patrols active, replay, mobile layouts, rotation fallback and menus.
- GitHub Actions runs both suites for pull requests and pushes to `main`.

For shorter test output during development, use the quiet runner. It prints one line on success. On failure it prints a short excerpt and the path to a temporary log, then exits with a nonzero status.

| Command | Coverage |
| --- | --- |
| `npm run -s test:quiet -- unit` | Simulation only, without Chromium |
| `npm run -s test:quiet -- progression` | Simulation, save menus and all seven story scenes |
| `npm run -s test:quiet -- story` | Story browser routes only |
| `npm run -s test:quiet -- browser` | All browser checks |
| `npm run -s test:quiet` | Full `npm test` suite |

Add future story browser routes to `test:story` in `package.json` so the progression and full runs both include them.

### Where to make changes

| Concern | Files |
| --- | --- |
| Opening movie, staging and effects | [core/apartment.js](src/core/apartment.js) and [render/apartment.js](src/render/apartment.js) |
| Rooftop route, bridge, notes and fence | [core/rooftops.js](src/core/rooftops.js) and [render/rooftops.js](src/render/rooftops.js) |
| Construction hazards, obstacles and gate | [core/site.js](src/core/site.js) and [render/site.js](src/render/site.js) |
| Shared scaffolding, walkways, beams and lamps | [siteScenery.js](src/render/siteScenery.js) |
| Falling debris, cover, crossing and movement stops | [core/debris.js](src/core/debris.js) |
| Crane controls, platform and garden threshold | [core/machinery.js](src/core/machinery.js) and [render/machinery.js](src/render/machinery.js) |
| Garden interaction, companion animation and crystal | [core/garden.js](src/core/garden.js) and [render/garden.js](src/render/garden.js) |
| Harmony, first fragment and partial sky repair | [core/harmony.js](src/core/harmony.js), [render/harmony.js](src/render/harmony.js) and [render/rooftops.js](src/render/rooftops.js) |
| Final encounter and subway illustration | [core/portal.js](src/core/portal.js) and [render/portal.js](src/render/portal.js) |
| Tower layout, notes, ledges, seals and patrols | [levels.js](src/core/levels.js) |
| Floor geometry, camera and world queries | [world.js](src/core/world.js) |
| Hunter actions, movement and progression | [simulation.js](src/core/simulation.js) |
| Lifts, shield and riders | [travel.js](src/core/travel.js) |
| Guardians, patrols, damage and shots | [combat.js](src/core/combat.js) |
| Canvas drawing, sprites and visual effects | [src/render/](src/render/) |
| Keyboard, touch, audio, HUD and dialogs | [src/browser/](src/browser/) |
| Music playback and offline loop assets | [music.js](src/browser/music.js) and [assets/music/](assets/music/) |
| Browser startup and frame loop | [main.js](src/main.js) |

The deferred scripts in `index.html` share one namespace, `Skyway`, so the game can load directly from disk. Register new scripts after [config.js](src/core/config.js) and before [main.js](src/main.js). Scripts under `src/core/` also run in the headless tests, in page order.

Music loads on demand. Each music asset is a classic script containing a Base64 stereo MP3 and the loop duration in seconds. Before encoding, copy the last 250 ms of the mix to the front and the first 250 ms to the end. Exclude both pads from the duration. The player blends the seam after decoding. The original WAVs in `music-source/` stay local and are unnecessary for playback.

### Working with the simulation

`Skyway.createSimulation(tower, hooks)` creates an independent session. Call `start()` before the first input and again to restart. The `world.state` object stays the same across restarts, but its hunters, patrols, seals and notes are replaced. Treat the tower definition as read-only. Use optional hooks for browser effects such as sound and HUD updates.

For example, this runs one second of movement in a separate session in the browser console.

```js
const run = Skyway.createSimulation(Skyway.tower);
run.start();
run.press("KeyD");
for (let i = 0; i < 120; i++) run.step();
run.clearInput();
console.log(run.world.state.team[0].x);
```

### Editing the construction puzzles

Set `kind:"site"` to select the shared simulation and renderer used by the [construction site](src/core/site.js) and [rooftop machinery](src/core/machinery.js). Set `chapter` to the chapter number. Only `chapter:1` enables tutorial prompts. Set the new number explicitly when copying a Chapter 1 layout.

The following fields control puzzle behavior. All horizontal positions use world units from the left edge of the level.

| Field | Meaning | Site | Machinery |
| --- | --- | --- | --- |
| `debris` | Center of the falling debris lane, including the shield stop and scaffold. | `222` | `329` |
| `crossers` | Unique hunter indices required to clear the debris lane. Use 0 for Rumi and 1 for Mira. Zoey provides cover. List at least one hunter. | `[0,1]` | `[0]` |
| `gateTrigger` | The coordinate field wired to the gate. A guarded hit on the device either opens the gate directly or leaves a separate target to shoot through the slot. | `"target"` | `"device"` |
| `screen` or `crane.screen` | Center of the metal screen that stops incoming bolts. Use `crane.screen` for a moving deck. | `screen:329` | `crane.screen:570` |

These fields have no defaults. The optional `previewX` sets the left edge of the menu thumbnail. It defaults to 0. The machinery layout uses 318 to frame the booth and suspended deck.

The list controls lamp order and tutorial priority. Hunters can cross in any order. While Zoey covers `debris`, all listed hunters must have landed at least 36 units beyond it at the same time. Each lamp responds to horizontal position even during a jump.

Both layouts need `device` and `gate`. For `"target"`, set `target` beyond the gate within the level. For `"device"`, omit `target`. The optional `crane` adds a moving deck and uses the first ledge as its control booth. Keep timers, damage and completion flags in the simulation.

The simulation, renderer and tutorial use `world.siteLayout` for the screen, bolt endpoint and firing positions. Read `state.site.debrisActive`, `emitterActive` and `targetReady` to draw equipment and warnings. The [map](src/render/scenery.js) shows pending obstacles, including inactive ones, until they are cleared.

[Debris rules](src/core/debris.js) reset with each session attempt. The scene handles the first catch reported by `lane.advance` and the first successful crossing reported by `lane.tryClear`. Keep dialogue, sound cues and progression in the scene. Use `Skyway.pastDebris` for lights and `Skyway.crossedDebris` for checks that require landing.

### Previewing a layout

Open [index.html](index.html) at the main menu and run this example in the browser console. It copies the site, moves the lane 38 units left and requires only Mira to cross. The single amber lamp shows one crossing is pending. Click the preview to dismiss it.

```js
{
  const level = {...Skyway.site, chapter: 2, debris: 184, crossers: [1]};
  const sim = Skyway.createSimulation(level);
  sim.start();
  sim.world.state.camera = level.previewX ?? 0;
  const canvas = document.createElement("canvas");
  canvas.width = Skyway.VIEW;
  canvas.height = Skyway.HEIGHT;
  canvas.style.cssText = "position:fixed;inset:0;margin:auto;width:min(540px,100vw);z-index:9999";
  canvas.onclick = () => canvas.remove();
  document.body.append(canvas);
  Skyway.createRenderer(sim.world, canvas, true);
}
```

The final `true` requests a still thumbnail. This independent session leaves chapter selection and saves alone. Treat inherited arrays and objects as read-only. To change one, copy it first.

The [test fixture](tests/fixtures/solo-crossing.json) contains just the three overrides. Run `npm run -s test:quiet -- unit` for the [input-driven playthrough](tests/simulation.test.cjs), then `node tests/site.cjs` for the [browser preview](tests/site.cjs). Use `SITE_PREVIEW=1 node tests/site.cjs` to save the preview at `/private/tmp/site-solo.png` on macOS. Finish gameplay changes with `npm run -s test:quiet`.

### Editing the tower

List decks from bottom to top with decreasing `y` values. Each deck has a `noteX` and a `sky` matching an opaque PNG in `assets/`. Each deck below the summit needs a `liftX` connecting it to the next deck. Travel alternates right and left, starting to the right. The current portal sits on the left of the summit.

Ledges and barriers use zero-based deck indices. Barriers on the same deck activate in list order. Set `climbable: true` when a balcony route reaches the next deck. After changing geometry, update the route in [playthrough.cjs](tests/playthrough.cjs) and run the full suite to check reachability.
