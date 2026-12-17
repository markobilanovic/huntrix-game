# HUNTR/X: Shattered Harmony

## Purpose of this document

This is the persistent game design brief for the project. Read it before designing or implementing any chapter or scene. Individual scene briefs will follow separately and may refine the proposed campaign as development progresses.

The core 2D puzzle platformer already exists. Evolve it into a story-driven adventure inspired by The Lost Vikings and KPop Demon Hunters. Do not rebuild the game or implement the entire campaign from this document.

## Existing gameplay

The player switches between three independently controlled characters with complementary abilities:

  -----------------------------------------------------------------------------------------------------------------------------
  Character               Existing abilities                  Environmental opportunities
  ----------------------- ----------------------------------- -----------------------------------------------------------------
  Rumi                    Jump                                Cross gaps, reach elevated controls, create paths for teammates

  Mira                    Fire and kick                       Break obstacles, attack enemies, activate distant targets

  Zoey                    Front-facing and overhead shields   Block horizontal threats and falling debris, protect teammates
  -----------------------------------------------------------------------------------------------------------------------------

Inspect the implementation before designing puzzles. Verify actual jump distances, attack ranges, shield coverage, shield persistence during character switching, collision behaviour, recovery systems and level structure. Do not assume additional abilities or rewrite existing mechanics to fit a proposed puzzle.

## Creative identity

Combine Lost Vikings-style cooperation with the magical world, music, humour and character relationships of KPop Demon Hunters. The experience should feel like an adventure through meaningful locations, not a series of disconnected obstacle courses.

The intended audience includes younger children. Prioritise curiosity, logical thinking, discovery and forgiving gameplay. Difficulty should come primarily from understanding puzzles rather than executing precise movements.

## Visual direction

Two reference images accompany this brief:

-   **Reference A: Current game screenshot.** The primary source of truth for the established visual identity: chibi anime characters, detailed pixel-art environments, illustrated backgrounds, Korean architecture and polished modern UI. Preserve character sprites, portraits, animations, proportions, typography, HUD, musical staff minimap, ability effects and existing colour language.
-   **Reference B: Rooftop construction platformer.** Inspiration for environmental composition, architectural depth, interconnected buildings, scaffolding, cranes, suspended platforms and natural platforming routes. Do not copy its rendering style.

The existing artwork mixes anime, Ghibli-inspired elements and pixel art. This does not require correction or standardisation. Do not undertake a visual redesign or transition to a 3D engine.

### Environmental composition

Build gameplay surfaces from believable structures: rooftops, balconies, wooden scaffolding, maintenance bridges, water tanks, ventilation units, suspended construction platforms and elevators. Floating platforms remain appropriate where magic explains their existence.

Make locations feel inhabited and purposeful. Use layered backgrounds, warm windows, atmospheric lighting and subtle environmental animation where supported. Preserve gameplay readability: decorative objects must not be confused with walkable surfaces, hazards or interactive mechanisms.

Use existing assets wherever appropriate. New assets should match the established game rather than impose a new artistic style. Temporary placeholders are acceptable during development but should not be treated as finished art.

## Overarching story

Following a successful concert, Rumi, Mira and Zoey return to their apartment overlooking Seoul. Zoey is preparing ramyeon, Mira is relaxing and Rumi is watching the Honmoon glowing peacefully across the night sky.

Derpy appears carrying a mysterious glowing crystal. He drops it and starts playing with it. The crystal pulses, the apartment lights flicker and a mysterious shadow passes across Seoul.

The Honmoon cracks. Glowing fragments scatter across the city and disappear through mysterious portals. Parts of Seoul lose their colour, music becomes distorted and strange magical energy appears in ordinary places.

One fragment lands on a nearby rooftop. Derpy grabs the crystal and runs after it. The girls follow, believing they can recover it before their noodles get cold.

What begins as a small rooftop adventure becomes a journey through mysterious worlds.

### The larger mystery

-   The destruction of the Honmoon was not accidental.
-   Someone or something is deliberately collecting its fragments.
-   Derpy's crystal reacts to nearby fragments; it did not cause the destruction.
-   The damaged Honmoon opens portals to worlds shaped by music, memories, emotions and imagination.
-   Not every supernatural creature is evil.
-   Restoring the Honmoon requires the girls' combined harmony, not simply collecting fragments.

Keep the antagonist and the crystal's exact origin unresolved for now. Reveal the mystery gradually through gameplay. Do not introduce the main antagonist in Chapter 1.

## Characters and companions

