# The Sound of Little Stars
## Musical identity and environmental audio (D-032)

Founder-approved December 10, 2026. Supersedes the earlier undecided opening composition in D-009/D-021 and the audio direction of D-031 only. The six approved Where Wonder Sleeps plans and remaining 04B/04C/05 steps are unchanged; the founder separately released the temporary artwork hold on December 10, 2026. No audio creation, runtime change or spending is authorized by this documentation update.

## Three themes

| ID | Working title | Use and production requirement |
| --- | --- | --- |
| AUD-001 | Where Wonder Sleeps | Restore the exact original Astral Bloom C-major music-box lullaby, 64 BPM, melody, durations, bass, partials, pauses and gentle envelope. Continuous across title, optional intro, both birth pages, confirmation and full-chart modal during onboarding. Carry into Meeting of Two Stars and hatching with a gentle compatible emotional variation, retaining existing hatching cues. |
| AUD-002 | The Little Universe | Preserve the current Where Stars Hatch garden music: ambient pads and scattered plucks, day/night and indoor treatment. No replacement with the old garden score. Normal walking, cottage, books, map, Our Chart, Starpost, dialogue and ordinary overlays keep it continuous. The one exception is [the planet from far away](#the-planet-from-far-away-its-own-music-and-space-underneath-d-141). It plays a slower version of this tune now, and gets music of its own under D-141. |
| AUD-003 | Little Portraits | New original intimate instrumental composition shared by first player-character design, Look Closer (companion, resident, player) and dedicated appearance customization. Soft felt-piano, delicate harp/plucks and warm sustained accompaniment; a subtle reference to the opening melody may be explored. No other routine theme changes. Preserve actual onboarding order and event cues; the music state follows the screen rather than reordering hatching/character creation. |

Source evidence: [Astral Bloom world.js](https://github.com/sonomaserena/astral-bloom/blob/main/prototype/world/world.js#L2710-L2743), blob eff64facdc18f0c8388b83d5b0f1785018df83de (retrieved December 10, 2026). LULLABY, LULL_BASS, MIDI, musicBox, tone, pad and musicTick define the original. Recover from the actual source; preserve the C melody, 64 BPM and two-beat loop pause. Verify original sound against founder listening, not just note names. Current [audio.js](../game/src/platform/audio.js) at 740b05e289b703e209af6b9974cf0aaebf7a8475 instead has an eight-bar D-major LULLABY with BEAT=0.72; preserve its garden generator (CHORDS, PENT, night treatment) and existing SFX/voices. The historical composition is project-original per D-009; verify any new samples or instruments' rights. No new recording or playback tested here. No mandatory reuse of obsolete code architecture.

## The planet from far away: its own music, and space underneath (D-141)

Serena, December 26, 2026. Planned, not built. This replaces the slowed-down garden tune behind the **Planet** button.

**What it should feel like.** The clouds part and somebody has opened a picture book about the night sky. A harp turns the pages, a celesta puts out a star here and there, and there's a lot of dark between the notes. Under it, space is breathing. Somewhere off by the Moon an astronaut is muttering happily about the washing. Turn the music off and all of that is still there, and you could fall asleep to it.

**The test:** with the music off, it should sound finished, never as if something has stopped working.

### What you hear

| Layer | What it is | How it's made | Switch |
| --- | --- | --- | --- |
| The music, AUD-020 | A piece of its own: harp, celesta, soft strings and airy pads, about 56 beats a minute, no drums. D major, so it meets the garden's music kindly on the way down. It joins two sounds Serena loved in the [Sonic Atlas](founder-sonic-atlas.md), Celestial Observatory and Enchanted Storybook | ElevenLabs Music | Music |
| Space, AUD-021 | Soft brown noise that swells and settles about every twelve seconds, never quite the same twice. An iPhone's speaker loses the lowest part, so it needs some body around 250 to 500 Hz to be heard without headphones | In code. No download and no loop to notice | Sounds |
| The astronaut, AUD-022 | Contented mumbling through a tiny station radio, a few seconds at a time, then 25 to 60 seconds of nothing. No words you could make out in any language, no beeps and no pretend static. Quiet enough that you wonder whether you heard it | Four or five short ElevenLabs takes, made small and far off in code | Voices |
| Shooting stars, AUD-023 | A long, soft, falling shimmer that crosses the way the stitched star does on screen (D-142), and only when there's one to see. No whoosh, no bang, no bright start. On comet nights one goes with the comet | Three ElevenLabs takes | Sounds |
| The sleeping planet | The snore that's already there, a little further back | In code, as now | Sounds |

- **Only one small thing at a time.** The astronaut, a star and the snore never overlap, and nothing small happens in the first eight seconds.
- **On nights when everyone's asleep** the astronaut is too. Space, the snore and the odd star carry on.
- **The Moon's radio stops playing the lullaby.** Two tunes at once would fight. The astronaut has the radio now.

### Turning the music off up there

A small round button with a music note, bottom left, matching the camera at bottom right. It fades in with the other two and stays out of photographs. One tap and the music drifts off over about three seconds, and space comes up very slightly to fill the room. Another tap brings it back.

It's remembered, and it belongs to Planet alone: someone can want music in the garden and quiet in space. Until it's first touched, it follows the garden's Music switch. Turning off Sounds and Voices as well gives real silence.

### Traps in the code

- **Everything up there now runs through the music's own channel** (`farBus` into `musicBus`), and `tick` stops when Music is off. So today, music off means silence. The space layers need a channel of their own first.
- **The iPhone's ring switch.** With Music off, `announce` calls the page background sound, which the ring switch mutes. On a silenced phone the space sounds would vanish. While Planet is open and any of its sounds are on, it should stay `playback`.
- **Memory.** A three-minute stereo piece takes about 63 MB once it's unpacked, on a view that was just made lighter (D-139). Use about two minutes in mono, near 21 MB, loaded when Planet opens and let go when it closes. The width comes from the echo in code.
- **A slow line.** Planet never waits for the music. Space starts as the clouds part, and the music fades in over about six seconds whenever it arrives.
- **The join.** ElevenLabs Music doesn't make loops, so the end fades into the beginning over about eight seconds. `OVERLAP` is 0.4 seconds for every recording now and needs to be set per file.
- **Coming back down,** all of it fades under the closing cloud, before the frog.

### What to ask ElevenLabs for

Music, `eleven_music_v2_5`, instrumental, 128 seconds, two takes:

> Slow ambient storybook lullaby in D major, around 56 BPM, instrumental. Gentle harp arpeggios and sparse celesta notes over warm airy synth pads and very soft sustained strings, with long pauses between phrases. Tender, weightless, full of quiet wonder and never sad. Even, low energy from start to finish, soft attacks, warm and rounded high end, spacious reverb. No drums, no percussion, no bass drops, no build, no big ending; it closes as sparsely as it opens.

The astronaut, `eleven_text_to_sound_v3`, 5 seconds, once for each mood (pleased, puzzled, counting, half humming, yawning):

> Cheerful little character mumbling contentedly to themselves, soft rounded wordless murmurs, muffled inside a helmet, unhurried, no intelligible words, no beeps, no static

A shooting star, `eleven_text_to_sound_v3`, 6 seconds, three takes:

> Very soft airy shimmer slowly descending in pitch, delicate glassy sparkle fading into a long gentle tail, slow fade in, distant, no whoosh, no impact

**Listening before it goes in.** Throw out a mumble with a real word in it, or one that sounds like an ordinary man on a radio. The astronaut should pass for a neighbour of the residents, so compare with Study D, Woodland Brook. If ElevenLabs can't get there, make the mumbles with the Hearthspeech renderer instead.

**Rights,** read December 26, 2026 in [ElevenLabs' Music Terms](https://elevenlabs.io/music-terms), updated October 9, 2026: the Creator plan may be used in an indie game, meaning one under $500,000 in lifetime revenue from a developer under $1,000,000 a year. Past either, there are 60 days to move to a plan that allows it. Those terms cover music only. Check the sound effects' terms before release. Keep the date, model, prompt and generation ID of every take used in [the audio README](../assets/audio/README.md).

**D-057 still holds.** None of this has a real recording to be found: falling stars are already named there as something to invent, and space and the astronaut are make-believe. The crickets on the way down still wait for a real one.

### In order

This comes after the picture is roomier and livelier (4.18 in the [build plan](build-plan.md)), so the sounds can belong to what you see: the astronaut mumbles while they're busy with something, and a star is heard as it falls.

1. Give space its own channel, build the noise, and mend the ring switch. Planet should already be soothing with no music at all.
2. Make the ElevenLabs takes and choose the best.
3. Put them in with the music button, and add to the Test room: comet night, everyone asleep, and "a mumble now" and "a star now", so nobody has to sit and wait for one.
4. Serena listens on her iPhone: speaker, then headphones, music on, music off, and once with the ring switch on silent.

## Audio routing and quiet

Use one lifecycle-aware audio engine, distinct music modes and independent Music, Ambience, Sound Effects and Voices gain controls/mutes, with a fully quiet option and persisted settings. Unlock after permitted interaction, respect iOS interruptions/background suspension and do not start audible playback when disabled. Crossfade gently between actual contexts, keep phase through same-theme navigation, cancel obsolete scheduled notes on mode switches and prevent doubled loops, overlapping transitions or sudden level jumps. On closing a portrait/customizer return to the previous valid theme, with garden continuity where feasible. Chart-specific identity/Our Song remains as previously scoped; no fourth routine background track. Hatching/Bloom milestone cues and existing music linkage remain compatible.

Ambience is a sparse environment layer driven by The Living Rhythm's stable habitat, day phase, season, weather and eligibility; not a random reset on reload or an obligatory bed of sound. Dawn/day mourning dove and occasional birds, leaves and breeze; daytime insects; evening/night soft frogs near pond, crickets in suitable seasons, occasional owl on eligible nights. Cottage fire, clock, footsteps on wood; pond water and reeds; orchard foliage, birds and bees; Mushroom Hollow sparse rustles; Lanternwood breeze and eligible cricket calls; hill distant sounds and open wind. Use gentle distance falloff, indoor attenuation, bounded concurrent sources and long quiet gaps; lower ambient competition during dialogue/important interactions. No piercing chirps, constant loops, sudden whistles or forced listening. Under D-055, insect wingbeats and flutter (including moth wings) are excluded from all game audio; retain the selected soft bee cue and eligible cricket calls. Ambient cues must correspond to eligible activity where used as a wildlife clue; no false discovery or extra creature mesh for sound alone. Title owl ambience remains symbolic. Railway sound follows its actual scheduled event (D-033).

## Production and acceptance

[Audio production register](audio-register.json) is separate from visual Master Asset Register; IDs describe music, ambience and SFX families, not concept images. Reuse source and variants within a family. Document origin, rights, procedural parameters or audio files, context, mix, loop/timing, performance and independent approval. Use original or rights-cleared material only. Produce a direct comparison of recovered Astral Bloom lullaby and restored rendition for founder approval, and audition Little Portraits separately. Preserve existing garden score in regression tests. Verify actual phone/tablet audio after user gesture, same-theme navigation, overlays, rapid switching, mute independence, silent clue alternatives, background/resume and no orphan oscillators or queued sounds. Test scheduled ecology/railway cues and quiet intervals in day/night and seasons. Exact levels, crossfade lengths and new melody remain to be tested; no runtime or audio completion implied.

### D-056 — Quiet everyday movement and food interactions

Exclude audible food consumption (bites, crunching, chewing and eating-only nibble cues) from game audio; preserve eating gameplay and animation, gathering and other unrelated interaction sounds. Footsteps must be quiet, soft padded contact synchronized to actual eligible walking on the relevant surface, never independent background cues. Disable if synchronization cannot be verified. Outdoor textures should have only subtle dry grass/earth differences. Preserve existing accepted effects except the explicit food-audio exclusion; implementation and verification remain outstanding.
