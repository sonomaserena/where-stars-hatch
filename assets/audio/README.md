# Recorded sound for the game

Real field recordings, prepared in the private Sound Conservatory and packed into the hosted build by `game/build.mjs`, which checks each file against the SHA-256 below (D-057, D-058). The single-page test build leaves them out for room; the game stays quiet without them.

## hearth-src036-v1.m4a (AUD-012, the hearth)

- **What it is:** an edited field recording of a real wood fire. 55.2 s seamless loop, AAC-LC 192 kbps, 44.1 kHz stereo, 1,524,140 bytes.
- **SHA-256:** `0328cbe690c31e96a9ed9f91e57b7ccdc87a7a5700559f4ac7ec5462da3c5017`
- **Source:** "fire_crackling" by ceich93, Freesound sound 263864, CC0 1.0 (checked December 15, 2026). CC0 asks for no credit; we credit ceich93 as a courtesy.
- **Master:** Version 1, "by the hearth" (`SRC-036-A-by-the-hearth-loop.wav`, SHA-256 `bd85484ab69e64e06ccfa701a5dffbf3316eb6bbdb4f5f0581285165244afb05`), built by the conservatory recipe `workshop/recipes/src036_hearth_loop.py`: 45 Hz high-pass, the sharpest snaps softened, a 2.5 s loop crossfade, −35 LUFS. Chosen by Serena on December 15, 2026.
- **Encoding:** `ffmpeg -i master.wav -c:a aac -b:a 192k -movflags +faststart -map_metadata -1 -fflags +bitexact hearth-src036-v1.m4a`. Band energies stay within ±0.44 dB of the master.
- **In the game:** plays under the goodnight card after "Go in for the night", at gain 1.6, about 5 dB under the night garden music (measured in Chromium). It follows the Sounds switch.

## clock-src061-v2.m4a (AUD-013, the cottage clock)

- **What it is:** an edited field recording of a real small clock ticking in a room. 58 of the clock's own beats (57.998 s) plus a 0.4 s overlap tail, 58.397 s in all, AAC-LC 192 kbps, 48 kHz stereo, 1,435,177 bytes.
- **SHA-256:** `276bf07fd88746127b361831accc85d194b2dc02c0e609a4f236017f300e19c2`
- **Source:** "small clock in room" by Yuval, Freesound sound 211192, CC0 1.0 (checked December 19, 2026). CC0 asks for no credit; we credit Yuval as a courtesy.
- **Master:** Version 2, "a little warmer" (`SRC-061-B-a-little-warmer-loop.wav`, SHA-256 `2260d1d68bbc75a759beb8353c5639b19cf10166450ce6d274e990426a616acb`), built by the conservatory recipe `workshop/recipes/src061_clock_loop.py`: cut in the quiet between ticks so the loop is a whole number of beats, 45 Hz high-pass, treble softened 6 dB above about 4 kHz, −35 LUFS. Chosen by Serena on December 20, 2026.
- **Encoding:** `ffmpeg -i master.wav -c:a aac -b:a 192k -movflags +faststart -map_metadata -1 -fflags +bitexact clock-src061-v2.m4a`. Band energies stay within 0.51 dB of the master. The decoder can add a few milliseconds of padding, so the game loops it at its exact length (`length` in `AMBIENCE`), which keeps the beat even across the seam.
- **In the game:** ticks beside the fire under the goodnight card, at gain 0.5, about 15 dB under the hearth by file RMS. It was first set at 1.1 (8 dB under, the Round 5A balance), which Serena found “pretty loud” on her phone. It follows the Sounds switch.

## far-*.m4a (AUD-020, 022, 023, Planet)

