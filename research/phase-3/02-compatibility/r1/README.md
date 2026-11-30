# P3-02A-R1 — Visual correction and phone preview

Build P3-02A-4f18f06b9aeb comes from source commit f1812e68efbd160d5f83138106463d71d55ece92. The previous report and failed screenshots remain in their original paths.

Reversed triangle winding, enabled default back-face culling and supplied explicit outward normals where mesh rings collapse at the poles. The first winding correction exposed a zero normal at a duplicated pole vertex. The one corrective retry addressed the pole normals. The final check used Babylon's computed normals from the actual geometry function and verified positive outward radial dot products at all 1,617 egg and 2,425 ground vertices. Footer text now has an opaque light background. Scene manifest, dimensions, colors, camera, lighting, interaction and Babylon.js 9.38.0 remain unchanged.

Two fresh Git extractions built with locked dependencies and existing Node 24.22.3/npm 11.19.1. All five output files matched byte for byte. Final install and build commands took about 11 seconds combined. Chromium 156 SwiftShader rendered WebGL2 at 375 × 667 CSS pixels and DPR 2. Both builds passed touch, repeated tap and reload checks. Screenshots show the amber egg and counter 0, then blue and counter 1 with a readable build ID. Physical iPhone Safari verification is pending.

The dedicated publishing branch preview/p3-02a-babylon is verified remotely at 87e5718e2c90b52f7a602360952a563133723a2f. Its root contains the five static build files with license and notice, plus .nojekyll. It has no research or repository history. GitHub returned Forbidden on the Pages API configuration request. The expected HTTPS address is https://sonomaserena.github.io/where-stars-hatch/ and remains unverified.

An owner with repository administration access can open Settings → Pages, set Source to Deploy from a branch, choose preview/p3-02a-babylon and / (root), then Save. After GitHub displays the deployed URL, open it in Safari, confirm P3-02A-4f18f06b9aeb and tap the egg to check amber/0 becomes blue/1. Future approved previews can update the same publishing branch.

Incremental expenditure was $0. Existing tools and dependencies were reused.
