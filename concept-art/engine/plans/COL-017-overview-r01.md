# COL-017 — Garden & utility overview r01

- Status: `art-approved` — founder accepted both pages 2026-12-22 (Sentinel_92dd63ed90508191b569c097fc32b766).
- Assignment: COL-017-overview, category prop, required group, revision 1, no prior plan or sheet.
- Outputs: `concept-art/places/COL-017-overview-r01.png`, `concept-art/places/COL-017-overview-r01-page-2.png`.
- Pinned source: `a82b907d10a4e4d5b670b3415a61d16adac476b8`.

## Production specification

- **PRP-001 Watering can** — Original CH-17 subdued aged copper can, cylindrical body, separate arched top carry handle, rear loop handle, long angled spout with perforated rose and small lid/fill opening. One spout, no duplicate handles, matte copper patina; consistent handing across views.
- **PRP-002 Garden tools** — Original CH-17 small rounded grey metal hand trowel with warm wooden grip and hole at handle end, moss-sage rectangular six-cell seed tray (2×3), visible separate wells, holes/soil inserts concept only. Both retained within family; not new IDs.
- **PRP-003 Basket** — CF-01 woven honey willow harvest basket, one arched carry handle attached at opposite rim points, cream linen cloth with embroidered rose leaf motif, empty and apple-filled context; no handle penetration.
- **PRP-004 Pot** — LM-06 muted dusty lavender/blue ceramic vessel with ochre leaf motif and cream/rose botanical variant. Representative open gently rounded pot with rolled rim, hollow interior, stable foot, drainage hole underside as proposed planting-pot variant (not the sealed vase PRP-012).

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
- `concept-art/characters/CH-17-the-gardener.png`
- `concept-art/places/LM-08-wayside-objects-and-small-mysteries.png`
- `concept-art/scenes/CF-01-orchard-approach.png`
- `concept-art/places/LM-06-little-bakery.png`
Exact visually inspected blobs: CH-17-the-gardener.png ade6bbc759e9d363a912bf9a93e12749501df987; LM-08-wayside-objects-and-small-mysteries.png 548d0f84d6b4eeb9da24705d2e45cbae97e41b74; CF-01-orchard-approach.png 323c3f7e874ee6fc9277b471a2866ee85bad2abc; LM-06-little-bakery.png 0a4a5280f3243f9765a19df7f15ea7ade9d4c548.

## Exact Studio arrangement

Page 1: Five model-view rows: can, trowel, six-cell tray, basket, pot, with Front, Rear, Side, Three-quarter, Top (same physical object across views). Trowel and tray grouped under PRP-002; all four IDs exactly. Six palette chips; common illustrative size strip beside mitten hand silhouette.

Page 2: Four large group detail cards: PRP-001 upright vs tilted watering state (droplets emerge only from perforated rose), fill opening, underside base, two grip cues; PRP-002 trowel blade/grip/end hole and tray underside, six wells empty/filled; PRP-003 empty/filled basket and open handle/underside woven foot, gripping hand clear; PRP-004 empty pot/soil-filled plus actual hollow/rim and proposed drainage hole, stable base. Small shared material macro strip, no new mechanic or mandatory garden actions. No exact volume/dimensions or hand fit.

