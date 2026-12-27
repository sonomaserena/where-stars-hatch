# Reserved clearings — site survey (D-129)

**Historical survey.** The [new fit and walk audit](lot-fit.md) supersedes the Bakery position, affected gaps and travel estimates below. Use the [current placement table](lot-resident-placement.md) for implementation.

Surveyed by Pilcrow (Muse), 2026-12-26, from `game/src/core/world.js` (`SITES`, `PLACES`, `RADIUS = 15`) and `game/src/core/math.js` (`fromLatLon`). All distances are arc metres on the planet surface. Doll is 1.7 m; walk speed 1.01 m/s, jog 2.0 m/s. Moon Garden diameter 4.3 m and cottage plot diameter 11.8 m (`cottageLot.js` EDGE 5.9) are the scale references.

## Verdict

Nothing overlaps and nothing is cramped. The tightest edge-to-edge gap between any two reserved clearings is 5.7 m — more than a whole Moon Garden between them. The D-129 plan fits with real breathing room; no site needs moving before its build round.

## The lots

| Site | Radius | Diameter | Area | Nearest built place (centre) | Gap to cottage plot edge |
|---|---|---|---|---|---|
| Far Meadow | 5.0 m | 10.0 m | 79 m² | orchard 15.7 m | 26.3 m |
| Lanternwood | 4.6 m | 9.2 m | 66 m² | hill 15.1 m | 27.9 m |
| Whispering Grove | 4.4 m | 8.8 m | 61 m² | hill 14.9 m | 16.8 m |
| Bakery | 3.8 m | 7.6 m | 45 m² | dock 12.1 m | 3.7 m |
| Workshop | 3.8 m | 7.6 m | 45 m² | orchard 15.1 m | 18.1 m |
| Moonmirror | 3.6 m | 7.2 m | 41 m² | dock 16.3 m | 20.1 m |
| Railway | 3.6 m | 7.2 m | 41 m² | orchard 15.4 m | 6.9 m |
| Mushroom Hollow | 3.4 m | 6.8 m | 36 m² | cottage 17.6 m | 8.3 m |
| Nettle's Gate | 3.4 m | 6.8 m | 36 m² | cottage 17.3 m | 8.0 m |

## Tightest neighbour gaps (edge to edge)

Workshop–Far Meadow 5.7 m · Workshop–Nettle's Gate 5.7 m · Mushroom Hollow–Nettle's Gate 5.8 m · Lanternwood–Whispering Grove 5.8 m · Bakery–Mushroom Hollow 6.1 m · Bakery–Whispering Grove 6.2 m · Whispering Grove–Mushroom Hollow 6.3 m · Moonmirror–Railway 6.5 m. All other pairs are wider.

## Bakery note

The bakery is the one site that will feel near anything: 13.4 m centre-to-centre from the cottage, 3.7 m between cottage plot edge and bakery clearing edge — about 13 s walking or 7 s jogging, centre to centre. A neighbour just down the path, not a journey. Serena noted 2026-12-26 that the Moon Garden already feels a little close to the cottage and decided against moving it; keep that in mind before crowding the bakery side further.

## How to use this

- Clearings are already kept open in game: `inClearing()` in `world.js` excludes trees (with 0.6 m margin) and bushes from every `SITES` circle. No clearing work is needed before a build.
- Before building or graduating any site, re-run this survey against the then-current `SITES`/`PLACES` values rather than trusting this snapshot, and check the build's footprint plus walking apron against the lot diameter above.
- Gemini's briefs stay visual/sheet-level; coordinates, clearance and counts come from this survey role (Switchboard, 2026-12-26).
