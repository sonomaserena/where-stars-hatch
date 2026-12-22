# COL-018 — Household overview r01

- Status: `art-approved` — founder accepted both pages 2026-12-22 (Sentinel_92dd63ed90508191b569c097fc32b766).
- Assignment: COL-018-overview, category prop, required group, revision 1, no prior plan or sheet.
- Outputs: `concept-art/places/COL-018-overview-r01.png`, `concept-art/places/COL-018-overview-r01-page-2.png`.
- Pinned source: `a82b907d10a4e4d5b670b3415a61d16adac476b8`.

## Production specification

- **PRP-005 Book** — Ordinary cozy reading book, NOT Correspondence Book, Book of Two Stars or player UI. Match COL-033 rose/brown clothbound rounded spine, subdued gold stitched star on cover, warm cream paper, no text, no real personal data, no markings other than simple motif. Open and closed; page block and spine hinge.
- **PRP-006 Cookware** — Cottage-ready family in honey wood and cream ceramic (COL-016 plates) with muted aged brown metal for small lidded saucepan and shallow skillet, wood handle/wood spoon, cream ceramic mixing bowl. Keep cookware and lids separate, hollow food-safe-looking interiors but no safety claims; not FUR-015 stove/cake or actual cooking mechanics.
- **PRP-007 Ornament** — Ordinary domestic small ornaments, simple carved honey wooden star with fixed hanging loop and cream/dusty rose stitched soft star with small linen loop, subtle folk motifs, both nonemissive. Inspired by accepted textile/decor craft; no replacements for DEC-012 window ornaments or festive overlay, no new IDs.

Handcrafted matte Celestial Folkcraft appearance, plausible directional wood, woven fibers, ceramic glaze, restrained aged metal. Keep hollow interiors, handle and loop openings separate; show meaningful grip/underside/contact, articulate lid and book covers where appropriate. No personal text or real player data. Preserve approved references and separate existing decor, correspondence, stove and food identities. All relative scale, volume, reach, fit, liquid behavior, safety, collisions and runtime unmeasured. No new mechanics or identities. Context illustrative, not actual game layout.

### Sources
- `AGENTS.md`
- `governance/branches.md`
- `design/asset-register.json`
- `design/visual-spec.md`
- `design/celestial-folkcraft.md`
- `concept-art/engine/README.md`
- `concept-art/engine/coverage.json`
- `concept-art/studio/templates/collection-lineup.layout.json`
- `asset-foundry/rendering/visual-development.md`
- `concept-art/places/LM-08-wayside-objects-and-small-mysteries.png`
- `concept-art/places/COL-016-overview-r01.png`
- `concept-art/places/COL-034-overview-r01.png`
- `concept-art/places/COL-033-overview-r01.png`
- `concept-art/places/LM-02-lanternwood.png`
- `concept-art/places/FUR-012-correspondence-r01.png`
Exact visually inspected blobs: LM-08-wayside-objects-and-small-mysteries.png 548d0f84d6b4eeb9da24705d2e45cbae97e41b74; COL-016-overview-r01.png 5575c630292f1d4ed711f4951eb3f27cc78e02eb; COL-034-overview-r01.png e01a7722b979b437143fce5856c4fa1ee8afa8e0; COL-033-overview-r01.png 2a1886cfecb894534091063389bd4ed60b05fab3; LM-02-lanternwood.png 07f1cda1a33c64f31a9ff4cffe28c197ef81e1bb; FUR-012-correspondence-r01.png ee83475844885ff58d90eaff365501eb576cff2d.

## Exact Studio arrangement

Page 1: Five or six model-view rows grouped under exactly three registered IDs: book, lidded saucepan, shallow skillet, cream ceramic bowl and ordinary ornament family (wood star and stitched felt star as two subrows). Matched front/rear/side/three-quarter/top (or meaningful edge view for flat objects). Six named palette chips and relative scale strip against neutral mitten-hand silhouette.

Page 2: Three large functional groups: PRP-005 closed/open blank cream pages, spine hinge, underside/back and grip; PRP-006 saucepan lid off/on and hollow pot with stable underside, skillet handle clearance and underside, bowl rim/interior/foot, wood spoon representative grip; PRP-007 wooden and felt star front/back/side, both separate loop details and hanging vs resting, no emission. Small material detail strip and quiet shelf/worktop context (no full cottage redraw). No functional/safety claims.

