# STATE: the Enhancement page (lane/enhance-page-2026-12-26)

## A RULE BROKEN, FOR THE FIRST CHAIR TO KNOW
- 2026-12-26: one command of mine ended in a plain recursive grep over tests/ (for the word "_narrated", names only, output sent to
  /dev/null). It therefore read the nine files that no tool may open or search. Nothing of them was printed, seen or used, and none was
  run. Every other search went through a wrapper that leaves the nine out, and every later one does.

## DONE
- The names of the bookmark and of its two pages (GM's Tab, Enhancement, GM notes); ids, addresses and stored keys as they were.
- The page: src/components/enhance/ (EnhancementPage, CareChoices, YourDossiers), its words in src/copy/enhance.js, its store in
  src/store/enhanceDesk.js, what it asks the server in src/lib/enhanceServer.js, its two PDFs in src/utils/enhancementPdf.js.
- The two pop-ups from the sign-in form's own parts: SheetDialog, CreditsSheet, OrderSheet, CreditPacks.
- The order kept while credits are bought: src/lib/enhanceReturn.js. It opens again on the load that comes back from the checkout, and waits
  until the credits are here before it offers a pack or a press again.
- One place that spends: the order's gold button. The bookmark, the old buttons of the head and of edit mode and the welcome card lead to the page.
- The press sends "choice" and "quotedCredits". The free one is sent as quotedCredits 0, so it can never be charged for unseen.

## THE PHOTOGRAPHS (docs/chair/2026-12-26/enhance-page/look/)
01 and 02 the page on a desk, day and night. 03 and 04 on a phone of 402. 05 the order, enough credits. 06 the order, too few. 07 the order and
08 the purchase while purchases are closed. 09 the purchase by night. 10 price being worked out, price not loaded, first one free, running.
11 finished, copies not kept, price risen. 12 signed out, not saved yet, back from the checkout. The prices are the stub's.
"Narrated" in the dark bar is still the old word in them: it changes with the commit of the words.

## FOR THE FIRST CHAIR
1. THE PRICE WHILE CLOSED: the page asks for the quote whether purchases are open or not. Nothing on my side stops it, and generate-narrative has
   no purchase gate today. The engine's builder must keep the quote answering while PURCHASES_OPEN is not set.
2. THE PDF'S OWN WORDS: src/pdf/** belongs to neither lane. Its cover, page heads and overview print "Narrated" on the enhanced PDF
   (SettlementPDF.jsx 218, primitives/Dense.jsx 90, primitives/PageChrome.jsx 51, sections/Cover.jsx 201, sections/Overview.jsx 70). Whose hand?
3. "THE PAPER LAST CHOSEN": the site has no choice of paper. Every PDF is A4 (src/pdf/primitives/PageChrome.jsx).
4. THREE CHOICES IN A ROW ON A DESK: tried and laid aside. Three rows are calmer: the prices stand under one another and it is the phone's page.
5. PURCHASE FOR A SETTLEMENT NOT SAVED: the row shows the credits without the button. Leaving to Stripe would lose the settlement.
6. ONE SENTENCE I ADDED, a failure the order did not name: "Your dossiers did not load. Try again", where the list cannot be read (never where the
   table does not stand yet). "Confirming your purchase..." and "Your purchase is not confirmed yet. Reload the page later." in the order are the
   site's own words.
7. "This replaces the enhancement of ..." is followed by "Its two PDFs stay in your dossiers." only where that enhancement has a kept row.
   An older narration has none.
8. THE FREE ONE: the order leaves out "Taken when you press, and given back if it fails.", since nothing is taken. Its button: "Enhance for free".
9. THE ACCOUNT'S "AI model" governs this rewriting alone: profiles.model_preference is read by generate-narrative and by no other function. It goes.
