# Chapter 1 / Scene 05: Derpy's rooftop garden

## Objective

Provide a peaceful, humorous reward after the main puzzle. Catch up with Derpy and recover the mysterious crystal without combat.

## Environment

Continue from the construction site into a cared-for rooftop garden. Use planters, flowers, small trees, benches, lanterns, fairy lights and a clear Seoul skyline. Introduce softer greens, turquoise and warm gold while preserving the existing art style. Give the characters room to move and regroup. Butterflies and gently swaying plants can add life without affecting collision.

## Encounter

Derpy sits beside the glowing crystal, distracted by a butterfly. When a girl approaches, he grabs the crystal and retreats a short distance, playfully refusing to surrender it. Do not make this an endless chase or timed challenge.

A bowl of ramyeon is visible on a nearby garden table or bench. The player interacts with it using the existing interaction system. Derpy notices, approaches the bowl and drops the crystal. The girls can now recover it. Use a simple scripted sequence rather than introducing an inventory or food simulation.

Zoey: "Works every time." Mira: "We could've just brought noodles from home." Rumi: "Wait. It's glowing again."

## Optional exploration

A hidden musical note or Sussie perched on a lantern can reward a short detour. Keep the main encounter obvious. If the player is unsure, Zoey can mention that Derpy looks hungry. No hazards or mandatory ability challenges are needed here.

## State and presentation

Derpy's reactions should be readable through movement and expression even without dialogue. Once distracted, he must not repeatedly steal the crystal. Ensure the crystal can be recovered regardless of which girl initiates the interaction. If all three are needed for the next scene, make regrouping natural and allow backtracking.

## Transition

The recovered crystal pulses and points towards a secluded section of the garden. Show a faint purple glow beyond the plants. End with the crystal recovered and the team ready to investigate; leave the barrier and Harmony interaction to Scene 06.

## Acceptance checks

-   The garden provides a clear tonal contrast with the construction site.
-   Derpy's encounter is understandable, humorous and not time-sensitive.
-   The ramyeon interaction reliably releases the crystal.
-   The scene cannot be blocked by character switching or repeated interaction.
-   All three can reach the next scene boundary.
-   No Harmony activation or portal is implemented yet.

## Shared implementation constraints

Read `00-game-design-brief.md` and review both images in `references/` before implementation. Inspect the existing game and preceding scenes. Preserve the current engine, controls, character art, HUD and established mechanics. Adapt proposed geometry and interactions to verified capabilities. Reuse existing systems and add only necessary supporting functionality. Keep earlier scenes working. Implement only this scene, then playtest and report changes, assumptions, missing assets and limitations.
