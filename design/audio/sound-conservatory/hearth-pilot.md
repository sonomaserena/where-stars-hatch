# The Real Hearth: authentic sound pilot

**Routing update, December 31, 2026:** [D-191](../../audio-spec.md#audio-production-routing-d-191) supersedes the recording-only default in this historical pilot. ElevenLabs first for ordinary new effects and original music; use this recordings workflow only if needed for exact fidelity, scarce credits, unavailable/unsuitable generation or an explicitly assigned recording. Preserve approved recordings, receipts and listening evidence; the agent handles downloads and processing.

**December 15, 2026 · Founder-requested plan ([D-057](../../decisions.md)).** This is the first pilot of the authentic-sound workflow. It builds on the [Sound Conservatory plan v0.2](Sound_Conservatory_Integrated_Development_Living_Woodland_Pilot_v0.2.md) and replaces that plan's habit of synthesizing real-world sounds when a recording couldn't be reached. Status: steps 0–2 done and room 1 sent for listening, December 15, 2026 (see [progress](#progress)). Steps marked **founder** wait on Serena's action or yes.

## Why the fireplace

The hearth is where the problem surfaced. H1 Hearthside Crackle was accepted in Round 5A, then reopened once it was heard inside the full cottage mix ("more distracting than I first thought"). Two quieter synthetic refinements were rejected, and only then did it come out that none of them had been real fire. The [Round 5 record](../../../audio-research/founder-sonic-atlas/round-5-sounds-of-home/README.md) keeps the exact words.

It is also the fairest first test. Fire is among the most recorded sounds there is. The source index already names three real candidates. A fireplace is a loop rather than an event timed to an animation, so nothing in the game has to change around it except the sound itself. If the whole chain works for one fire, it works for the clock, the door and the owls: find it, clear it, hear it, edit it, compare it, ship it.

## The rule this pilot proves

Anything that exists in the world comes from a real recording, edited as much as the game needs. Synthesis is kept for sounds no microphone could catch, such as hatching, falling stars, discoveries, transformations and interface cues. Every sound Serena auditions carries one of three labels: *field recording*, *edited field recording* or *built in code*. When a real recording can't be reached or cleared, the work stops and says so. It does not fill the gap with synthesis.

## The candidates

| Source | Recording | Where | License as last reported |
| --- | --- | --- | --- |
| SRC-036 (legacy AUD-036) | Fire crackling, by ceich93 | [Freesound 263864](https://freesound.org/people/ceich93/sounds/263864/) | CC0 1.0, confirmed December 15 |
| SRC-037 (legacy AUD-037) | Inside fireplace, by Sadiquecat | [Freesound 800660](https://freesound.org/people/Sadiquecat/sounds/800660/) | CC0 1.0, confirmed December 15 |
| SRC-038 (legacy AUD-038) | Open-door fireplace, by Sadiquecat | [Freesound 853081](https://freesound.org/people/Sadiquecat/sounds/853081/) | CC0 1.0, confirmed December 15 |

All three are leads from the December 13 source registry. None has been downloaded, heard or license-checked. Source numbers follow the SRC mapping in plan v0.2, so they can't be confused with the game's own AUD-012 hearth requirement. A recording that fails the rights check is dropped, not worked around. If fewer than two survive, Freesound is searched for more CC0 indoor fireplace recordings before anything is put in front of Serena, and the search is recorded.

~~H1 stays in the listening rooms as a labeled reference.~~ *Retired December 15: Serena doesn't have the file and "didn't care for it anyway."*

## Steps

### 0. Open the doors (founder)

Two small things, both free.

First, allow `freesound.org` and `cdn.freesound.org` in this environment, so each sound's license page can be read and recorded. The approval card comes up when the work begins.

Second, download the three original files with a free Freesound account. Freesound requires a sign-in for original-quality files, even CC0 ones, and its API only releases full files through a sign-in flow a cloud session can't complete. Send the files exactly as downloaded, without renaming or converting them. Either upload them into the chat or drop them into the conservatory repository's `sources/incoming/` folder through GitHub's "Upload files" page, which works from a phone browser. If neither works, listening can begin from Freesound's high-quality previews, but no preview goes into the game. The originals come first.

### 1. Make the conservatory (founder yes)

Create the private repository `sonomaserena/sound-conservatory`, only once Serena says yes. It starts small:

```text
sound-conservatory/
  README.md      what lives here and the authenticity rule
  sources/       original files, byte for byte, each with its rights receipt
  workshop/      edit recipes that rebuild every derivative from its original
  listening/     listening rooms and Serena's recorded choices
  bridge/        Sonic Identity Records: measurements, predictions, her words
```

The other folders in plan v0.2 arrive when there is something to put in them. For now the raw files go straight into Git. SRC-036 and SRC-037 fit (15.1 MB and 46.6 MB). SRC-038 is 175.5 MB, over GitHub's 100 MB per-file limit, so it would need Git LFS. *(Corrected December 15: this plan first said all three came to a few dozen megabytes.)* The game repository keeps the list of required sounds and receives only finished, approved files.

### 2. Clear the rights

Each file gets a receipt: creator, page address, the license and version exactly as the page shows it on the day of checking, any required credit wording, and the SHA-256 of the untouched original. CC0 and public domain pass. CC BY passes with a credit line in the game. Noncommercial, no-derivatives, share-alike and anything unclear are set aside for this pilot.

### 3. First listen: the fires as they are (Round 5D, room 1)

This listening room presents each recording unedited. It is trimmed only to a representative 20 to 30 seconds, matched in loudness and labeled *field recording*, and H1 sits alongside as the labeled reference.

Before Serena listens, a written prediction goes into each recording's Bridge record, built from its spectrogram and measurements. It covers how dense the crackle is, how much hiss there is, whether there's a low roar, and any background such as room tone, voices or traffic. The prediction is committed before her feedback arrives, so it can't drift toward her answer afterwards. She then says, in her own words, which one sounds like the fire in the cottage. "None of them" is a full answer. It sends the work back to searching, never to synthesis.

### 4. Edit the chosen fire

These are the edits any sound editor makes to a real recording, and nothing is generated. The work is as follows:

- Choose the calmest stretch.
- Cut or soften pops that jump out, along with any noise that isn't fire.
- Use gentle EQ to tame hiss.
- Make a seamless loop long enough, roughly 45 to 90 seconds, that the ear doesn't learn its pattern.
- Set the level well beneath the clock and music, since the last fire proved more distracting in context than in isolation.

There are at most two versions, perhaps one *by the hearth* and one *across the room*. Each is labeled *edited field recording* and has a recipe that rebuilds it from the original. The original is never altered.

### 5. Hear it at home (Round 5D, room 2)

The edited fire goes into the Round 5C cottage mix in place of H1, with the T1 clock, the music and everything else unchanged. It is heard against H1 in that same mix at matched loudness, and Serena chooses.

The Bridge record then sets down the prediction, her words, where the two agreed and where they didn't. The disagreement already on file becomes its first entry: by the numbers the synthetic fire had "no metallic resonance", and by ear it wasn't real.

### 6. Into the game (separate founder yes)

Every sound in the game today is synthesized live in the browser ([audio.js](../../../game/src/platform/audio.js)), and the game has no way to play a recorded file. The first real sound therefore brings a small addition. The game loads a compressed file and loops it while the cottage is in view, fades it in and out, and respects the Sounds switch.

The export uses a format iPhone Safari plays reliably. It gets a credit line if its license asks for one, and AUD-012 in the [audio register](../../audio-register.json) is updated. Serena's confirmation on her own phone is the acceptance test, and she needs no screenshot. Because this step changes the game, it waits for her go-ahead after step 5.

### 7. Close the pilot

The outcome goes into the decisions log and the audio register, along with anything the workflow got wrong. The working procedure is then captured as a skill in The Skill House, so ChatGPT, Codex and later Claude sessions follow the same rule without being reminded.

## Progress

**December 15, 2026.** Serena approved the repository and the Freesound access. The environment now allows `freesound.org` and `cdn.freesound.org`. The private repository [`sonomaserena/sound-conservatory`](https://github.com/sonomaserena/sound-conservatory) exists, with receipts for SRC-036, SRC-037 and SRC-038. All three are CC0 1.0 on their live pages, which were saved as dated snapshots.

Two discoveries changed the order of the steps:

- **Room 1 runs on previews.** GitHub's website accepts uploads only up to 25 MB, and two of the originals are larger. Asking Serena to move 237 MB of files she might reject was the wrong order. Room 1 instead plays 30-second excerpts cut from Freesound's high-quality previews at frame boundaries, so nothing is re-encoded. The fires are labeled A, B and C, and Claude's predictions were committed before the room was built (`818ca9e`). Only the original of the fire she picks gets downloaded.
- **H1 is missing.** H1 and the Round 5C cottage mix exist only in archives from earlier sessions, which were never committed. Room 1 runs without the H1 reference. Room 2 needs `Where_Stars_Hatch_Round_5A_Sounds_of_Home.zip` and the Round 5C archive, if Serena still has them. Otherwise the chosen fire is compared in a rebuilt cottage bed, and the record says so.

**Room 1 result, December 15.** Serena chose Fire A, SRC-036 `fire_crackling.wav` by ceich93: “Fire A for sure.” Claude's sealed prediction had ranked it most likely ([outcome](https://github.com/sonomaserena/sound-conservatory/blob/main/bridge/round-5d-room-1-outcome.md)). H1 is retired, so step 5 changes. No cottage mix survives to compare against, so room 2 compares the edited versions of SRC-036 with each other and with the unedited excerpt. The cottage context test moves to step 6, on Serena's phone in the actual game, where the fire sits with the real music and clock. SRC-037 and SRC-038 stay on file as fallbacks.

**Room 2, December 15.** Serena uploaded the original (SHA-256 `4e1be30593c00f9d67b58bd948ace38d884ead0cd08dcd8039a58a1e3bf68fcb`, matching the Freesound listing). Two edits were made from it. Version 1, “by the hearth,” removes sub-bass and softens only the snaps that jump out, about nine a minute. Version 2, “across the room,” also softens the treble. Both are 55.2-second seamless loops, rebuilt byte for byte by [the recipe](https://github.com/sonomaserena/sound-conservatory/blob/main/workshop/recipes/src036_hearth_loop.py). Claude's predictions were sealed in `1a78655` before the room was built.

**Room 2 result, December 15.** Serena chose Version 1, “by the hearth” (`bd85484a…`), now the creatively accepted hearth loop for AUD-012. Claude's sealed prediction had picked Version 2, a miss that is recorded in the [Bridge outcome](https://github.com/sonomaserena/sound-conservatory/blob/main/bridge/round-5d-room-2-outcome.md). Serena also noted that each listening room costs her a save and a Netlify upload, and that this sound work is more strenuous than expected. Step 6 needs no upload from her, because a push to `game/` deploys the private test page automatically.

**In the game, December 17.** Version 1 ships as `assets/audio/hearth-src036-v1.m4a` (AAC 192k, `0328cbe6…`), the first recorded sound in the game ([D-058](../../decisions.md#d-058--the-hearth-the-first-recorded-sound-in-the-game)). The cottage has no interior and no clock yet, so the fire plays under the goodnight card after "Go in for the night" and fades when you leave it. It loops by overlapping copies with a 0.4 s equal-power blend, which hides any codec padding, and sits about 5 dB under the night garden music. A headless pass of the hosted build confirmed it loads only on the card, crosses its loop point and fades out. What remains is Serena's listen on her phone.

**Accepted in the game, December 17.** Serena, after listening on her phone: “It feels like sitting by the fire, the level is right.” AUD-012 is accepted at gain 1.6, and her words are kept in the conservatory ([in-game feedback](https://github.com/sonomaserena/sound-conservatory/blob/main/listening/round-5d-real-hearth/in-game-feedback.md)).

**What the pilot taught.** The rule held: a real fire, edited only to tame its loudest snaps, was chosen over every built-in-code version. Four lessons for the sounds that follow. Previews let Serena judge before downloading anything, so she fetches only the file she picks. A loud original can't be loudness-matched until its single-sample snaps are softened by a peak detector, because an RMS detector misses them. A complaint about a synthetic sound doesn't carry over to a real one, which is the Bridge's recorded miss. And each listening room cost Serena a save and an upload, while the game step cost her nothing, because a push deploys the test page. Future rooms should be private links she can open on her phone.

**Pilot closed, December 17.** The procedure is now a Skill House skill, [`sound-conservatory`](https://github.com/sonomaserena/The-Skill-House/tree/main/skills/sound-conservatory) 0.1.0, registered as a candidate and not yet behaviour-tested. The next sound follows it, starting with the cottage clock, T1.

## At a glance

| Step | Who | Status |
| --- | --- | --- |
| 0. Allow Freesound; download the chosen original | Serena | Done: SRC-036 original received |
| 1. Create private conservatory repository | Serena's yes, then Claude | Done |
| 2. Rights receipts | Claude | Done; SRC-036 original hashed `4e1be305…` |
| 3. Room 1: unedited fires, sealed predictions | Claude, then Serena | Done: Fire A, SRC-036, “for sure” |
| 4. Edit chosen fire, at most two versions | Claude | Done: two 55.2 s seamless loops, reproducible recipe |
| 5. Room 2: the edited versions, then judged in the game | Claude, then Serena | Done: Version 1, “by the hearth” |
| 6. Game integration and phone test | Serena's yes, Claude, then Serena | Done: accepted on her phone December 17, “the level is right” |
| 7. Record, register, Skill House skill | Claude | Done December 17: [`sound-conservatory`](https://github.com/sonomaserena/The-Skill-House/tree/main/skills/sound-conservatory) 0.1.0, a candidate |

## After the hearth

Each of these repeats the pilot on a smaller scale. First come the sounds Serena accepted that were built in code and now need real recordings. In the cottage, where they are easiest to find, these are T1 the clock (now [The Real Clock](real-clock.md)), D1 the door, K1 the knock, S3 the felt slippers and G2 the little wooden pickup. Outdoors there are W1 and W2 for wind and leaves, and B2 for the bee.

Three are already real recordings that were chosen but never acquired in original quality: F1 the frog (Freesound 391520), C1 the cricket (Freesound 645329) and O2 the owl (Freesound 363472, still needing its background cleaned). The D3 mourning dove is a real but shortened excerpt. The full original is still preferred.

Under the rule, G3 Small Discovery can stay built in code if it reads as magic rather than as a physical object. So can the hatching and star effects and the interface sounds. The composed music is not affected.

## Boundaries

There is no spending, since Freesound accounts are free. The game doesn't change before the yes in step 6, and no agents are used. The only synthetic sound in the pilot is H1, and only as a labeled reference. Earlier studies, archives and acceptances are kept as history.
