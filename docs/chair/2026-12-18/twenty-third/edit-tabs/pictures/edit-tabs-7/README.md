# Pictures: EDIT TABS 7, old beside new, one contact sheet

`contact-sheet.jpg`: the built site (`vite build --mode e2e`, then `vite preview`), old (`f3ae7b029160`, the sixteenth merge) on the
left and new (`3ff5bffeb27b`, after units (d), (e) and (c2)) on the right, twice the pixels, the repository's mock sign-in as a paid
maker, a town forged and saved, then its own page opened. Each site forges its own town, so the towns differ.

| row | what it shows |
|---|---|
| 1 | the bookmark on the Economy page at 1440: old "Economic flows (6 active · 5 disrupted)", "Shadow economy: 27% of trade unrecorded"; new "Economic flows" (unit (d)) |
| 2 | the bookmark on the Institutions page at 1440: old "Infrastructure" twice; new each name once (unit (e)) |
| 3, 4 | a dossier page at 390, its "Jump to" row, and the row's "Actions" opened: old holds "Edit"; new draws no "Actions" (the reading page has no action) |
| 5, 6, 7 | the Sharing page, not shared, at 1440 and 390, and on Private: new, "Share" and "Preview as reader" in the bookmark; old, the presses on the form and "Edit" in the bookmark |
| 8 | new: "Share" pressed; the e2e build has no server, so the failure line "Could not share it. Try again." stands at the page's head |
| 9 | new: "Preview as reader" pressed; "Could not open the preview. Try again." at the page's head (no server) |
| 10, 11 | the quill's editing page at 1440 and 390: new, Save and Cancel in the bookmark; old, entered by "Edit" |

## Faults and limits first

1. THE SHARED STATE AND THE PREVIEW CANNOT BE PICTURED ON THE e2e BUILD: it has no server, so "Share" and "Preview as reader" end in
   their failure lines (rows 8 and 9). Nothing was staged.
2. THE CHECK (ix), "Exit preview" on every page of the preview, was therefore SEEN in the page's own preview component in the test
   runner (jsdom), not on the built site: two stored test towns, the Gallery's way and the private link's way, every tab of every
   group (68 pages): the bookmark holds "Exit preview" and nothing else on each. No tab lacks it; nothing was cured.
3. On a town saved in this visit, the Sharing page's "Hide all secrets" draws neither Yes nor No until the Library is read, so
   "Share" on Public cannot be pressed; the pictures press it on Private. That is item (31) of the list TO FIX AFTERWARDS, not this
   lane's.
