# Founder workflows

The paths below use the words shown on screen. Follow a path from left to right. For illustrations of each action on both screen sizes, use the [screenshot index](screenshot-index.md).

## 1. Find the next assignment

1. **Studio app → Assets → Overview → Where to resume**. To pick up your own draft, use **Last sheet on this device → Continue**. For the next production action, read **Most actionable now → Open**. For a fresh planning task, use **Next new sheet to plan → Open**.
2. On the asset page, expand the row bearing the sheet assignment ID. Read **Next step, yours** or **Next step, an agent's**. Check **Waits for**, the stage, existing plans, sheets and Foundry records. A sheet with existing references may call for inspecting them first.
3. For a known ID use **Assets → Browse → Sheets**, enter it in **Search name, code, alias or sheet**, then tap the result. For group membership use **Collections**. **Overview → Why this order** explains why held, prerequisite-blocked, optional or conditional sheets were skipped. A recommendation does not release a founder hold.

## 2. Prepare a planning prompt and get an approved plan

1. **Inside Studio**, open the assignment and tap **Start concept plan**. Read the assignment ID, proposed filename, source references, coverage and save-before-approval instruction. Tap **Copy**, or **Save as …-assignment.md**. The saved Markdown is the assignment you give the planner.
2. **In ChatGPT or Claude Code**, paste the assignment or supply its Markdown. A repository-capable contributor prepares the specification and generation brief, saves the exact plan revision under `concept-art/engine/plans/` on remote main, verifies the files, and returns the revision, commit and reference list. A chat without repository access needs a repository-capable contributor for that step.
3. **Founder, in the planning chat**, approve or request changes to that exact revision. Have the contributor record the decision. Material changes require a new saved revision. This produces the plan record that a subsequent Studio build can display. [Concept Engine approval and resume procedure](../../engine/README.md)

## 3. Open the plan and create the sheet

1. **Plans → [code and revision]**. Alternatively open **Assets → [assignment] → Plans and approvals → [plan ID]**. Confirm the status and date. Read **Plan text**, **Brief JSON**, required panels and references. An existing approved plan can be used without preparing a new prompt.
2. On the plan detail tap **New sheet for this plan**. On an eligible assignment page the equivalent button reads **New Studio sheet from [plan ID]**. Studio opens the assigned layout family and inherits identity, plan link, proposed palette, written specifications and proposed requirements as available. Check **Studio → Handoff → Identity** and **Plan**.
3. For layout exploration without a plan, use **Blank sheet for this assignment** when offered. For a free-standing practice sheet use **Projects → Start a sheet → [family] → New sheet**. Enter a recognizable **Studio → Sheet → Asset name**. A blank template alone supplies neither production identity nor approval.
4. To connect an existing sheet, use **Handoff → Identity → Sheet** to enter the register assignment. Under **Plan**, choose the exact revision and tap **Link** or **Relink**. Check the displayed ID, status and date. Linking an existing project records the relationship. Starting a new sheet from a plan also initializes its content.

## 4. Copy generation instructions

