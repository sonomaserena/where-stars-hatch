# The game

The first playable slice of Where Stars Hatch ([D-013](../design/decisions.md), [D-015](../design/decisions.md)): **the first evening at the dock.** Your hatchling and you walk from the cottage over the rise to the pond, where the Angler is fishing. The Angler shifts along the bench to make room, the little one hops up beside them, the frog under the dock starts singing at dusk, and if you go and look he goes into your field journal. Then you sit for a while and walk home in the dark.

## Layout

- `src/core/` holds the game: world, movement, sky clock, residents' lines, the evening's rules and saves. It is plain JavaScript with no PlayCanvas and no browser calls, so it runs and is tested in Node (D-014).
- `src/render/playcanvas.js` is the only file that imports PlayCanvas. It draws what the core describes each frame. Changing engines means rewriting this file.
- `src/platform/` holds the browser pieces: Web Audio music, sounds and voices, and unpacking the doll.
- `src/app/main.js` joins them: input, the HUD and cards, saving, the results card.
- `index.html` is the page shell. `build.mjs` writes `dist/index.html`, one self-contained page (code and doll embedded, gzip and base85), because iPhone browsers can't fetch a private page's separate files.

## Saves

A garden save is a versioned envelope (`where-stars-hatch/garden`, version 1) with a checksum. It's written to whichever of two slots the head pointer doesn't name, read back and checked, and only then does the head move, so a failed write leaves the last good save in place. Loading falls back to the other slot if the newest is damaged. The Garden menu exports a copy as a file and imports one, showing a preview before anything is replaced. Saves live only on the device. Nothing is sent anywhere.

## Build and test

```sh
npm install
npm test        # saves, the whole evening played through, and the no-PlayCanvas-in-core rule
npm run build   # dist/index.html, with its build ID
```

The build refuses a doll that doesn't match the recorded file, `assets/doll/h-doll-slim-half-light.glb` (SHA-256 `f5411ee191bc6116589cf7b2eac1c015d2c85fb57e4c94e2b8b8f88effac6af2`). Add `#fps` to the page address for a frame-rate pill. The results card (Garden menu) times free play and a 30-second scripted run.

## Stand-ins

The Angler is a second copy of the doll, recoloured, with a straw hat and rod. The hatchling is a placeholder pearl bunny, and the frog, dock, cottage and trees are simple built shapes. The lines come from [Volume I](../design/narrative/Volume-I-Founding-Residents.md). Music, sounds and voices are generated in the browser and can each be turned off.

## Published

Build `game-b931b79007` (commit after `9321112`), `dist/index.html` SHA-256 `1e1bf6a0d7dfff9c3f7bd7464c9b09c2257d73fd5a7eeb1ec414c332d878975a`, is on the private test page as version `1796471689-4256`, owner-only, with the host's downloads feature declared for saving a garden copy. Founder testing on iPhone is pending.