Not field recordings: made with ElevenLabs on December 26, 2026 (D-141), and approved by Serena in the film. The stars and mumbles are `eleven_text_to_sound_v3`. Prompts and rights are in the [sound plan](../../design/audio-spec.md#what-to-ask-elevenlabs-for). [`sounds.py`](../../experiments/planet-roomier/sounds.py) makes these files from the takes beside it, with the distance, the room and the film's levels already in them. Its room is made of random numbers with a fixed seed, but another encoder may give other bytes, so update `game/build.mjs` after running it.

| File | For | What it is |
| --- | --- | --- |
| `far-music-v1.m4a` | AUD-020 | the music. `eleven_music_v2_5`, `9etrQDfredYjTVksqSd9`. First 124 s, mono, 112 kbps. SHA-256 `5034927b1668b62d41cf1590ac1ed2dec61808a458a4e1b1633ae67f0b427b25` |
| `far-star-0-v1.m4a` | AUD-023 | a falling star, left to right. `VmJpryWS4SmkiWgbrrgh`. SHA-256 `6825829562159a8d0c1f148ca707762c13b59a35174b25d10ae68bec75a668ca` |
| `far-star-1-v1.m4a` | AUD-023 | a falling star, right to left. `27oDEtdDQMW1HYscueoO`. SHA-256 `39c4e711099d1dc5dc4ff0b012adaee41ec11212441241b3aeea8d623b4dcf2f` |
| `far-mumble-0-v1.m4a` | AUD-022 | `EjMVvaqWHE3tEI5TWdSP`. SHA-256 `2cc0a9021bbf07cd3cd7c66b8f153fe68aee1543c29d0e6dc81541d94741962f` |
| `far-mumble-1-v1.m4a` | AUD-022 | `npAVEJGjhORyPcd8tbKK`. SHA-256 `8389aad5ab276044789111e58a119e54ded7b3a6f8a7692b81a056a9375459d7` |
| `far-mumble-2-v1.m4a` | AUD-022 | `ZhAjOSuJbWZyWfHxefwS`. SHA-256 `53c4ea42fca756bda74b3e9873a0283f779d23bf891f68e85bf32fbb5b66c996` |

## nest-*.m4a (AUD-026, AUD-027, the Nest)

Not field recordings: original sounds made with ElevenLabs `eleven_text_to_sound_v3` on January 2, 2027, from Serena's included credits (372 in all, no overage). They're what you hear through the wall when Mrs. Birdsong has you in (2.9, D-208). [`sounds.py`](../../experiments/nest-sounds/sounds.py) makes both from the takes, with the small room and the wall already in them. Another encoder may give other bytes, so update `game/build.mjs` after running it. Serena approved both effects in the iPhone Test room on January 2, 2027.

| File | For | What it is |
| --- | --- | --- |
| `nest-kettle-v1.m4a` | AUD-026 | the kettle beginning to simmer. 7.2 s, mono, AAC-LC 64 kbps, 44.1 kHz, 59,347 bytes. SHA-256 `82901e6bf8e06e89fa22465c99a8403144766c2de52cc857eabffd9fa5c7d70c` |
| `nest-spoon-v1.m4a` | AUD-027 | a teaspoon going round a cup. 6.58 s, the same format, 54,002 bytes. SHA-256 `7401cf8e61711d8b8064a8beaaf92a41c4de2b39bdf19c275ed1a12aaf2cf86e` |

- **Takes used.** Bubbles: `Dq4xYGI6PKmWYPBnmLCX`, 9 s, prompt influence 0.6, SHA-256 `3f4f25dc5f21aa6e267959c2b326bd585b5fa8dec7f8a54f320ec44d108b956c`. The rumble under them: `KxDCiOfb9IJQnrQcwz6R`, 12 s, 0.5, SHA-256 `50e56f65106f11fc15e333f549e880741aa2b2d9a9c25b7359dc64bbbe7cf5bf`. Spoon: `mhME9Jt9YGwafF1Wf4rN`, 7 s, 0.5, SHA-256 `0811cfc2838e07ad0561e5a7ad846524a7c2ae53ef0132245a6c68314361b5b5`. All twelve takes are in Serena's ElevenLabs account, flow `uvROqxNT6xhBxImzsorP`.
- **Prompts.** Bubbles: "Water in a small metal kettle starting to simmer, distinct little bubbles popping and ticking against the metal, a few at first then more, faint soft steam hiss, light and crisp, close-mic, no rumble, no whistle". Rumble: "Small enamel stovetop kettle just beginning to simmer, soft low rumble with tiny gentle bubbles slowly gathering, warm and quiet, close-mic in a small cosy kitchen, no whistle, no voices, no music". Spoon: "Teaspoon slowly stirring tea in a ceramic teacup, soft round unhurried circles, light gentle clinks of metal on china, two quiet taps on the rim at the end, close-mic, no voices, no music".
- **Why these.** Chosen by measurement, not by ear. This kettle's bubbles really do gather, two or three a second and then six or more. The others ended in a clank, stopped dead or were all rumble, which a phone can't carry. The spoon has the most even circling, and the lowest ring of the four, so it gets through a wall best.
- **In the game:** `CUES` in `audio.js`, 0.13 and 0.1. Loudest 0.4 s, K-weighted, in the game's own mix: garden music −22 (typically −28), the accepted walking tap −38, her muffled murmur −44, the kettle −44, the spoon −44. They follow the Sounds switch. The single page leaves them out, as it does the Nest.
- **Rights,** read January 2, 2027 in ElevenLabs' [sound effects terms](https://elevenlabs.io/sound-effects-terms) (Exhibit 4, updated December 18, 2026) and [terms of service](https://elevenlabs.io/terms-of-use) (October 9, 2026): a paid plan may use them commercially inside a game, and no credit or revenue limit was found for sound effects. They may not be offered as "isolated audio files or samples" or in a sound library. This repository is public, so the raw takes stay in the account and aren't kept here. Nothing says outright that the rights outlast the subscription, so check before release.

## path-tap-v1.m4a (not used)

**Turned down by Serena on January 2, 2027:** on her iPhone it was too loud, clashed with the music and didn't feel ambient. The game now makes Astral Bloom's own tap instead (AUD-025, `TAP` in `audio.js`), with no file. Kept as a record; neither build carries it.

- **What it is:** one soft wooden note, for the place you've tapped to walk to (D-197). 0.46 s, mono, AAC-LC, 44.1 kHz, 4,843 bytes.
- **SHA-256:** `c417b4ba8f6cbe07e124a0b0d2f2c3c444e77c7cd09590f6dcd99c4d85d7358f`
- **Source:** original, made with ElevenLabs `eleven_text_to_sound_v3` on January 2, 2027 from Serena's included credits. Generation `IrgC7bpGEiPTDgGBnxnU`, 0.8 s, prompt influence 0.5. The take as it came is `path-tap-v1-source.mp3`, SHA-256 `cc6dc173903591214ac06b96a2294b990a7512fec55eae0185683bd3cc9ac5c2`.
- **Prompt:** "A single soft kalimba-like wooden tock, one small wood block touched with a felt mallet, mid-high pitch, with a tiny sparkling celesta overtone that fades within half a second. Clean studio close-up, game interface sound, one hit at the very start, then silence."
- **Why this one:** chosen from eight takes by measurement, not by ear. It's an A, a note of the garden's own scale, starts cleanest of its four, and has nothing under 200 Hz for a phone to lose. Serena's ear decides.
- **Encoding:** `ffmpeg -i path-tap-v1-source.mp3 -af "atrim=start=0.009,asetpts=PTS-STARTPTS,afade=t=in:d=0.002,atrim=0:0.46,afade=t=out:st=0.22:d=0.24:curve=qsin,volume=0.5dB" -ac 1 -ar 44100 -c:a aac -b:a 64k -movflags +faststart -map_metadata -1 -fflags +bitexact -flags:a +bitexact path-tap-v1.m4a`
- **When it was in the game:** gain 0.3.
