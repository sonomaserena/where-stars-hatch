# PlayCanvas audit and handoff for Claude

December 28, 2026 · [main at fc2ae3bf](https://github.com/sonomaserena/where-stars-hatch/tree/fc2ae3bfb7049c5961239f24107cfc830142fd73) · [D-168](decisions.md#d-168--build-for-playcanvas) · [build plan](build-plan.md) 8.8

**The clearest cost of keeping the engine at arm’s length is extra work for contributors.** There is no measured frame penalty for the core boundary. The phone evidence below measures drawing costs. No new device run or engine comparison was made.

## What would move with the engine?

- Rules, saves and content can stay. The [core test](../game/test/game.test.js) guards against PlayCanvas imports. Even the new [hair simulation](../game/src/core/hair-sway.js) works on numbers while [player-hair.js](../game/src/render/player-hair.js) reads and moves the bones. Keep that useful split.
- A port would replace substantial presentation code. Six modules under [render](../game/src/render/) import PlayCanvas 2.24.2 directly — playcanvas, felt, felt-skin, marmalade, prepare-player and texture-trial. Others receive engine objects. [Cottage construction](../game/src/look/cottageHouse.js) uses PlayCanvas meshes and materials outside render. The [app](../game/src/app/main.js) calls both createRenderer and redye. Browser audio lives separately in [platform](../game/src/platform/audio.js).
- Native features are already in use. [Meadow](../game/src/render/meadow.js) instances grass and skips unchanged buffer uploads. The [lens](../game/src/render/lens.js) uses render targets and shader passes. [Felt yarn](../game/src/render/felt-yarn.js) takes the engine as an argument so the game and preview share the approved look. Keep that reuse. No evidence ties a defect in the felt or lighting to portability.

One place to watch is the [egg](../game/src/core/egg.js). Opening petals move vertices and recompute normals on the CPU. The renderer’s `morph` then uploads changed arrays. This is real work across the boundary, already gated by movement and light changes. Profile the hatch before trying a vertex shader. It cannot explain sustained costs during a walk without the egg.

## Ranked opportunities

1. **Prevent missing scene details and simplify edits.** The hand-maintained `fine` list in [playcanvas.js](../game/src/render/playcanvas.js) duplicates what [faraway.js](../game/src/render/faraway.js) needs. A missed name can silently lose the astronaut and stars. The [test](../game/test/faraway.test.js) even parses the list. At the next Planet edit, try named imports in that game-only consumer. Keep app and camera arguments. Check preview and test consumers first, replace the list check with a scene smoke check, and compare hosted bundle size. Leave other lists alone. This saves coordination, with no expected fps gain.
2. **Keep the garden responsive without thinning the yarn.** On the [pass 2 winter walk](handoff-speed.md#pass-2-phone-results-and-pass-3), 18.4 fps at an ending 70% scale, omitting people saved 15 and 15.5 ms. Removing generated body wool saved nothing. Use the existing pass 3 hair, Loose wool and knit fuzz comparisons in `without`. If one consistently costs time, inspect its mesh visibility and shadow submissions before changing any material. Preserve silhouette, hair motion and close-up softness.
3. **Reduce hidden cottage drawing.** The two visits ran at 26.1 and 22.0 fps. Removing roof and ceiling saved 13 and 10.5 ms, halving resolution saved 11 and 16 ms. Check the shingles comparison first. If it repeats, inspect cutaway mesh visibility at the indoor camera. Full opacity already skips the fade shader. Check entry, partial fade, exit and the second visit for gaps or light leaks.

**Next speed assignment.** Read the [speed handoff](handoff-speed.md) first. Pass 3 already changed shading and worker timing. Its short phone check is pending. Compare each omission to its own full frames at matched scale and season, never add the savings. Aim for 33.3 ms or less with fewer slow frames. Show any visible difference to Serena at the same angle and size before adoption. These are opportunities for scheduled work, with no new deployment or art changes in this audit.
