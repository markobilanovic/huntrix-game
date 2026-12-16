# Chapter 1 / Scene 03: The construction site

## Objective

Introduce Zoey's two shield orientations and Mira's kick and ranged attack through short environmental challenges. Prepare the player for the interconnected puzzle in Scene 04.

## Environment

Continue from the rooftop bridge into an unfinished building. Use exposed beams, wooden planks, scaffolding, stacked materials, work lights, cables and a crane silhouette. The magical shockwave has destabilised the site. Use the existing mixed art style; the rooftop reference guides geometry, not rendering. Maintain clear walkable surfaces and safe waiting spaces.

## Beat A: Falling debris

A narrow passage beneath unstable scaffolding periodically receives falling debris. Dust and shaking beams warn the player before impact. Zoey positions herself under the hazard and raises her overhead shield. Rumi and Mira use the protected route to cross.

Verify actual shield coverage and persistence when switching characters. A short protected crossing or a series of safe alcoves is preferable to a long corridor that requires simultaneous movement. If the shield does not persist, design a compatible interaction around the existing mechanics instead of silently changing them. Provide a safe way for Zoey to leave last.

Zoey: "Everyone under my shield!" Mira: "Best umbrella ever."

## Beat B: Horizontal energy

A corrupted work device emits predictable horizontal magical projectiles. Zoey's front shield provides a safe position for the others. The player must recognise that the overhead shield is not the correct orientation here. Mira can disable the source from a protected firing position, if existing projectile and shield collision rules allow it. Otherwise, arrange a reachable shutoff mechanism that a teammate can activate after crossing.

Keep this encounter brief and distinguish its warnings from falling debris. Do not require rapid shield switching.

## Beat C: Maintenance passage

Damaged crates or wooden boards block a passage. Mira kicks through them. Further ahead, a gate is controlled by a distant target. Mira fires at it from a clearly readable firing position. Match the target and gate using cables or coloured lights; show the gate opening when hit.

Mira: "Finally, something I can kick." Zoey: "You say that like it's a good thing."

## Pacing and feedback

These are introductory encounters, not three large puzzle rooms. Connect them through believable maintenance walkways. Use existing effects for shield impacts, breakage and successful hits. Let the player discover each ability before offering contextual hints. Combat is optional; corrupted machinery is sufficient.

## Transition

Reveal a larger crane and suspended platform ahead. Derpy briefly appears on the far side before disappearing again. All three characters must be able to reach the next scene's entrance.

## Acceptance checks

-   Both shield orientations have distinct, understandable applications.
-   All three characters can traverse each hazard using actual supported controls.
-   Mira's kick and ranged attack each have a meaningful interaction.
-   Hazards are predictable and failed attempts recoverable.
-   Gates and destroyed obstacles retain appropriate state when switching characters.
-   The larger machinery puzzle is not implemented yet.

## Shared implementation constraints

Read `00-game-design-brief.md` and review both images in `references/` before implementation. Inspect the existing game and preceding scenes. Preserve the current engine, controls, character art, HUD and established mechanics. Adapt proposed geometry and interactions to verified capabilities. Reuse existing systems and add only necessary supporting functionality. Keep earlier scenes working. Implement only this scene, then playtest and report changes, assumptions, missing assets and limitations.
