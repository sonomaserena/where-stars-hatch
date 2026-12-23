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

Then `feltSkin` in `game/src/render/felt-skin.js` lays the wool and sewn face over them, and `loadResident` calls it ([skin.md](skin.md)).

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

## Give them a face that can act

`make.py CHARACTER.json --act` takes the finished character and adds what they need to act: brows, lids and a mouth that move, a pointing hand, and a cuff that turns back with a mend inside. It writes the game's file to `assets/residents/`. It's for characters whose eyes, brows and smile were made as pieces ("face" in the character file, or an accepted model like Mrs. Birdsong's). "acting" in the character file says where the finger and cuff go. Leave either out if they don't need it.

- `game/src/core/acting.js` says what to do and when. `game/src/render/acting.js` moves the pieces. Take the faces from the character's own expression sheet.
- **A pointing hand needs its thumb and curled fingers.** One finger rising from the middle of a mitten looks like a rude gesture. If the curled ones come out wider than this person's fist, set `fistSize` under `acting.finger`, for example .84.
- **A movement can change without a new bake.** Run the script that makes the movements, then `experiments/resident-rigs/swap_clips.py RIGGED LABELLED TEXTURED`, then `--act`.
- **Lowered eyes turn cross easily.** Keep the lid's curve shallow and lift the inner ends of the brows.
- **Check every gesture with its speech card up,** at a phone's size. The card covered the cuff while Mrs. Birdsong explained it.
- **Look at a turned cuff from the side.** From the hand's end it's a doily.
- The pieces with moving shapes can't be Draco-packed, because PlayCanvas drops the shapes. `weld.py` keeps them small.

## Hats

`hats` under "acting" in the character file, one for each season, named for it. `act.py` finds the top of their hair and knits a dome over it in their own yarn: `wide`, `deep` and `middle` place it, `top` and `full` shape it, `tuck` draws the crown in above the brim. The hair is measured and never moved. A shape the dome can't make takes a `profile` instead, and `drop` ends columns partway in on a broad crown. `perch` is where somebody small can stand, from the head bone. Try a stand-in of the right size on it before calling it done, with the head bowed too. Look from behind and above for hair coming through. A turned-up brim needs ribs that wrap over both edges, or it looks like fringe.

## Checked so far

The test page draws Mrs. Birdsong through this module with every compared pixel the same as the page Serena approved. In her own layer, a ball standing beside her isn't touched by her back light. She has been in the hosted game since December 22, 2026 (D-083), checked in a desktop browser at five times of day. Serena, in the game: "She's pretty good actually!" Of the faces, finger and cuff (D-084): "She comes out well and the expressions and movements are noticeable." A real phone's speed is unknown, and nobody has judged the tint.
