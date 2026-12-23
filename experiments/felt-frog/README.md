# Felt pond frog

The frog on the lily, made in felt from [WLD-005](../../concept-art/environment/WLD-005-anatomy-motion-r01.png). It comes through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md) and is sculpted in code. No Meshy, no Muse clip, nothing spent.

**Where it stands, December 23, 2026: on its own private test page, waiting for Serena's first look.** The game still draws the placeholder (`frogParts()` in `game/src/core/props.js`), and the "Look at the frog" camera hasn't been touched. Its row in `design/looks.json` and its Test room entries come when it goes into the game.

![WLD-005's four views, the model from the same sides, its hop, and the pond at dusk and at night](look.jpg)

## What's here

- `frog.py`, `build_model.py`: its shape, colours, shading and 13 bones. They write `felt-frog.glb` (29,940 triangles, one mesh). Needs numpy, scipy, scikit-image and fast-simplification.
- `cloth.js`: its felt, spots, plush and bead eyes, for the game's own felt studio.
- `motion.js`: how it breathes, croaks and hops, with no engine in it.
- `main.js`, `page.html`, `build.sh`, `publish.py`, `worker.js`: the test page and its private Cloudflare link. Never commit the key.
- `check.mjs` checks the movement with numbers. `compare.sh` and `shots.cjs` take pictures. `phone.cjs` presses the buttons at phone size.

## What it does

- **Close up it stays put.** It breathes, and croaks now and then. This is Serena's rule, from the caption "It holds very still while you look."
- **Stepped back, it hops:** forward, a small turning hop, home, and another turn to face you. Up close or in the game's own view, the Hop button steps back first. With reduced motion on, it only hops when asked.
- **The page is silent.** The game's croak sound is unchanged.

## How it's made

- **Each leg is separate rounded pieces,** like a jointed sewn toy, so it can fold flat or stretch right out without tearing. The feet are placed first and the legs worked out from them, so a planted foot stays where it is. That's what the two extra front-foot bones are for.
- **The cream is a sum, not paint.** `lip()` is in both `frog.py` and `cloth.js`. Change both together.
- **It sits 7 cm in front of the lily's middle** (`AHEAD` in `motion.js`), on the same pad. In the placeholder's exact spot its hind feet would go through the petals as it takes off.
- **One small change in the shared studio** (`game/src/render/felt.js`): a character can bring its own cloth, and a cloth can leave out loose wool and yarn. The axolotl, bunny, bear, fox and Button were drawn before and after, and no pixel changed.

## Different from the sheet

- **The belly is higher and narrower** than in the front view, to keep the gap the sheet's own clearance panel and the brief ask for.
- **The green is a little greener.** It follows the palette numbers. The sheet's painted wool is more golden than its own swatches.
- **From behind, its thighs sit lower and splay wider.** The drawing tucks them up beside the rump.
- **At dusk the cream turns pinkish.** That's the garden's evening light on it.
- **The wool is finer** than the sheet's long swirls, on the belly most of all.
- **The eyes look a little further forward from the side** than drawn. The sheet shows them full round from both the front and the side, which one solid head can't do.
