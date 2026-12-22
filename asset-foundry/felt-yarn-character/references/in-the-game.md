# Into the game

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
- **The game's sun casts harder shadows** than the studio's, and she's never been drawn under it.
- **She draws about 300,000 triangles.** Measure on Serena's phone before a second person joins her.
- **Lock her in the ledger.** Add her model's hash to `game/build.mjs` and her entry to `design/looks.json`.

## Checked so far

The test page draws Mrs. Birdsong through this module with every compared pixel the same as the page Serena approved. In her own layer, a ball standing beside her isn't touched by her back light. **She hasn't been put in the game yet,** and the tint hasn't been judged by Serena.
