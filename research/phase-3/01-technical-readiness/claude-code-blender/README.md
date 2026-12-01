# Claude Code Blender environment · readiness record

1 December 2026 · Environment preparation only, authorized by the owner as separate from P3-03F. No P3-03F research, character construction or engine work was performed. Measurements below come from the Claude Code cloud container attached to the personal "Where Stars Hatch" environment.

## Verdict

Claude Code now has a pinned, checksum-verified Blender 4.3.2 that runs headless, executes Python, authors and reopens `.blend` files, round-trips skinned and morph-animated glTF/GLB with float-precision fidelity, renders on the CPU with Cycles, EEVEE and Workbench, and produces images the assistant can open and inspect. A setup script restores it in every new session. On the evidence here, Claude Code is technically ready to attempt P3-03F once that assignment is separately authorized, with the version note and limitations below.

## Installed versions against the P3-03F requirement

| Item | P3-03F expects | Installed here | Status |
|---|---|---|---|
| Blender | 4.3.2 | 4.3.2, build hash `32f5fdce0a0a`, built 2024-12-17, branch `blender-v4.3-release` | Match |
| Bundled glTF add-on | 4.3.47 | 4.3.47 (`io_scene_gltf2`, enabled by default) | Match |
| Python | 3.12.14 | Blender's bundled Python is 3.11.9; system Pythons are 3.13.18 (default) and 3.12.3 | See note |

**Python note.** Every official Blender 4.3 build bundles Python 3.11.9, and Blender scripts run on that interpreter. The 3.12.14 in the brief matches the system Python that Codex used to regenerate `controls.glb` outside Blender (fixture manifest, P3-03C/D reports). So this is most likely not Blender drift. It is a difference in the standalone interpreter: this container has 3.12.3, not 3.12.14. Byte-identical regeneration of `controls.glb` under 3.12.3 is untested. Codex's own Blender build hash is not recorded in the repository, so identity of the two Blender builds beyond the version string cannot be established from here.

**Archive provenance.** `blender-4.3.2-linux-x64.tar.xz` (368,852,356 bytes) was fetched from `download.blender.org/release/Blender4.3/` and matched the SHA-256 published beside it, `4da1c956673c0485e63054e563ee69198cc8f80d8157dd7592dffc8a6a5592e6`. Both came from the same HTTPS origin, so this proves integrity against that origin rather than an independent signature. The setup script pins this digest, so a later change on the server is refused rather than installed.

## Capability tests

All tests used a disposable two-bone skinned test limb built from an empty scene: 146 vertices, smooth shading, a Principled material with a packed image texture, one shape key and a 24-frame bend action. Outputs went to a temporary directory and are not in Git. The [suite](suite/) reruns everything with `suite/run_suite.sh [OUTDIR]` in about 30 seconds.

| Capability | Result | How it was established |
|---|---|---|
| Headless execution | Verified | `blender -b --factory-startup` exits 0 in every step |
| Python scripting | Verified | Seven `bpy` scripts covering bmesh, nodes, armatures, f-curves and depsgraph evaluation |
| Create, open, modify, save `.blend` | Verified | Built and saved, then reopened in a separate process. The elbow peak key was changed from 90° to 60° and roughness from 0.6 to 0.3, then saved, reopened and read back. Texture stayed packed |
| Meshes, materials, armatures, skinning, shape keys, actions | Verified | Created programmatically and confirmed after reload and after glTF round trip |
| glTF and GLB export | Verified | GLB and separate `.gltf`/`.bin`, with skins, morphs, sampled animation, tangents and embedded texture |
| glTF import and structural comparison | Verified | Reimport recovered bones `upper` and `lower`, shape keys `Basis` and `Bulge`, material, image and both animations |
| Numerical comparison | Verified | Deformed vertices compared master against reimported GLB at frames 1, 6, 12, 18 and 24. The maximum symmetric Hausdorff distance was 2.4×10⁻⁷ m, which is float precision |
| Reproducible export | Verified | Two GLB exports from the same master were byte-identical (`c9fc61bd…`), and the same hash appeared across two separate suite runs |
| CPU rendering | Verified | Cycles CPU, four threads. Two renders of the same frame were pixel-identical and byte-identical once render metadata stamps are off |
| EEVEE and Workbench | Verified, with a condition | They need an X display. Running under `xvfb-run` (already in the base image) gives Mesa llvmpipe, OpenGL 4.5 core, software only. Without a display they abort on a missing `libEGL.so.1` |
| Visual inspection | Verified | The assistant opened the 1080p Cycles render and a four-engine contact sheet and correctly read straight rest versus 60° bend, texture placement, EEVEE/Cycles agreement and an inner-elbow pinch from linear-blend skinning |

Points worth carrying forward into P3-03F:

