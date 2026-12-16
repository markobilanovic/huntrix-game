# HUNTR/X • Seoul Skyway

Open [index.html](index.html) in a browser. The game runs offline without a build step. Keep the assets directory, style.css, levels.js, combat.js and game.js beside the HTML file.

Guide all three hunters through one four-floor level. Each hunter needs to reach the summit portal. Switch on a roof or shield with **1 / 2 / 3**, **Tab** or a portrait. The others stay where you leave them unless you carry them on Zoey’s shield.

The map shows each hunter as a colored dot. Blue lines connect lift pads. Stand on a blue pad and press **V** or tap **Ride** to move between floors. Each trip takes one hunter. Every lift works from the start. Landing on a balcony never changes another hunter’s route. Gold notes restore the collecting hunter’s hearts and leave everyone else in place.

## The team

- **Rumi** is the only hunter who can jump. Press **Space** for one jump. Land before jumping again. Use **E** to drop through an open balcony. Rumi can take the upper route over intact seals.
- **Mira** shoots at nearby demons when you hold **Space**. Face an enemy or pink seal and press **E** for a close-range kick.
- **Zoey** raises her front shield with **Space** and her overhead shield with **E**. Walk to change facing or press the same key again to lower the shield. The shield stays in place when you switch hunters.

To lift teammates, stand Zoey beside them on the same roof and press **E**. Both can ride together. Rumi can also jump onto a raised shield. Move Zoey to carry riders, then switch to a rider to walk off. Mira can step from the shield onto low balconies. Mira can kick from the shield and Rumi can jump from it. Dismount before taking a blue lift.

Demons patrol in real time. A red line warns where they will fire. Crowned demons fire three shots in a fan. Only the selected hunter takes damage. Zoey’s front shield stops shots from the direction she faces. The overhead shield blocks shots from above.

## Route

| Floor | Objective |
| --- | --- |
| 1 · Lantern Market | Take the rooftops for the optional note. Jump over the seal with Rumi or break it with Mira. Ride the right lift. |
| 2 · Moonlight Terrace | Raise Mira to kick the high seal. Rumi can jump over it from the balcony on the right. Take the left lift. |
| 3 · The Spire | Rumi can climb nine balconies to the summit. Any hunter can take the right lift at any time. |
| 4 · Starfall Summit | Head left. Rumi can jump across the rooftops. Mira can clear the lower path for Zoey. Guide each hunter into the portal. |

## Controls

The two action buttons change with the selected hunter. The same labels appear on the keyboard guide and touch controls.

| Hunter | Space | E |
| --- | --- | --- |
| Rumi | Jump | Drop through an open balcony |
| Mira | Fire (hold to repeat) | Kick |
| Zoey | Front shield | Overhead shield |

| Control | Action |
| --- | --- |
| A / D or ← / → | Move |
| V | Ride a blue lift in either direction |
| ↑ or W / ↓ | Ride up or down |
| 1 / 2 / 3 | Choose Rumi, Mira or Zoey |
| Tab | Select the next available hunter |
| Q / H | Hint or controls |
| P or Escape | Pause |
| R | Restart the level with confirmation |

With Playwright and Chromium installed, run `node tests/playthrough.cjs` from this directory. It checks single jumps, damage and recovery, shield travel, individual lift rides and optional notes. It also tests both routes through the tower, first with Rumi leading and then with Mira and Zoey finishing before Rumi moves.
