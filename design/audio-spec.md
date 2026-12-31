# The Sound of Little Stars
## Musical identity and environmental audio (D-032)

Founder-approved December 10, 2026. Supersedes the earlier undecided opening composition in D-009/D-021 and the audio direction of D-031 only. The six approved Where Wonder Sleeps plans and remaining 04B/04C/05 steps are unchanged; the founder separately released the temporary artwork hold on December 10, 2026. No audio creation, runtime change or spending is authorized by this documentation update.

## Core themes

| ID | Working title | Use and production requirement |
| --- | --- | --- |
| AUD-001 | Where Wonder Sleeps | Restore the exact original Astral Bloom C-major music-box lullaby, 64 BPM, melody, durations, bass, partials, pauses and gentle envelope. Continuous across title, optional intro, both birth pages, confirmation and full-chart modal during onboarding. Carry into Meeting of Two Stars and hatching with a gentle compatible emotional variation, retaining existing hatching cues. |
| AUD-002 | The Little Universe | Refine the existing Where Stars Hatch outdoor music (D-183), keeping its ambient pads, scattered plucks and Celestial Folkcraft identity as the baseline; audition a gentler and more beautiful original score. Keep the current day/night and indoor treatment as the fallback until accepted. Normal walking, books, map, Our Chart, Starpost, dialogue and ordinary overlays retain continuity. Cottage receives its own AUD-024 after approval; [Planet](#the-planet-from-far-away-its-own-music-and-space-underneath-d-141) already has its own accepted music. |
| AUD-003 | Little Portraits | New original intimate instrumental composition shared by first player-character design, Look Closer (companion, resident, player) and dedicated appearance customization. Soft felt-piano, delicate harp/plucks and warm sustained accompaniment; a subtle reference to the opening melody may be explored. No other routine theme changes except the D-183 garden and cottage refinement. Preserve actual onboarding order and event cues; the music state follows the screen rather than reordering hatching/character creation. |
| AUD-024 | Cottage theme (working title) | New original, quiet hearth-side instrumental (D-183); a softer, more domestic companion to AUD-002. Crossfade by actual indoor/outdoor context, preserving the hearth and clock and quiet intervals. Pending composition, audition and approval. |

Source evidence: [Astral Bloom world.js](https://github.com/sonomaserena/astral-bloom/blob/main/prototype/world/world.js#L2710-L2743), blob eff64facdc18f0c8388b83d5b0f1785018df83de (retrieved December 10, 2026). LULLABY, LULL_BASS, MIDI, musicBox, tone, pad and musicTick define the original. Recover from the actual source; preserve the C melody, 64 BPM and two-beat loop pause. Verify original sound against founder listening, not just note names. Current [audio.js](../game/src/platform/audio.js) at 740b05e289b703e209af6b9974cf0aaebf7a8475 instead has an eight-bar D-major LULLABY with BEAT=0.72; preserve its garden generator (CHORDS, PENT, night treatment) as the baseline/fallback for D-183, and existing SFX/voices unless separately refined and accepted. The historical composition is project-original per D-009; verify any new samples or instruments' rights. No new recording or playback tested here. No mandatory reuse of obsolete code architecture.

## The planet from far away: its own music, and space underneath (D-141)

Serena, December 26, 2026. In the game since the same day, as she heard it in the film: "Yes that's perfect." This replaced the slowed-down garden tune behind the **Planet** button.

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

### How it's built

- **Its own channels.** `game/src/platform/audio.js` gives space, the mumbling and the music a way each, so any of them can stop alone. While Planet is up the garden's music rests.
- **The iPhone's ring switch.** The page counts as music while any of Planet's sounds is on, so a silenced phone still plays space with the music off.
- **Memory.** The music is 124 seconds in mono, about 24 MB unpacked, and is let go on the way down. Its width comes from a short delay. Its end melts into its beginning over eight seconds.
- **A slow line.** Space starts as the clouds part, and the music fades in when it arrives.
- **Timing.** `wonderAt` in `game/src/core/faraway.js` says what's happening, and `app/faraway.js` sounds a star when one falls. The astronaut speaks every 25 to 60 seconds, never over a star.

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

## The settling soundscape (D-183)

**Approved creative direction, December 30, 2026.** Serena wants the game to be a place an anxious or overstimulated player might choose for its music and sound alone: calming, soothing, beautiful and unmistakably Celestial Folkcraft. The artwork should be heard as well as seen. This is a comfort-oriented entertainment experience, not treatment for anxiety, a clinical claim or a promise of sleep. Keep the approved title/egg/milestone identity, Planet soundtrack and pending original Little Portraits recording (AUD-003); no substitutes or reopening unrelated accepted audio.

- **Outdoors, AUD-002.** Start from the existing pads and scattered plucks; compare an original, more spacious sound with soft felt piano, delicate harp/celesta, rounded warm sustained tones and occasional very gentle strings. A suggested first audition around 55–65 BPM (or unmetered slow phrases) is an artistic starting point, not a prescribed physiological frequency. Create melodic and harmonic continuity with softly resolved phrases, modest variation, long breathing spaces and no hard percussion, sudden swells, piercing high notes or relentless loop. Do not flatten the score into generic relaxation music; it should still sound like our celestial storybook. Day/night treatments may differ subtly, without an abrupt switch.
- **Inside, AUD-024.** A distinct gentle home theme: intimate felt piano and soft strings as if someone is playing in the next room, with plenty of silence. Hearth crackles and clock ticks are the room's own little soundscape, not rhythmic competition. A player can sit by the fire without being hurried; both musical and music-off versions feel complete. Crossfade once on actually crossing the door; no two themes playing together on ordinary screens, no mandatory track restart, no clone of the Planet music. Dedicated activities use the appropriate calm context or a quiet passage, not indiscriminate new tracks for each minigame.
- **Real-world sound refinement, 4.8.** Listen to the actual in-game sound on phone speakers and headphones, especially the existing CC0 edited field recordings AUD-012 hearth and AUD-013 clock. They were accepted previously, and their masters and current mixes remain the baseline. First try restrained edits (softer transients, warm wood/tick quality, distance, equalisation and balance); if needed audition a better rights-cleared authentic recording. Review footsteps, doors, water, foliage, weather and eligible wildlife in the same manner, avoiding loud, busy layers. D-057 remains in force: audible real-world phenomena require actual recordings, not generative imitations, and any exception needs explicit founder approval. Use original compositions and original magical/interface cues for which synthesis is permitted. No insect wingbeats (D-055) or audible eating (D-056). Preserve quiet intervals, natural source positions, context eligibility, visual alternatives and independent Music, Ambience, Sound Effects and Voices controls.
- **Evidence and limits.** [De Witte et al., 2020](https://pubmed.ncbi.nlm.nih.gov/31167611/) synthesised 104 randomized trials and reported average physiological and psychological stress reductions for music interventions. [Bernardi et al., 2006](https://heart.bmj.com/content/92/4/445) observed increased cardiorespiratory arousal with faster tempi and relaxation during pauses. [Alvarsson et al., 2010](https://pubmed.ncbi.nlm.nih.gov/20617017/) observed a tendency toward faster skin-conductance recovery after stress during natural compared with noisy sounds, without a demonstrated parasympathetic HRV effect. Responses vary across people, contexts and pieces; [Radstaak et al., 2014](https://pubmed.ncbi.nlm.nih.gov/25153936/) showed music can affect mood without uniformly improving blood-pressure recovery. These studies justify auditioning softer, less dense, more predictable sound and voluntary quiet, not claims about entraining a nervous system, a uniquely therapeutic BPM or treating a condition. Do not market health outcomes.
- **Produce only when that pass is assigned.** At the soundtrack refinement in 8.5, confirm current generation balance, usage cost and rights for the intended ElevenLabs original music/eligible effects workflow before any generation. Start from a small, bounded audition of the outdoor score and cottage theme, with their provenance, master, phone-friendly encoded loop/mix and actual cost; compare against the existing score rather than spending credits on large speculative batches. Use valid original project compositions or new rights-cleared originals only. At the sound pass, re-edit existing recordings before searching for replacements. Report blockers/credit limits rather than purchasing or replacing accepted audio unilaterally.
- **Qualification.** Check quiet balance on small iPhone speakers and headphones at comfortable levels without exaggerated low frequencies or sharp peaks; listen through several complete phrases/loops and transitions, including walking, sitting, entering/leaving the cottage, opening activities, rapid same-theme navigation, mute independence, background/resume and silent play. The unhurried mix should not compete with dialogue or activity feedback. Compare current and candidate levels/loops and ask Serena for listening acceptance before replacing any accepted audio. Respect lazy loading, decode memory and the 16 MiB standalone cap; no continuously stacked layers or added huge audio payload. No music or sound has been generated or accepted in this planning pass.

## Audio routing and quiet

Use one lifecycle-aware audio engine, distinct music modes and independent Music, Ambience, Sound Effects and Voices gain controls/mutes, with a fully quiet option and persisted settings. Unlock after permitted interaction, respect iOS interruptions/background suspension and do not start audible playback when disabled. Crossfade gently between actual contexts, keep phase through same-theme navigation, cancel obsolete scheduled notes on mode switches and prevent doubled loops, overlapping transitions or sudden level jumps. On closing a portrait/customizer return to the previous valid theme, with garden continuity where feasible. Chart-specific identity/Our Song remains as previously scoped; the distinct cottage theme AUD-024 is the approved exception to the former three-theme rule (D-183). The accepted Planet mode and portrait theme remain separate. Hatching/Bloom milestone cues and existing music linkage remain compatible.

Ambience is a sparse environment layer driven by The Living Rhythm's stable habitat, day phase, season, weather and eligibility; not a random reset on reload or an obligatory bed of sound. Dawn/day mourning dove and occasional birds, leaves and breeze; daytime insects; evening/night soft frogs near pond, crickets in suitable seasons, occasional owl on eligible nights. Cottage fire, clock, footsteps on wood; pond water and reeds; orchard foliage, birds and bees; Mushroom Hollow sparse rustles; Lanternwood breeze and eligible cricket calls; hill distant sounds and open wind. Use gentle distance falloff, indoor attenuation, bounded concurrent sources and long quiet gaps; lower ambient competition during dialogue/important interactions. No piercing chirps, constant loops, sudden whistles or forced listening. Under D-055, insect wingbeats and flutter (including moth wings) are excluded from all game audio; retain the selected soft bee cue and eligible cricket calls. Ambient cues must correspond to eligible activity where used as a wildlife clue; no false discovery or extra creature mesh for sound alone. Title owl ambience remains symbolic. Railway sound follows its actual scheduled event (D-033).

## Production and acceptance

[Audio production register](audio-register.json) is separate from visual Master Asset Register; IDs describe music, ambience and SFX families, not concept images. Reuse source and variants within a family. Document origin, rights, procedural parameters or audio files, context, mix, loop/timing, performance and independent approval. Use original or rights-cleared material only. Produce a direct comparison of recovered Astral Bloom lullaby and restored rendition for founder approval, and audition Little Portraits separately. Preserve the existing garden score as a known comparison and working fallback until a D-183 replacement is approved. Verify actual phone/tablet audio after user gesture, same-theme navigation, overlays, rapid switching, mute independence, silent clue alternatives, background/resume and no orphan oscillators or queued sounds. Test scheduled ecology/railway cues and quiet intervals in day/night and seasons. Exact levels, crossfade lengths and new melody remain to be tested; no runtime or audio completion implied.

### D-056 — Quiet everyday movement and food interactions

Exclude audible food consumption (bites, crunching, chewing and eating-only nibble cues) from game audio; preserve eating gameplay and animation, gathering and other unrelated interaction sounds. Footsteps must be quiet, soft padded contact synchronized to actual eligible walking on the relevant surface, never independent background cues. Disable if synchronization cannot be verified. Outdoor textures should have only subtle dry grass/earth differences. Preserve existing accepted effects except the explicit food-audio exclusion; implementation and verification remain outstanding.
