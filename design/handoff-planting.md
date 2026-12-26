# Handoff: the player's new body, then planting

December 26, 2026. Delete this page when the planting is accepted.

## Start here

- **The work is on `claude/keen-knuth-mhsfs7`, not in main.** The live game is `0f88ca52` from that branch. Main is still `5919901a` (the Gardener). Start from the branch, or merge it into yours first. A build without `0f88ca52` in its history won't deploy.
- **A push that touches `game/**` or `assets/residents/**` puts the game live.** Put `[skip ci]` in the head commit message until Serena says yes to that deploy. Her yes on December 26 covered the new body in the Test room only.
- Read [D-148](decisions.md#d-148--the-player-gets-a-new-body), then build plan rows 2.3 and 6.4. The next decision number is D-149.

## Done

- **The Gardener** is in main and live. Serena hasn't yet said how they feel in play, or read the frame rate on her iPhone (add `?fps` to the address, or `&fps` if it already has a `?`).
- **The player's new body** is live in the Test room: You, "Your body". It weighs 249,342 triangles by `weigh.py`. Her own garden keeps the old doll until she says to switch.

## Left on the body

- Serena's word on the look, and on speed on her phone.
- Her word to switch. Before players get it: the other seven skin tones and a Look Closer page.
- A real grip. The hands have `Fingers`, `Thumb` and `Grip` bones, and no clip closes them round anything. The apple rests against the hand.
- Afro-textured hair waits for a session of its own, only when she asks. Don't carry over the old attempt.
- Separate clothes were never her rule. Don't bring it back.

Files: `assets/player/`, `experiments/felt-player/` (`finish.sh` rebuilds the surface), `experiments/resident-rigs/player*.py`, `game/src/core/you.js`.

## Next: planting (6.4). Nothing in the game is built

**What the design says** ([game design](game-design.md), the Moon Garden): a flower opens in the colour of the sign the Moon was in the day it was planted, and keeps it. When the Moon crosses either person's birth Moon, a planting gives a double bloom. Growth takes a little real time. Nothing dies or wilts. No glyphs, twelve plots, "no planting limit". Art: `concept-art` LM-01, supplement page 3. The Gardener's lines are in `narrative/Volume-II-Wider-Community.md`, section 1. They never plant or move the player's flowers, and never press anyone about visiting.

**The kneel is made for the new body only.** `KneelDown` (1.5 s, also played backwards to get up) and `Plant` (2.4 s loop) are in the model. The numbers the hands need are in its extras, `plants: {from, step, hand}`. The player kneels 1.92 m from the garden's middle, on the stones, taken as .30 m high. The real stones run from .21 to .36, so the height has to be fitted plot by plot. `SPOTS.kneel` in `moonGarden.js` is still on the grass at 2.43 m. The game has to slide and lift the player on to the stones during `KneelDown`, as `stepPerch` does for sitting. None of this has been seen at the real garden. The old doll has no kneel, so planting in Serena's own garden needs her switch, or a simple stand-in.

**Where the code is**

- `game/src/core/moonGarden.js`: `DYES`, `dyeOf(moonSign)`, `STAGES` 1 to 5, `PLOTS`, `growing(choices)`, `SPOTS`. `render/moon-garden.js`: `grow`, `settle`, `openBud`, `sway`.
- `game/src/look/moonGarden.js`: `grow()` uses a fixed `PLOTS[i].color`, so it needs a colour for each plot. Petals are batched 20 to a dye, and twelve double flowers in one dye would need 120.
- `core/chart.js`: `signOf`, `separation`, and the private `longitudes(date)`. Birth Moons are `garden.charts.a.lon.moon` and `.b`.
- `core/game.js`: `sitInGarden`, `climbUp`, `stepPerch`, `targets`, `tap`, `action`, `act`, `setPlayerClip`. `core/save.js`: `newGarden`, `validate`, `migrate`. `core/tryout.js` for the Test room.
- `game/test/moon-garden.test.js`: "a real garden has bare soil" and "a flower can't change its colour" will need changing on purpose.

**Leanings, not decided with Serena**

- One planting per real day. Stages at about 20, 44 and 68 hours.
- Save only `{at, sign, plot}` and work out the double when it's drawn. A saved "double" would give away a birth Moon, and birth data stays on the device.
- A double when the Moon is within about 7° of a birth Moon.
- The caption names the sign and the colour, so colour is never the only clue.
- Twelve plants first. Tell her plainly how that sits with "no planting limit".

**Finish with** the Test room choices in the same change, pictures beside LM-01, the kneel looked at from the side at several plots, the build plan and a decision entry. Ask before it goes live.

## Not part of this

Juniper comes after planting, when Serena says so.
