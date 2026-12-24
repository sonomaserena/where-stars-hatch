# The planet from far away: two mock-ups

What [D-122](../../design/decisions.md#d-122--company-for-the-planet-carrying-and-staying-home) might look like on Serena's phone. The status bar and Safari bar are from their own screenshots, and everything between is new.

**Where it stands, December 24, 2026:** Serena sees the vision in them. One change for the real thing: the sky should be a shade quieter behind the house. She doesn't need these redrawn. These are still pictures drawn in Blender. They aren't the game, and speed on a phone is unknown.

| Morning, in spring | Night, in winter |
| --- | --- |
| ![The far-off planet by morning, with Saturn, the Moon and two stars leaning together](morning.jpg) | ![The far-off planet by night, with Jupiter, the Moon and two stars gazing at each other across the sky](night.jpg) |

- **From the garden itself:** the ground, path, cottage, pond, jetty, trees, bushes and the Angler's hat, taken out of the game's code by `export.mjs`. The cottage is a third bigger, and the trees are fewer and smaller.
- **Made for this:** the roof's felt shingles, the telescope, the planets, the Moon and its station, the astronaut, the ship, the two stars, the cloud and the sky.
- **Moved:** the telescope. The real hill is round the back, so it's been brought to the near side.
- **Two made-up pairs,** so there are two skies. The morning pair's stars have a conjunction and the night pair's an opposition.
- **The Moon is full** because it really is that night.
- **Spent:** nothing. No picture generator was used.

## Drawing them again

Needs Blender 4.3, Node, and Python with numpy, scipy and Pillow. `PARTS`, `ART`, `SKY` and `SHOT` stand for your own paths.

```sh
node export.mjs PARTS
blender -b -P scene.py -- PARTS ART.png night 75 40
python3 sky.py night SKY.png
python3 phone.py night SHOT ART.png SKY.png OUT.jpg
```

Use `morning` for the other one. `SHOT` is a 750-pixel-wide phone screenshot.
