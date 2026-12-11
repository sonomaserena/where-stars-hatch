# Experience Design in the Concept Art Studio

The Studio's Experience Design workspace covers branding, layered 2D illustration, modular components, responsive interface and motion studies. It is a shelf of five reusable sheet families inside the existing Studio. They share its library, projects, references, D-044 panel guides, prompt compiler, reviews and exports. Where Wonder Sleeps (the six BRD r01 plans) is the pilot. The decision is [D-048](../decisions.md#d-048--experience-design-families-and-the-lettering-exception). The assignment and acceptance criteria are in the [handoff](../experience-design-studio-handoff.md).

## 1. The families

Each family is an ordinary layout under `concept-art/studio/templates/`, compiled by the existing layout compiler. A guide shapes it with the D-044 controls it already has: counts, hidden optional sections, hidden optional pages and row weights. Nothing here is specific to one BRD sheet. Future HUD, Starpost, onboarding and menu work can open the same families.

| Family | What it holds | Pilot sheets |
| --- | --- | --- |
| `brand-identity@1` | Primary mark (1–2), letterform studies, construction, lockups, light/dark/mono variants, clear space, small sizes, palette, icons and favicons, mask; optional page of further studies | BRD-001 wordmark, BRD-001 emblem and icons |
| `illustration-master@1` | 16:9 master and 9:16 portrait reflow at their true ratios, values, details, light, palette; optional page of further studies | BRD-002 bedroom composition |
| `component-library@1` | Up to three pages of independently addressable parts (6 + 6 per page, each its own slot), details, z-order and assembled check, manifest; palette on page 1 | BRD-002 modular layers |
| `responsive-screens@1` | Five viewports (phone 9:16 and 16:9, tablet 3:4 and 4:3, desktop 16:9) for a first and a returning state, safe-area and type diagrams; optional page of control states, dialogs, flow and accessibility | BRD-003 responsive menu |
| `motion-storyboard@1` | Static baseline, states and extremes, layers and masks; optional storyboard page with up to twelve beats, reduced-motion stills, sound cues and a timing diagram | BRD-002 atmosphere and transition |

The viewport panels and the bedroom master keep their true aspect ratios at the default arrangement. Earlier families stay in the catalog unchanged, so existing sheets keep opening: `wordmark-identity@1`, `layered-graphic@1` and `interface-states@1`. Routing changed only for the six BRD purposes, in `PURPOSE_LAYOUTS`. `UI-002-celestial-icons` still uses `wordmark-identity@1`.

## 2. Lettering inside a picture

The default holds: no text, labels or numbers inside any picture, because the Studio and the game set captions. Two kinds of artwork exist to show words: a wordmark, and a menu mockup with its button labels. For those, a family marks a panel `lettering: true`. On such a panel only, a guide may add `"lettering": ["exact text"]`.

The Studio checks every quoted string against the approved plan, word for word and case included. It refuses lettering on any other panel. It allows at most 12 strings of up to 80 characters. Lettering reaches only generated and plate prompts. There it replaces the no-text line with "the picture contains exactly this text and nothing else". A supplied panel keeps its lettering as guidance only. The bedroom and component families mark nothing, so their pictures stay unlettered. Sheet captions never change.

Where the plan does not state a button's wording, the guide should not invent it. "Cancel" is an example: the menu plan says only "confirmation/cancel". Make that panel supplied, or record an open item.

## 3. Production method for each assignment

The founder's hybrid workflow maps onto the existing D-044 modes. Generation is one mode among several. Supplied is right for anything that must be exact, and it is the default for diagrams.

| Assignment | Supplied (made outside generation) | Generate or plate | Drawn or hidden |
| --- | --- | --- | --- |
| BRD-001 wordmark | Final letterforms as an editable vector master, clear space, 180/120/80 px reads | Exploratory hero and W/S/H letterform studies only, with exact `lettering` | Construction, icons and mask hidden: the plan asks for none |
| BRD-001 emblem and icons | Construction grid, clear space, favicon 16/32/48, app 192/512, mask: vector and optical geometry | Early emblem explorations, unlettered; a wordmark relationship only with exact `lettering` | Letterform studies hidden |
| BRD-002 bedroom | Accepted references, once they exist | Master vignette, portrait reflow, felt/wood/window details, warm and cool light | Values may be supplied or drawn from the master |
| BRD-002 modular layers | Parts cut from the accepted master; z-order and registration diagram; reassembly check | Missing isolated parts, matched to the master and to each other, on transparent or parchment ground | Unused part slots via counts |
| BRD-003 responsive menu | Ten viewport mockups drawn to exact dimensions with live type; control states; dialogs; flow; safe-area and type diagrams | Only a mood study where the plan allows, with exact menu `lettering` | Returning state never hidden; the plan pairs them |
| BRD-002 atmosphere | Timing diagram, masks cut from the master, the static equivalent | Curtain, star and lantern states matched to the baseline; storyboard beats | Sound cues as supplied icons or hidden; reduced-motion stills match the baseline |