- **PRP-005 Book** (generate; `lineup.lineup.member-1`): Ordinary cozy reading book, NOT Correspondence Book, Book of Two Stars or player UI. Match COL-033 rose/brown clothbound rounded spine, subdued gold stitched star on cover, warm cream paper, no text, no real personal data, no markings other than simple motif. Open and closed; page block and spine hinge. Matched front, rear, side, three-quarter and top in grouped row.
- **PRP-006 Cookware** (generate; `lineup.lineup.member-2`): Cottage-ready family in honey wood and cream ceramic (COL-016 plates) with muted aged brown metal for small lidded saucepan and shallow skillet, wood handle/wood spoon, cream ceramic mixing bowl. Keep cookware and lids separate, hollow food-safe-looking interiors but no safety claims; not FUR-015 stove/cake or actual cooking mechanics. Matched front, rear, side, three-quarter and top in grouped row.
- **PRP-007 Ornament** (generate; `lineup.lineup.member-3`): Ordinary domestic small ornaments, simple carved honey wooden star with fixed hanging loop and cream/dusty rose stitched soft star with small linen loop, subtle folk motifs, both nonemissive. Inspired by accepted textile/decor craft; no replacements for DEC-012 window ornaments or festive overlay, no new IDs. Matched front, rear, side, three-quarter and top in grouped row.
- **Scale silhouettes** (generate; `lineup.silhouettes.silhouettes`): Representative silhouettes in common illustrative hand-relative scale; no measured size.
- **Phone read** (generate; `lineup.distance.distance`): Illustrative small garden/shelf worktop context, no gameplay or device claims.
- **Grip scale** (generate; `lineup.scale.with-resident`): Neutral mitten-hand silhouette and props; no new character design or physical fit.
- **Material detail 1** (generate; `lineup.details.detail-1`): Ordinary cozy reading book, NOT Correspondence Book, Book of Two Stars or player UI. Match COL-033 rose/brown clothbound rounded spine, subdued gold stitched star on cover, warm cream paper, no text, no real personal data, no markings other than simple motif. Open and closed; page block and spine hinge. Macro of actual material, seam or joint.
- **Material detail 2** (generate; `lineup.details.detail-2`): Cottage-ready family in honey wood and cream ceramic (COL-016 plates) with muted aged brown metal for small lidded saucepan and shallow skillet, wood handle/wood spoon, cream ceramic mixing bowl. Keep cookware and lids separate, hollow food-safe-looking interiors but no safety claims; not FUR-015 stove/cake or actual cooking mechanics. Macro of actual material, seam or joint.
- **Material detail 3** (generate; `lineup.details.detail-3`): Ordinary domestic small ornaments, simple carved honey wooden star with fixed hanging loop and cream/dusty rose stitched soft star with small linen loop, subtle folk motifs, both nonemissive. Inspired by accepted textile/decor craft; no replacements for DEC-012 window ornaments or festive overlay, no new IDs. Macro of actual material, seam or joint.
- **Member close-up 1** (generate; `members.members.close-1`): Ordinary cozy reading book, NOT Correspondence Book, Book of Two Stars or player UI. Match COL-033 rose/brown clothbound rounded spine, subdued gold stitched star on cover, warm cream paper, no text, no real personal data, no markings other than simple motif. Open and closed; page block and spine hinge. Separate appropriate underside/foot, grip/opening, articulation/ states when relevant; static ornaments do not emit.
- **Member close-up 2** (generate; `members.members.close-2`): Cottage-ready family in honey wood and cream ceramic (COL-016 plates) with muted aged brown metal for small lidded saucepan and shallow skillet, wood handle/wood spoon, cream ceramic mixing bowl. Keep cookware and lids separate, hollow food-safe-looking interiors but no safety claims; not FUR-015 stove/cake or actual cooking mechanics. Separate appropriate underside/foot, grip/opening, articulation/ states when relevant; static ornaments do not emit.
- **Member close-up 3** (generate; `members.members.close-3`): Ordinary domestic small ornaments, simple carved honey wooden star with fixed hanging loop and cream/dusty rose stitched soft star with small linen loop, subtle folk motifs, both nonemissive. Inspired by accepted textile/decor craft; no replacements for DEC-012 window ornaments or festive overlay, no new IDs. Separate appropriate underside/foot, grip/opening, articulation/ states when relevant; static ornaments do not emit.

