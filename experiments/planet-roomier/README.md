# Planet, roomier and livelier: the trial

Build plan 4.18 and 4.17 (D-142, D-141). **Serena watched the film: "Yes that's perfect." It's in the game now,** so the view itself is `game/src/render/faraway.js`. What's here is how its pictures and sounds were made.

- `page.js` and `film.cjs` film the game's own Planet, one frame at a time.
- `eleven/` holds the ElevenLabs pictures, made from the approved four nights (`gpt-image-2.6-sunburst`). `pack.py` cuts them out. Only thread is drawn in code: gold stitches, sewn twinkles, streaks of light and the astronaut's yarn.
- `sound/` holds the ElevenLabs music (`eleven_music_v2_5`), three mumbles and four falling stars (`eleven_text_to_sound_v3`). The prompts are in the [sound plan](../../design/audio-spec.md). `mix.py` mixed the film. `sounds.py` makes the game's files from them.
- `poses.cjs` photographs the approved astronaut turning head over heels, 24 pictures.
- **ElevenLabs:** 2,122 credits, and 487 more for a seasonal set that isn't used, December 26, 2026, flow `R6hRs6qsLJtQn0PKr5XS`. Generations: props `2oMgiv5EszNqExspZHKJ`, galaxy `fcHiMegrIrfTUsnGKCe3`, wool `jZHqVmq3BLfy3auvJsAg`, music `9etrQDfredYjTVksqSd9`, mumbles `EjMVvaqWHE3tEI5TWdSP` `npAVEJGjhORyPcd8tbKK` `ZhAjOSuJbWZyWfHxefwS`, stars `wndMneGn2HRspp5JmyVM` `VmJpryWS4SmkiWgbrrgh` `27oDEtdDQMW1HYscueoO` `PvelQFNRpC9nhkEhfWl6`.
- **New downloads** come to about 0.5 MB before the sound.

```sh
python3 pack.py            # the pictures; the astronaut's sheet is already made
node film.cjs new.mp4 62                 # from here, after npm ci in game/, with playwright on NODE_PATH
WONDER=shower node film.cjs still 0 12 30      # only those moments
python3 mix.py new.m4a 62; python3 mix.py space.m4a 60 quiet
```

The film's small wonders came every 13.5 seconds. In the game it's 24.
