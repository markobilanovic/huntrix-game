# Chapter 1 / Scene 01: A quiet evening

## Objective

Implement the HUNTR/X apartment and opening story sequence for Trouble Above Seoul.

Read `00-game-design-brief.md` first. Use the existing game as the foundation and preserve its character art, mechanics, controls, UI and visual identity. Focus exclusively on this opening scene.

## Player experience

The girls have returned home after a successful concert. For once, there is no danger. The player can briefly explore their apartment, switch between all three characters and enjoy a cozy moment before the adventure begins.

The scene should establish a sense of home, introduce Derpy and provide a clear reason to leave. It is not a formal tutorial or a combat encounter.

## Environment

Create a side-view playable apartment overlooking Seoul at night. Match the current game's mixed anime and pixel-art visual language. Use the current screenshot as the visual reference, not a new Ghibli or 3D redesign.

Include a coherent living area with a panoramic window, comfortable furniture, concert posters, musical equipment, plants, personal belongings and a kitchen area with steaming ramyeon. Use warm interior lighting contrasting with the purple-blue city outside.

The intact Honmoon should be visible through the window. The apartment exit should lead naturally towards the future rooftop terrace.

Use believable floors and architectural surfaces. Decorative furniture need not all be interactive. Keep the scene compact and readable, with enough room for all three characters to move and switch comfortably.

## Optional exploration

Allow a few short interactions if supported by the existing controls. Examples:

-   Ramyeon: Zoey comments that dinner is almost ready.
-   Concert poster: Mira makes a short joke about finally having a night off.
-   Window: Rumi notices how peaceful Seoul looks.

These are optional flavour moments, not mandatory tasks. Do not introduce an inventory or complex interaction system for them.

## Opening story sequence

Trigger the event naturally when the player approaches the window or a suitable story location. Choose a trigger compatible with the current implementation, ensuring all players can see the important event.

  ---------------------------------------------------------------------------------------------------------------------------------------------------------------
  Beat                                Action and presentation
  ----------------------------------- ---------------------------------------------------------------------------------------------------------------------------
  1\. Arrival                         Derpy appears at the window carrying a glowing crystal.

  2\. Curiosity                       Zoey: "Derpy! What have you got there?" Mira: "Please tell me that's not another cursed magical thing."

  3\. Strange energy                  Derpy drops the crystal and plays with it. It begins pulsing. The apartment lights flicker.

  4\. Warning                         A mysterious shadow passes across Seoul. Rumi: "Wait... look at the Honmoon!"

  5\. The fracture                    A magical pulse crosses the skyline. The Honmoon cracks and glowing fragments scatter. One falls towards nearby rooftops.

  6\. The chase                       Derpy grabs the crystal and runs outside. Zoey: "DERPY!" Mira: "Well, there goes our evening off."

  7\. Objective                       Display "Follow Derpy!" and make the apartment exit the clear direction of progression.
  ---------------------------------------------------------------------------------------------------------------------------------------------------------------

Derpy's crystal is reacting to the incident, not causing it. Use the shadow and the wider disturbance to suggest an external mystery without revealing the antagonist.

## Presentation

Use short in-game scripted events, dialogue bubbles, environmental animations and magical effects. Avoid a lengthy separate cinematic. Keep dialogue easy to read and allow it to advance or be skipped where practical.

The player should understand the story visually even without reading every line. Use subtle camera emphasis if supported. Do not add excessive screen shake or flashing effects.

Suggested audio: cozy ambience, gentle city sounds, a mysterious crystal tone, a brief magical fracture effect and a playful cue when Derpy runs away. Reuse existing audio systems and appropriate assets.

## Scene progression and recovery

-   Start with all three characters present and playable.
-   Keep exploration safe and free of mandatory hazards.
-   Trigger the opening event once per scene progression; avoid repeated triggers when revisiting the window.
-   Ensure character switching or positioning cannot prevent the story from progressing.
-   Return control cleanly after the event.
-   End with the girls ready to follow Derpy through the apartment exit.

Use existing progression and reset behaviour where practical. If the next scene does not exist, provide a clear, temporary end-of-scene boundary rather than implementing the rooftops prematurely.

## Implementation approach

Inspect the existing game and determine which assets and systems can be reused. Introduce only the minimal supporting functionality necessary for the apartment, Derpy, dialogue and scripted story event. Keep reusable elements suitable for future scenes without building a general-purpose cinematic engine.

Take creative ownership of the apartment layout and environmental composition. Match existing sprite scale, collision behaviour and visual readability. Clearly identify any temporary assets or limitations.

## Definition of done

-   The apartment is playable and visually consistent with the current game.
-   All three characters retain their existing controls and abilities.
-   The apartment feels inhabited and overlooks Seoul with the intact Honmoon visible.
-   Derpy appears and the opening story plays coherently.
-   The Honmoon visibly breaks, providing a clear motivation for the adventure.
-   The player receives the Follow Derpy objective and can reach the scene boundary.
-   The event does not become stuck or repeatedly trigger during ordinary play.
-   The existing game remains functional.
-   Any missing assets, implementation assumptions and testing limitations are reported.

## Out of scope

Do not implement rooftop puzzles, construction sites, the garden, Harmony activation, the subway or subsequent chapters. Do not redesign the UI, character artwork or core mechanics.

Deliver a polished opening scene that can be reviewed and playtested before the next scene brief is introduced.
