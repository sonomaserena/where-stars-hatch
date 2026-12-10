# WSH Visual Specification v1 — canonical scope

Founder approval: December 9, 2026 (D-022). All requirements below are mandatory eventual game deliverables or production standards. Implementation timing is incremental; a missing item is outstanding, never silently optional, exploratory or deleted. Player-controlled preferences and accessibility alternatives remain part of the required design. This document extends sections 4 and 10 of [game design](game-design.md) without changing the approved family appearances, growth milestones, core gameplay, existing astronomical accuracy, or engine decision.

## 1. Artistic and production identity

Preserve Celestial Folkcraft: handcrafted miniature forms, felt, knitted/woven textiles, yarn, embroidery, painted wood, ceramic, muted brass, mottled stone, parchment, botanical layers, quiet celestial light; the existing palette anchors and character face language remain authoritative. Avoid plastic gloss, heavy outlines, uniform flat surfaces, visual noise, excessive bloom and photorealism. Readability at Wander and Little Universe distances plus richer details in Look Closer are required. Use the garden benchmark, material recipes and mobile quality measurements in [Asset Foundry](../asset-foundry/README.md). Keep PlayCanvas and engine-independent gameplay. Material improvements preserve genetics and customization; asset geometry and moving parts meet D-019. Do not sacrifice accessibility, interactions, save compatibility or device stability to achieve decorative detail.

## 2. Seasonal environment and cozy ambience

All four seasons are required and visibly distinct. Establish stable, coherent seasonal state and transitions independently of decoration layers; later implementation specifies the calendar and continuity without inventing astronomical claims or changing the real-sky system. Retain gameplay availability throughout the year; no mandatory waiting or missed rewards.

| Season | Required artistic identity |
| --- | --- |
| Spring | Powdery fresh greens, blossoms, buds and floral ground cover, gently drifting petals, seasonal planters and soft light. |
| Summer | Full layered green canopies, lush grasses, flowers, warm rich light, gentle pond ripples, fireflies and small ambient wildlife. |
| Autumn | Beautiful gold, amber, rust and russet foliage with species-specific leaf loss; fallen leaves and leaf litter, harvest dressing, cozy woodland light and apple/pastry traditions. |
| Winter | Snowfall, frost, lavender shadows, snow-covered terrain/roof/branches where appropriate, bare deciduous silhouettes and recognizable evergreens, chimney smoke and warm windows; winter must remain beautiful without holiday decorations. |

Trees, grasses, shrubs, flowers, ferns, vines, fungi, aquatic plants, ground cover, water edges, paths, weather effects, lighting, cottage surroundings, wardrobe and applicable soundscapes receive coherent season-specific treatments. Use real geometry variants where silhouette changes, shared materials where sufficient, and bounded particles/instancing/LOD where measured useful. Snow, decor and foliage never block required routes or interactions. Weather is symbolic where appropriate and labeled as such.

Three required composable layers:
1. Core season: species-specific geometry/materials, weather, light, ambient motion and sound.
2. Cozy decor: year-round fairy lights, lantern strings, ribbons/bunting, candles, warm windows, small path accents, seasonal planters, garlands, table and cottage dressing. Ordinary non-winter seasons have their own light styling.
3. Holiday/event decor: explicit Christmas and winter-holiday tree lights, ornaments, decorated trees, wreaths, garlands, ribbons, festive windows, gift-like props, candles and table/path accents. Keep evergreen and deciduous identity and core winter independent of holiday dressing. Provide player preference to show/hide festive and ordinary decorative overlays; shipping the systems and their assets is mandatory, displaying them to every player is not. Use restrained warm/local illumination and avoid flashing. Reduced-motion and legibility alternatives required.

## 3. Facial and embodied expression

Required shared semantic expression library for player, residents, and all four companion families in every Hatchling, Budling and Bloom stage. Retain each approved character's identity and family anatomy, skin-tone-aware blush, eye style and genetics; support nonhuman residents through suitable anatomy, not forced human mouths. Expressions communicate personality through eye/lid shape, gaze, mouth where applicable, cheeks/blush, posture, breath, timing, ears, tail, frills, and wings or buds when present. Use shared semantic controls with asset-specific deformation; expressive ears/frills and wings remain independently movable.

People: neutral, happy, delighted, curious, sleepy, surprised, bashful, concerned, thinking, laughing, talking, soft sad/wistful. Player expression use is restrained, context-appropriate and preserves customization. Residents vary usage according to existing characterization; blink, speech and transitions remain readable without audio.

Companions: neutral, happy, delighted, curious, sleepy, mischievous, startled/surprised, bashful, affectionate, confused, proud, upset/pouty, content, determined. Preserve the existing eight expression states and family-specific sleepy stretch; startled/surprised may share a semantic state with distinct intensity. Each family and growth phase has its own sheet and motion treatment; no identical anatomy across phases. Test neutral return, transitions, extreme facial poses, visibility at game distance, Look Closer, accessories and surface clearance. No expression scores, forced emotional input or penalties for absence; text/audio accessibility supplements visuals without requiring sound.

## 4. Sky, cosmos and personalized celestial identity

