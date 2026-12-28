# 2.3 · The player

One job per Claude Code session, in order. Rechecked [main at a1f3451bbb3479bfdaac7c9855834d6fa1c04250](https://github.com/sonomaserena/where-stars-hatch/tree/a1f3451bbb3479bfdaac7c9855834d6fa1c04250) (27 December 2026). Source lines use that revision, so jobs 1 and 2 have moved some of them by a few lines. Job 4 follows [D-159](decisions.md#d-159--yarn-coils-for-the-player). Code paths start at `game/src/`, sheets at `concept-art/wardrobe/`. Recheck symbols on current main.

[Build plan 2.3](build-plan.md#phase-2--the-first-friends) is **Partly built**. Serena confirmed this body in her private garden. [D-148](decisions.md#L1492)’s switch instructions and the planting handoff’s Test room instructions are stale. [D-151](decisions.md#L1534) removed both selectors. Web loads the resident player, offline keeps the bundled doll (`core/you.js:12`, `useNewBody`). Keep that split. Start with [Make a resident](../asset-foundry/make-a-resident/SKILL.md), [the player](../asset-foundry/make-a-resident/references/the-player.md) and [felt and yarn](../asset-foundry/felt-yarn-character/SKILL.md).

**Live Test room (1.11, [D-162](decisions.md#d-162--live-test-room)).** The current phone checklist is Job 3's, Test your own page, in `game/src/core/live-tests.js`. Replace it once she accepts the page. Keep the drawer and live changes working when extending the player. Find functions by name as the lines have moved.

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

## 2 · Close around an apple and let go: accepted

Built December 27, 2026 and accepted by Serena on her iPhone, December 28 ([D-161](decisions.md#d-161--the-hand-closes-round-the-apple)). [The hand in the garden](../experiments/felt-player/hand-and-apple.jpg), against [CH-10](../concept-art/wardrobe/CH-10-identity-turnaround-r01.png).

- `APPLE`, `handPose`, `handTurn`, `closing` and `holdsApple` in `core/you.js`. `draw` in `app/main.js` sets `P.holds` and `P.carry` and writes the right hand. `drawOrchard` shows the apple from `P.holds`. `parts.player.grips` exists only on the new body, so the offline doll is untouched.
- **The apple moved** from the fingertips into the palm, with Serena's yes. Her other locks held: arm pose, apple size, skins, clips and every material number.
- **Test room → You → Your hands:** the evening's own, open and empty, holding an apple, or closing and letting go over and over.
- **Measured on the rigged model:** fingers, thumb and palm all within .018 of the apple's skin, and the apple .044 clear of the sweater through Idle, Walk and Jog. **In the hosted build:** three full closes and releases, each back to exactly open, on Deep. Kneeling and planting still curl the fingers their own 8.8 degrees. No errors. Not checked: a windfall picked up and given away in the browser (the `orchard` tests cover the rules), night light, a real phone.

## 3 · Your own Look Closer page: built, waiting for Serena's phone check

Built December 28, 2026 ([D-165](decisions.md#d-165--your-own-look-closer-page)). **Not accepted until she says so.** [All round, and the six faces](../experiments/felt-player/look-closer.jpg), against the [turnaround](../concept-art/wardrobe/CH-10-identity-turnaround-r01.png) and the [expressions](../concept-art/wardrobe/CH-10-expressions-r01.png).

- `playerStage`, `playerNotes`, `offerYou` and the `player` branches of `openCloser` and `closeCloser` in `app/main.js`. `MOODS` and `partWay` in `core/you.js`, the `p…` faces in `core/acting.js`, the words in `YOU` in `core/content.js`, the two targets in `core/game.js`, and `last` in `pick`, `core/movement.js`.
- **Test room → Where and when → Start → Looking closer at yourself.** It waits for the new body and a lit frame. If the body never comes, you're in the garden.
- **Checked in the hosted build on a phone-sized screen:** Start with the body's file held back six seconds, tap, hold, six faces, all four sides, the hatchling's page afterwards, sitting at the dock, reduced motion with Very light on indigo. Holding an apple, place, size, arm and fingers were identical before and after. No errors. Not checked: the marmalade line on the page, a real phone, pinching by hand.
- **Seen, not changed:** the sheet's surprised mouth is an open ring, and yours is a small filled round. The sheet's celebration has both arms up, and yours is the wave you already had. The worried pause with hands to the chest and the lean have no movement of their own yet. The brows still look ginger on Deep (job 4).
- **For job 4:** the page's Hair line describes the buns. Give each style its own.

## 4 · Afro-textured yarn, after Look Closer

**One fresh session.** Use the [Blender workbench, palette and checks](../experiments/player-yarn/README.md). Match [CH-11 page 1](../concept-art/wardrobe/CH-11-collection-r01.png) at the same angle and size. Full Afro first, then two gathered Afro puffs. Compare their tight curls with the [roped buns on page 2](../concept-art/wardrobe/CH-11-collection-r01-page-2.png). Try natural black and dark brown on Deep first. Keep all shared locks.

- **Fit off game first.** In a working copy of the CH-10 rig, replace only the yarn for the new variants. The existing yarn completes the head. Use the closed fitting guide to finish the underlying scalp, preserve the original face, ears and neck, then bind roots to Head. See `experiments/resident-rigs/player_colours.py:12–16` and `experiments/player-yarn/yarn.py` (`root`, `make`). Leave the buns intact on their own player. Never ship the guide.
- **After visual proof**, add independent style and dye choices under You in `core/tryout.js:32–93`, alongside job 1’s skin. Default to the existing buns and original dye. In `app/main.js:129–137,331–338` select only the chosen geometry before loading. Keep job 1’s RGB copy. Check the model against its skin bake and loose wool indices (`render/felt-skin.js:181–182,249–258`) before registering any new payload in `game/build.mjs:62–63`. Preserve offline fallback and personal saves.
- **Checks** — run the kit tests and extend `you` and `tryout` for independent choices, fallbacks and the selected files. Run `felt-yarn`, `felt-skin`, `prepare-player`, `lens` and `voice`. Check the seven clips, especially behind the ears and above the collar.
- **Serena’s iPhone** — turn each style in Look Closer. Check the silhouette walking away, close-up loops, visible roots and separation from Deep skin in noon, dusk and night light. No floating, grey haze, flashing edges or old bun fibres. Compare frame rate and memory with the original buns on the same route. Final fit, dye, phone performance and acceptance are **unconfirmed**. Stop after the two proofs.

**Paste to start job 4, once Serena has accepted job 3**

> Repository: sonomaserena/where-stars-hatch. I've accepted my own Look Closer page (Phase 2.3, Job 3) on my iPhone. Build Phase 2.3, JOB 4 ONLY: the Full Afro, then the Afro puffs, in yarn.
>
> Read current main AGENTS.md first and follow its startup requirements. Then read design/handoff-player.md: the shared locks and Job 4. Read governance/making-art.md and experiments/player-yarn/README.md before touching the hair. Record my acceptance of Job 3 in the build plan, handoff and D-165.
>
> Important:
> - Match CH-11 page 1 at the same angle and size. Full Afro first, then two gathered Afro puffs. Compare the tight curls with the roped buns on page 2.
> - Try natural black and dark brown on Deep first. The hair must stay clearly separate from Deep skin.
> - Fit the hair outside the game first, and show it beside the sheet. Bring it into the game only once it matches.
> - Then add hair style and hair colour as separate choices under You in the Test room, next to my skin. The buns and their colour stay the default. Load only the hair being worn.
> - Settle the brows with the hair colour. They look ginger on Deep, and the sheet's are dark brown.
> - Give each style its own Hair line on my Look Closer page, and replace the phone checklist in game/src/core/live-tests.js.
> - Keep Job 1's skins, Job 2's hands, the apple's place in the palm, and Job 3's page and faces. Leave the buns intact.
> - Preserve all approved material, lighting and fabric numbers, my personal saves and the offline doll.
> - Meshy and ElevenLabs are available whenever genuinely useful. Avoid unnecessary spending, and carry this wording into the next prompt instead of a blanket no-spending rule.
> - Stop after these two styles. The other ten are 2.18.
>
> USAGE CONSERVATION: Keep this session small. Use the existing handoff instead of repeating research. Read only the functions and sections it names; some line numbers have moved, so find functions by name. Run focused tests, one browser pass, no full regression suites, no unnecessary screenshots, no repeated explanations, no subagents.
>
> Complete, validate and push the work following repository instructions, and confirm the private page has deployed. Update the build plan and handoff with actual progress. Leave founder acceptance pending until I confirm it.
>
> At completion, give me: 1. A short summary of what changed. 2. Exactly what to test on my iPhone. 3. Anything still unresolved. 4. A concise, self-contained, copy-and-paste prompt for a NEW Claude Code session to do whatever the build plan puts next, after my acceptance. Include these same usage-conservation and next-session handoff instructions in that prompt, and tell it to end the same way, by preparing the prompt for whatever comes after that.
>
> Do not continue into the next job in this chat.
