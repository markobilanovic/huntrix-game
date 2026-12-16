# Chapter 1 / Scene 07: The mysterious portal

## Objective

Conclude Trouble Above Seoul, tease The Midnight Subway and integrate and polish the entire first chapter. Do not build the next chapter.

## Final story event

The recovered Honmoon fragment reacts to Derpy's crystal. A portal opens in the restored garden. Its interior briefly reveals an abandoned subway platform, rails, distant lights and purple mist. A layered illustration or existing compatible assets are sufficient; no playable subway is needed.

Derpy looks at the portal, looks at the girls, then jumps inside.

Mira: "You've got to be kidding me." Zoey: "DERPY!" Rumi: "Come on. Together."

The player brings all three girls to the portal. Trigger chapter completion only after the fragment is recovered and the team has reached the exit. Avoid requiring a character to enter and disappear before the others can finish unless existing progression safely supports it.

## Completion presentation

Extend the existing completion interface rather than redesigning it. Communicate the chapter name, first Honmoon fragment recovered, musical notes collected using actual counts, all three characters safe and the next chapter title: The Midnight Subway. If the next chapter is unavailable, label it appropriately rather than presenting a broken playable destination. Preserve existing replay or menu navigation.

## Integration pass

Review the entire chapter in order: apartment, rooftops, bridge, construction hazards, machinery puzzle, garden, Harmony and portal. Connect temporary scene boundaries using the existing level structure. Verify that story state, character positions, health, collectibles, mechanism states and checkpoints behave consistently across transitions. Do not introduce a second progression system.

Review pacing: the opening should be brief, the rooftop bridge should teach cooperation, the construction site should introduce abilities without repetition, the machinery puzzle should be the peak, and the garden and restoration should provide a satisfying cooldown. Treat the 5--10 minute target as guidance rather than a reason to cut necessary exploration.

## Playtest checklist

-   Complete the chapter from a fresh start using ordinary controls.
-   Test switching characters throughout every puzzle and transition.
-   Test failed jumps, damage, wrong-order actions, backtracking and supported restarts.
-   Confirm no required character can be permanently stranded.
-   Confirm both shield orientations and Mira's kick and fire remain functional.
-   Confirm collectible counts and fragment recovery are accurate and not duplicated.
-   Confirm story events do not repeat unexpectedly and controls return after scripted sequences.
-   Review visual continuity, readable hazards, dialogue length, audio feedback and camera behaviour.
-   Check existing supported screen sizes and input methods.
-   Record actual test results, unresolved issues and any temporary artwork.

## Definition of done

The entire first chapter is playable from the apartment to the final portal. The established characters, controls, UI and visual identity remain intact. The story is understandable, puzzles require meaningful cooperation, the first fragment is recovered and the ending creates curiosity about the subway. No future chapter is implemented.

## Shared implementation constraints

Read `00-game-design-brief.md` and review both images in `references/` before implementation. Inspect the existing game and preceding scenes. Preserve the current engine, controls, character art, HUD and established mechanics. Adapt proposed geometry and interactions to verified capabilities. Reuse existing systems and add only necessary supporting functionality. Keep earlier scenes working. Implement only this scene, then playtest and report changes, assumptions, missing assets and limitations.
