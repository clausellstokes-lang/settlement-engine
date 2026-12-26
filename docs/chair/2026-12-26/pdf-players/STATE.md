# STATE of PLAYERS (lane/pdf-players-2026-12-26, cut from lane/pdf-frame-2026-12-26 at 4fea7c78)

## THE CALL, for the page

Two functions of one module, `src/utils/generateSettlementPDF.js`, reached late: `await import('./generateSettlementPDF.js')`.

**For the players**

    const opened = await fetchPartyLinkDossier(null, { answer: row });   // src/lib/gallery.js, as the preview of the private link opens it
    await generatePlayersPDF(opened, { now, creationDate, fileName });

- `row`: what `enhancement_players_copy(<id>)` answers (the first row where it answers a list), in the shape of `preview_shared_page(..., 'link')`.
- `opened`: hand it on whole and as it is. Never the kept copy, never a settlement of the store, never a clone.
- `now`: the date in words, printed on the cover (`printedDay(day)`); `creationDate`: the same day as a Date; `fileName`: the whole name of the file with
  ".pdf". Nothing else is taken. Size and paper come from the device, as for every export.
- It resolves, with nothing, once the browser has been handed the file.
- It throws an Error with `name` "NotAReadersCopyError" before a picture is asked for or a word is read, where `opened` is not a reader's copy (null
  too: that is what `fetchPartyLinkDossier` answers when it cannot open one). Any other error is a failed print. Both: "the PDF was not made".

**The full one**: `generateSettlementPDF(copy.data, options)` as `src/utils/enhancementPdf.js` of the page's lane calls it today. Its new option `fileName`
stands here too, letter for letter as that lane wrote it, so the two merge.

## What stands
- The call above is settled. The functions follow.
