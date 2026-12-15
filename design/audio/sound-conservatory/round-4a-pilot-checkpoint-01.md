# Round 4A — The Morning Coo: pilot checkpoint 01

Status: partial; founder review open. December 14, 2026 (Pacific). Governing plan: [Integrated Development & Living Woodland Pilot Plan v0.2](Sound_Conservatory_Integrated_Development_Living_Woodland_Pilot_v0.2.md).

## Requirements and source review
AUD-004 / WLD-008 (mourning dove) and AUD-005 (gentle birdsong) remain canonical. Preserve D-032 and Living Rhythm eligibility, quiet intervals, independent controls and existing music/voices. Baseline game blobs inspected: audio-spec.md 1be99e100f190cbe5bd4eba3c2a74a6cbcaeeed9; audio-register.json ef563a49df734e5dc67e2a9d00ecbdf8a1bcb689; founder-sonic-atlas.md 9eef9a4877685c6d7b8c990854a39818fb379342; living-rhythm.md 07b7314c34693887705556d1e717447bc803ac48; game/src/platform/audio.js 2b51f412a4cfa9ace08f05245a586c1d1bbf84ba.

| Source | Rights evidence and disposition |
|---|---|
| SRC-022 [TRP](https://freesound.org/people/TRP/sounds/616946/) | CC0 verified on listing; original login required; not acquired. |
| SRC-023 [Francis C, Ortega C, Cruz A (2011)](https://commons.wikimedia.org/wiki/File:Zenaida_macroura_vocalizations_-_pone.0027052.s009.oga) | CC BY 2.5 verified; attribution/change notice required; network/DNS blocked original acquisition. |
| SRC-024 [Jonathon Jongsma, XC128006](https://commons.wikimedia.org/wiki/File:Zenaida_macroura_-_Mourning_Dove_XC128006.ogg) | CC BY-SA 3.0 verified; hold pending share-alike handling. |
| SRC-021 Cornell | Reference-only; reuse permission not established. |

## Delivered exploratory evidence
A (Naturalist) and B (Storybook Naturalism) matched authentic-recording variants are blocked; neither was fabricated. C CAN-0001 / AUD-004 / RCP-0001 / SIR-0001 is an independently synthesized coo study (not a verified species recording). D CAN-0002 / AUD-005 / RCP-0002 / SIR-0002 is original species-neutral gentle birdsong. FoleyKit's recipe architecture informed the approach; no upstream code executed and no dependency adopted.

Both candidates: 9 s, 48 kHz, 24-bit isolated WAV; whole-file RMS -28 dBFS, not perceptual loudness matching. C peak -16.209 dBFS; D peak -11.877 dBFS. Candidate added at -10 dB relative to isolated in matched garden and dialogue contexts. Exact prior embedded Round 3C MP3 previews recovered; approved offline music with temporary ambience and pre-final voice mix, not live game audio or final D-053 mix. No new score or voice generated.

Portable archive `Where_Stars_Hatch_Round_4A_Morning_Coo_Pilot_01.zip` SHA-256 `c22e7bf0a133bf66b364c8d3b105378fc0145b940b31837bfc0707cf5b4f0a03` delivered to founder in chat; **not uploaded to repository**. Contains self-contained listening room, WAV/MP3 previews, reference clips, waveform/spectrogram/dominant-bin proxy/envelope plots, source script, manifest, checksums and README. Eight embedded audio controls inspected, MP3 decode, finite WAV and peak checks, hashes and ZIP CRC passed. Actual browser/device playback and human listening unverified.

## Gates
G0–G3 partial; G4/G5 open. Private standalone Conservatory access unverified; local session workspace used. A/B originals unavailable; no final founder approval or production import. All full milestones and phases remain open. No runtime code, audio register, accepted music, Hearthspeech or Founder Sonic Atlas changed; no automation, independent agents, spending or deployment.

Next: acquire one permitted authentic original (prefer SRC-022 or SRC-023), produce matched A/B with evidence, compare C/D, record founder feedback and close only supported gates. No advancement to Round 4B until founder review of 4A.
