# HUNTR/X

Open [index.html](index.html) in a browser. The game works offline with no build step. Keep the assets directory, style.css, levels.js and game.js beside the HTML file.

## Playing together

Control one hunter at a time. Each turn allows free movement, three jumps and one ability. The other two hunters stay where you left them. You can pass on solid ground. Landing after your third jump passes the turn automatically. Falling returns the hunter to her last safe roof and ends the turn.

- **Rumi** can jump again in midair. Jump a second time near the peak to reach the highest plates.
- **Mira** uses Sonic Pulse to clear a pink demon barrier. Stand on the roof beside the demon.
- **Zoey** builds a Light Bridge from a teal crystal. Stand near the crystal and use her ability.

The letters above a barrier or crystal show which pressure plates still need a hunter. Stand on a plate until it turns green, then switch to a teammate. Keep all required plates occupied while a free hunter crosses a gold gate or uses her ability. If you need a hunter who is holding a plate, bring a teammate to take her place. Gates stay open and bridges stay built once activated.

Land at each gold note to bring the team together for the next puzzle. After the third note, take all three hunters through the portal. The map along the bottom tracks the hunters, camera, notes and exit. Progress lasts until you reload or close the page.

## Controls

| Control | Action |
| --- | --- |
| A / D or ← / → | Move |
| Space, W or ↑ | Jump |
| E | Use the active hunter’s ability |
| 1 / 2 / 3 or a portrait | Switch to Rumi, Mira or Zoey |
| Tab | End the turn |
| Q | Get a hint for the next obstacle |
| H | How to play |
| P or Escape | Pause |
| R | Restart the stage with confirmation |

On a touchscreen use the on-screen buttons and portraits. Landscape gives more room for the action.

## Levels and tests

Each stage in [levels.js](levels.js) contains three puzzles followed by a route to the portal. Room coordinates are relative to the start of each room. The camera shows 540 world units at a time.

| Stage | Width | Viewports |
| --- | ---: | ---: |
| Seoul Rooftops | 2,317 | 4.3 |
| Starlight Crossing | 2,958 | 5.5 |
| Midnight Encore | 3,607 | 6.7 |

With Playwright and its Chromium browser installed, run `node tests/playthrough.cjs` from this directory. The test plays through the stages using simulated inputs and checks that incomplete plate combinations, remote abilities and attempts to hold and activate the same lock fail.
