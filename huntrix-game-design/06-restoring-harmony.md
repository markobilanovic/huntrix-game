# Chapter 1 / Scene 06: Restoring harmony

## Objective

Recover the first Honmoon fragment through a three-character cooperative interaction and deliver the chapter's main emotional reward.

## Environment and reveal

Continue into a secluded garden clearing. Derpy's recovered crystal reacts to a nearby fragment and reveals a corrupted magical barrier. The clearing loses some colour, its lights dim and purple energy surrounds the fragment. Keep the path and characters readable throughout.

Three distinct magical circles appear on a stable walkable surface. Position them so all characters can reach them without jumping or precision movement. Use existing character colours and symbols where appropriate.

## Interaction

The player positions one character on each circle by switching between them. Each occupied circle provides immediate visual and audio feedback. When a character leaves before activation, its circle returns to the inactive state. Once all three are occupied by distinct characters, trigger Harmony automatically. Do not require simultaneous button presses.

If the current game uses different character-selection or interaction rules, adapt the layout while preserving the requirement that all three participate. Prevent a single character or NPC from satisfying multiple circles.

## Restoration sequence

1.  The three characters glow in their established signature colours.
2.  Magical threads connect them and a short original or licensed musical harmony plays.
3.  The barrier dissolves and the Honmoon fragment floats towards the team.
4.  The fragment is recorded as recovered exactly once.
5.  Corruption fades, flowers bloom or brighten, lanterns illuminate and colour returns.
6.  A small section of the Honmoon visibly repairs in the sky.

Use the existing visual effects as the foundation. Prefer a brief, readable sequence over a long cinematic. Avoid intense flashing or excessive camera shake.

Rumi: "The Honmoon... it's responding to us." Zoey: "So we just need to find the other pieces?" Mira: "Something tells me it's not going to be that easy."

## State and recovery

Reuse existing progression and checkpoint systems. Ensure the recovered fragment, restored garden and completed Harmony state agree after switching, backtracking or restarting from a supported checkpoint. Do not grant duplicate fragments or repeatedly trigger the restoration sequence. If interrupted before completion, allow the player to retry.

## Transition

Derpy's crystal reacts again, producing a faint magical ripple nearby. The team is ready to investigate. Do not open the subway portal yet; that is Scene 07.

## Acceptance checks

-   All three characters must occupy separate circles simultaneously.
-   Occupancy and activation are clearly communicated.
-   The fragment is recovered once and the garden visibly changes.
-   The Honmoon shows a partial repair, not complete restoration.
-   The sequence is recoverable and does not block controls indefinitely.
-   Earlier scene progression remains intact.

## Shared implementation constraints

Read `00-game-design-brief.md` and review both images in `references/` before implementation. Inspect the existing game and preceding scenes. Preserve the current engine, controls, character art, HUD and established mechanics. Adapt proposed geometry and interactions to verified capabilities. Reuse existing systems and add only necessary supporting functionality. Keep earlier scenes working. Implement only this scene, then playtest and report changes, assumptions, missing assets and limitations.
