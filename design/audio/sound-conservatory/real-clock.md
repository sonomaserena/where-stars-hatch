# The Real Clock

**Routing update, December 31, 2026:** [D-191](../../audio-spec.md#audio-production-routing-d-191) supersedes the recording-only default in this historical pilot. ElevenLabs first for ordinary new effects and original music; use this recordings workflow only if needed for exact fidelity, scarce credits, unavailable/unsuitable generation or an explicitly assigned recording. Preserve approved recordings, receipts and listening evidence; the agent handles downloads and processing.

The second sound brought into the game under [D-057](../../decisions.md#d-057--authentic-recordings-for-sounds-of-the-world), following the [`sound-conservatory`](https://github.com/sonomaserena/The-Skill-House/tree/main/skills/sound-conservatory) skill that the [Real Hearth pilot](hearth-pilot.md) became. Started December 19, 2026.

**The sound in the world.** AUD-013, the clock in the cottage. The [cottage specification](../../cottage-spec.md) makes it Saturn's object, a carved clock with brass, and lists clock ticks among the interior's sounds. Serena accepted T1 Little Cottage Clock in Round 5A, a built-in-code study of one small, fairly bright tick a second with no chime, over T2 Old Pendulum Clock. T1 is now only the character a real clock should match. The cottage still has no interior, so the clock will first be heard where the hearth is, under the goodnight card, and both move indoors when the interior is built.

**Sources.** Three CC0 Freesound recordings, found and cleared on December 19 and held in the private Sound Conservatory with dated page snapshots: SRC-061, a small clock with some room around it ([Freesound 211192](https://freesound.org/people/Yuval/sounds/211192/)), SRC-062, a small clock close up with a strong tick and soft tock ([256544](https://freesound.org/people/Kodack/sounds/256544/)), and SRC-063, an old table clock with a pendulum ([657259](https://freesound.org/people/Tom_Kaszuba/sounds/657259/)). New finds are numbered from SRC-061, because plan v0.2 reserves SRC-001–060 for the December 13 source registry and its proposed leads.

**Room 1.** The three play unedited and loudness-matched as Clocks A, B and C. Claude's predictions were sealed first (conservatory `663cb19`). It was first made a private Claude artifact, which the Claude app wouldn't open without iOS 26. Serena: “Yes, put it on Netlify.” Claude deployed it through the Netlify connector to an unlisted, `noindex` site, `wsh-listening-210ad49059.netlify.app`, which holds only the CC0 excerpts and the question. Later listening rooms go to the same site, so a room costs her no save or upload (conservatory `f7fb8c1`, the room).

| Step | Who | Status |
| --- | --- | --- |
| 1. Name the sound, find and clear sources | Claude | Done December 19: SRC-061–063, all CC0 |
| 2. Room 1: unedited clocks, sealed predictions | Claude, then Serena | Done December 19: Clock A, SRC-061, “I pick Clock A”; Bridge prediction matched |
| 3. Download the chosen original | Serena | Done December 20: uploaded and verified, SHA-256 `cd70d80a…` |
| 4. Edit through a recipe, at most two versions; room 2 | Claude, then Serena | Done December 20: Version 2, a little warmer, though she heard no difference |
| 5. Game integration and phone test | Serena's yes, Claude, then Serena | In the game December 20 ([D-060](../../decisions.md#d-060--the-cottage-clock-the-second-recorded-sound)). First listen: right character, too loud. Stepped back 7 dB. Accepted at that level, December 24: “already listened and approved” |
| 6. Records | Claude | Done December 24 |

**Room 1 result, December 19.** Serena chose Clock A, SRC-061, Yuval's small clock with a little room around it: “I pick Clock A.” Claude's sealed prediction had ranked it most likely. It is the real clock nearest the T1 study she accepted, one small, even tick a second. SRC-062 and SRC-063 stay on file as fallbacks.

**Room 2, December 20.** Two loops cut from the original by a reproducible recipe: Version 1, as it ticks, and Version 2, a little warmer, with the treble softened. A clock can't be crossfaded like a fire without doubling a tick, so each loop is cut in the quiet between ticks to exactly 58 of the clock's own beats, plus the 0.4 s the game's loop helper overlaps. The beat across the seam measures inside the clock's natural range. Claude's prediction was sealed first (conservatory `5e5094d`).

**Room 2 result and the game, December 20.** Serena: “Version 2 and yes start the greybox after.” Version 2, a little warmer (`2260d1d6…`), is the creatively accepted clock. She later said: “I chose version 2 lazily actually I couldn't tell the difference and was too lazy to care.” So the room was inconclusive, not a preference, and the reading Claude first drew from it is withdrawn. Version 2 stays, as the nearer to T1. From now on, edits that differ only in tone are Claude's call and are judged in the game, without a second room. Her yes to starting the greybox after the clock was taken as her yes to putting the clock in. It ticks beside the fire under the goodnight card at gain 1.1, 8 dB under the hearth.

No spending or agents.
