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

- **Textures.** The npm gltfpack has no texture compression. Building the native gltfpack with BasisU from source was blocked by the session's safety check, so KTX2 is untested. Textures are now most of the doll's download (4.39 MB), and decoded on the phone each 2048² image takes roughly 22 MB of GPU memory with mipmaps. That is the larger remaining gain, for memory as much as for download.
- **Game integration.** Done in D-063: `meshoptInitialize` with the bundled decoder, the new doll and hash in `game/build.mjs`, no byte-plane shuffle for it, and `walkInPlace` skipping packed files. `game/tools/pack-model.mjs` repeats this trial's packing exactly.
- No hatchling, budling or Meshy model was tried.

## Next

The packed doll was accepted on Serena's phone (“He looks great”). The hatchlings and budlings stay unpacked: the game paints and pins them from their raw data at load (D-063). The larger remaining gain is texture compression (KTX2), which needs a native gltfpack or KTX-Software build. Texture compression needs the native gltfpack or KTX-Software tools, which this session couldn't build.
