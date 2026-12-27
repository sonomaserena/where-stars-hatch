# Hearthspeech voice pass — revised plan (supersedes r01 palette)

Serena playtested 2026-12-27 and does not like the 18-voice palette: Mrs. Birdsong sounds like a wild parrot, Gardener too deep, Angler inaudible, others similar issues. Do NOT keep regenerating 18 unique ElevenLabs voices.

## Keep as-is
Keep the four little ones, Button and Wisp unchanged except for the shared volume reduction. Exclude these six from the animal-sound check.

## New approach: few base voices, varied per resident
Generate 3 careful human-ish base voices via ElevenLabs, then vary per resident by processing: pitch, speed, rhythm, softness/attack, reverb, loudness. Tuning a resident = changing numbers, no regeneration. Loudness-normalize all so nobody is inaudible or screeching.

Voice register implies from appearance; residents are NOT gendered in game text/dialogue. Register is voice direction only.

### Feminine base, varied
- Mrs. Birdsong: soft songbird, musical, formal — NOT parrot/screech
- Gardener: pleasant, elderly, warm, slower, softer attack — NOT deep
- Juniper: bright, young, fast, counting cadence
- Clover: gentle, light, chime-soft
- Mallow: sweeter, softer, a little slower and higher than Clover. Use the feminine base. Discard the previous Mallow sound.
- Mothkeeper: breathy, nocturnal, whisper-soft

### Masculine-soft base, varied (not deep/manly)
- Angler: soft low, slow, clear within the softer mix
- Bramble: gruff-warm, woody, short phrases
- Peregrine: clear, far-carrying, wind-bright
- Fern: quiet, shy, apologetic dips
- Nettle: dry, prickly-warm, spare

### Neutral base
- Cartographer: measured, thoughtful, pencil-tap rhythm

## Placement (unchanged)
Existing residents straight into Garden; full set accessible in Test room for residents not in game yet. Serena approves by ear on iPhone.

## Mix (Pilcrow #qyaf41 and #r2mwlh)
Keep voices clearly audible beneath the music and ambience. Normalize at that lower level without changing the backing mix. Lower all 18 voices to quiet background chatter. Keep the six retained recordings intact and apply their level adjustments at playback.

## Garden playback follow-up

Serena reported that the third pass was hard to hear over music, especially the Angler. Lift Hearthspeech 3 dB from pass three, 5 dB total for the Angler. Leave the backing mix and recordings unchanged. On iPhone keep playback active while Voices is on, including when starting with Music off.

**Accepted by Serena in game.** After deployment of `26a30c6f`, Serena confirmed the updated voice levels and independent Music and Voices controls with “Tested in game and works well.”
