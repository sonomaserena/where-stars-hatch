# Claude Code Blender readiness — accepted closeout

**Owner disposition:** All seven independent review recommendations approved. December 1, 2026 UTC (November 30 Pacific audit session).
**Scope:** Separate environment readiness work. Codex retains the existing authorized P3-03F assignment without interruption, rebase, restart, new instructions or duplicate construction.
**Original record:** [README at original audit commit](https://github.com/sonomaserena/where-stars-hatch/blob/3858d1677e07c739bf26a08f325ce8ce49bf22f2/research/phase-3/01-technical-readiness/claude-code-blender/README.md); [original scripts](https://github.com/sonomaserena/where-stars-hatch/tree/3858d1677e07c739bf26a08f325ce8ce49bf22f2/research/phase-3/01-technical-readiness/claude-code-blender/suite). Original report and setup script are preserved unchanged.

## Accepted decisions

1. Accept Claude Code's Blender readiness audit with documented qualifications.
2. Preserve the readiness record and reusable verification suite on main.
3. Accept the standalone Python version difference and clarify interpreter requirements.
4. Retain the checksum-pinned Blender setup in Claude Code's environment.
5. Improve verification suite failure reporting before automated QA.
6. Adopt a cross-agent Blender workflow for future bounded assignments.
7. Allow Codex to finish P3-03F without interruption or duplicate character construction.

## Interpreter and environment qualification

Blender 4.3.2, bundled glTF add-on 4.3.47 and Blender's embedded Python 3.11.9 are the Claude Code reported authoring environment. Record Blender build hash, embedded interpreter and external interpreter separately for new work; Codex build hash/embedded Python still to confirm when relevant. The prior 3.12.14 requirement refers to standalone fixture scripts, not the embedded Blender interpreter. Claude Code standalone Python 3.12.3 is accepted for applicable future work, without a new install. Its default standalone interpreter is reportedly 3.13.18; explicitly select and record the actual interpreter. If regeneration of controls.glb becomes necessary, verify the frozen expected SHA-256; do not replace the frozen file if it differs. No new regeneration is requested. This clarification does not alter the already running P3-03F assignment.

Retain the reported checksum-pinned official Blender archive setup in the owner's personal Claude Code environment. Fresh-container persistence and failure-path behavior are Claude Code reported observations. No live environment configuration changes are made here. If startup warns or fails to provide Blender, report the actual capability before authoring; do not silently provision more resources. CPU-only; Cycles is the initial look-development option, with EEVEE/Workbench dependent on available Xvfb/Mesa. Trivial-fixture timings do not establish complex-character performance. Texture baking, memory/render scaling and full-character art quality remain open.

## Reproducibility and verification suite

Preserve original evidence at the pinned audit commit. For editable masters, verify exact archived file hashes for retrieval and assess recreated/resaved masters by meaningful content/editability rather than assuming byte identity. For rendered output, distinguish metadata hashes and pixel comparisons; disable nondeterministic stamps for reproducibility tests where appropriate. For glTF, account for seam-related vertex splitting and importer-only display geometry. Use appropriate pose/attribute/structure checks in addition to position-set comparison; position-only Hausdorff agreement is not proof of equivalent weights, topology, morph channels or every clip.

The original runner logged step return codes but could still exit zero after failures. The revised runner passes Blender --python-exit-code 1, preserves per-step logs and accumulates a nonzero final status on command failure, missing result markers, missing required outputs/hash failures or traceback text. It rejects nonempty output directories to avoid stale artifacts. Timing now uses GNU date millisecond readings without bc. It continues individual checks to preserve diagnostic evidence. A zero exit means command/output completeness only; it does not certify numerical/visual acceptance. Read recorded metrics, inspect output and apply assignment-specific criteria separately.

Validation in the independent review environment: bash syntax check and shell-level mocked Blender/Xvfb runs exercised normal success (0), a command exit 7, missing render artifact, missing result marker, traceback despite zero command exit, and nonempty output directory (all rejected with exit 1). No real Blender or full suite rerun in this environment; future authorized live runs should verify the amended wrapper before using it as an automated QA gate. The original suite and scripts are recoverable from the audit commit. No CI workflow or automatic job introduced.

## Cross-agent workflow

For future separately bounded work, Codex or Claude Code may act as author or reviewer based on actual capabilities, resource availability and owner authorization. Use one active writer per native master/assignment, separate branches for independent inspection, pinned input commit and hashes, and preserve editable master, original scripts, export settings, provenance, captures and findings in GitHub within approved delivery scope. A reviewing agent may inspect a disposable copy and recommend changes; it must not overwrite the authoritative master or perform a second construction without authorization. Only approved changes enter the accepted baseline. Founder retains creative direction and acceptance authority; firsthand functional confirmation remains sufficient per AGENTS.md. No automatic transfer to external services, new spending, production adoption or engine selection.

**Independent review scope:** inspected the remote audit branch, changed-file scope, report, setup script and selected suite code. Did not independently run Blender, verify the live setup settings or independently reproduce reported deformed vertex/render measurements. No new character work, engine tests, deployment or expenditure initiated. The current P3-03F assignment remains unchanged.