- `.blend` files are not byte-reproducible between runs, because they embed session data. Compare masters by content, not by hash.
- Blender writes render date, time and file path into PNG metadata by default, which changes hashes of identical pixels. The suite's render script turns every `use_stamp_*` option off.
- glTF splits vertices at UV and normal seams (146 vertices became 608), so compare geometry by position sets, not by vertex index.
- The importer adds an `Icosphere` bone-display mesh on reimport. It is not exported geometry.

## Rendering performance

These numbers are for a trivial scene on four Xeon vCPUs at 2.3 GHz with 15 GB of RAM and no swap. Real character scenes with dense hair curves, knit displacement and subsurface will be much slower. That scaling is untested.

| Engine | Resolution, samples | Wall time for render call |
|---|---|---|
| Cycles CPU | 512², 64 | 1.0–1.1 s |
| Cycles CPU | 1080², 128 | 5.2 s |
| EEVEE Next via llvmpipe | 512², 64 | 13–15 s |
| Workbench via llvmpipe | 512², 16 | 0.3–0.9 s |

Blender startup adds about 0.3–0.5 s per process. No GPU exists in this container, and Cycles reports no CUDA, OptiX, HIP or oneAPI devices. EEVEE through software OpenGL is usable for occasional stills, but it is about ten times slower than Cycles CPU for this scene. Lookdev and turntables are best planned around Cycles CPU, keeping an eye on P3-03F's 25 active machine minute ceiling.

## Environment persistence

Cloud containers are temporary. Installs disappear when a container is reclaimed. The supported persistence mechanism is the environment's setup script, which runs as root each time a container is built fresh for a new session, before Claude starts. It does not run on a plain resume, where the existing install is still present.

**Configuration change.** On 1 December 2026, with owner authorization, the setup script of the personal "Where Stars Hatch" environment was changed from none to the script mirrored in [`setup-blender.sh`](setup-blender.sh). No other environment setting changed: network policy, variables, repositories and secrets are as before. The script touches only `/opt/blender-4.3.2` and the `/usr/local/bin/blender` symlink, so it is isolated from game code and independent of which repositories a session opens.

**Script behaviour, tested in this container from the checkout root:**

| Path | Result |
|---|---|
| Fresh install | Downloads, verifies, extracts and links in about 35 s, adding 1.3 GB on disk |
| Already installed | Detects 4.3.2 and exits immediately |
| Checksum mismatch (digest deliberately altered) | Installs nothing, warns, exits 0, removes its temp files |
| Download host unreachable | Installs nothing, warns, exits 0 |

The script never returns a failure, because a failing setup script prevents the session from starting. If Blender is missing in a new session, look for a `wsh-setup: WARNING` line in the session's setup output. An earlier draft relied on `set -e` and installed despite a bad checksum. That bug was caught by the failure test and replaced with explicit checks.

**Fresh-session verification.** On 1 December 2026, after the script was saved, a separate read-only cloud session was started on the same environment. The platform log for that newly built container shows the following sequence:

1. "Running setup script" at 05:57:26 UTC.
2. Script output `wsh-setup: installed Blender 4.3.2`.
3. "Setup script completed" at 05:57:51, which is 25 s.
4. Claude Code started at 05:57:52.

Inside that session, `blender --version` reported 4.3.2 with build hash `32f5fdce0a0a`. A headless probe returned Python 3.11.9 and glTF add-on 4.3.47, and a 128² Cycles CPU render was written. No temp files were left behind. The platform log also reported "Saving setup for next time", so later sessions may start from a saved post-setup state, in which case the script's already-installed path applies. The fresh install path is the one that was proven.

## Differences from Codex that can be established

- Codex records "Blender command present", no `/dev/dri` or GPU and `DISPLAY` unset (P3-01 readiness matrix). This container is the same in those respects. It is CPU-only, and GL engines need Xvfb.
- Codex also advertised a separate Linux desktop surface. Claude Code here has none: all authoring is scripted, and inspection happens through rendered images. P3-03F explicitly permits a headless scripted workflow with real visual inspection. Interactive viewport sculpting or weight painting by hand is not available.
- The system Python is 3.12.3 here, against 3.12.14 recorded for Codex.
- Codex's Blender build hash, CPU count, memory and render timings are not in the repository, so performance parity cannot be compared.

## Untested assumptions and open items

- Render times and memory for a production-density character with hair curves, knit relief and baking. Disk headroom is about 57 GB, and memory is 15 GB with no swap.
- Texture baking (normal and roughness), which P3-03F requires. Cycles CPU baking was not exercised in this preparation.
- Xvfb and Mesa come from the base container image, not the setup script. A future image change could remove them, which would break EEVEE and Workbench but not Cycles.
- Git LFS 3.4.1 is installed. The repository currently tracks binaries directly, the largest about 3.6 MB. P3-03F's file-size check remains part of that assignment.

## Outstanding owner decision

Whether the Python 3.12.3 versus 3.12.14 difference matters for P3-03F. It affects only standalone scripts outside Blender, such as reproducing `controls.glb`, not Blender authoring or export. No alternative Blender version was installed or is needed.