-   **Rumi:** Determined, protective and curious. Takes initiative and encourages the others.
-   **Mira:** Confident, practical and sarcastic. Enjoys solving problems by kicking things.
-   **Zoey:** Enthusiastic, playful and optimistic. Particularly attached to Derpy.
-   **Derpy:** Recurring companion and accidental troublemaker. Leads the girls towards discoveries, steals objects, chases butterflies, falls asleep in inconvenient places and occasionally helps solve puzzles. He is not responsible for breaking the Honmoon.
-   **Sussie:** Potential in-world hint system. Can land near switches, fly towards relevant objects or reveal hidden paths. Integrate with existing hint functionality where practical.
-   **The Saja Boys:** Recurring musical rivals. They carry fragments for the collector in exchange for a promised route home. Their rivalry with HUNTR/X starts with a subway sighting, becomes a friendly stage competition and ends with both groups performing together.

## Campaign direction

Chapter 1 is playable. Chapters 2–8 are a provisional campaign outline. Each chapter has its own goal and setting, with story beats that carry into the next chapter.

| Chapter | What the player gets | What changes in the story |
| --- | --- | --- |
| **1. Trouble Above Seoul** | A cozy apartment opening gives way to rooftop exploration, construction puzzles and a quiet garden restoration. | The girls recover the first fragment and mend one strand. Derpy jumps through the portal to the Midnight Subway. |
| **2. The Midnight Subway** | Abandoned platforms, tunnels and railway switches. The girls help a frightened creature escape with a fragment it has been keeping safe. **Last Train Encore** is an optional musical detour. | The girls mend a second strand and realize someone is deliberately collecting fragments. Across the tracks, the Saja Boys depart on an express train carrying another fragment. The rescued creature leads the girls toward its forest home. |
| **3. The Whispering Forest** | Glowing plants, mushrooms and hidden paths. The creature helps the girls reconnect neighbors who have been cut off from one another. | The third strand mends. The girls see what the fracture has done to people on the other side of the portals. |
| **4. The Frozen Melody** | Ice caves and frozen waterfalls preserve sounds from the night the Honmoon broke. Each hunter discovers a different piece of the same memory. | Recovering the fourth fragment mends another strand. The girls hear their concert melody played backward just before the break and realize someone used their music to cause it. |
| **5. Derpy's Sweet Escape** | Oversized sweets, a glowing soda shop and a comic rescue. Derpy discovers the **Soda Pop** power-up, and the shop hosts the optional **Soda Pop** stage challenge. | In their first conversation with the Saja Boys, the girls learn the group has been delivering fragments in exchange for a promised route home. Derpy recognizes the crystal's chime inside the machinery that moves the fragments. |
| **6. The Upside-Down World** | Floating islands and gravity-defying paths give the player a larger cooperative platforming challenge. | The girls follow the fragment shipments and discover they end beneath the concert arena. Both groups head there to find the collector. |
| **7. The Silent Concert** | A familiar arena has gone quiet. The girls restore its sound piece by piece in a main-story music level that ends with both groups performing together. | The Saja Boys find their microphones dead. The collector used their recordings to open a permanent doorway and threatens both worlds in the process. The two groups recover the final fragment together. |
| **8. The Broken Honmoon** | A finale in the demon realm brings back the strongest cooperative ideas. The friends the girls helped along the way help them reach the final restoration. | The collector wanted to bring a stranded community home. With help from the Saja Boys and their new friends, the girls find a way to get the community home and restore the Honmoon. The story closes back at the apartment over fresh ramyeon. |

The five visible Honmoon strands track the campaign. Chapters 1–4 mend one strand each. Chapters 5–6 follow the fragment shipments. Chapter 7 recovers the fifth fragment, and Chapter 8 mends the final strand.

### Musical levels

| Stage | How it plays |
| --- | --- |
| **Last Train Encore** · Chapter 2 bonus | Follow a melody into a hidden platform. The hunters take separate routes to ring three bells, and the platform plays the completed phrase. |
| **Soda Pop** · Chapter 5 bonus | Take on the Saja Boys in a playful stage challenge. Lights preview the next pads, and landing on the beat earns extra notes. Completing the routine opens a faster replay. |
| **The Silent Concert** · Chapter 7 story | Restore sections of the arena and place the three hunters so their parts build into an arrangement. The Saja Boys answer with the musical phrase introduced in the Soda Pop stage, which also plays during their story encounter at the shop. |

Use visible cues alongside sound. Keep precise beat timing for bonuses and replay scores. The story performance uses the same forgiving placement approach as the Chapter 1 garden harmony. Bonus stages award musical notes and can be skipped during the campaign. Use original, licensed or existing audio.

### Soda Pop power-up

In Chapter 5, Derpy knocks a can off the soda shop counter and floats into the rafters inside a giant bubble. A hunter who uses a can gets a short vertical lift to a nearby ledge. Later cans can lead to optional notes, hidden balconies or short alternate routes. Put the first can beside a clearly visible ledge and leave room to try the lift safely. The hunters' existing abilities carry the main route through each chapter.

## Chapter 1: Trouble Above Seoul