## Palette

| Name | Hex | Source |
|---|---|---|
| Cream | `#F3E3C8` | Accepted cottage material anchor; illustrative not measured |
| Honey wood | `#ECA140` | Accepted cottage material anchor; illustrative not measured |
| Moss sage | `#918A59` | Accepted cottage material anchor; illustrative not measured |
| Lavender | `#A99BC9` | Accepted cottage material anchor; illustrative not measured |
| Dusty rose | `#D49A9C` | Accepted cottage material anchor; illustrative not measured |
| Muted brass | `#C98D36` | Accepted cottage material anchor; illustrative not measured |

## Image-generation brief

Two polished wide landscape parchment concept sheets with crisp ink lettering and fine gold rules, matched handmade storybook miniatures. PRP-005 Book: Ordinary cozy reading book, NOT Correspondence Book, Book of Two Stars or player UI. Match COL-033 rose/brown clothbound rounded spine, subdued gold stitched star on cover, warm cream paper, no text, no real personal data, no markings other than simple motif. Open and closed; page block and spine hinge. PRP-006 Cookware: Cottage-ready family in honey wood and cream ceramic (COL-016 plates) with muted aged brown metal for small lidded saucepan and shallow skillet, wood handle/wood spoon, cream ceramic mixing bowl. Keep cookware and lids separate, hollow food-safe-looking interiors but no safety claims; not FUR-015 stove/cake or actual cooking mechanics. PRP-007 Ornament: Ordinary domestic small ornaments, simple carved honey wooden star with fixed hanging loop and cream/dusty rose stitched soft star with small linen loop, subtle folk motifs, both nonemissive. Inspired by accepted textile/decor craft; no replacements for DEC-012 window ornaments or festive overlay, no new IDs. Page 1: Five or six model-view rows grouped under exactly three registered IDs: book, lidded saucepan, shallow skillet, cream ceramic bowl and ordinary ornament family (wood star and stitched felt star as two subrows). Matched front/rear/side/three-quarter/top (or meaningful edge view for flat objects). Six named palette chips and relative scale strip against neutral mitten-hand silhouette. Page 2: Three large functional groups: PRP-005 closed/open blank cream pages, spine hinge, underside/back and grip; PRP-006 saucepan lid off/on and hollow pot with stable underside, skillet handle clearance and underside, bowl rim/interior/foot, wood spoon representative grip; PRP-007 wooden and felt star front/back/side, both separate loop details and hanging vs resting, no emission. Small material detail strip and quiet shelf/worktop context (no full cottage redraw). No functional/safety claims. Preserve shape and materials between views and pages, no duplicate IDs, no invented mechanisms, correct plausible joints and grip clearances as concept intent. Footer concept art only; no measured fit, safety, texture or gameplay validation. Inspect visual panels and labels before delivery, correct meaningful problems.

## Open items

- Non-blocking: Actual measured geometry, grips, fit, safety, articulation, texture, device and gameplay remain unverified.
- Completed: Founder artistic acceptance recorded 2026-12-22.


## Artistic acceptance and visual QA

Founder accepted both pages 2026-12-22. Momo and independent Selvedge reviewed exact artwork. Six matched object rows, blank bound book, lidded saucepan and skillet, cream bowl and spoon, carved wood star with metal loop and stitched felt star with linen loop. Page 1 governs exact wood-star sprig; Page 2 shows hanging/resting and illustrative bowl underside. No measured fit, safety, texture or gameplay validation.

- `COL-018-overview-r01.png` — 2511100 bytes; SHA-256 `bc64b71aee2df4070b588a7bfcf0bd70bc3dcaf07606abfe985082712cabcda7`.
- `COL-018-overview-r01-page-2.png` — 2306450 bytes; SHA-256 `61c4786dd866ecd1bf2222478e23fef40afd200a1d72a5fe8c66c00f3c3c62c6`.
