# Yarn for the player · 2.3

[Job 4](../../design/handoff-player.md#4--afro-textured-yarn-after-look-closer) comes after the player's Look Closer page. Open [workbench.blend](workbench.blend) in Blender 4.3.2 on a disposable copy. Everything needed to inspect the fit and loose strands is in that file. [fit.glb](fit.glb) carries just the uncompressed fitting surface for other tools.

![Front, profile and back of the fitting form, with the five separate construction samples](plate.png)

## Make a style

The Full Afro and Afro puffs are in the game and accepted ([D-166](../../design/decisions.md#d-166--the-full-afro-and-afro-puffs), [beside CH-11](look.jpg)). Locs and box braids are in the game and accepted too ([D-167](../../design/decisions.md#d-167--locs-and-box-braids), [beside CH-11](look-locs-braids.jpg)). From the root, after `npm ci` in `game/` and `npm install` in `asset-foundry/felt-yarn-character/scripts/`:

```sh
python3 experiments/player-yarn/bare.py                       # the body without the buns. Only when player.glb changes
python3 experiments/player-yarn/hair.py afro /tmp/afro.glb     # sculpt, about ten seconds
node experiments/player-yarn/pack.mjs /tmp/afro.glb assets/residents/player-hair-afro.glb
python3 experiments/player-yarn/studio.py look.jpg '[[{"style":"afro","skin":"deep","colour":"dark-brown"},{"yaw":-35,"zoom":1.95,"y":1.52,"x":-0.1}]]'
```

Then put the new hash in `game/build.mjs`. A new style is a function in `hair.py` beside `afro` and `puffs`, a row in `HAIR` (`game/src/core/you.js`) and a Hair line in `game/src/core/content.js`. `wool.py` draws the one tile of spun wool they share. Python needs numpy, scipy, pillow, scikit-image, trimesh, embreex, fast-simplification, rtree and playwright.

What made the curls right: rope about .025 thick, wound 1.3 times with almost no hole, leaning every way, some standing proud of the rest. Laid flat and even, they looked woven.

**Hair that hangs.** Start from `locs` or `braids`. `hanging` lays the ropes from the parting, `part` pushes them apart, and `Swing` adds the small bones `game/src/core/hair-sway.js` turns. Then check it can't go through the sweater, with the game's own swing, in every movement (about fifteen seconds):

```sh
node experiments/player-yarn/sway.mjs /tmp/locs.glb
```

**Hair close to the head.** `cornrows` and `crop` sit on the real scalp from `scalp.py` (run it after `bare.py`). `Skull` finds a spot on the skin, `plait` lays a braid on it, and `finish` takes `roots`, the short hairs drawn in along a row. In the studio, style `none` shows the bare head. Both wait for Serena's yes: [cornrows](look-cornrows.jpg), [crop](look-crop.jpg).

A change to the shared tools must leave the accepted styles alone: rebuild `puffs`, pack it, and compare its hash with the one in `game/build.mjs`.

## Fit the roots

The original `Head skin` ends at a 416-edge opening. `Head yarn` forms the rest of the head. Hiding the yarn exposes the hole. The workbench spans it with an estimated dome. This is a **static guide** in the rig's rest pose. Keep the source face, ears, neck, expressions and rig when making the real scalp. The guide has no skin weights, finished materials, eyes or mouth.

- The group **Former seam** follows the old opening after local smoothing. **Protected** holds 645 fixed points across the central face, ear tips and neck base. Other points near the seam moved on the fitting copy. Never transplant the whole guide as the player's head.
- **Scalp** marks a conservative area for roots. The teal boundary is a selection aid. Hand-fit the hairline, parts, temples and nape against the sheets. Keep brows free and the ears readable. Turn off the “Test strands only” collection before fitting.
- Coordinates are at authored size. glTF `(x,y,z)` becomes Blender `(x,-z,y)`. The cursor is at the Head bind pivot `(0,-.03,1.09)`. Apply the garden scale only once, in the game.

## Work with the strands

In Blender's Python console with the workbench open, try a crown hit without adding geometry.

```python
import bpy, sys
sys.path.insert(0, bpy.path.abspath("//"))
import yarn
head = bpy.data.objects["CH-10 fit"]
point, normal = yarn.root(head, (0, 0, 2.5), (0, 0, 1.42))
```

Keep [yarn.py](yarn.py) beside the working file. `root` uses local coordinates and rejects hits outside the group. `make(name, guide, kind, radius, pitch, ...)` returns a smooth mesh in the active collection. Give it a sampled, open 3D path in the same space. See [sample_board](prepare.py#L80) for the five off-head examples. `radius` is one ply's radius. `pitch` is guide length per cycle. `handed` is ±1, `phase` is in radians, `tip` tapers the end. `variation` (0–.15) with `seed` varies the envelope reproducibly. A new path still needs a crossing and contact check.

| Reference | Construction |
| --- | --- |
| [CH-11, page 1](../../concept-art/wardrobe/CH-11-collection-r01.png) | Full Afro first. Vary the axes, spacing and start phases of short `coil` paths. Follow the rounded silhouette around the ears and down the back. Read the wool macro beside the head. |
| [CH-11, page 2](../../concept-art/wardrobe/CH-11-collection-r01-page-2.png) | Compare the buns to the puffs on page 1. For puffs, respect the part, gathered roots, two dense coiled volumes and escaping curls. Wrapped buns stay distinct. |
| [CH-14, pages 1](../../concept-art/wardrobe/CH-14-collection-r01.png) and [2](../../concept-art/wardrobe/CH-14-collection-r01-page-2.png) | Later references for short coils, fades, concentric waves, sectioned knots and released S curves. `lock` is a tapered core, `braid` interweaves three plies, `twist` winds two, `wave` bends one. No other styles in this first proof. |

**Phone cost.** The long coil on the board uses 5,472 triangles. Never scatter copies of the whole sample. At the eight-sided, 18-sample setting each additional turn costs 288 triangles before fuzz. Model the visible loops and silhouette first. Use a lighter underlying volume for hidden depth. Compare the total with 61,759 triangles in the hosted head's existing yarn alone. This comparison gives no guarantee of frame rate.

## Keep the wool

1. Start with [the player's recipe](../felt-player/player.json) in an isolated copy. Keep hair separate from skin and the roots attached to `Head`. Use a material containing `yarn` for the existing wear rule. Keep the authored strands unchanged through [the felt and yarn pass](../../asset-foundry/felt-yarn-character/SKILL.md). Run `strand_width.py --same` on the new labelled input and bake. [finish.sh](../felt-player/finish.sh) writes to live asset paths. Follow its steps in scratch only.
2. [palette.json](palette.json) gives the median RGB of a central 64 × 64 patch on each approved yarn ball, measured with [palette.py](palette.py). Compare natural black [CH-14 p3](../../concept-art/wardrobe/CH-14-collection-r01-page-3.png) `#332824` and dark brown CH-11 p2 `#59321e` in matched light. These are picture samples. `game/src/look/textileRegistry.js:45` has earlier dye inputs `#574a45` and `#76523f`. Their fit on the new yarn is **unconfirmed**. Keep colour independent of skin.
3. Keep the locked [numbers](../../asset-foundry/felt-yarn-character/references/numbers.md). `game/src/render/felt-yarn.js:42–47,67–73,109` adapts sheen to dark cloth. `playcanvas.js:234–238` only changes diffuse colour. At L427–428 check the sheen too. Inspect fuzz, loose wool and shadows in daylight and after dark. The current player recipe specifies cheek fuzz only. Do not assume hair shells are on.
4. If fine relief still falls short, the [texture manifest](../../assets/textures/pbr/manifest.json) already lists four CC0 sets. All twelve 1024² files opened and matched their listed byte sizes. Try a comparison on a loose strand before adding any map. Keep shared materials unchanged.

| Under `assets/textures/pbr/mat_hair_` | Source in manifest |
| --- | --- |
| `coils_tight` | Poly Haven · wool_boucle |
| `curls_defined` | Poly Haven · curly_teddy_natural |
| `braids` | Poly Haven · knitted_fleece |
| `locs_twists` | ambientCG · Rope002 |

Suffixes are `_normal.jpg` (OpenGL), `_roughness.jpg` and `_ao.jpg`. No new textures or paid calls are needed for this prep.

## Verify or reproduce

[Source a1f3451](https://github.com/sonomaserena/where-stars-hatch/tree/a1f3451bbb3479bfdaac7c9855834d6fa1c04250), 27 December 2026. [Record](asset-record.json) and [Blender inspection](inspect.json). Run from the root with standalone Python 3.12.14, NumPy 2.3.5, SciPy 1.17.0 and Pillow. Blender 4.3.2 reported build hash unknown, embedded Python 3.13.5 and NumPy 2.2.4. Node 24.22.3. No game installation needed.

```sh
d=experiments/player-yarn
w=$(mktemp -d)
python3 -B "$d/test_yarn.py"
python3 -B "$d/palette.py" | diff "$d/palette.json" -
python3 -B "$d/fit.py" "$w/head.npz"
blender -b --factory-startup --python-exit-code 1 -P "$d/prepare.py" -- "$w/head.npz" "$w/out"
node asset-foundry/validate.mjs glb "$w/out/fit.glb"
blender -b "$w/out/workbench.blend" --python-exit-code 1 -P asset-foundry/validators/inspect_blend.py -- "$w/report.json" --expect-object "CH-10 fit"
node asset-foundry/validate.mjs record "$d/asset-record.json" geometry
```

For a sparse checkout use `git show a1f3451:assets/player/rigged/CH-10-player-rigged-r01.glb > "$w/rig.glb"` and append `--source "$w/rig.glb"` to the fit command. Keep `asset-foundry/felt-yarn-character/scripts/strand_width.py` for its accessor reader. Blender's optional Draco encoder was unavailable. This reference deliberately uses ordinary uncompressed geometry.

The first join folded around the ears. The fitted copy removes opposing source triangles and relaxes the seam and remaining crossings locally. The closed form and loose samples passed edge, winding, area and non-adjacent triangle checks. All 7,156 positions survived GLB reimport. Four test rays hit the scalp and a face hit was rejected. **Still open** — the finished scalp seam on the moving player, final wool, actual styles, PlayCanvas, iPhone and Serena's approval.
