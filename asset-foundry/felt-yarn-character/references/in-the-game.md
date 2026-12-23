# Into the game

Mrs. Birdsong is the worked example. `loadResident` in `game/src/render/playcanvas.js` does everything below, and `begin` in `game/src/app/main.js` calls it.

`game/src/render/felt-yarn.js` is the module. The copy in `scripts/` is for the test page, and `game/test/felt-yarn.test.js` fails if the two differ or a locked number moves.

```js
import * as pc from 'playcanvas';
import { feltYarn } from './felt-yarn.js';

const fy = feltYarn(pc);
fy.draco({ js, wasm });                                   // once, before the first model
// load NAME_mobile.glb as a container asset and felt-grain.webp as a repeating texture, then:
const her = fy.stand(asset.resource, { grain });
app.root.addChild(her.entity);
fy.backLight({ app, entity: her.entity, camera, lights: [sun] });
her.blink(0.5);                                           // 0 open, 1 shut
her.tint('skin', [0.12, 0.05, 0.03]);                     // a new dye, in linear light, for the player's skin tones
```

## Things to know first

- **She doesn't fit the single-page build.** On December 22, 2026 it was 13.2 MB with a 16.8 MB limit, and her 3.5 MB file grows to about 4.4 MB inside a page. Use the hosted build (`node build.mjs --host`), where she's a file of her own.
- **The unpacker is two files,** `viewer/draco/`. The hosted build can serve them. The single-page private build can't, so carry their bytes inside the page and pass `blob:` addresses.
- **The back light gives her a layer of her own.** `playcanvas.js` swaps the camera's layers for the stage and the cottage room. Add her layer's `id` to those lists, and the room's lights to her layer, or she'll vanish there.
- **The game's light isn't the studio's.** Look at her at noon, dusk, night and by the hearth before changing anything. If she looks wrong, ask whether the light is wrong. Don't touch her numbers.
- **Light the shade, not the person.** The garden's sky is about half as bright as the studio's, so shaded skin went brown by day and brick red at night. `SOFT` in `playcanvas.js` is a second light only residents feel. Tune that.
- **Judge the light from the game's own camera.** The sun always stands behind the player's view, so a free test camera shows shade nobody will see.
- **The canvas is see-through.** Soft fibres let the sky show as pale scratches until `solidify` in `playcanvas.js` makes the picture solid behind them.
- **Check their chair and their hands.** Mrs. Birdsong's sweater swallowed the chair's back, and the doll's Sit clip holds the arms out wide. `LAP` in `game/src/core/props.js` brings hers together.
- **She draws about 300,000 triangles.** Measure on Serena's phone before a second person joins her.
- **Lock her in the ledger.** Put her files in `assets/residents/`, add their hashes to `RESIDENTS` in `game/build.mjs`, and update her entry in `design/looks.json`. A test compares the two.

## Checked so far

The test page draws Mrs. Birdsong through this module with every compared pixel the same as the page Serena approved. In her own layer, a ball standing beside her isn't touched by her back light. She has been in the hosted game since December 22, 2026 (D-083), checked in a desktop browser at five times of day. Serena hasn't seen her there yet, a real phone's speed is unknown, and nobody has judged the tint.
