# Hearthspeech · second listening pass

[Listen to the 27-second reel](listen.mp3). The reel gives each speaker 1.5 seconds, with 12 dB of common gain for listening alone. Judge the balance inside the Garden.

| Start | In order |
| --- | --- |
| 0:00 | Angler, Mrs. Birdsong, Button, Gardener |
| 0:06 | Cartographer, Mothkeeper, Juniper, Bramble |
| 0:12 | Mallow, Clover, Peregrine, Fern, Nettle, Wisp |
| 0:21 | Fox, bear, bunny, axolotl |

Serena's Garden playtest superseded the first reel approval. See the [revised brief](../../design/hearthspeech-voice-pass.md) and Pilcrow #kl7qki and #qyaf41. The second pass awaits listening on iPhone Safari. In Test room → Hearthspeech, choose Voice and Feeling or Call, then Listen.

The [ElevenLabs flow](https://elevenlabs.io/app/flows/2k7fYorCZAURIHL02prd) holds the original Sound Effects v2 takes. The three cropped mono masters and their prompts and take IDs are in `bases/`. Eleven residents use those masters. Button, Mallow, Wisp and the four animals retain their original files and take IDs.

Edit the profiles in `render.py` and run `python3 assets/hearthspeech/render.py` with NumPy, SciPy and FFmpeg to rebuild the derived clips, reel and manifest. The game embeds only the 18 speaker clips and their gains. Each gain targets the loudest 400 ms at −40 LUFS mono with −2 to +1 dB of character trim, before emotional pitch contours and the master bus. The game keeps the existing stage and dialogue variations.
