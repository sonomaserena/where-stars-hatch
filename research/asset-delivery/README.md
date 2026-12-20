# Asset delivery: shrinking models for the phone

December 20, 2026 · Claude, at the founder's request ("Yes" to trying model compression on the doll first). Trial first, then integrated the same day at the founder's “Go ahead” ([D-063](../../design/decisions.md)); acceptance waits on her phone test.

## Question

As the cottage fills with furniture and residents arrive, every model adds to what a phone downloads and holds in memory. Can the standard open tools from A Common Place (`a-common-place:res-f2d91d627238c98b677b` gltfpack, `res-ec39bab00e8e5d82737a` meshoptimizer, `res-65beb4922a074b6a45f3` glTF Validator, `res-8072f10a1427ef7862c6` KTX-Software) make them smaller without the player seeing a difference?

## What was done

Input: `assets/doll/h-doll-slim-half-light.glb`, SHA-256 `f5411ee1…6af2`, the doll the build ships.

1. `doll-trial/bake-walk.mjs` makes the same edit `game/src/platform/doll.js` (`walkInPlace`) makes at load: the Walk clip's forward travel on `Root` is zeroed (33 values). It has to happen before packing, because `walkInPlace` writes into raw float data that packing compresses. Output SHA-256 `b1b2c755…9d16`.
2. gltfpack 1.3 (npm, MIT): `gltfpack -i doll-walk-baked.glb -o doll-packed.glb -cc -kn -km -ke -ac -af 0 -ar 16`. The flags keep named nodes (bones), material names (`tint` matches them), extras, every animation track including constant ones, the original keyframes and 16-bit rotations. Output SHA-256 `b2e1a09d…59f9`. Without `-ac`, gltfpack dropped constant tracks (53 to 19 per clip), which could change how clips blend, so that version was rejected.
3. glTF Validator 2.0.0-dev.3.10: 0 errors in both files. The original has 10 warnings (runtime tangents, a skinned mesh not at the root); the packed file has the same kinds plus `NODE_SKINNED_MESH_LOCAL_TRANSFORMS` on the five skinned pieces, from the quantization nodes gltfpack adds.
4. Contents compared with glTF-Transform 4.5.1: 7 meshes, 101,974 triangles, 6 materials, one 16-joint skin and all 7 clips with their channel counts are unchanged; vertices 70,491 to 70,485. Mesh names are dropped; the game doesn't use them.
5. `doll-trial/compare.html` and `run-compare.mjs` render both files in PlayCanvas 2.24.2 (the game's version, with `meshoptInitialize` and the meshoptimizer 1.3.0 decoder) in headless Chrome 158 with software rendering, in six poses, and diff the pixels. `doll-trial/doll-compare.jpg` shows the original, the packed doll and the clearly differing pixels.

## Results

| | Original | Packed |
|---|---:|---:|
| File | 9.13 MB | 5.24 MB |
| Shape and animation data | 4.74 MB | 0.85 MB |
| Textures (JPEG, unchanged) | 4.39 MB | 4.39 MB |
| As shipped by `build.mjs` (gzip) | 6.77 MB, byte-plane shuffled | 4.89 MB, plain gzip |

Pixels differing by more than 24 of 255 in any channel: 44 to 75 per pose out of 56,000–65,000 doll pixels (about 0.1%), single pixels at hair tips and the outline. About a third of the doll's pixels shift by smaller amounts, from quantized normals. Observed in software rendering, not on a phone.

## Not done, and why

- **Textures.** Tried the same day with a native build; see below. Not adopted.
- **Game integration.** Done in D-063: `meshoptInitialize` with the bundled decoder, the new doll and hash in `game/build.mjs`, no byte-plane shuffle for it, and `walkInPlace` skipping packed files. `game/tools/pack-model.mjs` repeats this trial's packing exactly.
- No hatchling, budling or Meshy model was tried.

## Textures (KTX2), December 20

At the founder's yes, gltfpack 1.3 was built from source with texture compression: meshoptimizer `67a14bf` with zeux/basis_universal branch `gltfpack` at `88e813c` (`cmake -DMESHOPT_BUILD_GLTFPACK=ON -DMESHOPT_GLTFPACK_BASISU_PATH=…`). PlayCanvas 2.24.2 decodes KTX2 through `basisInitialize`, which needs a transcoder the npm package doesn't ship; the prebuilt `basis_transcoder.js` and `.wasm` from BinomialLLC/basis_universal `c9891ef` worked (452 KB gzipped). Each version below used the same geometry flags as the accepted doll, from the walk-baked staging file.

| Version | gltfpack texture flags | Doll download (gzip) |
|---|---|---:|
| JPEG (the game now) | none | 4.89 MB |
| Compact | `-tc` | 2.99 MB |
| Compact, best quality | `-tc -tq 10` | 3.18 MB |
| Compact, sharp roughness | `-tc -tq 10 -tu attrib` | 4.51 MB |
| Compact, sharp knit and corduroy normals | `-tc -tu normal` | 8.42 MB |
| Compact, sharp colour | `-tc -tu color -tq 10` | 9.23 MB |
| All sharp | `-tu` | 14.21 MB |

Add the 452 KB transcoder to any KTX2 download, once for all models. All versions had 0 validator errors (the validator warns on `image/ktx2`, which `KHR_texture_basisu` permits). Rendered in headless Chrome, where PlayCanvas transcoded to DXT1, not the ETC2 or ASTC an iPhone would use:

- At the game's usual distance, every version looks the same as the JPEG doll (`doll-trial/textures-compare.jpg`).
- Close up, the compact versions turn the face's woven felt grain into a fine mottle, and the nose's highlight breaks into small blocks (`textures-face-compact.jpg`). Sharp colour or normal maps don't fix it. Sharp roughness maps remove the blocks and restore most of the grain, with a faint mottle left (`textures-closeup.jpg`: JPEG, compact best quality, compact with sharp roughness). The knit holds up in every version.
- Estimated texture memory once loaded (the doll's fifteen images, with mipmaps): about 152 MB as JPEG today, about 19 MB compact as ETC2, about 38 MB as ASTC 4×4. Inferred from pixel counts, not measured on a phone.

Decision (Claude, under the founder's standing direction on routine reversible choices): textures stay JPEG for now. The download barely improves once the felt is kept faithful, and nothing is short of memory yet, while the felt grain is the art. Revisit when phone memory gets tight, most likely as the cottage furnishes: start from compact with sharp roughness (`-tc -tq 10 -tu attrib`) and compare in the game's own close views. Adopting it also needs the transcoder served beside the hosted build and a way to carry it in the single page.

## Next

The packed doll was accepted on Serena's phone (“He looks great”). The hatchlings and budlings stay unpacked: the game paints and pins them from their raw data at load (D-063). Texture compression is tested and on hold (above). Texture compression needs the native gltfpack or KTX-Software tools, which this session couldn't build.
