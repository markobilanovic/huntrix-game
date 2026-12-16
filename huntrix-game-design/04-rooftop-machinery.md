# Chapter 1 / Scene 04: The rooftop machinery puzzle

## Objective

Deliver the chapter's main Lost Vikings-style puzzle. All three characters must contribute to one shared objective: reposition a construction platform and open a safe route to the next rooftop.

## Environment

Create an interconnected unfinished rooftop with a crane, suspended platform, elevated control booth, damaged walkway, lower maintenance route and final gate. The garden is visible beyond the exit. Make important components visible together where camera constraints permit. Include safe positions for inactive characters.

## Proposed puzzle topology

-   Lower route: breakable barricade, short overhead hazard and access to the crane base.
-   Upper route: Rumi-only jump to crane controls.
-   Central gap: suspended platform that can bridge the route after activation.
-   Far side: corrupted device emitting horizontal projectiles, with a target initially obstructed or out of range.
-   Exit: gate opened by disabling the device or hitting its connected control.

This is a design concept, not fixed geometry. Measure the existing abilities and draw a concrete layout before implementation.

## Intended solution

1.  Mira kicks the barricade, revealing the crane access route.
2.  Zoey uses her overhead shield to protect passage through the short debris zone, allowing Rumi to reach the jump position.
3.  Rumi jumps to the elevated controls and moves the suspended platform into a useful position.
4.  The platform creates a route for Mira and Zoey and exposes or brings Mira within range of the distant target.
5.  Zoey uses her front shield to create a safe firing position against horizontal energy.
6.  Mira fires at the target, disabling the hazard and opening the exit.
7.  Rumi returns from the controls and all three regroup at the exit.

The platform movement must enable a later action, not simply decorate the scene. If both shield orientations make this puzzle repetitive, simplify one hazard while preserving genuine interdependence. Both orientations have already been introduced in Scene 03.

## Puzzle communication

Use matching lights and cables to connect crane controls, platform and gate. Show the target before it becomes reachable. Give feedback when an action changes a distant component. Suggested hints: Rumi: "I think I can reach those controls." Mira: "Something's blocking my shot." Zoey: "Maybe we can move that platform?" Sussie may perch on the relevant mechanism after a delay or hint request.

## Recovery and testing

Check every character position after each state change. Rumi must be able to descend safely. Avoid moving platforms that strand a teammate or block the only return path. Ensure mechanisms remain usable after failed attempts and character switching. Test wrong-order actions, leaving characters behind, repeated activation, damage and restarting. Use existing checkpoints or recovery systems; do not require a complete chapter replay for a small mistake.

## Transition

The gate opens onto a quieter garden walkway. Let the industrial ambience fade. Derpy is visible among the plants. End with the whole team able to enter the garden, without implementing the encounter yet.

## Acceptance checks

-   All three characters are necessary to the intended solution.
-   At least two actions directly enable another character's action.
-   The architecture communicates the puzzle and is visually consistent with earlier scenes.
-   No precise timing or unsupported simultaneous controls are required.
-   Every character can reach the exit; wrong-order actions remain recoverable.
-   Earlier scenes still work and no garden or Harmony sequence is implemented yet.

## Shared implementation constraints

Read `00-game-design-brief.md` and review both images in `references/` before implementation. Inspect the existing game and preceding scenes. Preserve the current engine, controls, character art, HUD and established mechanics. Adapt proposed geometry and interactions to verified capabilities. Reuse existing systems and add only necessary supporting functionality. Keep earlier scenes working. Implement only this scene, then playtest and report changes, assumptions, missing assets and limitations.
