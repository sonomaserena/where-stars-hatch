# Handoff: speed on Serena's iPhone

December 27, 2026. For a fresh session, Claude Code or Codex. Serena has reopened speed work (build plan 8.8).

## The job

Get the garden and the cottage to at least 30 pictures a second on Serena's iPhone, without spoiling the look. Everything is in `main`.

## Where it stands

One phone run, D-152. iOS 18.7, 375 × 547 at 2×, build game-c47db955d0, autumn, already drawing at 85%.

| Place | Pictures a second | Typical picture |
| --- | --- | --- |
| Garden | 25.7 | 38 ms |
| Cottage, two visits | 20.1, 22.7 | 45, 44 ms |
| Planet | 59.4 | 17 ms |

- **Garden:** leaving out the people saved 8 and 11 ms. No other garden reading agreed with itself between passes.
- **Cottage:** leaving out the walls and roof saved 12 and 11.5 ms, and drawing half as fine saved 13.5 and 11.5. That suggests the cost there is in the pixels.
- **Loading:** the longest stop was 3.3 s, 15 s in, as the Moon Garden, the cottage's rooms and the Gardener arrived.
- **Not measured:** anywhere beside the Gardener or Juniper. The timed test never goes there.
- The restarts are fixed (D-152). Don't bring back second copies of pictures and shapes.

## Step 1 on main, December 27, 2026

Private build game-ac96197947, main 991ccc05. Deployment 52104407785 passed the private gate and the deployed tag matched. Focused skin and timing tests, hosted build and change check passed. Chromium at the dock counted 252,950 player triangles, zero looking away with the player still enabled. The player layer restored after omission. This checks drawing only. Resume in a fresh session with Serena’s results.

Measured before editing at 3e7a935a. Triangles in each source GLB and its replacement skin, respectively (not additive or phone timings): player 249,342 / 5,746, Mrs. Birdsong 301,957 / 8,580, Angler 335,877 / 7,292, Gardener 311,341 / 15,147, Juniper 312,152 / 27,358. Each adds up to 90,000 fine wool triangles. Distance already thins these fibres to as little as 14%. Clothing and loose wool can still draw at full detail. Outside Planet the distance cutoffs are 9 for Birdsong and Angler, 13 for Gardener and 11 for Juniper. Warm-up temporarily overrides hiding.

Skin and fine wool bypassed camera checks even behind the camera. Both now skip drawing only when a padded box around all posed skin and fibres misses the view. No changes to hair, look settings, hats or shadows. No visible simplifications approved.

The same two-minute test uses the scenery comparison slots for individual people. At the garden stop it lists loaded people and submitted triangles (off means disabled), then times each enabled person's camera layer twice. This includes the layer's alpha pass and excludes shadow and animation costs. The old combined people reading includes other layers too. No new stops. Wait for Serena's pasted results and edge-of-screen check before drawing conclusions. No phone result yet.

## Order

1. **People in the garden.** Find out what each one costs, and whether anybody out of sight or far away is still being drawn or shaded in full. Loose fibres and fuzz go first, never hair.
2. **The cottage's walls and roof,** seen from inside.
3. **The long stop while loading.**
4. Add stops beside the Gardener and Juniper to the timed test.

Do one, then stop for Serena's phone. Only her phone can give a frame rate: cloud Chromium draws in software. Batch the changes for each phone run.

## Rules that matter here

- Savings nobody can see can go straight in. If anything could look different, show Serena before and after at the same angle and size first.
- Don't change the look numbers in `felt-yarn.js`, `felt-skin.js` or `fiber_pass.py`, and never reshape hair (D-075).
- Pushing `game/**` publishes to her private game. Check that the tag `deployed` is an ancestor first. Put `[skip ci]` on changes to notes only.
- Never call a frame rate fixed from a desktop reading.

## Where to look

- `game/src/app/main.js`: `startTest` (the timed test) and `showResults`
- `game/src/render/playcanvas.js`: `without` (leaves one thing out), `loadResident`, `fine`
- `game/src/render/felt-yarn.js` and `felt-skin.js`: how people are drawn. `game/src/look/cottageHouse.js` and `game/src/render/cottage.js`: the cottage
- `game/src/core/pace.js`: when the picture softens. `game/src/render/spare.js`: what D-152 lets go of
- Earlier measurements: D-140 in `decisions.md`

## Keep the session small

Everything read stays in the conversation and is sent again with each step, so what comes in matters more than what's written.

- **Never open these whole:** `design/decisions.md` (250 KB), `game/src/app/main.js` (150 KB), and `knowledge.json` and `Review.html` in `knowledge/snapshot/` (over 1 MB each). Find the heading or function, then read only those lines.
- **Cut long lines.** Many lines of code run to hundreds of characters. End searches with `| cut -c1-200 | head -30`.
- **Send noisy output to a file** and print only the result: builds, tests, browser logs. For tests, pass or fail and the failures.
- **Pictures are dear.** Take one browser pass per finished change, at 1× unless Serena will see it. Look at one or two pictures, not every one.
- **Don't reread** what's already in the conversation, and don't use subagents unless Serena asks.
- **Focused tests while working.** Run `node .claude/hooks/check-changes.mjs` once, before publishing.
- **One job, one session.** When a step is done and Serena has her build, update this file, push, and suggest a fresh session for the next step.
- **Short replies to Serena:** what changed, what to try, what's still open.
