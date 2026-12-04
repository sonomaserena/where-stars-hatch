# P3-03G master regeneration in the Claude Code environment

**4 December 2026, 07:30–07:36 UTC.** The founder reported that the accepted private archives are not reachable: Codex's usage is exhausted and the originating workspace is unavailable. On the founder's instruction to take over the work, I tested the fallback named in the [independent review](P3-03G-claude-independent-review.md), which was to regenerate the masters from the public source files and the pinned public recipes. It worked. The regenerated integrated master and facial study reproduce every published measurement I compared, to floating-point noise. They are **regenerated candidates, not retrievals**: their SHA-256 digests differ from the accepted files, as expected across Blender builds. No accepted record was changed and P3-03H has not begun.

## Inputs and environment

- **Source.** Astral Bloom `363728d` `felt-doll-master-textured.glb`, 24,858,876 bytes, SHA-256 `bae4560b…` (verified against the assignment record).
- **Recipes.** [`integrated-hybrid-body/codex`](https://github.com/sonomaserena/where-stars-hatch/tree/d066753d28722bf95a7ac2f9906facb9009728f2/experiments/phase-3/gate-2/integrated-hybrid-body/codex) and [`facial-identity/codex`](https://github.com/sonomaserena/where-stars-hatch/tree/d066753d28722bf95a7ac2f9906facb9009728f2/experiments/phase-3/gate-2/facial-identity/codex) at `d066753`, unmodified.
- **Software.** Official Blender 4.3.2 build `32f5fdce0a0a` with embedded Python 3.11.9 and its NumPy 1.24.3. SciPy 1.14.1 was installed with pip into a session scratch directory only (`--target`, no system change) and exposed through `PYTHONPATH` with Blender's `--python-use-system-env`. Standalone Python 3.13.18 ran `tones.py`. `OPENBLAS_NUM_THREADS=1`, `OMP_NUM_THREADS=1`, `-t 2`.

## Order run

1. Integrated rig: `build.py`, then `evaluate.py` and `finish.py` on the resulting master, then `contact.py`.
2. Facial study, on a disposable copy of that master: `base_color.py`, `tones.py`, `closure_probe.py`, `build.py`, then `verify.py`.
3. Not rerun: renders, movies, `recover.py`, `look.py`, `compare.py`, `portraits.py` or any seating study. P3-03H does not need the seating packages.

## Results against published evidence

| Check | Published | Regenerated |
| --- | --- | --- |
| Positions, records, triangles, joints, influences | 67,684 / 75,826 imported / 135,364 / 16 / 4 | Same |
| Seat corrective | 301 positions, 18.04 mm | 301, 18.0378 mm |
| Master size, GLB size | 42,434,633 / 26,501,700 bytes | Same byte counts |
| Per-frame self-crossings, 168 frames (`animation-checks.csv`) | All 0 | 168/168 identical |
| Sole minima, Sit knee/hip p99 and p1, cushion gap | Published per-frame values | Zero difference at every published frame |
| Native-to-reimport maximum by clip | 0.000390 / 0.000379 / 0.000608 / 0.000545 mm | 0.000389 / 0.000345 / 0.000492 / 0.000545 mm |
| Facial `closure-probe.json`, 84 fields | — | 0 differences |
| Facial `verification.json`, 385 fields | — | Same counts and structure; geometry samples within 0.0000021 mm, edit checks within 0.0000011 mm, reimport errors about 0.0003 mm in both |

| Regenerated private file | Bytes | SHA-256 |
| --- | ---: | --- |
| hybrid-body.blend | 42,434,633 | `10df3621727eeb5f22df69df33835935d50728818d1098cb52c9842b3c843422` |
| hybrid-body.glb | 26,501,700 | `e36439916f46fd7b1e2ddce8c5b878604fee3d93208370b8016d47d0da9a93ad` |
| facial-study.blend | 75,288,879 | `a3ecf08f63f5507cd2837982a556aa911a0d214e6aaeb3df0b0d202f7fbd564a` |
| Deep.glb | 33,840,736 | `d0ab7ea0cfb95cc498d490e84db36eb0367a3a2ea7855411168199d34797b2d5` |

The accepted digests remain `5633f17f…` for the master and `c81b6e7a…` for the GLB. *Inference:* the byte differences come from the different Blender build and numerical libraries, not from content. Every content measurement I compared agrees. I did not compare renders, because the private captures are not available here.

## What this changes

- **Custody risk.** It is no longer a risk of loss. The masters that P3-03H needs can be rebuilt in about two minutes of machine time from public inputs, with numeric parity checks. The accepted archives remain the authoritative originals, and their second-location retention is still worth completing when they become reachable.
- **Status of the regenerated files.** They are private derivatives under the existing Meshy private-evaluation qualifications. They are held in this session's private filesystem outside Git, and are themselves reproducible by the steps above. Nothing derived from the sculpt was committed.
- **Use as a P3-03H base.** P3-03H can start from the regenerated integrated master, adding the regenerated facial keys and Deep material, subject to founder go-ahead. Record its input as these regenerated digests, not the accepted ones.

**Resources.** About 6 minutes elapsed and under 3 active-machine minutes. USD 0, zero credits, one scratch-only package install.
