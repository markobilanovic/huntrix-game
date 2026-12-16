# Chapter 1 / Scene 02: Above Seoul

## Objective

Continue directly from the apartment exit. Establish rooftop exploration and the first cooperative puzzle: Rumi creates a crossing for Mira and Zoey.

## Environment and arrival

The warm apartment gives way to a purple-blue Seoul skyline. The damaged Honmoon remains visible. Build a connected terrace with planters, ventilation units, balconies, laundry and illuminated windows. Use the current-game reference for art and the rooftop reference for architectural composition. Keep the initial route safe, with sufficient room for three independently controlled characters.

Derpy waits on a rooftop ahead, looks back, then bounds across a damaged maintenance bridge. He should not require the player to chase him against a timer.

## Gameplay beats

1.  Let the player explore a short safe route and collect a musical note. Place another note on a raised architectural feature accessible to Rumi, if compatible with existing collectible rules.
2.  Reveal a gap between buildings and a retracted or damaged maintenance bridge. Show the opposite landing and its control mechanism before the player attempts the jump.
3.  Rumi jumps across, reaches the control and extends or lowers the bridge.
4.  Mira and Zoey cross using the bridge. All three regroup before the construction-site entrance.

## Puzzle layout and feedback

Measure Rumi's actual jump range and give generous landing margins. The gap must be impassable to the others without the bridge, but safe to retry. Make the switch visibly connected to the bridge through cables or matching indicator lights. Animate the bridge moving into place and provide a clear stable walkable surface. Keep the bridge open once activated, or provide an accessible way to reopen it from either side.

Suggested dialogue: Rumi: "I'll find a way across." Zoey: "That's why we keep you around!" Mira, after crossing: "Nice. No jumping required."

If the player struggles, Sussie can land near the bridge control or the existing hint system can point out Rumi's jump. Do not reveal the answer immediately.

## Transition

Derpy disappears behind construction fencing. Show scaffolding and a warning light beyond the exit as a preview, without implementing the next scene. Carry forward the damaged Honmoon, objective and relevant collectible state.

## Acceptance checks

-   The terrace is connected to the apartment and feels like a real location.
-   Rumi can cross reliably; Mira and Zoey need the bridge.
-   Switching characters does not reset the bridge or strand anyone.
-   Failed jumps are recoverable using existing recovery rules.
-   All three can reach the scene boundary, including after backtracking.
-   No construction-site puzzles are implemented yet.

## Shared implementation constraints

Read `00-game-design-brief.md` and review both images in `references/` before implementation. Inspect the existing game and preceding scenes. Preserve the current engine, controls, character art, HUD and established mechanics. Adapt proposed geometry and interactions to verified capabilities. Reuse existing systems and add only necessary supporting functionality. Keep earlier scenes working. Implement only this scene, then playtest and report changes, assumptions, missing assets and limitations.
