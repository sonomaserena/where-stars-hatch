# Master Asset Register

Founder-approved December 10, 2026 (D-026). [Machine-readable register](asset-register.json) is the authoritative allocation and sheet-assignment index for the approved Concept Art Production Roadmap v2. The [Concept Engine](../concept-art/engine/README.md) governs actual briefs, [coverage](../concept-art/engine/coverage.json) governs required panels, [art inventory](../concept-art/README.md) governs registered outputs and recorded artistic review, and [Asset Foundry](../asset-foundry/README.md) governs construction and runtime gates. The register supplements these; it does not duplicate or supersede their acceptance records.

## Before planning any concept sheet

1. Resolve an existing identity or reserve a unique stable ID and working name in asset-register.json before preparing the plan. Search legacy art codes, related identities, and actual production records first. Preserve all existing filenames and runtime identifiers. New IDs are planning reservations, not orders to create new game assets. A family or type may later acquire separate child identities where independently designed/modelled; record parentId, keep the original family code and never recycle retired IDs. Use existing references rather than allocate duplicates.
2. Resolve or add the sheet assignment. Group = shared collection; focus = dedicated identity; both = separate group and individual assignments; system = state/comparison study. Apply the full relevant coverage.json panels, including each member's legible coverage, and supplement complex mechanisms, attachment, motion, geometry or distinctive identity when needed. Optional/conditional rows are not mandatory production orders. Group and focus sheets can share component art. Multiple pages belong to the same sheet assignment.
3. Use the assignment's code and purpose in CODE-purpose-rNN.md/json; reserve the next actual revision after checking plans and inventory. Existing historical paths are immutable. The register's revision 1 denotes an initial proposed revision, not a claim that a plan exists or that r01 is available. Human collection identifiers such as COL-TREES-GROUND have separate unique numeric document codes (e.g. COL-001) compatible with the current brief compiler; use those codes in the brief and list all covered asset IDs in the plan. Hatchling aliases such as CH-04:Hatchling retain the family code CH-04 and prefix the purpose with hatchling-, e.g. CH-04-hatchling-expressions-r01. Do not feed colon aliases or human collection names into the current compiler's code field. Document logical identity and purpose separately from source filenames.
4. Follow the mandatory save-before-approval gate; only generate after plan approval. Assemble/review in Studio, register real artwork in the inventory, and link the exact revision. Distinguish planned, reference-registered, needs-correction, founder-approved art, and independently validated production. No checkbox or completeness check authorizes modeling or acceptance. Update the register's pointers/status only when evidence exists; consult authoritative approval sources instead of copying an entire status history.
5. Pass the stable identity and exact sheet revision to Asset Foundry (assetId in its record); preserve existing runtime identifiers through explicit mappings, never rename models or change game code merely to conform. Seasonal states, angles, expressions, colors and simple modules reuse the asset ID; independently reusable objects can receive their own child ID. Use existing family recipes in the material library; MAT codes do not rename recipe keys.

The [Workshop reference finder](../concept-art/engine/visual-review/README.md) searches the current register for founder-accepted sheets and adds tagged design-source pointers. An internal visual review does not change the register. Update the existing assignment and exact asset pointer only after founder acceptance; no extra status or asset IDs are introduced.

## Allocation conventions

Legacy T01–06, G01–06, CH, LM and CF codes remain intact. New prefixes BOT (botanical), NAT (natural), MAT (material), TER (terrain), ARC (architecture), FUR (furniture), PRP (prop), FOD (food), WLD (wildlife), WAR (wearables, future allocation), DEC (decor), LGT (lighting), FX (effects), SKY (sky), BRD (brand identity and opening screen), UI (illustrated game interfaces) use three digits, monotonically allocated after checking current registry and inventory. COL-nnn document codes are permanent and distinct from human collection IDs. Existing CF scene codes and CH-08 expression overview remain legacy reference codes, not mesh IDs. Keep naming changes as metadata/aliases; do not recycle or silently replace identifiers. The register does not allocate unspecified individual variants, species, clothing designs or models yet.

