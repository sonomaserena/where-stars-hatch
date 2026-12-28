# UI-003 · Getting dressed · r01

- Status: `approved` (2026-12-28)
- Category · interface · D-163 and D-164 · build row 2.17
- Subjects · UI-003 CH-10 CH-11 CH-12 CH-14 CH-15 FUR-018. First revision of this assignment. All earlier sheets stand.
- [Structured brief](UI-003-getting-dressed-r01.json) · [Panel guide](UI-003-getting-dressed-r01.guide.json) · `interface-states@1`
- Intended outputs · `concept-art/interface/UI-003-getting-dressed-r01.png` and `concept-art/interface/UI-003-getting-dressed-r01-page-2.png`

## Direction for ChatGPT after approval

Continue UI-001 from the births into the same open book. Keep a live, directly visible CH-10 on the nook rug above a thumb tray. Use three equal tabs in any order, You, Hair and Clothes. Keep Undo, Surprise me and I’m ready reachable from the first frame. Repeat the sewn collar label in reach. Use “You can change your mind at the mirror.” as a copy sketch.

Begin with a random whole look across all skins and hairstyles. Surprise me changes the look and preserves the name. Apply immediately, undo in one tap and restore the local draft on return. A player dresses only themselves. No timer, sale, lock, gender, slider, wheel, facial hair or later wardrobe controls. Only the worn look needs live geometry. Use illustrated choices. Birth search, time, DST, consent and chart states stay on UI-001.

**Materials and light.** Keep the indigo star cloth, gold stitch rule, warm parchment, dark serif headings and readable live body text. Felt discs, thread cards, wound yarn and honey pegs are distinct by silhouette. Match CH-14 page 3 skeins by eye to the original yarn samples, never to the page trim. Proposed print key only — Paper #FFF1D6, Ink #322338, Indigo #233366, Gold #D5A355. Match originals wherever they differ.

**Scale.** Pair with the 360 × 800 scene. Reserve 480 for the figure and 320 for the tray at standard size. Allow at least 48 × 48 logical units per target and 8 between neighbours. Keep the first visit free of companions. Use a shared ground line and neutral light for comparison strips. The scale anchors are CH-10 at 1.70 m in the nook plan and the fox at 0.775 ÷ 1.25 = 0.620 m as a Hatchling in the growth study. Keep each family's own shoe comparison. These are drawing checks only.

**Openings and movement.** Flat interface. Separate transparent ornament, thumbnail, live type, editable vector controls and focus outline. Keep the collar shortcut clear of the chin and safe insets clear of controls. Make every gesture available through labelled taps. Check thumb reach with either hand.

**My choices and permitted variation.** I chose a stitched check plus a double outline and the word Selected, paging with named Previous and Next buttons, and an in-tray name editor. Reflow rows and type freely within access rules. Keep all other identities, proportions and construction fixed.

## Plate instructions

Compose in Celestial Folkcraft on warm paper. Follow the guide in reading order. Give each view its own clean silhouette and set captions separately in Studio. Keep all player words provisional and editable. Supply clean art without baked labels or technical arrows.

### Page 1 · states

- **§01 You** (`states.screens.screen-1`) — Tall phone. Lay out eight named felt discs over two paged rows. Very light, Light, Light medium, Medium, Warm tan, Brown, Dark brown, Deep. Put thread choices directly after them.
- **§02 Hair** (`states.screens.screen-2`) — Show the active head front and back with a Turn button. The player pats the new hair. Offer the skeins underneath and keep the footer fixed.
- **§03 Clothes** (`states.screens.screen-3`) — Whole looks hang on separate pegs. Select the cardigan. Above, the player looks down at the sleeves without hiding the hem.
- **§04 One tap away** (`states.screens.screen-4`) — Random opening look, collar label and mirror reminder visible. Show I’m ready active without visiting a tab. The two stars still wait.
- **§05 Collar label** (`states.fields.field`) — Magnify the cloth tag sewn inside the back neckline. Mirror it below as “Your name · Pip” with an Edit action. Pip comes from a fictional birth page.
- **§06 Editing** (`states.fields.focus`) — Show Pip selected, visible caret, keyboard, Save and Cancel. Keep the footer above the keyboard. Save affects only what the game calls you.
- **§07 Empty name** (`states.fields.error`) — Retain the previous name. Tie “What shall we call you?” to the field and mark the error with text and an outline. Allow Cancel.
- **§08 Thread card** (`states.fields.search`) — Match CH-10 bottom row. Freckles and Beauty mark each have On and Off. Brows offer Arched, Straight and Thick. Preserve the exact side of the mark, eyes, blush and smile.
- **§09 First six heads** (`states.edge.edge-1`) — Six named thumbnails in reading order. Full Afro, Afro puffs, locs, box braids, cornrows, short coily crop. Retain coil, loc and braid construction at the rear.
- **§10 Next six heads** (`states.edge.edge-2`) — Repeat for loose curls, soft waves, bob, long straight, fade and shaved head. Pair each with a separate rear inset, as for the first six.
- **§11 Six pegs** (`states.edge.edge-3`) — Star sweater, embroidered cardigan, green overalls, golden pinafore, star hoodie and blue jumpsuit. Keep each complete approved combination together.
- **§12 Nine skeins** (`states.artwork.artwork`) — Isolated yarn strip in CH-14 order. Natural black, soft black-brown, ash brown, chestnut, copper red, golden blonde, silver-grey, lilac and rose. Any colour on any cut.
- **§13 Undo** (`states.icons.icon-1`) — Returning thread arrow with text. Show one tap restoring the previous full selection after Surprise me.
- **§14 Surprise me** (`states.icons.icon-2`) — Two stars swapping places with live label. Keep the selection announcement short and the name unchanged.
- **§15 I’m ready** (`states.icons.icon-3`) — Indigo primary button with cream lettering. Show rest, pressed and focus outlines clear of the gold trim.
- **§16 Selected** (`states.icons.icon-4`) — Tick, double seam and text survive greyscale. Show the neighbouring unselected card and a distinct outer keyboard focus ring.

