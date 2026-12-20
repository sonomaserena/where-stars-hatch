# MAT-015 — Doll skin | Surface study r01

- Status: `approved` (2026-12-11). Founder explicitly approved this exact saved r01 in chat on December 11, 2026 ("Approved. Create a panel guide"). Immutable approval target: `efd78d6d8066cf9c4b679ec0ac387f18fb1c5e50`. Plan approval is not artwork acceptance, production validation or authorization to spend.
- Assignment: MAT-015-surface-study (focus, required); category material; member of COL-MAT-01 Soft textiles and a subject of the COL-008 overview. Specification: [design/doll-skin.md](../../../design/doll-skin.md).
- Intended output: `MAT-015-surface-study-r01.png` (composite for review; the Studio master is a two-page editable project with page PNG/SVG and all-pages PDF). Proposed inventory path `concept-art/wardrobe/MAT-015-surface-study-r01.png`, beside CH-10; actual files, hashes and review recorded only on delivery.
- Previous revision: none. No MAT-015 plan existed at the source revision.
- Structured brief: [MAT-015-surface-study-r01.json](MAT-015-surface-study-r01.json), compiled cleanly with `brief.mjs`. Compilation checks format only, not artistic or runtime acceptance.
- Source repository revision: `f9fe5e2efab92f9407f6fd34d8e0f12a256a5bb9`. Remote heads checked against governance/branches.md before editing; no concurrent MAT-015 work found.

## Part 1 — Production specification

### 1. Sources and identity custody

Written sources, pinned to `f9fe5e2`: `AGENTS.md`, `governance/branches.md`, `concept-art/engine/README.md`, `concept-art/engine/coverage.json` (material), `design/asset-register.json`, `design/asset-register.md`, `design/visual-spec.md`, `design/playable-slice-decisions.md` (D-039), `concept-art/studio/templates/surface-study.layout.json`, `asset-foundry/materials/library.json`, `research/phase-3/03-assets/P3-03E-decision-brief.md` (skin and undertone checklist).

Approved image references, inspected at full resolution in this session from the repository:

| Reference | Role | SHA-256 |
| --- | --- | --- |
| `concept-art/wardrobe/CH-10-player-base-and-skin-tones.png` | Identity: the eight tones, blush, face options and the felt skin itself | `e92e73909552a4b3e1475121cea2e47b73137c7d97a2ab9ad9a9df93c70b7452` |
| `concept-art/scenes/CF-06A-the-material-language.png` | Material family: felt, knit, embroidery and lighting language | `fac4039d6f71e1577a8d6ebaf7b19e51b69193f2185cc2d4934ace6791d36a06` |

What CH-10 shows: the skin is already a fine matte wool felt with a faint squiggled fibre grain, eight labelled tones (Very light, Light, Light medium, Medium, Warm tan, Brown, Dark brown, Deep), round blush, dot freckles, a beauty mark, brows, stubble, beard and glasses. Its two deepest tones carry a coarser, more mottled fibre than the lightest. This sheet keeps CH-10's tones, faces and blush and corrects that drift. No reference is missing.

### 2. Artistic identity and material

One fine, dense wool felt, needle-finished smooth, for every human skin tone. Matte, warm and soft; finer and flatter than the hatchlings' plush felt. The fibre grain is visible up close and melts into an even matte at gameplay distance. Fibre density, grain size, nap height and roughness are identical across all eight tones; only the dyed colour changes. Fibre highlights take their colour from the tone, never grey or white. No plastic gloss, vinyl smoothness, pores, knit stitches or fuzzy halo. Full rules in [design/doll-skin.md](../../../design/doll-skin.md).

Palette: the eight CH-10 tones as drawn; parchment ground #FFF3DF; lavender shadow from the visual spec; per-tone blush as in CH-10.

### 3. Exact Studio sheet arrangement (surface-study family)

**Page 1 — Repeat, light and maps**

- **Flat repeat:** one long felt swatch in eight equal bands, very light to deep, labelled with the CH-10 names. The fibre grain runs continuously through every band to prove it is one material.
- **Curved or oblique:** a doll's cheek and forehead in the Medium tone, showing how the grain wraps a round form without seams or stretch.
- **Edge or cross-section:** a mitten hand emerging from a knit cuff, with the thumb seam and the cuff join visible.
- **Ruler:** a head-width scale bar with the fibre grain marked "visible in Look Closer" and "gone at Wander distance". Proposed until measured.
- **Raking light:** the eight-band swatch under low side light. The fibre relief must look the same in every band.
- **Neutral light:** the eight-band swatch under even light, colours true to CH-10.
- **States (4):** the Deep and Very light faces side by side in day, dusk, night inside a lavender shadow pool, and Look Closer. Deep stays warm and rich in all four.
- **Map breakdown:** base colour (the eight tones as tint values); normal (one shared fibre map); ORM (one shared roughness, high and even, no metal); emissive marked "None: skin never glows"; tint mask (the whole skin area takes the tone).
- **Values (6 swatches):** fibre sheen on Deep, lavender shadow on Deep, blush on Very light, blush on Deep, freckle thread, seam thread.

