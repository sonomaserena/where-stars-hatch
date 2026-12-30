# Verification harness

Founder-approved refinement, December 30, 2026. Applies alongside [AGENTS.md](../AGENTS.md#proportionate-automated-testing). Implementation is agent-neutral: run the existing focused check, not a bigger instruction stack. Read this only for verification work or a stopped check.

## Commands and evidence

- `node .claude/hooks/check-changes.mjs --list` lists relevant tests; the same command without `--list` runs them and changed game JavaScript syntax checks. Claude Code single-repo sessions establish a starting commit and invoke the hook on Stop; other contributors run manually before declaring game work done. After commits/pushes, use the recorded baseline or exact affected test command rather than interpreting an empty pending diff as a pass.
- The hook chooses tests from changed paths and direct references. It is a focused check, not full dependency coverage. Use the applicable full build/test gate once at deployment readiness; keep existing phone acceptance criteria. Finish focused checks before renderer-heavy qualification.
- A passing result caches only the identical changed content and selected checks for that session/worktree. A command failure receives at most three repair turns. A timeout, unavailable dependency, terminated process or unexpected check failure without an exit status is **unverified**. After the bound is reached, Stop can end the turn with an explicit failed/unverified notice but never caches a pass. Manual incomplete checks return non-zero. Repeat Stop on unchanged unresolved work repeats the warning, not the costly command. Retry only the unresolved check manually when feasible, and include its status in handoff. Old ambiguous cache entries are not passing evidence.
- The overall subprocess budget is 210 seconds within the 240-second Stop hook. A timed-out syntax check or install is not success.

## Guardrails

Verification expectations must not be weakened to obtain a pass. Legitimate feature changes may update relevant tests with the stated behavior and evidence. Reserve changes to shared hooks, settings and deploy/check workflows for a separately authorized harness task. Claude's shared settings request permission for edits to these specific files and preserve the existing destructive-push rules. These are tool-level prompts, not a security boundary: shells, other agents and some cloud sessions can operate outside them; all contributors must honor AGENTS.md. No new auto-approval mode, credentials or branch-protection settings are enabled.

`node --test .claude/hooks/check-changes.test.mjs` exercises the harness itself in temporary synthetic Git repos: failed and successful real checks, cached pass, dependency failure, timeout/terminated process classification, bounded retry and permission configuration. The independent [Verify agent harness](../.github/workflows/verify-harness.yml) check runs on matching main pushes and PRs without building or deploying the game. Normal game deployment/CI remains unchanged and is private.

## Build learning

- [Lydia Hallie's December 16 guide](https://claude.dev/blog/rethinking-claude-code-best-practices/) supports lean shared guidance, bounded checks and safeguards rather than repeating long prompts. We already had a path-sensitive Stop hook and deployment gate; prefer refining them over a second broad framework or many full sessions.
- Audit at `8506afbe`: the prior hook stored the same `done` hash for genuine success, a timeout, package install failure and bounded failure. A syntax child killed or timed out could also have no numeric exit status. Separate passed, failed and unverified outcomes; stop safely without pretending success. Six focused tests passed locally in a disposable Git fixture, including actual failing and passing Node test invocations; timeout and signal classification tested with synthetic process outcomes (not a real 120-second wait).
- Shared AGENTS.md was streamlined without changing the art/acceptance, spending, privacy, branch and resource boundaries. The short CLAUDE.md imports it; specialized instructions stay in relevant skills. Reuse the concise prompt plus authoritative handoff rather than launching more sessions. No new game, deployment or approval work was undertaken.
