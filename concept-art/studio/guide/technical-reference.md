# Concept Art Studio interface reference

Use **Assets** to decide what to work on, **Plans** to read the approved instructions, and **Studio** to edit the sheet. **Projects** is where you return to drafts. **Library** is where you find individual images and plates.

## Which interface this describes

This second edition (G4, December 10, 2026) describes the Studio as it stands after M5 and G4: seven editing tools including **Generate**, optional Sunburst, built-in **Help**, and no founder hold in force. The exact Git revision is recorded as `studioRevision` in the [edition record](edition.json). Help shows it beside the build you are running, so a mismatch is visible. The first edition described revision `716ea37b`. Interface observations and every screenshot come from this edition's source, served locally in Chromium in simulated iPad and iPhone viewports. The hosted Studio is deployed from `main` by the existing workflow, behind the same Cloudflare Access check. The founder has accepted M1–M4. [Screenshot index](screenshot-index.md) · [Keeping the guide current](MAINTAINING.md)

## Main navigation

| Workspace | Where to look | What it does |
| --- | --- | --- |
| Projects | **Continue where you left off**, **Start a sheet**, **On this device** | **Continue** reopens the most recently saved draft. Each template family has **New sheet**. Each local draft has **Open** and **Delete**. **In the repository → Open** loads a committed example. |
| Projects | **Backup and recovery** | **Back up all drafts**, **Restore a backup** and **Open a project file** serve three different file operations. **Package several drafts at once** appears with two or more local drafts. |
| Studio | Open a project or create a sheet first | The title row shows the active sheet, page and save state. The two curved arrows are **Undo** and **Redo**. The down-arrow button is **Export and save**. Below the canvas are **Zoom out**, **Fit to screen**, **Zoom in** and, for multipage sheets, **Page 1**, **Page 2**, etc. |
| Assets | **Overview → Where to resume** | **Most actionable now** and **Next new sheet to plan** have distinct **Open** buttons. **Why this order** explains exclusions. **Waiting on you** shows founder decisions. Pipeline labels and category rows open filtered results. |
| Assets | **Browse**, **Collections**, **Checks** | **Browse** searches by name, code, alias or sheet, with category, stage and requirement filters. Choose **Identities** or **Sheets**, then **Cards**, **Table** or **By category**. **Clear filters** resets the search. **Collections** connects a group sheet with member sheets. **Checks** gives a subject, finding and corrective action for repository records. |
| Assets | Open an identity, then expand a sheet assignment | Read **Next step, yours** or **Next step, an agent's**, **Waits for** when present, the template choice, **Plans and approvals**, **Studio sheets**, and **Asset Foundry**. **‹ Back** returns to the previous Assets view. Register data is read-only. |
| Plans | Choose the code and revision | Read the dated status, register assignment and required panels. **Plan text** and **Brief JSON** open source records. The detail also contains **Generation brief**, **Copy brief** when available, references, registered artwork, and **New sheet for this plan**. |
| Help | **Help** at the right of the top bar, on every screen | Opens over the current workspace without changing it. The landing page offers **I want to start something new**, **I want to continue working** and **I’m stuck or I’ve forgotten what to do**, a search box, **Quick help**, **Walkthroughs**, **Detailed reference** and **Downloads** (both PDFs). **Close** returns to exactly where you were. A small **?** beside a control opens a two-paragraph note for that control. |
| Library | **Show**, **Folder**, **Search code, title or tag** | Choose a thumbnail for its original, pixel dimensions, provenance, review evidence, usage links, local tags and collections. The card can represent an original or a saved crop. **Duplicates to check** groups matches for inspection. |

## Editing tools for the selected sheet