**Page 2 — Joins and face details** (the family's transitions page, adapted)

- **Transitions (6):** hairline where yarn hair meets felt skin; collar to neck; cuff to mitten hand; dry-brushed blush with the small smile line and satin-stitch eye; French-knot freckles and a single-knot beauty mark; age lines in fine embroidery beside stubble as brushed-up darker nap.
- **Phone read:** three dolls at Wander distance, Very light, Warm tan and Deep, side by side on grass: faces readable, skin matte and clearly separate from hair and sweaters.

Sidebar text: Surface — "Fine needle-finished wool felt. Matte, warm, soft." Where it is used — "Player and every human resident: faces, necks, mitten hands." Scale and direction — "Grain shows in Look Closer, melts away at Wander. Proposed until measured." Sources and status — "MAT-015 r01 · D-042 · plan approved."

### 4. Lighting and variation

Neutral light for the swatches; day, dusk and night (with lavender shadow) for the states. Permitted to vary: band order direction, the specific face used for each detail, cuff and collar colours (use existing CH-10 lavender knit). Must not change: CH-10 tones, face language, blush rule, or the shared fibre.

### 5. Technical production notes and acceptance

Negative space and articulation: not applicable to a material swatch; at fitting, skin must never show through or clip at the cuff, collar or hairline (checked on the asset, not here). Construction: one tileable fibre normal and roughness map shared by all tones, tinted base colour, baked in Asset Foundry under the D-039 textured-materials pass. Face details are texture or decal work, not geometry. Verify on the phone in PlayCanvas before any runtime use.

### 6. Visual review checklist

- All panels present and labelled; eight tones named exactly as CH-10.
- Fibre identical in every band under raking light; no coarser or mottled deep tones.
- Deep reads warm and rich in all four states, with no grey or ashy haze.
- Face details match the list; face language unchanged from CH-10.
- Nothing glossy, vinyl, knit-patterned or fuzzy.

## Part 2 — Image-generation brief

Original two-page material study for a cozy handcrafted storybook game, titled "MAT-015 · Doll skin", on plain parchment (#FFF3DF) with soft warm labels in the game's serif.

Page 1, "Repeat, light and maps": a long felt swatch divided into eight equal bands from very light to deep, labelled Very light, Light, Light medium, Medium, Warm tan, Brown, Dark brown, Deep, matching the attached CH-10 sheet exactly. The skin is one fine, dense, needle-finished wool felt: matte, warm, soft, with a faint even fibre grain, identical in every band. Only the colour changes. Below: a doll's round cheek in the Medium tone; a mitten hand coming out of a lavender knit cuff with a small thumb seam; a ruler bar; the same eight-band swatch under low raking light and under even neutral light; the Deep and Very light doll faces side by side in day, dusk, night inside a soft lavender shadow, and a close-up; five small map tiles labelled Base colour, Normal, ORM, Emissive ("None"), Tint mask; six small value swatches.

Page 2, "Joins and face details": six close-ups: yarn hair meeting felt skin at the hairline; collar to neck; cuff to mitten hand; dry-brushed blush with a small embroidered smile and dark oval satin-stitch eye with a white highlight; freckles as tiny French knots and a beauty mark as a single knot; fine embroidered smile lines beside stubble as a short patch of darker brushed-up felt. Then three small dolls far away on grass, very light, warm tan and deep, faces still readable.

Deep skin must look rich and warm, never grey, dusty or ashy, with highlights tinted from the skin itself. Keep the dark oval eyes, soft blush and small smile from CH-10. No plastic shine, painted vinyl, realistic pores, knit stitches on the skin or fuzzy halo. Original design. Caption: "MAT-015 · Doll skin — concept target, not gameplay".

Attach: CH-10 (identity and tones) and CF-06A (material language).

## Handoff

- Plan: `concept-art/engine/plans/MAT-015-surface-study-r01.md`, r01; the immutable plan commit is given in the handoff message.
- Approval: founder approved this exact saved revision on 2026-12-11. Panel guide saved alongside the plan. Next action when artwork generation is separately requested: prepare the guided sheet, attach CH-10 and CF-06A, generate the required panels and review against section 6.
- Blockers: none.

## Generation and review record

- Rendering authorized on December 20, 2026 at 06:11 Pacific. Recovered textile swatches were used as a draft starting point; verified CF-06A and CH-10 images governed the final comparison.
- Approved output: `concept-art/wardrobe/MAT-015-surface-study-r01.png`
- Companion page: `concept-art/wardrobe/MAT-015-surface-study-r01-page-2.png`
- Page 1: 1536 × 1024 · 2673272 bytes · SHA-256 `4bf5fefdea8bd183a7b11978496d933a44437f679ec45b0a5944b6a0aac4aba5`.
- Page 2: 1536 × 1024 · 2498579 bytes · SHA-256 `d0c1e6c9be7e20e3599802b73f6ebb686b0912a403afee2cb9b6c0fd421724a6`.
- **Agent review:** `appearance reference`. Momo and Selvedge inspected the exact revised pages. The corrected pages preserve the eight CH-10 tone identities, finer uniform felt, warm Deep illustrations, a face-only tint diagram and restrained stitched details.
- Founder artistic verdict: approved. Serena accepted both exact pages on December 20, 2026. Appearance references only; not editable project replacements, production maps, measured palette or gameplay.
