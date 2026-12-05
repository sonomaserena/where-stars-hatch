# Engine comparison closeout (P3-04)

**Closed:** December 5, 2026. **Outcome:** the founder chose PlayCanvas for the next prototype stage, with Babylon.js as the fallback ([D-011](../../../design/decisions.md)).

## What was compared

The same doll on the same small, fully walkable planet, built twice from one shared harness, once in PlayCanvas 2.24.2 and once in Babylon.js 9.38.0. The founder ran it as a single private page on their iPhone, in the Claude app. The two builds share the scene, lights, camera, controls, timed test and results card. Only the engine adapters differ.

## Results on the founder's iPhone

| Round | What changed | PlayCanvas | Babylon.js |
| --- | --- | --- | --- |
| [P3-04A](P3-04A-planet-doll.md) | one doll, three runs | 51.5–54.1 fps, 0.1% slow frames | 39.8–47.1 fps, 0.4–4.9% slow |
| [P3-04C](P3-04C-busy-planet.md) | Busy planet: three dolls, twice the trees (716k triangles) | 39.4 fps, 3.5% slow, worst 82 ms | 35.1 fps, 13.0% slow, worst 142 ms |
| [P3-04B](P3-04B-jog.md) | one doll, now jogging | 48.2 fps, 0.1% slow, worst 62 ms | 37.2 fps, 6.1% slow, one 990 ms frame |
| [P3-04D](P3-04D-slimmer-doll.md) | Busy planet with the half-weight doll (435k triangles) | 55.9 fps, 0.0% slow, worst 24 ms | 47.4 fps, 0.1% slow, worst 56 ms |

Babylon.js prepared the doll faster in every round (for example 484 ms against 1,623 ms in P3-04D). Neither engine reported an error in any run.

## What the founder saw and felt

Both engines looked and felt smooth one doll at a time. With the crowd, the founder found walking easier in Babylon.js. That turned out to be a shared pace defect, since fixed, not an engine difference. Nothing stuttered, popped or reloaded. The jog's pace felt about right, its feet looked planted, and the slimmer doll looked no different from the full one. The phone got warm, which the founder says it usually does.

## What it shows

- **Measured:** PlayCanvas had the steadier frame times in every round, and Babylon.js the faster doll preparation.
- **Inferred:** the doll's weight, not the engine, was what held three dolls well under 60 fps. Halving it lifted both engines to smooth play.
- **Observed by the founder:** no visible difference between the engines' rendering of the doll that mattered to them.

## Limits and gaps

- One phone, with its thermal and battery state uncontrolled. These rankings fit this scene, not a performance budget.
- The slimmer doll's gain is measured across rounds (the doll as now was measured earlier), not within one session.
- Lighting was matched on matte surfaces only. The doll's own material differences were part of what was compared.
- Godot Web passed basic screening earlier but was not in this pair.
- All doll candidates (jog, half-weight) are test assets, not production ones. Production texture budgets stay with issue #7.

## Kept for the next stage

The test page source ([experiments/phase-3/gate-2/planet-doll](../../../experiments/phase-3/gate-2/planet-doll/README.md)), the doll files with their hashes ([assets/doll](../../../assets/doll/README.md)), the jog and slimming scripts, and the private test page (artifact `8315fdc5-e859-4836-b599-aeb4f0ecf52b`). The page's lessons: put the feel questions on the results card and in the announcing message, time free play as well as the scripted test, and ask for every results card.
