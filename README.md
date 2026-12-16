# HUNTR/X • Seoul Skyway

Open [index.html](index.html) in a browser. The game runs offline without a build step. Keep the assets directory and the CSS and JavaScript files beside the HTML file.

Guide all three hunters to the summit portal. Change hunters on solid ground or on Zoey’s shield. Each hunter stays where you leave her unless Zoey carries her.

## Mobile play

On touch devices the game opens in landscape. Turn the phone sideways to play. The first gameplay tap requests fullscreen and landscape locking where supported. If the browser keeps the screen in portrait, the game rotates its layout and controls together.

Hold a direction with your left thumb and slide between arrows to turn. Use your right thumb to jump, fire, kick or change the shield position while moving. Tap a portrait to switch hunters. **Ride** appears when the active hunter reaches a lift.

Tap the light bulb for a hint. The pause menu includes instructions, sound, restart and fullscreen controls where available.

## Shared controls

| Hunter | Space | E |
| --- | --- | --- |
| Rumi | Jump once | Drop through an open balcony |
| Mira | Fire stars (hold to repeat) | Kick |
| Zoey | Toggle front and overhead shield | Turn in place |

Walk with **A / D** or the arrow keys. Choose a hunter with **1 / 2 / 3**, a portrait or **Tab**. The touch controls show the current hunter’s actions.

Zoey starts with her shield in front. Walk to change its direction or press **E** to turn without moving. Press **Space** beside one or both teammates to raise them on the shield. Walk to carry them. Rumi can jump from it and Mira can kick from it. Press **Space** again to set the riders down and return the shield to the front. Zoey keeps her shield position when you switch hunters.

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

The bottom map tracks all three hunters, guardians, seals and lifts. Use **V** or tap **Ride** at a blue lift pad. Each hunter rides separately. Set down any shield riders first. You can also press **↑** or **W** to ride up and **↓** to ride down.

| Control | Action |
| --- | --- |
| Q / H | Puzzle hint or controls |
| P or Escape | Pause |
| R | Restart the level with confirmation |

With Playwright and Chromium installed, run `node tests/playthrough.cjs` from this directory. The test checks single jumps, both shield orientations, carrying and dismounting, blocked attempts, reflected shots and a complete playthrough with the patrols active.

Run `node tests/mobile.cjs` to check phone and tablet layouts, touch controls, rotation fallback, menus and lift travel.
