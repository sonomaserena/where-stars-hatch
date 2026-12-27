# Hearthspeech · third listening pass

[Listen to the 27-second reel](listen.mp3). The reel gives each speaker 1.5 seconds, with 12 dB of common gain for listening alone. Judge the balance inside the Garden.

| Start | In order |
| --- | --- |
| 0:00 | Angler, Mrs. Birdsong, Button, Gardener |
| 0:06 | Cartographer, Mothkeeper, Juniper, Bramble |
| 0:12 | Mallow, Clover, Peregrine, Fern, Nettle, Wisp |
| 0:21 | Fox, bear, bunny, axolotl |

Serena's Garden playtest superseded the first reel approval. See the [revised brief](../../design/hearthspeech-voice-pass.md) and Pilcrow #r2mwlh. Serena confirmed that pass three works for her and approved deployment. The private Garden was already running this mix at `ed60971f` (build `game-fdb7ee9f00`). In Test room → Hearthspeech, choose Voice and Feeling or Call, then Listen.

The [ElevenLabs flow](https://elevenlabs.io/app/flows/2k7fYorCZAURIHL02prd) holds the original Sound Effects v2 takes. The three cropped mono masters and their prompts and take IDs are in `bases/`. Twelve residents use those masters. Button, Wisp and the four animals retain their original files and take IDs.

Mallow starts at 12 seconds and Clover at 13.5. Mallow uses the feminine base with a slower tempo, a 1.7-semitone lift over Clover and a softer attack. The Angler and Peregrine have small pitch and timing changes after screening for animal-like sounds. After the third pass proved too quiet, the game adds 3 dB to all normalized calls and another 2 dB to the Angler. The reel retains the previous balance. Check the updated mix in the Garden.

Edit the profiles in `render.py` and run `python3 assets/hearthspeech/render.py` with NumPy, SciPy and FFmpeg to rebuild the derived clips, reel and manifest. The game embeds only the 18 speaker clips and their gains. Each gain targets the loudest 400 ms at −46 LUFS mono with −2 to +1 dB of character trim, before emotional pitch contours and the master bus. The game keeps the existing stage and dialogue variations.

For pass three, a YAMNet screen ranked no animal class first across 588 simulated readings (12 residents × raw plus six contours × seven pitch offsets from −0.5 to +0.5 semitones). The screen used the first 975 ms of each 16 kHz mono reading, padded for shorter sounds. Short mumbles are ambiguous. This check cannot establish how a listener will hear them.
