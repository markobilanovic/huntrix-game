# HUNTR/X

Open [index.html](index.html) in a browser. The game runs offline without a build step. Keep the assets directory, style.css, levels.js, combat.js and game.js beside the HTML file.

## The team

Control one hunter at a time. Switch on a roof or Zoey’s raised shield with a portrait, **1 / 2 / 3** or **Tab**. Your other hunters stay where you leave them. You can jump as often as you like. Falling or losing all three hearts keeps the same hunter selected.

- **Rumi** can jump a second time in midair. Jump again near the peak to reach a gold roof. Landing anywhere on it opens the matching gate permanently.
- **Mira** can hold **F** to shoot stars at the nearest visible demon in range. Press **E** to kick in the direction she faces, even in midair. A kick can defeat a regular demon in one hit or shatter a pink seal.
- **Zoey** can hold her shield in front with **S** or overhead with **X**. Tap the same key again to lower it. Walking turns the front shield. Leave her facing an approaching demon and switch to Mira to fire from cover.

Demons patrol in real time. A red line warns where they will fire. Crowned demons fire three shots in a fan. Only your selected hunter takes damage. Zoey’s front shield stops shots coming toward her from that side. The overhead shield blocks shots coming down onto it.

## Riding the shield

1. Select Zoey and press **X** on a roof.
2. Switch to Rumi or Mira, jump up through the shield and land on it. Both can ride together.
3. Switch back to Zoey and walk along the roof. She stops at the edge with the shield raised. Every gap between rooftops can be cleared with a normal jump.
4. Switch to a rider and walk or jump off. Launch Rumi into a double jump from the shield to reach the highest roofs. Zoey can lower her shield once she is on a roof with no riders.

Try the high jump in **Shield steps**. In **Carry the spark**, Mira can jump across the gap on her own and kick the seal. In **River ferry**, carry both teammates along the roof, launch Rumi up to the gate switch and give Mira a boost to the balcony.

## Controls

| Control | Action |
| --- | --- |
| A / D or ← / → | Move |
| Space, W or ↑ | Jump |
| F | Mira fires stars. Hold to repeat |
| E | Mira kicks |
| S | Zoey toggles her front shield |
| X | Zoey raises or lowers her overhead shield |
| 1 / 2 / 3 or a portrait | Choose Rumi, Mira or Zoey |
| Tab | Select the next available hunter |
| Q | Hint for the current room |
| H | How to play |
| P or Escape | Pause |
| R | Restart the stage with confirmation |

Touch controls and hunter portraits work in portrait and landscape.

## Stages

Reaching the next roof at a gold note regroups and heals the whole team. After five notes, guide each hunter through the portal. Switch manually after each one enters. The map tracks the hunters, camera, notes and exit. Progress lasts until the page closes or reloads.

Each stage in [levels.js](levels.js) has five rooms followed by a route to the portal. Room coordinates are relative to the start of each room. The camera shows 540 world units at a time.

| Stage | Width | Viewports |
| --- | ---: | ---: |
| Seoul Rooftops | 3,411 | 6.3 |
| Starlight Crossing | 4,336 | 8.0 |
| Midnight Encore | 5,333 | 9.9 |

With Playwright and Chromium installed, run `node tests/playthrough.cjs` from the project directory. It checks repeated jumps, manual switching, damage and recovery, directional shields, attacks, riding and all three stages.