These are recommendations for the guide author, not approvals. The guide records the actual choice per panel and cites the plan passage in `from`.

## 4. Contracts for guide authoring

[guide-contracts/](guide-contracts/) holds, for each of the six r01 plans:

- `<plan>.request.txt`: the exact message the Studio copies under **Copy guide request**. It covers the schema, the rules, every picture panel at the default layout with its shape, minimum pixels, required, lettering and optional flags, the count controls, the optional sections and pages, the text fields and swatches, and the full approved plan text.
- `<plan>.contract.json`: the same contract as data. It lists the family key and revision, the guide header to use (including `planSha256`), the pages, every section with its kind, ids, counts and flags, the controls, and the picture, text and swatch ids at the default layout.

Panel ids follow `page.section.panel`. A repeat's panels number `prefix-1 … prefix-N`, so ids follow the counts the guide chooses. Regenerate both files after any family or plan change with `node concept-art/studio/tools/guide-contracts.mjs`, and check them with `--check`. The Studio's own validation remains the authority.

ChatGPT authors the six guides creatively, unless the founder delegates that elsewhere. Keep one active writer for each guide.

## 5. Integrating the six guides

1. Save each guide beside its plan as `concept-art/engine/plans/BRD-…-r01.guide.json`: format `wsh-studio-panel-guide`, version 1, the plan id, `planSha256` from the contract, and the family from the contract.
2. Rebuild the library with `node concept-art/studio/tools/build-library.mjs`, then run `--check`. The index reports any guide errors per plan.
3. Validate each guide against its compiled family: `checkGuideShape`, then `validatePanelGuide` with the plan entry and its Markdown. Fix errors; read the warnings. Then check coverage by hand against the plan.
4. Push to main, which deploys the Studio under the existing authorization. Confirm the run in GitHub Actions. On the hosted Studio, prepare each sheet from **Plans** and look at captions, swatches, page order and prompt previews. Do not send a provider request.

A guide can also be pasted on a device as a draft, which is immediate. The repository file is the shared copy.

## 6. Limitations and dependencies

- **Guides are not written yet.** The final checkpoint, six validated guides available in the Studio, waits on authoring.
- **Accepted references come first.** A guide may be complete while the sheet still correctly reports Needs guidance:
  - BRD-002's modular layers and atmosphere depend on an accepted bedroom master.
  - The menu and emblem relationship depend on an accepted wordmark.
  - Record each missing reference as a blocking open item.
- **The founder's BRD-002 atmosphere device draft stays as it is.** It was made on `layered-graphic@1` and still opens on that family. Its guide names that family, so it will not paste onto the new `motion-storyboard@1` route. A new guide for the new family replaces it only when the founder chooses.
- **Fill fits the whole picture.** A row's height is shared by weight. Repeated panels in crowded arrangements can be wider or narrower than a screen's ratio. Artwork is fitted whole into its panel, never stretched, and supplied mockups keep their own pixels.
- **No editor beyond these sheets.** No vector editor, interactive prototype, animation authoring, runtime UI or title-screen work is included or authorized.

## 7. Validation record (December 11, 2026)

- **Focused Node tests** for the changed modules: catalog, layout, panel-guide, generation, production, batch, families, g5, register and sunburst, plus a new `experience-design.test.mjs` (lettering vs ordinary panels, routing, guide requests, aspect ratios). All passed.
- **Chromium text-overflow check** across all 24 families at default and maximum counts: clean.
- **One Chromium smoke pass** on the local Studio. Each BRD plan prepared its sheet on the new family. A pasted lettered guide went through the real plan route; its prompt quoted the exact title, and an unlettered panel kept the no-text rule. Invented wording was refused. No page errors.

These are emulated results. The hosted deployment is recorded in the Studio README.

**Founder acceptance — December 11, 2026 (06:27–06:30 PST conversation).** The founder explicitly accepted the deployed Experience Design workspace in ChatGPT: “I accept!” The D-048 workspace implementation is accepted for its delivered scope: five reusable sheet families, BRD routing, lettering exception and guide contracts. Record this as founder acceptance; do not request duplicate approval or reclassify the workspace as pending. No additional device-specific test result is asserted by this statement. The six-guide authoring/integration checkpoint, actual artwork/reference dependencies and separate generation authorization remain distinct; this acceptance does not waive them.
