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

## Campaign direction

These chapters are provisional creative direction, not current implementation requirements.

  ----------------------------------------------------------------------------------------------------
  Chapter                             Location and theme
  ----------------------------------- ----------------------------------------------------------------
  1\. Trouble Above Seoul             Apartment, rooftops, construction site, first fragment

  2\. The Midnight Subway             Abandoned stations, trains, railway switches and tunnels

  3\. The Whispering Forest           Magical plants, mushrooms, hidden passages and friendly demons

  4\. The Frozen Melody               Ice caves, frozen waterfalls and ancient musical structures

  5\. Derpy's Sweet Escape            Playful world of oversized sweets and food-related puzzles

  6\. The Upside-Down World           Floating islands and gravity-defying architecture

  7\. The Silent Concert              Corrupted concert arena and musical puzzles

  8\. The Broken Honmoon              Demon realm, combined mechanics and resolution of the mystery
  ----------------------------------------------------------------------------------------------------

Each chapter should tell a miniature story, introduce a distinct environmental theme, contain memorable encounters and reveal something about the larger mystery. Not every chapter needs a boss or combat encounter.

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

Show relationships through cables, matching lights, visible mechanisms, cracked surfaces and predictable hazard warnings. Let the player form a theory before providing hints. Use short contextual dialogue or Sussie rather than lengthy tutorial overlays.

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
