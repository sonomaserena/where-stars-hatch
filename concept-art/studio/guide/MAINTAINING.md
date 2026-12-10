# Keeping the guide current

The Founder's Guide has one source. Everything the founder reads is generated from the Markdown files in this folder, so a change is made once and carried everywhere.

| Source | Becomes |
| --- | --- |
| [founders-guide.md](founders-guide.md) | Help's tasks, walkthrough and search; the illustrated PDF |
| [quick-reference.md](quick-reference.md) | Help's Quick help; the one-page PDF; Appendix A |
| [contextual-help.md](contextual-help.md) | The small **?** notes and the reasons on faded buttons; Appendix B |
| [troubleshooting-reference.md](troubleshooting-reference.md) | Help's detailed reference; Appendix C |
| [technical-reference.md](technical-reference.md), [workflow-reference.md](workflow-reference.md) | Help's detailed reference |
| [screenshots/annotations.json](screenshots/annotations.json) | Numbered markers and legends in Help and the PDF, written by the capture script |
| [edition.json](edition.json) | The edition and Studio revision Help shows; the PDFs and the hashes of their sources |

Do not edit the PDFs, the screenshots or `annotations.json` by hand. They are outputs.

## When the Studio changes

Do this in the same change that alters a control, a label, a workflow or a gate.

1. **Words.** Edit the Markdown. Use the control's exact on-screen name in bold. Keep each task's shape: a kicker in italics, a short introduction, numbered steps, **Keep in mind**, **Done when**, then **See it in the Studio**. Help and the PDF depend on that shape.
2. **Notes beside controls.** If a control gains or loses a `?` or a faded state, update [contextual-help.md](contextual-help.md). Each note has an `id` the code uses (`helpTip('id')` or `data-why="#id"`) and a `topic`: the guide section with the full steps.
3. **Pictures.** From `concept-art/studio`, run `node guide/tools/capture-screenshots.mjs`, or `--only name,name` for a few. It drives a disposable practice sheet, answers Sunburst calls locally (nothing is sent or spent) and rewrites the markers from the live layout. It needs Playwright's Chromium, plus Python with Pillow for compression. Look at every changed image before keeping it. If a marker is reported missing, off screen or covered, fix the step in the script rather than ignoring it.
4. **PDFs.** Run `node guide/tools/build-pdfs.mjs`. It needs `pdftotext` (poppler-utils) for the contents page numbers, and refuses to finish if the Quick Reference no longer fits on one page.
5. **Edition.** In [edition.json](edition.json), set `updated` and, for a new edition, `edition`, and change the edition line at the top of the guide to match. After the change reaches `main`, record its commit as `studioRevision` in a follow-up commit.
6. **Check.** `node --test test/*.test.mjs`. The guide tests fail when a note points at a missing section, a **Go there** button points at a missing control, a screenshot is missing, or the PDFs are older than their sources.

## When only the words change

Steps 1, 4, 5 and 6. Screenshots stay as they are.

## What not to do

Do not keep a second copy of the guide anywhere else. Change the text here and rebuild. Do not capture screenshots against real production data, a real Sunburst request or a signed-in session. Do not describe a feature in the guide before it is on `main`.
