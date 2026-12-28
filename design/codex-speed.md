# Codex speed handoff for Where Stars Hatch

For Codex speed sessions only. Serena starts each new chat herself. Keep this file on `main`. Claude’s workflow, hooks and instructions stay independent. Follow current [AGENTS.md](../AGENTS.md) and [branch register](../governance/branches.md). The shared [speed notes](handoff-speed.md#order) hold the evidence and [build plan 8.8](build-plan.md) tracks progress.

## Current checkpoint

Pass 2 · game-79855e3b5e · [13e2ad80](https://github.com/sonomaserena/where-stars-hatch/commit/13e2ad80). Awaiting one **short** run from a cool start, with recording and Low Power Mode off. [Pass 1 results and pass 2 scope](handoff-speed.md#pass-1-phone-results-and-pass-2). Compare reload to first picture, not just engineStart to worldReady. Did landscapeReady appear? Check the worst walk frame and hitch context, repeats at comparable drawing sizes, both doors and cottage visits. Use the new loose wool and roof probes to select the next sustained rendering change if both samples agree. No visual acceptance or thermal measurement yet.

## Copy into a fresh Codex chat

```text
Continue speed optimization in sonomaserena/where-stars-hatch on current main. Read AGENTS.md and design/codex-speed.md on main and repeat the Codex speed session loop and usage-reduction plan. I tested game-79855e3b5e (13e2ad80) after pass 2. Compare my short iPhone results with pass 1 and the original winter baseline, accounting for drawing sizes and heat. Check startup milestones, hitch activity, loose wool and roof savings. Aim for sustained 30+ FPS, faster loading and fewer freezes without changing the approved look. Preserve Claude’s workflow. Plan and implement the strongest safe batch, verify, integrate on main and deploy privately as needed. Update the cumulative speed history, shared handoff and build plan. Give me the next complete copyable prompt if work remains.

Short speed report and observations about heat, pauses, softness or missing details
[paste Copy speed report here]
```

## Session loop

1. Match the report header to the tested commit. Check remote main, the deployed tag and intervening game changes, including Claude’s work. A newer build may already address the issue. Record older results against their own build. If incomplete, use reliable sections and identify what remains unknown. Request a repeat only if the missing evidence changes the decision.
2. Compare the same route and device. Record FPS, typical and slowest 5% frame times, actual drawing sizes and changes, first picture, door delays, major hitches, errors and relevant observations. Compare both the previous tested build and the original baseline. Separate startup from sustained play. Lower resolution and a warmed cache can both affect a repeat. Omission savings overlap. Use the strongest repeatable evidence to choose the next change.
3. Aim for sustained **30 fps or better** in the garden and both cottage visits, with stable frame times, no disruptive pauses and the approved look intact. Use a long run for additional areas when a promising short run warrants it. If evidence and Serena’s feedback support completion, record the outcome, clear the pending prompt and stop. Keep founder acceptance separate from technical results. If only confirmation remains, request just that check. No speculative edits.
4. If work remains, briefly explain the plan and carry out one coherent batch. Combine related low-risk fixes when they can be verified together. Isolate uncertain changes. Protect saves, privacy and art. Follow the [visual and deployment rules](handoff-speed.md#rules-that-matter-here). If approval is needed, show the comparison first. Keep unrelated game work intact.
5. Validate, integrate and verify per AGENTS.md. Update the shared speed handoff and plan row as required. Check the private deployment and tag for game changes. Record failures, blockers and what actually shipped. Never infer iPhone performance from a desktop run.
6. **Before ending every pass**, append a dated entry below, including the result of the preceding pass. Replace the current checkpoint and prompt above with the actual next build, remaining question and smallest useful test. Save and verify on remote main. A docs-only follow-up can record the final SHA and deployment with `[skip ci]`. If blocked, give the exact unsaved handoff in chat.
7. If another session is useful, return that updated prompt in a copyable block with a blank for the next report. Include this file path and the instruction to repeat the loop. For a blocker, ask for the specific missing input instead. Do not start another session automatically. If solved, summarize the evidence and stop.

## Keeping Codex usage down

- Begin with the checkpoint, latest entry and pasted report. Follow required startup guidance. Read older entries or linked sections only for a specific comparison. Use targeted searches and a game-only diff since the tested SHA. Keep raw reports and verbose logs out of Git.
- Use one agent, one short plan and one concise outcome. Avoid separate planning chats. Reuse successful checks for unchanged work. Run focused tests and the repository change check once per finished batch. Let deployment CI handle its own suite. Save noisy output locally and inspect failures.
- Use one bounded browser check when useful. If software rendering stalls, test the affected logic directly and state what is unverified. Avoid repeated renderer experiments for phone timing. Monitor deployment at sensible intervals.
- Ask for one decisive phone check at a time. Default to the short test on a cool phone with Low Power Mode and recording off. Use the long test only for its extra coverage. No repeat for already accepted checks. Keep each history entry brief and link to detailed evidence.

## Running history

Append chronologically. Each entry should connect the incoming build and measured change to the outgoing build. Include date, tested SHA, result versus prior pass, action and reason, verification and limits, deployed SHA/build, and the next decision. Keep negative results so later sessions avoid repeating them.

**Baseline · December 28, 2026 · 14926958 · game-f6f5043b95.** Winter iPhone short run at full size. Garden 13.0 fps (61 ms typical, 125 ms slowest 5% threshold), cottage 16.5 and 20.1 fps (51 and 52 ms typical), Planet 57.8 fps. First picture 39.69 s, doors 1.88 and 0.38 s. Repeat 24.5 fps at 70% versus 11.0 at 100%. Long run incomplete, garden 11.4 fps, cottage 21.4 and 20.9. [Evidence and priorities](handoff-speed.md#winter-baseline-and-next-steps).

**Pass 1 · December 28, 2026 · 482c87d0 · game-9bbf332fac.** A failed scale trial could lock the scene during preparation. Added a bounded retry and a second scale comparison, streamed hosted decompression, rechecked late models and clarified startup and repeat reporting. Art unchanged. Six focused test files, both builds, 180 asset checksums, simulated routes and [private deployment including gate](https://github.com/sonomaserena/where-stars-hatch/actions/runs/52198290617) passed. Cloud browser reached the cottage but did not finish. Phone impact pending. Next input is the short report.

**Pass 2 · December 28, 2026 · 13e2ad80 · game-79855e3b5e.** Both pass 1 runs completed with zero errors. Phone warmed. Short garden 14.0 fps (+1 vs baseline), median improved 61→51 ms but p95 worsened 125→138. Cottage 19.9 / 21.2 (+3.4 / +1.1). First picture 18.00 s short, 76.54 s long. Both walks froze about two seconds. [Details](handoff-speed.md#pass-1-phone-results-and-pass-2). Reduced repeated ground calculations and invisible resident draws, overlapped terrain and planting with loading, included hitch activity and replaced inconsistent shade probes. One local Node comparison took 2.45 vs 3.78 s for terrain plus planting. Compiled worker matched pass 1 winter terrain and all 69,938 placements exactly. Fixed a missing triangle-counter reference caught in Chromium. Retest reached first frame with the worker, not a complete route. Both builds and 36 selected test files passed. [Private deployment](https://github.com/sonomaserena/where-stars-hatch/actions/runs/52203551410) passed including the visitor gate. Verified deployed tag at 13e2ad80. Phone gains pending.