The real astronomical sun/moon and accurate chart/sky records remain authoritative; preserve distinctions in game design section 6. Required natural sky art includes pearl-blue/gold dawn, warm afternoon, peach/lavender dusk, indigo moonlit night, rich stars/constellations, soft atmosphere, sunset and the Astral Horizon. Include occasional shooting stars/meteors, comets, auroras and full moons. Label actual astronomical events accurately and fictional/symbolic events as such. No constant fireworks, flashing or heavy global bloom. Rare moments recur, do not gate progression and remain visible via reduced-motion alternatives or keepsake presentation when appropriate.

Personalized cosmos is a required stable symbolic art layer inspired by the saved synastry identity: paired color accents, star clustering, nebula/galaxy palette and patterning, paired-star motifs, aspect-inspired arcs and faint symbolic structures, with occasional special sky moments tied to garden identity. In Wander at night, the layer is subtle, beautiful and readable; in Little Universe it becomes more expansive around the planet with personalized galaxies/starfields and quiet motifs, framing landmarks for zoomed-out portraits. Sky identity persists across visits and devices, with deterministic versioned generation from approved derived traits or a saved cosmetic seed. Do not encode raw birth details, names, degrees or private identifiers in share imagery or transmit them to image/asset services. Do not claim these invented galaxies, constellations or patterns depict real astronomy or predict outcomes. Unknown chart inputs use clearly identified symbolic alternatives; all gardens and aspects are equally beautiful. No feature or rarity hierarchy based on chart. Preserve the separately planned Observatory and memory-constellation mechanics, with no new monetization gates or public sharing requirements for this core sky.

## 5. Mandatory production-aware art and image generation

The [concept-art inventory](../concept-art/README.md) remains the index for artwork. The Celestial Folkcraft Concept Engine is the mandatory repeatable specification/prompt/QA system for future sheets, not a new image model, app or repo. It must define immutable style/reference hierarchy, asset identity/code and revision, approved palette/material/geometry invariants, category-specific panel layouts, consistent orthographic and three-quarter views, scale and game-camera readability, material callouts/swatches, open neutral or separated components where applicable, functional/seasonal states, controlled variations, reference-based image generation, label checks and review against approved art. Record source revision and actual output; image generation cannot guarantee geometric fidelity. Agents prepare technical derivatives and blockouts; founder approval of artistic design stays distinct from production validation. Preserve accepted existing sheets, supplement gaps as needed, and do not require a redundant sheet for each repeated prop instance. Fields not physically meaningful (e.g. rear view of a lighting study) use a justified category-specific equivalent rather than inventing geometry.

Required concept coverage (create in batches alongside playable-slice needs):
- Trees, grasses and ground cover, including species-specific four-season turnarounds, exposed branch structure and repeatable foliage clusters.
- Player, residents, four companion families across all three growth phases, wardrobe/hair/accessories, expression sheets as above.
- Botanical collection: flowers, shrubs, ferns, vines, mushrooms, moss, reeds, lily pads, aquatic plants.
- Natural objects: stones, fallen branches/logs, stumps, pinecones, leaf litter; terrain/path surfaces (dirt, stone, stepping stones, sand, pond banks, snow and transitions).
- Wildlife: butterflies, moths, bees, fireflies, frogs, snails and other appropriate ambient creatures.
- Cottage exterior/interior and modular architecture: roofs, shingles, doors, windows, chimneys, fences, gates, bridges, exterior decorations; existing landmarks/places refined as required.
- Furniture: beds, chairs, tables, cabinets, shelves, companion cushions, kitchen furniture. Everyday props: lanterns, watering cans, baskets, books, cookware, gardening tools, ornaments. Food/collectibles: ingredients, berries, cakes, pastries, drinks, gifts and discoveries.
- Material and fabric library: felt, knit, yarn, linen, woven textiles, embroidery, painted wood, ceramic, metal/brass, stone, parchment, roofing and terrain/water treatments.
- Seasonal decor, holiday decorations, ordinary fairy lights and lanterns (including lit/unlit states), all seasonal visual changes.
- Lighting and atmosphere: four day phases, seasonal variations, fog, shadows, glow and Astral Horizon; visual effects sheets for rain, snow, leaves, petals, fireflies, ripples, smoke and celestial particles.
- Sky/cosmos: dawn/afternoon/dusk/night, aurora, comet/meteor, Little Universe framing, representative distinct synthetic synastry-inspired symbolic skies.

Production notes should distinguish actual mesh silhouette, modular geometry, textile/embroidery surface maps, normal/baked relief, emissive glow/particles and interactive parts. Keep images beautiful and usable at the same time; no expensive geometry or engine changes implied by illustrative detail.

## 6. Acceptance and rollout

All requirements are tracked in [visual rollout](visual-rollout.md). New sheets follow the mandatory standard as it is established; technical production follows Asset Foundry now. Each feature is accepted through applicable concept, runtime, geometry/motion, accessibility, save/privacy, and actual device checks with evidence. Maintain existing founder acceptance rules; measure performance against a representative garden benchmark. No need to finish all art before the game continues. No new dependency, paid generation, external transfer, public deployment or edits to active writers' branches are authorized by this record. This scope lives only in Where Stars Hatch; consult CharacterForge or Software Foundry as reference when needed.