The first chapter should feel like a continuous journey across Seoul at night. The following are narrative and gameplay beats, not necessarily separate floors or screens. Adapt them to the existing level structure.

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Scene                               Purpose
  ----------------------------------- -------------------------------------------------------------------------------------------------------------------------------------
  01\. A quiet evening                Explore the apartment, meet Derpy, witness the Honmoon breaking

  02\. Above Seoul                    Safe rooftop exploration and a broken bridge puzzle requiring Rumi

  03\. Construction site              Falling debris for Zoey's overhead shield, horizontal hazards for her front shield, breakable obstacles and ranged targets for Mira

  04\. Rooftop machinery              A genuinely interconnected puzzle requiring all three characters

  05\. Derpy's garden                 Peaceful encounter, ramyeon distraction, recover the crystal

  06\. Restoring harmony              Three-character activation, recover the first Honmoon fragment, restore colour and music

  07\. The portal                     Derpy enters a portal revealing the subway; chapter completion
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------

The exact layout, duration and puzzle sequences will be specified and refined in separate scene briefs. Aim for an introductory chapter of roughly 5--10 minutes, but prioritise pacing over a fixed duration.

## Level design principles

### Cooperation

The best puzzles involve one character changing the environment so another can contribute. For example, Rumi reaches crane controls, which reposition a platform allowing Mira to reach a firing position, while Zoey protects her from a hazard.

Teach individual abilities before combining them. Use both shield orientations naturally: overhead for falling objects, front-facing for horizontal threats. Design around actual shield behaviour and safe waiting positions. Do not force simultaneous inputs or rapid switching unless already supported and appropriate.

### Visual communication

Chapter 1 introduces the hunters and their abilities. Only this chapter uses automatic prompts that show who to select, where to stand or which action to take.

From Chapter 2 onward, let players discover the solution through cables, matching lights, visible mechanisms, cracked surfaces and predictable hazard warnings. Keep these clues clear for children who cannot read yet. For example, a cracked wall can suggest that it might break. Leave it to the player to try Mira’s kick.

Give players time to form a theory before offering hints. Keep any hints from dialogue or Sussie brief.

Team meeting spots may glow in every chapter to show where the group can reunite.

### Recovery and accessibility

Avoid precision jumps, unpredictable hazards, excessive reading and long waits. Preserve existing health and recovery systems unless necessary to prevent frustration. Ensure all required characters can reach the exit and that puzzle states are recoverable. Avoid forcing repeated story sequences after failure.

### Pacing

Alternate exploration, simple puzzles, interconnected challenges, humorous encounters and scenic rewards. Use combat only where it serves the story or a puzzle. The first chapter should primarily focus on environmental cooperation.

## Recurring storytelling elements

-   **Honmoon fragments:** Meaningful story objectives. Recovery visibly restores the surrounding world through colour, light, music or magical structures.
-   **Musical notes:** Preserve existing collectibles. Where compatible with progression, use them as optional rewards for exploration and clever ability use. Do not change existing requirements without evaluating them.
-   **HUNTR/X Harmony:** Introduce at the end of Chapter 1 through three characters occupying magical circles together. Future uses may include purifying creatures, restoring bridges and revealing hidden pathways. Do not build all future applications now.
-   **Environmental secrets:** Small optional discoveries, humorous dialogue, hidden notes and character-specific interactions.

## Story presentation and atmosphere

Tell the story through short in-game dialogue, NPC movement, character reactions, background events, music and environmental changes. Avoid lengthy cinematics and excessive reading. Important events should not repeatedly interrupt gameplay.

The Honmoon should be visible where the environment allows: initially peaceful, then damaged with missing glowing threads. Its gradual restoration should be a recurring visual reward.

Use warm apartment lighting, the existing nighttime Seoul palette, muted industrial colours in construction areas, purple magical corruption and softer greens and gold in restored gardens. These are complementary palettes, not a global restyle.

Preserve existing audio and camera systems. Add appropriate ambience and clear interaction feedback where needed. Use original, licensed or existing audio. Camera emphasis should aid spatial understanding rather than distract.

## Implementation boundaries and workflow

Before implementing each scene:

1.  Read this brief and the specific scene prompt.
2.  Inspect the existing code, assets and completed scenes.
3.  Identify reusable functionality and genuinely missing supporting interactions.
4.  Design around measured character capabilities and existing level structure.
5.  Implement only the requested scene and its necessary supporting functionality.
6.  Playtest progression, character switching, recovery and visual readability.
7.  Report changes, assumptions, limitations and any remaining placeholders.

Preserve working controls, physics, UI, character art, level management and technology stack. Do not introduce inventory systems, skill trees, new character abilities or future chapters unnecessarily. Prefer small reusable environmental and storytelling functionality when needed, without speculative abstractions.

Take creative ownership of physical geometry, environmental composition and puzzle placement. Adapt proposed sequences when the existing game offers better opportunities. Keep completed scenes working as the chapter expands.

## Current scope

This document establishes context only. The next prompt, `01-opening-apartment.md`, defines the first implementation task. Do not implement the rest of the chapter or campaign until separate scene briefs are provided.