| Open in Studio | Controls and effect |
| --- | --- |
| **Artwork** | Tap a picture or choose its ID from the list. **Source**, **Import image**, **Choose from library** change the panel's art. With a source, **Crop…**, **Reset position**, **Scale**, and **Precise values** appear. **Fill several panels** appears in a multi-image section. The **Review** area contains the current status and **Copy generation brief**. |
| **Text** | Tap a label, note or swatch, or pick it from the list. Text uses the template's named style and wrapping rule. A swatch exposes **Name**, **Hex**, a color picker and **Value from**. Repeated content can inherit its value from a master slot. |
| Selected slot | **visible** shows/hides the slot. **locked (protects approved content from edits)** prevents content edits. **Restore previous revision** uses that slot's history. Lock, visibility and review decision are independent. |
| **Layers** | Tick a layer to show it or untick to hide it. **Slots on this page → Filter slots** finds a slot by ID. Tap the result for the appropriate editor, including slots that are difficult to hit on the canvas. |
| **Layout** | **Show layout guides**, **Optional pages**, **Optional sections**, **Panel counts**, **Row heights on this page**, **Reset layout**. Controls depend on the family. Under **Layout presets** choose **Save this layout as a preset**, or choose an existing one and **Apply** or **Delete**. |
| **Sheet** | **Checks** reports template validity, text overflow on the displayed page, checksum status, required coverage and raster enlargement at the chosen PNG scale. **Project and revisions** holds **Asset code**, **Asset name**, **Plan**, **Status**, placeholder tools and named revisions. **Shared palettes** handles saved and proposed colors. **Sources** shows the underlying image records. |
| **Handoff** | **Production handoff** opens with readiness and panel counts. Scroll through blockers and notes, **Identity**, **Plan**, **Panels**, **Briefs for groups of panels**, **Construction requirements**, and **Deliver**. Tapping a linked blocker or panel selects its page and editor. The functional plan relationship is set here with **Link** or **Relink**. |
| **Generate** | **New artwork** or **Edit artwork**. **For**: **The whole sheet**, **Selected panel** or **Its section**. **References** with **Add a reference from the library…**, **What goes into the prompt**, the editable **Prompt** and **Back to the assembled prompt**. **Copy prompt**, **References (ZIP)**, **Generation package (ZIP)**, **Import artwork made elsewhere → Import artwork**. On the hosted Studio, **Sunburst** adds **Quality**, **Complexity**, **Size**, the estimate, **Generate with Sunburst** or **Edit with Sunburst**, **Sunburst history**, **Check for a result** and **Turn Sunburst off**. **Generated and imported artwork** lists results with **Place in selected panel**, **Save**, **Record** and **Remove**. While Generate is open, tapping a picture panel picks the target instead of opening Artwork. |
| **Export and save** | Opens the tool panel for sheet exports, production files and the editable project. On supported iOS share flows the completed file gets its own **Save or share** button. |

## What changes with screen width

- **Wide iPad**, illustrated at 1194 × 834 landscape. Workspace tabs sit in the top bar. The canvas and tool inspector sit side by side. Library and Plans have adjacent lists and detail areas.
- **iPhone**, illustrated at 390 × 844 portrait. Workspace tabs stay at the bottom. Editing tools sit just above them: seven tools, **Artwork** to **Generate**, in one row. Tap **Artwork** after selecting a picture if the editor is closed. Its scrollable sheet covers part of the canvas. **Done** dismisses the tool. **Close** dismisses an artwork or plan detail. The underlying selection survives closing the editor.
- **Portrait iPad or Split View** can use the same compact navigation. The breakpoint is 900 CSS pixels wide, inclusive. At 480 pixels or narrower the top-bar offline text and brand subtitle are hidden. At 700 pixels or narrower template shelves start collapsed except the first. Rotate or resize to gain room, or use the slot list for a small target. [Responsive rules](../src/studio.css) · [Navigation and input handlers](../src/app.js)

## How to read status

**Plan awaiting approval**, **Awaiting artwork**, **Awaiting review**, **Needs correction** and **Artwork approved** describe different repository events. **Not started** means no saved plan was found. **Paused** takes precedence over the underlying stage. A reference image, a register status pointer, or a local panel decision alone cannot move the register to **Artwork approved**.

Panel badges read **missing**, **empty (optional)**, **placeholder**, **draft**, **approved**, **needs changes** or **hidden**. The title-row message **Draft saved on this device** gives a local save time. **Ready for handoff** describes the documentation in this project. The founder's artistic verdict and Foundry's technical validation each have their own record. [Register stages](../src/register.js) · [Readiness rules](../src/production.js) · [Practical workflows](workflow-reference.md) · [Troubleshooting](troubleshooting-reference.md)

## Verification scope

For this edition the Studio validator, library-index check, hosted-site build and all 212 Studio tests passed. They include the guide consistency checks and Help at desktop, iPad and iPhone sizes. The capture script drove a disposable practice sheet and the T01 pilot through every documented state. On the pilot, **Production package (ZIP)** completed with readiness recorded as incomplete. That example shows the difference between exporting a file and clearing every handoff blocker. Sunburst screens were captured against a local stand-in; no request was sent. [Production pilot](../pilots/m3-t01/README.md) · [Illustrations](screenshot-index.md)
