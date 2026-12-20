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