### Page 2 · responsive

- **§17 Small phone** (`responsive.devices.phone-portrait`) — 320 × 568. Allow 320 above and 248 below. Use four 48-high rows for tabs, a paged choice, name and actions with 8 gaps and 32 total padding. Wrap type by borrowing stage space when enlarged.
- **§18 Phone sideways** (`responsive.devices.phone-landscape`) — 844 × 390. Figure left, thumb column right. At keyboard open shrink the stage and scroll only choices. Keep edits and exit reachable.
- **§19 Tablet upright** (`responsive.devices.tablet-portrait`) — 834 × 1194. Preserve a centred small tray. Compare 100 and 150 percent type. Add named Turn left, Turn right, Closer and Further controls beside the tray.
- **§20 Tablet sideways** (`responsive.devices.tablet-landscape`) — 1194 × 834. Use two panes and a bounded grid. At 200 percent reflow the grid into a list and let long names wrap.
- **§21 Wide screen** (`responsive.devices.desktop`) — 1440 wide. Centre the spread with rug left and choices right. Keep written names below thumbnails and show keyboard navigation independent of hover.
- **§22 Your name stays** (`responsive.consent.consent`) — Show a long fictional nickname wrapping on the tag and again after a random look. No second birth entry or sharing prompt.
- **§23 Look again** (`responsive.consent.sample`) — Sample saved look returning on the same tab and page. A returning garden may skip the one-time invitation.
- **§24 Focus route** (`responsive.access.focus-order`) — Number tabs, choices, turn and zoom, name, Undo, Surprise me and I’m ready. Arrow through peers. Return focus after edits. Announce “Afro puffs, selected” once.
- **§25 Threads on felt** (`responsive.access.contrast`) — Enlarge as a labelled proof grid. Repeat each of the five approved features on all eight named skins at fixed face size, Very light to Deep. Check mark visibility and brow shape at phone size. Flag losses for review without moving stitches.
- **§26 Quiet changes** (`responsive.access.static`) — Small phone at 200 percent type. Stack named actions above safe inset, keep a compact live figure and a scrollable list. Tap swaps front and rear stills. No spin, pat or sleeve flourish.

## Review before delivery

Count eight tones, twelve cuts, nine skeins and six looks. Read each label aloud with state. Test visible focus, undo and immediate exit on every stop. Target 4.5 to 1 text contrast and 3 to 1 controls. Verify later on devices. Check every caption against all 26 panels. Compare at phone size and close up against the same angles in the originals. Reject clipping, missing openings and colour drift. Correct only failed panels. Record output checksums and separate artistic review in the inventory.

## Pinned inputs

Repository artwork inspected. Attach the listed originals at full resolution after approval. No missing inputs. Synthetic examples only. All paths below are at `45f24df576a5dfb992000c06972e4e5e2c0177f3` in sonomaserena/where-stars-hatch. The brief also gives PNG checksums. Read only the named decisions and relevant sections.

- `design/decisions.md`
- `design/game-design.md`
- `design/build-plan.md`
- `design/visual-spec.md`
- `design/celestial-storybook-english.md`
- `design/playable-slice-decisions.md`
- `concept-art/engine/plans/FUR-018-dressing-nook-r01.md`
- `governance/making-art.md`
- `concept-art/engine/README.md`
- `concept-art/engine/coverage.json`
- `concept-art/README.md`
- `concept-art/interface/UI-001-birth-entry-r01-page-1.png`
- `concept-art/interface/UI-001-birth-entry-r01-page-2.png`
- `concept-art/interface/UI-001-responsive-accessibility-r01-page-1.png`
- `concept-art/interface/UI-001-responsive-accessibility-r01-page-2.png`
- `concept-art/wardrobe/CH-10-player-base-and-skin-tones.png`
- `concept-art/wardrobe/CH-10-identity-turnaround-r01.png`
- `concept-art/wardrobe/CH-11-collection-r01.png`
- `concept-art/wardrobe/CH-11-collection-r01-page-2.png`
- `concept-art/wardrobe/CH-14-collection-r01-page-3.png`
- `concept-art/wardrobe/CH-12-collection-r01.png`
- `concept-art/wardrobe/CH-15-collection-r01.png`
- `concept-art/places/FUR-018-dressing-nook-r01.png`

## Approval

Serena replied “Approved” on 2026-12-28 to the combined request for all four r01 plans and guides (Crosswalk #f7jcj2). The approved plan, brief and panel guide are preserved at `a8af2846a4ccb7c95bb72f34a727f00d08982dc0`. The brief compiler passed.

Next step is artwork by ChatGPT using the pinned references. Artwork review, credit spend, external transfers and production acceptance remain separate.