- **PRP-001 Watering can** (generate; `lineup.lineup.member-1`): Original CH-17 subdued aged copper can, cylindrical body, separate arched top carry handle, rear loop handle, long angled spout with perforated rose and small lid/fill opening. One spout, no duplicate handles, matte copper patina; consistent handing across views. Matched front, rear, side, three-quarter and top in grouped row.
- **PRP-002 Garden tools** (generate; `lineup.lineup.member-2`): Original CH-17 small rounded grey metal hand trowel with warm wooden grip and hole at handle end, moss-sage rectangular six-cell seed tray (2×3), visible separate wells, holes/soil inserts concept only. Both retained within family; not new IDs. Matched front, rear, side, three-quarter and top in grouped row.
- **PRP-003 Basket** (generate; `lineup.lineup.member-3`): CF-01 woven honey willow harvest basket, one arched carry handle attached at opposite rim points, cream linen cloth with embroidered rose leaf motif, empty and apple-filled context; no handle penetration. Matched front, rear, side, three-quarter and top in grouped row.
- **PRP-004 Pot** (generate; `lineup.lineup.member-4`): LM-06 muted dusty lavender/blue ceramic vessel with ochre leaf motif and cream/rose botanical variant. Representative open gently rounded pot with rolled rim, hollow interior, stable foot, drainage hole underside as proposed planting-pot variant (not the sealed vase PRP-012). Matched front, rear, side, three-quarter and top in grouped row.
- **Scale silhouettes** (generate; `lineup.silhouettes.silhouettes`): Representative silhouettes in common illustrative hand-relative scale; no measured size.
- **Phone read** (generate; `lineup.distance.distance`): Illustrative small garden/shelf worktop context, no gameplay or device claims.
- **Grip scale** (generate; `lineup.scale.with-resident`): Neutral mitten-hand silhouette and props; no new character design or physical fit.
- **Material detail 1** (generate; `lineup.details.detail-1`): Original CH-17 subdued aged copper can, cylindrical body, separate arched top carry handle, rear loop handle, long angled spout with perforated rose and small lid/fill opening. One spout, no duplicate handles, matte copper patina; consistent handing across views. Macro of actual material, seam or joint.
- **Material detail 2** (generate; `lineup.details.detail-2`): Original CH-17 small rounded grey metal hand trowel with warm wooden grip and hole at handle end, moss-sage rectangular six-cell seed tray (2×3), visible separate wells, holes/soil inserts concept only. Both retained within family; not new IDs. Macro of actual material, seam or joint.
- **Material detail 3** (generate; `lineup.details.detail-3`): CF-01 woven honey willow harvest basket, one arched carry handle attached at opposite rim points, cream linen cloth with embroidered rose leaf motif, empty and apple-filled context; no handle penetration. Macro of actual material, seam or joint.
- **Material detail 4** (generate; `lineup.details.detail-4`): LM-06 muted dusty lavender/blue ceramic vessel with ochre leaf motif and cream/rose botanical variant. Representative open gently rounded pot with rolled rim, hollow interior, stable foot, drainage hole underside as proposed planting-pot variant (not the sealed vase PRP-012). Macro of actual material, seam or joint.
- **Member close-up 1** (generate; `members.members.close-1`): Original CH-17 subdued aged copper can, cylindrical body, separate arched top carry handle, rear loop handle, long angled spout with perforated rose and small lid/fill opening. One spout, no duplicate handles, matte copper patina; consistent handing across views. Separate appropriate underside/foot, grip/opening, articulation/ states when relevant; static ornaments do not emit.
- **Member close-up 2** (generate; `members.members.close-2`): Original CH-17 small rounded grey metal hand trowel with warm wooden grip and hole at handle end, moss-sage rectangular six-cell seed tray (2×3), visible separate wells, holes/soil inserts concept only. Both retained within family; not new IDs. Separate appropriate underside/foot, grip/opening, articulation/ states when relevant; static ornaments do not emit.
- **Member close-up 3** (generate; `members.members.close-3`): CF-01 woven honey willow harvest basket, one arched carry handle attached at opposite rim points, cream linen cloth with embroidered rose leaf motif, empty and apple-filled context; no handle penetration. Separate appropriate underside/foot, grip/opening, articulation/ states when relevant; static ornaments do not emit.
- **Member close-up 4** (generate; `members.members.close-4`): LM-06 muted dusty lavender/blue ceramic vessel with ochre leaf motif and cream/rose botanical variant. Representative open gently rounded pot with rolled rim, hollow interior, stable foot, drainage hole underside as proposed planting-pot variant (not the sealed vase PRP-012). Separate appropriate underside/foot, grip/opening, articulation/ states when relevant; static ornaments do not emit.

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

Two polished wide landscape parchment concept sheets with crisp ink lettering and fine gold rules, matched handmade storybook miniatures. PRP-001 Watering can: Original CH-17 subdued aged copper can, cylindrical body, separate arched top carry handle, rear loop handle, long angled spout with perforated rose and small lid/fill opening. One spout, no duplicate handles, matte copper patina; consistent handing across views. PRP-002 Garden tools: Original CH-17 small rounded grey metal hand trowel with warm wooden grip and hole at handle end, moss-sage rectangular six-cell seed tray (2×3), visible separate wells, holes/soil inserts concept only. Both retained within family; not new IDs. PRP-003 Basket: CF-01 woven honey willow harvest basket, one arched carry handle attached at opposite rim points, cream linen cloth with embroidered rose leaf motif, empty and apple-filled context; no handle penetration. PRP-004 Pot: LM-06 muted dusty lavender/blue ceramic vessel with ochre leaf motif and cream/rose botanical variant. Representative open gently rounded pot with rolled rim, hollow interior, stable foot, drainage hole underside as proposed planting-pot variant (not the sealed vase PRP-012). Page 1: Five model-view rows: can, trowel, six-cell tray, basket, pot, with Front, Rear, Side, Three-quarter, Top (same physical object across views). Trowel and tray grouped under PRP-002; all four IDs exactly. Six palette chips; common illustrative size strip beside mitten hand silhouette. Page 2: Four large group detail cards: PRP-001 upright vs tilted watering state (droplets emerge only from perforated rose), fill opening, underside base, two grip cues; PRP-002 trowel blade/grip/end hole and tray underside, six wells empty/filled; PRP-003 empty/filled basket and open handle/underside woven foot, gripping hand clear; PRP-004 empty pot/soil-filled plus actual hollow/rim and proposed drainage hole, stable base. Small shared material macro strip, no new mechanic or mandatory garden actions. No exact volume/dimensions or hand fit. Preserve shape and materials between views and pages, no duplicate IDs, no invented mechanisms, correct plausible joints and grip clearances as concept intent. Footer concept art only; no measured fit, safety, texture or gameplay validation. Inspect visual panels and labels before delivery, correct meaningful problems.

## Open items

- Non-blocking: Actual measured geometry, grips, fit, safety, articulation, texture, device and gameplay remain unverified.
- Completed: Founder artistic acceptance recorded 2026-12-22.


## Artistic acceptance and visual QA

Founder accepted both pages 2026-12-22. Momo and independent Selvedge reviewed exact artwork. Five matched object rows, four member cards, six cells and six bottoms, copper lid/opening, woven basket, hollow glazed pot and drainage hole. Page 1 governs blue pot cream/honey rim and foot finish; Page 2 illustrates alternative glaze. No measured dimensions, grip fit, safety, textures or gameplay validation.

- `COL-017-overview-r01.png` — 2838654 bytes; SHA-256 `90e2afa32f11b2d0d04493f62b09487c2506784b91fead006f97b065b199c062`.
- `COL-017-overview-r01-page-2.png` — 2575991 bytes; SHA-256 `fc5559507f5dbef4a42ff6e8135bbb6062220ff03f937358efaf36b85c66e5ca`.
