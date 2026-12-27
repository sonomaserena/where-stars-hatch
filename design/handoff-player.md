# 2.3 · The player

One job per Claude Code session, in order. Rechecked [main at a1f3451bbb3479bfdaac7c9855834d6fa1c04250](https://github.com/sonomaserena/where-stars-hatch/tree/a1f3451bbb3479bfdaac7c9855834d6fa1c04250) (27 December 2026). Source lines use that revision, so job 1 has moved some of them by a few lines. Job 4 follows [D-159](decisions.md#d-159--yarn-coils-for-the-player). Code paths start at `game/src/`, sheets at `concept-art/wardrobe/`. Recheck symbols on current main.

[Build plan L81](build-plan.md#L81) is **Partly built**. Serena confirmed this body in her private garden. [D-148](decisions.md#L1492)’s switch instructions and the planting handoff’s Test room instructions are stale. [D-151](decisions.md#L1534) removed both selectors. Web loads the resident player, offline keeps the bundled doll (`core/you.js:12`, `useNewBody`). Keep that split. Start with [Make a resident](../asset-foundry/make-a-resident/SKILL.md), [the player](../asset-foundry/make-a-resident/references/the-player.md) and [felt and yarn](../asset-foundry/felt-yarn-character/SKILL.md).

**Locks for all four jobs** — compare at the same angle and size. Keep the [fabric bake and glow tables](../asset-foundry/felt-yarn-character/references/numbers.md) intact.

- `render/felt-yarn.js:18–36` — bump/AO/sheen gloss for felt 1.8/1.5/.35, yarn .68/.7/.43. Gloss .12, metalness 0, fuzz glow 1.15, grain 5.32. Back light [1,.88,.76] at .75. Keep `core/you.js:3–7` size 1.7/1.9, knit glow [.60,.43,.47], hollow [.50,.34,.41], garden dye [1.06,1,.9].
- `render/felt-skin.js:13–19,125–126,186–191,206` — K .42, 15,000 fibres, deep factor min(1,luminance/.70), dusk dim/warm 1.35/.75, lamplit [1.05,.99,.95]. Keep sewn eyes, thread and fibre rules.
- `render/playcanvas.js:255–263` — SOFT day [1,.92,.85] intensity .5 height −.35, night [1,.84,.68] .75/+.35. Keep the existing fade. Stage L168–175 key/fill/ambient by day .75/.6/[.8,.78,.76], night .68/.55/[.6,.61,.72].

**Each session** — follow current AGENTS.md and governance/making-art.md. Run `node .claude/hooks/check-changes.mjs` once from root. For named tests it misses, use `cd game` then `node --test test/NAME.test.js` with the missing files. Update row 2.3 with that job. All new iPhone outcomes below are unconfirmed until Serena reports back. Meshy and ElevenLabs are there whenever they genuinely help, within the allowances already approved in [Making and changing art](../governance/making-art.md). Avoid spending that isn't needed (Serena, December 27, 2026).

## 1 · Seven more tones: built, waiting for Serena's phone check

Built December 27, 2026 ([D-160](decisions.md#d-160--eight-skins-from-one-file)). **Not accepted until she says so.** [All eight in the studio](../experiments/felt-player/eight-skins.jpg), against [CH-10](../concept-art/wardrobe/CH-10-player-base-and-skin-tones.png).

- `SKINS` and `toneOf` in `core/you.js` hold the eight tones. `redye` in `render/felt-skin.js` changes the colour in a copy of the one skin file. The newBody callback in `app/main.js` calls it before `loadResident`. Very light passes through untouched.
- **Test room → You → Your skin.** Very light is first and the fallback. "Surprise me", the pretend garden's record and real saves never touch it. The offline doll ignores it.
- **Measured:** every studio forehead within 1 level per channel of its swatch, redyed from the shipped file. In the hosted build at the dock, Deep at noon, late afternoon, sunset, dusk and night, and Very light at noon and night: no errors, one skin download. Not checked in the garden: the six tones between, movement, and a real phone.
- **Seen, not changed:** the brows come from the model's own yarn and look ginger on Deep. The sheet's are dark brown. Hair dye is job 4, so settle the brows with it unless she asks sooner.

## 2 · Close around an apple and let go

**Match** [CH-10-identity-turnaround-r01.png](../concept-art/wardrobe/CH-10-identity-turnaround-r01.png), especially Reach and the round hand at the cuff. Exact grip angles are **unconfirmed**. Keep the shared locks and job 1 dye.

- In `experiments/resident-rigs/`, `player.json:13–15` gives both hands Fingers, Thumb and an unweighted Grip marker. Verified in `assets/residents/player.glb`. Use `move.py:61–78` (`reach/hold`, mirrored hand-local 88° curl and 38° thumb at full grip) to derive poses beside `APPLE` in `core/you.js:8–9`. Study `juniper_moves.py:14–18` for graded curl. Juniper has individual fingers.
- Keep `core/props.js:173–182` CARRY and `app/main.js:338–342` Hand.R attachment with YOU.APPLE offset. Despite main L710’s comment, only the right arm holds this apple. Moving it to Grip.R would require a new offset. In `draw` (main L702–712), after play/live, blend **from a fixed open pose** to grip with eased P.carry. Reuse `render/playcanvas.js:214–220` puppet.hold with the computed pose at full weight. Write the open endpoint on release. Repeated blending from current rotation sticks because only KneelDown and Plant key these joints. Preserve those clips (`player_moves.py:17–31`) and gate on the loaded new body.
- **Test room** — add You → Hands (normal, open, hold apple, repeat grip/release) in `core/tryout.js:32–93`. Drive `drawOrchard` (main L448–461) and draw from one override. Normal follows `core/game.js:1881` buildFrame’s frame.player.holding. Leave orchard state alone.

**Tests** — extend and run `you` for both sides, repeated release and frame-rate independence, `tryout` for defaults, `orchard` for pickup (L60–82) and give/release (L46–55, game L792,834–836). Measure held contact within .02 throughout per [bones and movements](../asset-foundry/make-a-resident/references/bones-and-movements.md).

**Serena’s iPhone** — pick up an autumn windfall, walk, jog, give it away, repeat. Thumb meets fingers around the fruit. No floating, piercing, cuff gap or stuck fist. Kneel and pat still work.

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

**Paste to start job 2, once Serena has accepted job 1**

> Repository: sonomaserena/where-stars-hatch. I've accepted the eight skin tones (2.3, job 1) on my iPhone. Read current main AGENTS.md, then design/handoff-player.md: the shared locks and job 2 only. Record my acceptance of job 1, then build only job 2: the player's hands close around an apple and let go. Keep the locks and job 1's skins. Meshy and ElevenLabs are available whenever genuinely useful, within existing approved allowances. Avoid unnecessary spending. Don't begin jobs 3 or 4, and leave experiments/player-yarn/ alone.
>
> Keep the session small. Use the handoff instead of repeating research, read only the functions it names, run focused tests, make one browser pass, no subagents. Validate and push following the repository instructions. Update the build plan and handoff, and leave acceptance pending until I confirm.
>
> At the end give me a short summary, exactly what to test on my iPhone, anything unresolved, and a self-contained prompt for a new Claude Code session to do job 3 after my acceptance. Put these same usage and handoff instructions in that prompt. Stop before job 3.