| What you need | Inside Studio |
| --- | --- |
| The plan's prepared generation brief | **Plans → [revision] → Generation brief → Copy brief**. |
| One illustration | Open the sheet, select the image panel, then **Artwork → Review → Copy generation brief**. On a phone the panel may be selected before its editor opens. Tap **Artwork** to see it. |
| One coordinated section | **Studio → Handoff → Briefs for groups of panels → [section name]**. The section button itself copies the brief. It includes the visible panels in that page/section, even panels already filled. |
| All outstanding image briefs | In the same area tap **Every panel still without art**. The clipboard receives briefs grouped by section. Studio reports when every panel already has artwork. |
| A complete generation package | **Studio → Generate**. Choose **For**, choose and order **References** (search, filters, a tap on a preview to enlarge it, ↑ ↓ to reorder; the numbers match the prompt, both ZIPs and Sunburst), check **What goes into the prompt**, then **Copy prompt** and **References (ZIP)**, or **Generation package (ZIP)**. The package carries the plan brief, numbered reference images, layout, canonical rules, palette, requirements and destination notes. |
| Artwork made elsewhere | **Generate → Import artwork made elsewhere**, choose the tool used, **Model** if known and **For panel**, keep or edit the suggested **Name** (for example BOT-023 — Front), then **Import artwork**. The picture appears at once under **References** and **Generated and imported artwork** with its record, unticked. **Rename** changes only its name. **Place in selected panel** adds it as a draft. |
| Sunburst, optional and paid | On the hosted Studio only: **Generate → Sunburst**, read the estimate, **Generate with Sunburst → Spend up to $…**. See the [Founder’s Guide](founders-guide.md#generate-with-sunburst). |

**Outside Studio**, when generation is separately authorized, paste the chosen brief or package prompt into the ChatGPT image-generation conversation and supply the actual approved reference images, in the package's numbered order when you use one. A path in the pasted text cannot supply the image. Check the exact revision, holds and reference availability first. **NOT FOR GENERATION YET** means stop at planning. A copy operation only puts text on the clipboard. Save externally produced files and their prompt, generator, date and source information for import and repository custody. [Concept Engine handoff](../../engine/README.md)

## 5. Import an illustration and arrange it

1. **Studio → [page] → Artwork**. Tap the desired picture panel or choose its slot ID in the list. For a small or overlapping target use **Layers → Slots on this page → Filter slots**. Read the selected ID before replacing anything.
2. Tap **Import image** and choose a PNG, JPEG or WebP from the file picker. Or choose **Choose from library → [thumbnail] → Use whole image in [panel]**. A saved crop uses **Use in [panel]**. Matching imported bytes reuse the registered artwork. The imported image starts unreviewed.
3. If the tool obscures the canvas, tap **Done**. With the picture selected, start a one-finger drag inside that panel to position it. Start a two-finger pinch there to scale it. A gesture started outside the selected artwork moves or zooms the view. **Fit to screen** recenters the view.
4. For a different part of the source, tap **Artwork → Crop…**. Drag inside the frame to move it or drag a corner to resize. Tick **panel shape** to constrain proportions. **Whole image** resets the frame. Tap **Apply** to keep it or **Cancel** to leave it. The crop uses original image pixels.
5. For repeatable placement use **Scale**, or scroll to **Precise values**. Enter source crop **x, y, w, h**, choose **Fit whole crop** or **Fill the panel**, then adjust **Ground y**, **Zoom**, **Offset x**, **Offset y** or **Feather** as needed. **Reset position** resets zoom and offsets. **Undo** reverses one gesture. A crop or placement never edits the registered original.

## 6. Edit text, colors and layout

1. **Text → [label or note]**. Edit the text, then tap outside the field to commit it. The editor describes the slot's wrapping behavior. Check the sheet at its intended viewing size and **Sheet → Checks** on each edited page.
2. **Text → [swatch]**. Enter **Name**, **Hex** as six hexadecimal digits preceded by #, and **Value from**. Alternatively use the color picker. For palette reuse use **Sheet → Shared palettes → Save this sheet's palette**, name it, then choose it in another sheet and tap **Apply to swatches**. Plan palettes can also appear in the selector. Values fill in sheet order and locked swatches keep their values.
3. **Layout → Show layout guides** to see structure. Adjust the offered **Optional pages**, **Optional sections**, **Panel counts** or **Row heights on this page**. Switch pages to change another page's rows. **Reset layout** restores the family defaults. **Save this layout as a preset** makes the configuration available to other sheets of that family on this device.
4. **Layers** controls groups of content. **visible** controls one slot. Use **locked (protects approved content from edits)** to prevent unintended changes. Recheck the page, coverage and overflow after layout changes.

## 7. Review artwork and record the decision

1. Compare the actual panel and full page against the approved references and plan. Inspect framing, scale, silhouette, colors, legible labels and required states.
2. Select the illustration. Under **Artwork → Review** choose **draft**, **needs changes** or **approved**, enter **Note (optional)**, then tap **Record review**. The badge and dated entry record the decision for that panel on this sheet. A correction note should identify the change. Lock a finished slot separately if desired.
3. After artwork changes, look for **art changed since**, inspect the new revision, and record a fresh decision. Under **Handoff → Panels**, tap any row to jump to it. **Outside Studio**, have the repository contributor record the founder's verdict for the actual delivered asset and revision in the authoritative records. The Studio's local panel reviews travel with the project.

**Lantern Workshop check before founder review.** The producer and a separate reviewer open the actual art. Check it against the approved plan, prior artwork and applicable material standards, at thumbnail size and panel by panel. Correct only the deficient area and keep the working parts. The Workshop allows up to two corrections after the first render; unresolved candidates are held. Use the existing reference and art statuses: only the founder can accept artwork, and the art verdict is not a Foundry pass. [Review checklist and reference search](../../engine/visual-review/README.md).

## 8. Use the artwork library and batch tools

1. **Library**. Select a **Show** filter, folder or search term. Tap the original to inspect **Status**, **Provenance** and **Open full image**. Tap **Favourite**, or enter comma-separated tags and tap **Save tags**. Use **Add to collection… → New collection…** or pick an existing collection. Favourites, tags, collections and crops are local to this device until backed up.
2. To split a plate, select the starting image panel first. Use **Artwork → Fill several panels → Split a plate from the Library**, open the plate and expand **Split into panels**. Set **Rows**, **Columns**, **Trim edges %** and **Gutter px**. Check the preview. **Save [count] crops to this device** stores rectangles and provenance. **Place in order from [panel]** fills eligible panels from that point in its section. Use **Library → Show → Crops on this device** to retrieve a crop later.
3. For separate files choose **Artwork → Fill several panels → Choose files** at the first destination panel. Select the files together. Check each step and the final filled/skipped/left-over report. Filled, locked and approved panels are protected in ordered fills. **Undo** reverses the placements as one action. Saved library crops are separate device items.
4. During a batch **Stop after this step** lets the current item finish. Inspect item results. **Retry failed** appears for retryable failures. Tap **Close** when finished. A completed step may coexist with failed or skipped items.
5. With at least two drafts, **Projects → Package several drafts at once**. Tick the wanted drafts and tap **Package selected**. Read the progress and outcome, then save the resulting file. Multiple successful packages are collected into one ZIP.

## 9. Understand production readiness

1. **Handoff** opens on a readiness card. **Incomplete** means a hard blocker, such as missing identity, absent/unapproved plan, missing required art, placeholders or a source problem. **In review** means other blockers remain, such as required draft panels, requested changes or incomplete construction statements. **Ready for handoff** means the documentation checks have no blockers. Notes may remain.
2. Follow each linked panel issue. Review **Identity**, **Plan**, **Panels** and **Construction requirements**. For a linked plan, **Propose from plan** brings in proposed statements. Use **Add requirement**, select its kind and basis, and describe it. **verified** requires a repository evidence path. **not-applicable** requires a reason. Physical categories require statements about negative space and articulation. Leave unmeasured claims **proposed**.
3. **Outside Studio**, Asset Foundry receives physical asset documentation, selects the construction route and verifies actual geometry, articulation, export and runtime behavior. Non-mesh destinations use their implementation instructions. A successful ZIP export or a green documentation card does not grant artistic or technical acceptance. [Readiness model](../src/production.js) · [Asset Foundry](../../../asset-foundry/README.md)

## 10. Export and deliver

1. **Studio → Export and save** (down-arrow icon beside Undo and Redo). For PNG choose **PNG 1×**, **PNG 2×** or **PNG 3×**, optionally tick **all pages**, then **Export PNG**. Multipage PNG generates a file per page. **Export SVG** exports the current page. Switch page and repeat for separate SVGs. **PDF, this page** and **PDF, all pages** explicitly select PDF scope.
2. For individual rendered crops use **Panels at native size (ZIP)**. For structured documentation use **Asset spec (JSON)**. For the complete set use **Production package (ZIP)** here or under **Handoff → Deliver**. Incomplete projects can export. Inspect **readiness.json** before handing the result to someone else.
3. In the package look for page PNGs at 2×, SVGs, an all-pages PDF, available original sources and panel crops, available plan copies, palette and provenance, editable project, review/revision history, README and checksummed manifest. Physical destinations include pending Foundry seeds when applicable. Other supported destinations include **implementation.json**. Read the package README for the next recipient's instructions.
4. On iOS, when a file row appears, tap **Save or share** and use **Save to Files** in the system sheet. For a package started in Handoff, look in **Export and save** for the prepared row. Batch packages and backups appear on **Projects**. Where file sharing is unavailable the app downloads instead. Verify the named file in Files before closing the Studio.

## 11. Save, recover and resume

1. Before leaving a sheet, finish the field and look beneath its title for **Draft saved on this device** with the time. To keep an intentional checkpoint use **Sheet → Name this revision → Save revision**. That revision's **Restore** opens it and saves a “before restoring” snapshot of the current sheet.
2. For one portable sheet use **Export and save → embed images (opens on any device) → Save project file**. Save the resulting `.wsh-studio.json` in Files. On the receiving device open **Projects → Open a project file**, choose that JSON, and verify the title, artwork and **Sheet → Checks**.
3. For all local work use **Projects → Backup and recovery → Back up all drafts**. The backup also carries named revisions, library organization and generated or imported artwork. Save the dated backup JSON outside the browser. On the destination device choose **Restore a backup** and select it. Review the reported counts under the restore notification, then **On this device → Open** the desired draft. The merge keeps newer local drafts and library items, and deduplicates named revisions.
4. After interruption use the same browser and site. **Projects → Continue** opens the latest saved draft. Use **On this device → Open** for another one. Check its identity, plan revision, panel decisions and readiness before continuing. A batch left open in a still-running tab retains its progress dialog. After a reload, check actual saved placements or exported files before repeating a batch.
5. If the draft is missing, restore the device backup, open an individual project file, or extract `project/*.wsh-studio.json` from a saved production package and open that. For committed work, use **Projects → In the repository → Open** where listed. For a planning interruption, the repository contributor retrieves the exact saved revision, recorded approval, active hold and next action before resuming. [Recovery cases](troubleshooting-reference.md)
