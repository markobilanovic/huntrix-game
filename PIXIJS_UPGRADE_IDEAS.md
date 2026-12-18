# PixiJS visual upgrade ideas

**Status** — Proposal for a rendering experiment after the [engine refactor](REFACTOR_PLAN.md). Canvas 2D remains the shipping renderer. No dependency or migration has been approved. Token savings and faster rendering are unproven.

Keep the pixel art crisp. Apply effects to selected layers so players can still read silhouettes, platform edges and incoming hazards. Keep the HUD and controls sharp. Reserve automatic puzzle guidance for Chapter 1 and draw any meeting glow independently.

## First experiment — a shield impact at the construction site

Use the [construction site](index.html?site). It has a repeatable shield hit, a moving projectile, bright warning lights and a dark skyline. The [site route](tests/site.cjs) already reaches these moments with fixed inputs.

1. Capture Canvas frames just before the bolt hits, at contact and as the shield settles. Include a missed block for comparison.
2. Reuse the same scene state and artwork in a small PixiJS prototype. At contact, send one cyan ripple out from the hit point. Briefly bend the scenery behind it and let the rim flare. Keep the shield edge and the hunter in focus.
3. Compare the two versions side by side at normal speed and phone size. A player should be able to tell a block from a hit immediately and still see the next bolt. Try the same effect on the overhead shield with falling debris.
4. Compare a simpler Canvas version using the existing wave and glow helpers. Keep the simplest version that delivers the intended effect within the device budget.

## Effects to explore

| Priority | Moment | What the player would see | Starting point |
| --- | --- | --- | --- |
| 1 | Seoul at night | Neon signs and lit windows cast soft halos. Rooftop edges stay sharp. A repaired sky strand brightens a small part of the skyline. | [Skyline](src/render/renderer.js) and [rooftops](src/render/rooftops.js). Isolate bright artwork for selective bloom. |
| 2 | Shield contact | A translucent surface ripples outward from a hit. A faint hexagonal pattern briefly catches the light. | [Actors](src/render/actors.js) and [shield collisions](src/core/combat.js). Start with the experiment above. |
| 3 | Portal opening | The garden bends toward the rim, sparks spiral inward and a single shockwave crosses the clearing. Keep the station visible through the center. | [Portal](src/render/portal.js) and [harmony](src/render/harmony.js). Mask the distortion to the area around the rim. |
| 4 | Hunter movement and attacks | A short violet afterimage follows a jump. A shot leaves a fading trail. A kick draws a pink arc. Switching briefly outlines the active hunter. A defeated guardian dissolves into sparks. | [Actors](src/render/actors.js). Try sprites and existing particles in Canvas first. Keep trails behind the active pose. |
| 5 | Opening concert | As the music detunes, the venue loses color. A brief color split accompanies the fracture. Purple light spreads across the skyline while the hunters keep their colors. | [Opening](src/render/apartment.js). Grade the background separately and sync the effect to existing story beats. |
| 6 | Future subway | A passing train sweeps light and shadows across the platform. Dust drifts in the beams. Puddle reflections ripple below low fog. | Start with the [station illustration](src/render/portal.js). Test one moving light before adding layered fog, reflections or foreground blur. |

## Technique references

[PixiJS filters](https://pixijs.com/8.x/guides/components/filters) can adjust color or distort a selected group of objects. The separate PixiJS Filters collection provides interactive examples of [bloom](https://filters.pixijs.download/main/examples/index.html?enabled=AdvancedBloomFilter), [shockwaves](https://filters.pixijs.download/main/examples/index.html?enabled=ShockwaveFilter) and [radial distortion](https://filters.pixijs.download/main/examples/index.html?enabled=BulgePinchFilter). These illustrate individual effects. Lighting, reflections and the shield surface still need artwork or custom rendering.

## How to decide

- Keep the 120 Hz simulation, inputs, saves, audio, story timing and collision geometry unchanged. Use the existing [renderer interface](src/main.js) and keep the experiment separate from the default route. Verify direct offline loading and menu previews before expanding it.
- Use identical inputs, viewport, render resolution and particle seed. Compare plain Canvas, Canvas with the simpler effect, and PixiJS with the effect off and on. Record device, browser, frame times including the slowest 5%, dropped frames, memory where available, startup delay and added download size.
- Test on desktop and a physical phone. At 60 Hz a frame has about 16.7 ms for all work. Limit filters to small regions, check texture memory and try cached static scenery before converting more drawing code. See [performance tips](https://pixijs.com/8.x/guides/concepts/performance-tips).
- Offer reduced flashes and distortion. Check that effects never hide warning lights, imply a different hitbox or reveal a puzzle solution.
- Expand only if the side-by-side review shows a clear benefit and the target devices sustain smooth play. Record results and remaining tradeoffs here before proposing another scene.