## Current scope

253 identity/type/family/system records, 47 collection records, 226 distinct sheet assignments (217 required, 9 optional/conditional), including exactly 27 focused expression assignments. Covers all 21 coverage categories. These are planning counts, not counts of new images or finished assets. For registered but unaccepted references, verify coverage and acceptance before regenerating. T01 is a reference/pilot; T02 artwork needs correction and founder review. Existing approvals stay intact. New identities are reserved, with design/technical scope still to be refined during plans.

## Cottage production (D-027)

[ARC-001 architecture and gameplay brief](cottage-spec.md) governs the six required cottage sheets and new component/furniture/prop/decor assignments. Blueprint and shared-scale blockout precede final furniture dimensions. Reuse existing IDs and material/prop families; the extra collection sheets may share artwork with earlier collections. The indoor growth bed, outdoor resting variant, loft and all approved domestic/synastry features are required scope. Other categories' existing optional/conditional assignments remain unchanged. No accepted art or measured geometry is implied.

## The Living Rhythm (D-029)

[Ecology and availability specification](living-rhythm.md) governs botanical species, fungi, foliage, water plants, fairy-ring/meadow composition, sixteen wildlife identities and comparative availability. Reuse G04 for reeds/cattails, family IDs for parentage and states for buds/seed heads/fiddleheads; fairy ring is an arrangement, not a new mesh. All new assignments are required. Resident routines are behavioral requirements rather than new resident IDs or one art sheet per timetable. Preserve previous acceptance; no runtime completion implied.

## Starpost (D-030)

[Correspondence and gifts specification](starpost.md) governs the nine new identities and eleven required assignments. Reuse the writing desk, Mercury letters, book, gifts, frames and Button identity. The portable UI, physical mailbox and deliveries share one record; system study is not a new mesh. Resident routines and real-player consent and safety are gameplay requirements. No accepted art or runtime implementation implied.

## Where Wonder Sleeps (D-031)

[Title-screen and branding specification](title-screen.md) governs BRD-001 wordmark/emblem, BRD-002 2D composition, BRD-003 menu, and six required assignments. Reuse canonical subject identities for illustrated toys and props; variants and layers do not require duplicate 3D assets. Use branding-specific Concept Engine coverage and editable 2D handoff, not forced mesh construction. The Studio's wordmark and layered-graphic families give branding sheets an editable 2D handoff (D-035); BRD work may now use them following the founder’s December 10 release of the temporary hold. Name clearance and exact plan/art approval remain separate.

## Audio, railway and onboarding (D-032–D-034)

[Audio production register](audio-register.json) uses independent AUD IDs and is outside visual sheet counts. [Midnight Railway](midnight-railway.md) reserves five identities and six required studies using existing architecture/prop categories. [Book of Two Stars](book-of-two-stars.md) reserves two UI identities and five required 2D/interface studies; reuse Button, no new mesh, preserve privacy and synthetic fixtures. These refinements do not revise BRD plans; title-screen artwork follows its separate, released checkpoint. New UI category uses coverage-specific equivalents rather than forcing 3D fields; the Studio's interface-states family serves it (D-035).

## Studio integration boundary

M3 (D-028) reads the register through a checksummed copy in the Studio library index to identify sheet assignments and subjects in handoff packages and Foundry seeds. M4 (D-035) adds the read-only Assets workspace (search, collections, coverage, derived production stages, recommendations, validation findings), a layout family for every assignment, and blank sheets opened from an assignment, withheld under holds and open prerequisites. JSON here remains the only source of truth; the Studio never edits it. The private Studio deploy follows register, coverage, plan, title-screen hold and Foundry changes. Do not invent remote edits or synchronization. No Studio source, game runtime, deployment configuration or new service changes are authorized by D-029–D-034.

## Doll skin (D-042)

[Doll skin](doll-skin.md) reserves MAT-015 in Soft textiles and one required focused surface study. It is the skin of the player and every human resident, one felt across all eight CH-10 tones.
