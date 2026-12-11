# Founder troubleshooting reference

Start with the message you can see. **Assets → Checks** looks at repository records, **Studio → Sheet → Checks** looks at the open sheet, and **Studio → Handoff** tells you which production documentation is still needed.

## Opening the private Studio

| What you see | What to do |
| --- | --- |
| Cloudflare asks you to sign in, or your session has expired. | In Safari, open the private Studio address. Complete Cloudflare Access using the founder identity allowed for this app and the offered sign-in method. If using email, get the code from the same mailbox and return to the sign-in page. After sign-in the root address opens the Studio. [Studio](https://where-stars-hatch-studio.neptune-archives.workers.dev/) |
| “This private workspace is locked. Sign-in protection is not active for this address.” | Open the normal private address while online and complete Access again. If it persists after sign-in, give the maintainer the address, time and displayed message. The deployed Worker refuses requests when it cannot verify the Access assertion or its signing keys. Account API tokens belong to maintenance tools. A founder never needs to paste one into the app. |
| The site cannot be reached, before any sign-in screen appears. | Check connectivity and whether the current network permits the Studio and its Cloudflare Access sign-in domain. A managed network can block the address before Cloudflare receives the request. For an urgent draft already on this device, try the previously used browser or installed app. |
| “Offline · saving on this device” or a blank image/detail offline. | Keep editing already available material. Reconnect, sign in, open the sheet and the required full source artwork online, then verify **Sheet → Checks**. Thumbnails alone do not establish that the original is cached. The offline label is hidden at phone widths of 480 CSS pixels or less. |

## Finding work and getting past a gate

| Symptom | Meaning and action |
| --- | --- |
| **Studio** is disabled. | Open **Projects → On this device → Open**, **Open a project file**, a repository project, or a new sheet. The tab needs an active sheet. |
| A known assignment seems absent or the recommendation differs from the last draft. | Use **Assets → Browse → Clear filters** if shown, choose **Sheets**, and search the exact sheet ID. Search **Identities** for a subject alias. Open **Overview → Why this order** for recommendation rules. **Continue** is local save history. |
| **Paused**, a hold reminder, or an unavailable new-sheet action. | Read the assignment's hold and **Source**. Stop at any active recorded hold pending explicit founder release. Where Wonder Sleeps / BRD-001–003 was released on December 10, 2026; if it still shows Paused, check the deployed Studio revision. |
| **Waits for** or no **Blank sheet for this assignment**. | Open the named prerequisite sheet and inspect its recorded state. For example, the growth bed waits for the cottage blueprint. A repository contributor resolves outdated records at their source. |
| No plan, stale plan, or **NOT FOR GENERATION YET**. | Read **Plans** and check the code, revision and approval date against the saved record. If the plan is absent, have the contributor verify its files on main and its inclusion in the Studio build. For **plan changed since; relink**, review the changes and approval first, then use **Handoff → Plan → Relink**. A written **Sheet → Plan** field alone does not establish an approved link. |
| The plan is approved but the art says **draft**, **Awaiting review**, or “planning pointer”. | Check the plan, the panel's own dated review, and **Library → Status → Approval** separately. Record the founder's actual artwork decision at the scope reviewed. The register is a build-time snapshot, and device drafts are local. |
| A brief will not copy. | Keep the app in the foreground and retry the copy button. Where the text is displayed, select and copy it manually. A planning prompt also has **Save as …-assignment.md**. Panel/group buttons copy directly. If clipboard access fails and there is no selectable brief on screen, use a browser with clipboard access at the private HTTPS address. |

## Generating artwork

| Symptom | Meaning and action |
| --- | --- |
| **Generate** lists a reason at the top and offers no package. | The sheet needs a linked approved plan and no founder hold. Link the plan under **Handoff → Plan**, or start the sheet from **Plans → New sheet for this plan**. A hold waits for your explicit release. |
| “Sunburst runs only on the private hosted Studio” or “Sunburst is not set up on this Studio”. | Sunburst needs the hosted Studio and its OpenAI key. Use **Generation package (ZIP)** or **Copy prompt** with ChatGPT; **Import artwork made elsewhere** brings the result back. |
| “Sunburst is turned off.” | Tap **Turn Sunburst on** if you want it. Off applies to every device and sends nothing. |
| **Generate with Sunburst** is faded, or “Not enough Studio budget left”. | Another request may be running, the package may be blocked, or the estimate is above what is left of the $2.00 Studio budget. Lower **Quality**, a smaller **Size** or fewer references cost less. |
| The page closed while Sunburst was working, or a request shows **unconfirmed**. | Reopen Generate and tap **Check for a result**. An unconfirmed request stays counted at its estimate: find the real cost on your OpenAI usage page, then **Sunburst history → Reconcile**. The Studio never retries on its own. |
| A preview reads **Preview unavailable**. | The picture's bytes could not be drawn on this device. Tap **Try again**. If it persists, open the sheet online so the original can load; the picture itself is not changed. |
| A chosen picture is marked **Unavailable**, and copy, ZIP and Sunburst are blocked. | The picture was removed or its bytes are no longer on this device. Tap **Remove from chosen**, or restore the picture from a backup or the library. The Studio never substitutes another image. |
| “Your edited prompt was written for different references.” | You edited the prompt, then changed the references. Tap **Update the reference lines in my prompt** to keep your words and fix the numbering, or **Use the assembled prompt**. |
| **Linked plan does not fit this sheet**. | The sheet is linked to another asset's plan. Open **Handoff → Plan**, tap **Unlink**, or choose this sheet's plan and **Link**. Generate, the package and Sunburst stay blocked until then. |
| **Place in selected panel** says the panel has approved art. | Approved art is never replaced. Select another panel, or change that panel's review first if you really mean to replace it. |

## Editing and batch operations

| Symptom or message | Action |
| --- | --- |
| Tapping moves the sheet, or a picture stays still. | Tap the picture first. Check its slot ID, source and lock. Drag or start the pinch inside the selected panel. Use **Artwork → Scale** or precise offsets for an alternative. Use **Fit to screen** to get the page back. |
| A tool disappeared, or a small slot cannot be selected. | On compact layouts tap **Artwork** or **Text** to reopen the editor. **Done** or tapping the active tool again closes it. Use **Layers → Filter slots** on the appropriate page to select by ID. |
| **This slot is locked. Unlock it to edit.** | Verify the intended slot and its prior review. If a revision is authorized, clear **locked**, edit, review again and re-lock as needed. **Restore previous revision** also needs slot history. Undo and Redo only become available after applicable edits in this open sheet. |
| Crop controls are absent or the wrong image appears. | Choose an image slot and assign a readable source. Use **Artwork → Source** to inspect the selection. Use **Crop… → Whole image → Apply** to discard the crop, or **Reset position** to reset only zoom and offsets. |
| “is not an image” or “could not be decoded as an image”. | Select the actual PNG, JPEG or WebP file. Obtain a readable copy if the file is damaged or in an unsupported format. Check the selected panel before retrying. |
| **Add real artwork to review this panel** or an apparently full page has missing coverage. | Show the slot, import its real illustration and clear test placeholders when appropriate. An empty frame or placeholder can look filled in the preview. Read the named blockers under **Handoff**. |
| **Hex must be #RRGGBB**. | Enter a # followed by exactly six hex digits, for example `#4F202B`, or use the color picker. Enter the value's source. |
| **Text outside its box (this page)** or fuzzy exported art. | Select the named text slot, shorten or rebreak the label where its style permits, or adjust an available layout row. Check every page. For an enlarged raster panel, reduce export scale or supply higher-resolution source pixels. One label in the character turnaround can overflow at maximum panel counts. |
| Layout controls are absent, or a preset does not fit. | A fixed M1 template reports **This is a fixed M1 template; its layout cannot be adjusted.** On layout-family sheets use the controls offered for the current page. Choose a preset saved for that family. If a part is absent, inspect what applied and use **Undo** if needed. |
| **Use whole image in…**, **Use in…** or **Place in order from…** is disabled. | Open a sheet, select the first destination image panel, then use **Choose from library**. For invalid split cells, reduce rows, columns, trim or gutter. **Save [count] crops to this device** can be used without placing them. |
| A batch skips panels, has leftovers, or partly fails. | Read each step and the summary before closing. Filled, locked or approved panels are skipped in ordered fills, and placement ends at the section boundary. Pick another section for leftovers. Retry a temporary failure using **Retry failed** when offered. For a bad input file, choose a corrected file in a new fill. Successful placements stay in the draft. |
| **Every swatch is locked**, **This sheet has no swatches**, or repeated images appear in Library. | Choose an unlocked swatch or a family with swatches. For artwork use **Show → Duplicates to check**. Matching bytes establish an identical original. A “Looks similar” pair requires visual inspection. |

## Readiness and delivery

| Symptom | Action |
| --- | --- |
| **Incomplete** or **In review** after a panel was approved. | Read all blockers under **Handoff**, including other pages. Link the approved plan, make required panels visible, replace placeholders, verify sources, record remaining reviews and complete applicable construction statements. Proposed measurements may travel as proposals. Use **verified** only with evidence. |
| **checksum mismatch**, missing source, or blank art on another device. | Check **Sheet → Sources** and **Checks**, reconnect and locate the original registered revision or an embedded project copy with verified images. If substituting different bytes, deliberately import and review the replacement. Check sources before exporting an embedded file. |
| **No real artwork panels to export yet**. | Select **Artwork** and add real source art. **Panels at native size (ZIP)** exports eligible original-pixel crops. A composed sheet may still show template graphics or placeholders. |
| **Rendering…**, **Export failed**, **PNG export failed**, or a large batch stops. | Let the current render finish. Keep the draft open, check source availability and available device space, then try one page, a lower PNG scale or one project. Check the progress summary before repeating a batch. |
| No file appears after export, or the share sheet was cancelled. | Look for the prepared row in **Export and save**, **Projects** for backups/batches, or **Assets** for planning assignments. Tap **Save or share**, choose a destination and verify it in Files. If the row was dismissed or sharing cancelled, prepare the file again. Also check the browser downloads list. |
| A ZIP exists but its readiness is incomplete, or a 2D package lacks a Foundry seed. | Open the package README, **readiness.json** and **asset-spec.json**. Draft packages intentionally carry blockers. A non-mesh destination uses **implementation.json**. A physical seed starts pending until Foundry records technical evidence. |

## Storage, interruptions and recovery

- **Help shows text but no pictures offline.** Help's text is saved with the Studio. Screenshots and PDFs are saved once you open them online, or all at once with **Help → Downloads → Keep Help available offline**. The Downloads page says how many are saved on this device.

- **Unsaved changes** normally becomes **Draft saved on this device** after a short pause. Complete the field and wait for the timestamp. If you see **not saved locally** or **Local storage unavailable**, keep the sheet open and use **Export and save → Save project file** with images embedded. Verify the file in Files. Make space or restore in a browser that allows local storage.
- **No drafts on this device yet** can mean a different browser, device, site address or cleared storage. First check the original device/browser. Restore the dated device backup with **Projects → Restore a backup**. For an individual project choose **Open a project file**. If device storage was cleared, unexported work may be unrecoverable. Avoid clearing site data as a first troubleshooting step.
- **Could not open: Not a Studio project file** and **Could not restore: This file is not a Studio backup** indicate mismatched formats. A project JSON opens one sheet. A dated backup JSON merges drafts, named revisions and local library items. Extract the editable project from a production ZIP before opening it. A PNG, SVG, PDF or asset-spec JSON cannot restore the editable project.
- **Restore kept a newer draft** means the current device copy has an equal or later timestamp. To inspect an older whole-device backup without disturbing that copy, restore it into a separate browser profile or another device. For an intentional project checkpoint use **Sheet → [named revision] → Restore**. Opening a project with the same project ID and later editing it can replace the autosaved draft for that ID.
- **Two drafts of one sheet** after working on two devices means both changed it before they caught up. The shared workspace keeps both instead of choosing one: the draft marked **Your edits, kept beside a change made elsewhere** holds this device's edits. Compare them and delete the one you do not want.
- **Shared workspace says Sign in again** means the Studio's sign-in lapsed. Reload and sign in; drafts on the device are untouched and share once you are back.
- **Work stopped mid-session.** Reopen **Projects → Continue**, confirm the sheet title and save time, then inspect **Handoff → Panels**. Recheck batch outputs in Files. If there is no local draft, recover from a named checkpoint accessible on the device, a saved project, device backup, package or committed project as available. Where Projects shows a **Shared workspace**, open the sheet from there; otherwise there is no automatic cross-device draft sync.

[Authentication guard](../deploy/worker.js) · [Source checks, messages and file delivery](../src/app.js) · [Backup merge rules](../src/store.js) · [Offline cache](../sw.js) · [Batch progress](../src/batch-ui.js)
