# 2.3 · The player

One job per Claude Code session, in order. Rechecked [main at a1f3451bbb3479bfdaac7c9855834d6fa1c04250](https://github.com/sonomaserena/where-stars-hatch/tree/a1f3451bbb3479bfdaac7c9855834d6fa1c04250) (27 December 2026). Source lines use that revision, so jobs 1 and 2 have moved some of them by a few lines. Job 4 follows [D-159](decisions.md#d-159--yarn-coils-for-the-player). Code paths start at `game/src/`, sheets at `concept-art/wardrobe/`. Recheck symbols on current main.

[Build plan 2.3](build-plan.md#phase-2--the-first-friends) is **Partly built**. Serena confirmed this body in her private garden. [D-148](decisions.md#L1492)’s switch instructions and the planting handoff’s Test room instructions are stale. [D-151](decisions.md#L1534) removed both selectors. Web loads the resident player, offline keeps the bundled doll (`core/you.js:12`, `useNewBody`). Keep that split. Start with [Make a resident](../asset-foundry/make-a-resident/SKILL.md), [the player](../asset-foundry/make-a-resident/references/the-player.md) and [felt and yarn](../asset-foundry/felt-yarn-character/SKILL.md).

**Live Test room (1.11, [D-162](decisions.md#d-162--live-test-room)).** Start with Test player hands for Job 2. Keep the drawer and live changes working when extending the player. Job 3 still owns the actual Look Closer page. See `game/src/core/live-tests.js` for the current phone checklist and replace it when the hands are accepted. Find functions by name as the lines have moved.

**Locks for all four jobs** — compare at the same angle and size. Keep the [fabric bake and glow tables](../asset-foundry/felt-yarn-character/references/numbers.md) intact.

- `render/felt-yarn.js:18–36` — bump/AO/sheen gloss for felt 1.8/1.5/.35, yarn .68/.7/.43. Gloss .12, metalness 0, fuzz glow 1.15, grain 5.32. Back light [1,.88,.76] at .75. Keep `core/you.js:3–7` size 1.7/1.9, knit glow [.60,.43,.47], hollow [.50,.34,.41], garden dye [1.06,1,.9].
- `render/felt-skin.js:13–19,125–126,186–191,206` — K .42, 15,000 fibres, deep factor min(1,luminance/.70), dusk dim/warm 1.35/.75, lamplit [1.05,.99,.95]. Keep sewn eyes, thread and fibre rules.
- `render/playcanvas.js:255–263` — SOFT day [1,.92,.85] intensity .5 height −.35, night [1,.84,.68] .75/+.35. Keep the existing fade. Stage L168–175 key/fill/ambient by day .75/.6/[.8,.78,.76], night .68/.55/[.6,.61,.72].

**Each session** — follow current AGENTS.md and governance/making-art.md. Run `node .claude/hooks/check-changes.mjs` once from root. For named tests it misses, use `cd game` then `node --test test/NAME.test.js` with the missing files. Update row 2.3 with that job. All new iPhone outcomes below are unconfirmed until Serena reports back. Meshy and ElevenLabs are there whenever they genuinely help, within the allowances already approved in [Making and changing art](../governance/making-art.md). Avoid spending that isn't needed (Serena, December 27, 2026).

## 1 · Seven more tones: accepted

Built and accepted by Serena on her iPhone, December 27, 2026 ([D-160](decisions.md#d-160--eight-skins-from-one-file)). [All eight in the studio](../experiments/felt-player/eight-skins.jpg), against [CH-10](../concept-art/wardrobe/CH-10-player-base-and-skin-tones.png).

- `SKINS` and `toneOf` in `core/you.js` hold the eight tones. `redye` in `render/felt-skin.js` changes the colour in a copy of the one skin file. The newBody callback in `app/main.js` calls it before `loadResident`. Very light passes through untouched.
- **Test room → You → Your skin.** Very light is first and the fallback. "Surprise me", the pretend garden's record and real saves never touch it. The offline doll ignores it.
- **Measured:** every studio forehead within 1 level per channel of its swatch, redyed from the shipped file. In the hosted build at the dock, Deep at noon, late afternoon, sunset, dusk and night, and Very light at noon and night: no errors, one skin download. Not checked in the garden: the six tones between, movement, and a real phone.
- **Seen, not changed:** the brows come from the model's own yarn and look ginger on Deep. The sheet's are dark brown. Hair dye is job 4, so settle the brows with it unless she asks sooner.

## 2 · Close around an apple and let go: built, waiting for Serena's phone check

Built December 27, 2026 ([D-161](decisions.md#d-161--the-hand-closes-round-the-apple)). **Not accepted until she says so.** [The hand in the garden](../experiments/felt-player/hand-and-apple.jpg), against [CH-10](../concept-art/wardrobe/CH-10-identity-turnaround-r01.png).

- `APPLE`, `handPose`, `handTurn`, `closing` and `holdsApple` in `core/you.js`. `draw` in `app/main.js` sets `P.holds` and `P.carry` and writes the right hand. `drawOrchard` shows the apple from `P.holds`. `parts.player.grips` exists only on the new body, so the offline doll is untouched.
- **The apple moved** from the fingertips into the palm, with Serena's yes. Her other locks held: arm pose, apple size, skins, clips and every material number.
- **Test room → You → Your hands:** the evening's own, open and empty, holding an apple, or closing and letting go over and over.
- **Measured on the rigged model:** fingers, thumb and palm all within .018 of the apple's skin, and the apple .044 clear of the sweater through Idle, Walk and Jog. **In the hosted build:** three full closes and releases, each back to exactly open, on Deep. Kneeling and planting still curl the fingers their own 8.8 degrees. No errors. Not checked: a windfall picked up and given away in the browser (the `orchard` tests cover the rules), night light, a real phone.
- **For job 3:** the hand and apple keep drawing from `draw`. On the player's Look Closer page hide `parts.heldApple`, then let `draw` restore it.

## 3 · Your own Look Closer page

**Match** the [CH-10 turnaround](../concept-art/wardrobe/CH-10-identity-turnaround-r01.png) all around and [CH-10-expressions-r01.png](../concept-art/wardrobe/CH-10-expressions-r01.png) on tap. Keep all locks above. [Spotlight rules](game-design.md#the-spotlight-stage) call for appearance only.

- Add a visible player hit to `core/game.js:756–775` targets. In `app/main.js` route `bindInput` L1499 (550 ms hold) and `tapAt` L1591–1598 to direct opening and a Look closer offer respectively. Adapt `offerCloser` L843–850 without its birth check. Protect nearby taps, dragging and hidden states.
- In `openCloser` L960–972 branch on player before the hatchling fallback. Require the prepared player (L336–338 already includes it on stage), reuse `closer:preview` (game L913), label the stage. Player voice is **unconfirmed**. Guard arrival and tap calls (L971,1254) against a missing cue.
- Dispatch from `spotTick` L1005–1014 and `renderNotes` L1122–1128. Model new functions on `juniperStage/juniperNotes` L1094–1106. Reuse parts.player, Idle/Greeting, `spotCamera` L1035–1041 and `bindCloser` L1220–1254. Measure the player’s face framing. Hide props. Show only current visible features, never birth data, charts, names from saves, stats or edit controls. In `closeCloser` L990–997 restore YOU.SIZE, visibility, pose and prop state before resuming draw.
- **Test room** — add a separate player Start in `core/tryout.js:79`. In main’s `setUpTestRoom` enter callback L1747–1753 wait for the prepared player at L338 (L137 only fetches files) and the first lit frame. Skip failed loads and offline fallback. Keep hatchling Start and egg/waking guards.

**Tests** — run `tryout`, `game`, `lens` and `voice`. Add player hit and privacy assertions, then browser-check slow loading and reopening another character.

**Serena’s iPhone** — tap or hold yourself, turn 360°, pinch from boots to stitches, tap for a reaction, swap parchment/indigo. Check Deep, reduced motion and mute. Close back to the same place and apple, without a jump or duplicate.

## 4 · Afro-textured yarn, after Look Closer

**One fresh session.** Use the [Blender workbench, palette and checks](../experiments/player-yarn/README.md). Match [CH-11 page 1](../concept-art/wardrobe/CH-11-collection-r01.png) at the same angle and size. Full Afro first, then two gathered Afro puffs. Compare their tight curls with the [roped buns on page 2](../concept-art/wardrobe/CH-11-collection-r01-page-2.png). Try natural black and dark brown on Deep first. Keep all shared locks.

- **Fit off game first.** In a working copy of the CH-10 rig, replace only the yarn for the new variants. The existing yarn completes the head. Use the closed fitting guide to finish the underlying scalp, preserve the original face, ears and neck, then bind roots to Head. See `experiments/resident-rigs/player_colours.py:12–16` and `experiments/player-yarn/yarn.py` (`root`, `make`). Leave the buns intact on their own player. Never ship the guide.
- **After visual proof**, add independent style and dye choices under You in `core/tryout.js:32–93`, alongside job 1’s skin. Default to the existing buns and original dye. In `app/main.js:129–137,331–338` select only the chosen geometry before loading. Keep job 1’s RGB copy. Check the model against its skin bake and loose wool indices (`render/felt-skin.js:181–182,249–258`) before registering any new payload in `game/build.mjs:62–63`. Preserve offline fallback and personal saves.
- **Checks** — run the kit tests and extend `you` and `tryout` for independent choices, fallbacks and the selected files. Run `felt-yarn`, `felt-skin`, `prepare-player`, `lens` and `voice`. Check the seven clips, especially behind the ears and above the collar.
- **Serena’s iPhone** — turn each style in Look Closer. Check the silhouette walking away, close-up loops, visible roots and separation from Deep skin in noon, dusk and night light. No floating, grey haze, flashing edges or old bun fibres. Compare frame rate and memory with the original buns on the same route. Final fit, dye, phone performance and acceptance are **unconfirmed**. Stop after the two proofs.

**Paste to start job 3, once Serena has accepted job 2**

> Repository: sonomaserena/where-stars-hatch. I've accepted the hands closing around an apple (Phase 2.3, Job 2) on my iPhone. Build Phase 2.3, JOB 3 ONLY: the player's own Look Closer page.
>
> Read current main AGENTS.md first and follow its startup requirements. Then read design/handoff-player.md: the shared locks and Job 3. Record my acceptance of Job 2 in the build plan, handoff and D-161.
>
> Important:
> - Match the CH-10 turnaround all the way round, and the CH-10 expressions sheet when I tap.
> - Follow the handoff's approach: tap or hold the player to open it, reuse the existing Look Closer stage, and show appearance only. Never show birth data, charts, saved names, stats or edit controls.
> - Closing returns the player to the same place, size and pose, still holding whatever they held.
> - Keep Job 1's skins, Job 2's hands and the apple's place in the palm.
> - Add the player's own Start to the Test room.
> - Preserve all approved material, lighting and fabric numbers.
> - Meshy and ElevenLabs are available whenever genuinely useful. Avoid unnecessary spending, and carry this wording into the next prompt instead of a blanket no-spending rule.
> - Do not begin Job 4. Leave experiments/player-yarn/ alone.
>
> USAGE CONSERVATION: Keep this session small. Use the existing handoff instead of repeating research. Read only the functions and sections it names; some line numbers have moved by a few lines. Run focused tests, one browser pass, no full regression suites, no unnecessary screenshots, no repeated explanations, no subagents.
>
> Complete, validate and push the work following repository instructions, and confirm the private page has deployed. Update the build plan and handoff with actual progress. Leave founder acceptance pending until I confirm it.
>
> At completion, give me: 1. A short summary of what changed. 2. Exactly what to test on my iPhone. 3. Anything still unresolved. 4. A concise, self-contained, copy-and-paste prompt for a NEW Claude Code session to complete Job 4 (the Full Afro and Afro puffs in yarn) after my acceptance. Include these same usage-conservation and next-session handoff instructions in that prompt, and tell it to end the same way, by preparing the prompt for whatever the build plan puts next.
>
> Do not continue into the next job in this chat.
