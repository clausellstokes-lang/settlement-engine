# The export on the page: who calls it, the panel, the remembered choice

Read from the code, before anything was built; nothing was run.

## 0. FIRST FACTS FOR THE BUILDER
- The draft does not touch `src/utils/generateSettlementPDF.js`. `src/pdf/SettlementPDF.jsx:103` takes `sheetSize='A4'` (the other value is 'LETTER') and also `extraPages=null`; nothing hands either in.
- **No "plain paper" prop exists in the draft.**
- generateSettlementPDF destructures its options BY NAME and builds a `props` object by name. A new option must be destructured AND added to `props`. `src/utils/pdfRender.worker.js` forwards props whole, so it needs no edit. Props must be structured-cloneable.
- generateSettlementPDF options today, with defaults: aiSettlement, aiDailyLife, narrativeMode=false, systemState=null, eventLog=[], phase='draft', campaign=null, faithUnlocked=false, variant='canon_dossier', isFounder=false, isAnonymous=false, now=null, creationDate=null, customTraditions=null, dossierEdits=null.
- File name: slug (40 letters) + `_dossier.pdf` or `_narrated.pdf`.
- "Plain paper" has to turn off four things:
  1. the vellum in `src/pdf/primitives/PageChrome.jsx` `Leaf()`
  2. the title-sheet pictures: `art=` at SettlementPDF.jsx:230, :235, :244, :254
  3. the cover picture: Cover.jsx:187, constant `COVER_ART` at :208
  4. the flat ground: `PAPER '#F5EBD3'`, theme.js:27, used through palette.card and others (PartTitle's Page, PageChrome.jsx:62)
- All of these pictures are read by a path that only node can open. They must become same-origin files. vercel.json CSP: `connect-src 'self'` and three named hosts, `img-src 'self' data: blob: ...`, `worker-src 'self' blob:`.
- US Letter in the draft:
  - The size reaches Cover (:174, :185), TableOfContents (:9), PartTitle (:58-62) and PageChrome (:117, through PartContext).
  - The margins do NOT follow: `sheet.page` padding comes from `page.A4` only (theme.js:174-177). `page.letter` {marginTop 51, marginBottom 46, marginH 48} exists and nobody reads it.
- Variants, `src/pdf/variants.js`: draft_brief "Draft Brief", canon_dossier "Canon Dossier", timeline_packet "Timeline Packet", campaign_state "Campaign State / War Room".

## 1. THE SWITCH AND WHO MAY USE IT
- **Switch: `VITE_PURCHASES_OPEN`**, read in `src/lib/launchGate.js:31` `purchasesOpen()`. Open only when the build has it as 'true'; missing means closed. A search found no separate demo switch.
- `VITE_LAUNCH_CONTROLS_SHOWN='true'` (`launchControlsShown`, about :47) draws the launch teasers before launch; otherwise a launch-locked button is not drawn.
- `src/config/bookmarkLines.js:35` `exportLineShown = () => purchasesOpen()`: the line "Export dossier" is hidden for everyone, staff included, before launch.
- `src/components/primitives/exportLaunchGate.js`: `exportsOpenFor({staff,gallery})` = staff || gallery || purchasesOpen. `selectCanExportFreely` = isElevated || canExport. `LaunchGatedExport.jsx` wraps a control with this rule.
- Plans, `src/store/authSlice.js` TIER_GATE: anon no, free (Wanderer) no, premium (Cartographer) yes. `canExport` :945, `isElevated` :476, `isFounder` :483.
- One dossier for $2.99: `src/config/buyThisDossier.js` `BUY_THIS_DOSSIER_ON=false`, so every BuyThisDossier mount draws nothing (DossierActionBand.jsx:80, DraftActions.jsx:135, editModeVerbs.jsx:41, SettlementDetailActions.jsx:85).
- Foundry: `foundryExport: true` (`src/lib/flagRegistry.js:114`, flags.js:81), offered only with canExportFreely.
- Phone: the line is not drawn (DossierRail.jsx:563, `useIsMobile(601)`; DraftActions.jsx:140).

## 2. PLACES TO PRESS

**2.1 A saved settlement's page** (`SettlementDetail.jsx`; also mounted on Create after a save by `generate/SavedOnCreate.jsx:29`, and by `SettlementsPanel.jsx:632`)
- The press: "Export dossier" (`t('export.primaryCta')`) in the bookmark's Actions.
  - Route: NextActionRail.computeItems id 'export' -> DossierRail.jsx:447 -> `useNextActionRailHandlers.js:117`, which opens the sheet if allowed, else the unlock dialog.
- It opens `src/components/settlement/ExportSheet.jsx`, mounted at SettlementDetail.jsx:511-517, always mounted, in the page's flow above the dossier.
- Access is `resolveExportAccess` (BuyThisDossier.jsx): plan or staff yes; free with that settlement's bought right yes; free without it gets `dossier/ExportUnlockDialog.jsx` ("Unlock this settlement's dossier PDF (middle dot) $2.99", "Continue to checkout", "Not now").
- `runExport` (about :403-458) hands {aiSettlement, aiDailyLife, narrativeMode, systemState, eventLog, phase, campaign, faithUnlocked, variant, isFounder, customTraditions, dossierEdits (only when there are edits)}.
- **The Foundry branch shares this same `exportOpts`: add paper options in the PDF branch only.** Errors stand under the sheet.
- Twins:
  - `organic/editModeVerbs.jsx:39` "Export dossier"/"Making the PDF...". The old editor's editMode is constant false in SettlementDetail, so it is practically unreachable.
  - `SettlementDetailActions.jsx:71-81` holds another "Export dossier" button; I found no mount.

**2.2 The made, unsaved draft**: `generate/ExportDraftButton.jsx`, through `organic/DraftActions.jsx:140-143` (needs not-phone and exportLineShown())
- Word "Export dossier", title "Without saving". Only for selectCanExportFreely; free and signed-out people see nothing.
- Same ExportSheet (lazy), without Foundry.
- Bag (about :69-82), exactly 11 keys: aiDailyLife, aiSettlement, campaign (null), customTraditions, eventLog, faithUnlocked (false), isFounder, narrativeMode, phase, systemState, variant.

**2.3 The Library's card**: `settlements/SettlementCard.jsx` handler :177-203, button :332-336, "Export PDF"/"Making the PDF..."
- Only on a settlement frozen by an ended plan (`!active && planInactive`), beside "Reactivate" and Delete. No sheet, no choices. An active card has no export.
- Bag {phase, customTraditions, dossierEdits when present}; variant falls to canon_dossier.

**2.4 The paid single dossier's page**: `SingleDossierSuccessPage.jsx`, handleDownload about :200-215
- **It downloads by itself once the payment is verified** (effect about :227). Then a button (:361): "Download PDF"/"Download again"/"Making the PDF...". No choices.
- Bag {isAnonymous:false} only, so phase 'draft' and variant canon_dossier.
- A paper choice therefore cannot come before the first file unless it is remembered or defaulted.

**2.5 A campaign**: `settlements/CampaignFolder.jsx`, "Books and export" -> "Campaign PDF" ("a short overview, for the DM"), "Player book" ("for the players"), "World book" ("a page for each settlement, for the DM"), "Import notes"
- These do NOT use generateSettlementPDF. They are jsPDF, fixed A4: `utils/generateCampaignPDF.js:58,:822`; `utils/generateWorldBook.js:47,:486` (PW=210, PH=297, format 'a4').
- Neither the new look nor a paper choice reaches them. Options: {faithUnlocked}; {mode, faithUnlocked}.

**2.6 Gallery and shared pages**: no PDF export found. The gate has a `gallery` prop; I found no use of it.

**2.7 Not the dossier PDF**: Foundry module (`foundry/generateFoundryModule.js`, same option contract), map image, content packs. `LookOverview.jsx:169` prints "Export PDF" as a sample.

Events for every real press: PDF_EXPORT_CLICKED by the callers, PDF_EXPORT_COMPLETED {scope, narrative_mode, canon_phase, duration_band} by the exporter, `endedAction('export','done'|'failed',{reason:'pdf'})`, `tellBroken('export.pdf')`.

## 3. THE PANEL TODAY (ExportSheet.jsx, component :47)
- Props: open, onClose, onExport(variant, useAi), onExportFoundry?(variant, useAi), exporting.
- Order:
  1. h2 "Export dossier" (`t('export.sheetTitle')`)
  2. the four kinds as ruled entries, only when phase==='canon' (suggested first, then A to Z; picked has aria-pressed and (tick))
  3. "Format": PDF | Foundry module, only with Foundry
  4. "Text": Narrated | Simulated, only when narrated text exists
  5. footer: "Cancel", then "Export PDF"/"Export <Kind>"/"Export Foundry module"/"Export <Kind> Module". Busy: "Making the PDF..."/"Making the Foundry module..."
- Off canon the kind follows the phase (draft -> draft_brief).
- Nothing is remembered: format is 'pdf' at each mount, and the text choice re-syncs at each opening.

## 4. WHERE THE TWO CHOICES FIT THE PAGE'S OWN PATTERN
- In ExportSheet, after "Text" and before the footer, drawn only when `effectiveFormat === 'pdf'` (a Foundry module has no paper). One group "Paper": A4 | US Letter. A second group for the ground, with "Plain paper" as one of two words side by side.
- The existing group form (:128-151):
```jsx
<div style={{ padding: '0 12px 8px' }}>
  <GroupLabel>Format</GroupLabel>
  <div data-blot-set style={{ display: 'flex', gap: 6 }}>
    {opts.map(opt => <Button key={opt.id} variant={picked ? 'secondary' : 'ghost'} size="sm" onClick={...} aria-pressed={picked} style={{ flex: 1 }}>{opt.label}</Button>)}
  </div>
  {/* optional: <p className="lk-detail lk-i lk-secondary" style={{ marginTop: 6 }}>one line</p> */}
</div>
```
- The site draws a setting as words side by side, never a switch or checkbox (`account/OnOff.jsx` Choice; the Account is held to it by tests/lint/accountButtons.walker.test.js).
- The new buttons must carry NO `title`: the panel test tells the kinds from the other choices by `title !== ''`.
- The two places without a sheet (2.3, 2.4) can read the remembered choice. The success page can also show the groups beside "Download again".
- **Keep `onExport(variant, useAi)` at two arguments** and let the callers read the preference from the store; a third argument turns lookPanelsExportSheet.test.jsx:78 red. The bag pins in section 6 change either way.
- Sizes, `primitives/Button.jsx` SIZES: sm 32 px high, md 40, lg 44; words 14 px; on a phone every size has a floor of 44 px. `primitives/Segmented.jsx` is the other form (role=group, aria-pressed, 44 px on mobile).
- Copy: the sheet's title and entry line come from `src/copy/en.js:1345-1352`. "Format", "Text", their options and the footer words are written in ExportSheet.jsx itself. en.js `export.variants` is NOT what the sheet prints; it reads PDF_VARIANTS.

## 5. WHERE TO REMEMBER IT
**Fits: `displayPrefs`**, `src/store/displayPrefsSlice.js`: kept on the device (localStorage key `settlementforge`), not in the account.
- Today: {realmMagicChoice:'yes', instantKnobPins, bookmarksSide:'left', dossierMarks:'shown'}.
- persistProjection.js and persistMerge.js already carry the whole bag, defaults spread first, so an older blob needs no migration.

A new key needs:
- a default, a clamped setter in the form of `setBookmarksSide` (keep the literal `(set, get)` signature), and a tolerant reader like `bookmarksSideOf`
- a row in `src/store/operationRegistry.js` (about :258-267; klass 'mechanical', slice 'displayPrefsSlice', targetScope 'global', undoState 'not-applicable')
- a real caller (tests/store/deadOperationRatchet.test.js)
- `src/domain/compendium/generated/compendiumData.generated.js` regenerated (:152-155 list these operations)
- tests/store/lifecycleRoundTrip.test.js :1122 and :1786 write the bag out in full; :1786 is an exact toEqual
- the first-paint budget (tests/build/vendorPdfLazy.test.js), as this slice loads at once

**An Account block**, if wanted: model `account/AccountBookmarksSideSection.jsx` ("Dossier bookmarks", "Side", Left side | Right side, "Kept on this device."), mounted in AccountPage.jsx "Preferences" (about :521-526).
- tests/ui/dossierBookmarksSide.test.jsx:79 pins that it stands directly after AccountEmailPreferencesSection: put a new block after it, not between.
- A press there counts with `usedTool('account', '<code>')`; the code goes in `src/lib/usageCodes.js:96`, held by tests/lint/usageCodes.walker.test.js.

**Not usable:** `account/AccountPreferencesSection.jsx` offers "Default PDF / export style" (Classic, Compact, Parchment; key pdfStyle).
- It is not mounted, and a search of `src` finds NO store bag `productPrefs` and no `setProductPref` behind it, only test mocks. The exporter never reads it.
- Its words would be wrong for the new look.
- Held by tests/ui/accountPreferencesSection.test.jsx, tests/components/doorsWorksRows.test.jsx, tests/helpers/doorSites/works.js, tests/copy/wordsBuildC.pins.test.js.

`src/lib/look.js` (own key `sf_look`, for Light/Dark/Automatic) is a second device-only pattern. I found no account-synced place for such a preference.

## 6. TESTS THAT PIN IT
**Will turn red if a key is added to the options bag (exact key lists):**
| Test | Pinned bag |
|---|---|
| tests/components/exportDraftButton.test.jsx:104 | the 11 keys of 2.2 |
| tests/ui/settlementDetailPdfThreading.test.jsx:327 | the same 11 keys (saved settlement) |
| tests/components/frozenExportReadsItsRow.test.jsx:80 | customTraditions, phase |
| tests/ui/frozenExportNoLiveRites.test.jsx:149, :162 | customTraditions, phase |
| tests/ui/frozenExportRightsFloor.test.jsx:290 | {phase:'canon', customTraditions:null} |
| tests/ui/frozenExportRightsFloor.test.jsx:352 | {isAnonymous:false} (success page) |

Adding a key only when it differs from the default would leave these green, but then they would not guard the new keys.

**Panel form, words, order:**
- tests/components/lookPanelsExportSheet.test.jsx: region "Export dossier"; no svg, shadow or radius; hairline top and bottom; entries counted as `button[aria-pressed]` with a title, one picked with (tick); "Cancel" present, no "Close"; exactly one button matching `/^Export /`, one `/Narrated/`, one `/Foundry module/`; onExport called with ('draft_brief', true).
  - No new button's name may start with "Export ".
  - Its mocked store holds only phase, eventLog and aiSettlement, so reading displayPrefs or its setter must tolerate undefined.
- tests/ui/exportSheetInPlace.test.jsx: no dialog, fixed position or border; focus inside; Escape closes; same bare store.
- tests/components/exportSheetStrandedPick.test.jsx and doorsCuresExportPicker.test.jsx (Campaign State's text and title; a draft shows "Export PDF").
- tests/ui/onePdfOpensThePdf.test.jsx:129-137: who gets PDF only and who gets Foundry too.
- tests/ui/exportDossierPhone.test.jsx:47-52: the line absent on a phone.
- tests/ui/a11yNavigationWiring.test.js:73 (no trap, aria-modal or dialog role in the source); tests/build/foundryLazy.test.js:24; tests/build/pdfWorkerNoVoices.test.js.

**Site-wide guards near this work:** tests/lint/guideControls.guard.test.js with `src/components/guideControls.js:111-116` (a control newly named in the Guide's `<Q>` needs a row); tests/lint/rawColorLiteral.test.js (exact budget 723); tests/lint/oneList.walker.test.js; tests/design/deepCraftKillList.test.js:352; tests/components/phoneChromeFloor.census.test.js:271.

**Preferences:** tests/ui/dossierBookmarksSide.test.jsx, hideMarks.test.jsx, pressesCountedAccount.test.jsx; tests/store/decreeRegistryPersistence.test.js:72.

**Switch and visibility (found by name, not all read):** exportLaunchTeaser, launchGatedExport, launchGatedInPlace, launchControlsHidden (and .library), launchLock.dossier, bookmarkLinesSwitch, draftActionsInTheBox, editModeVerbsInTheBox, dossierRailLive, libraryUnfolds, paidBuyerReturn, checkoutReturnPage, buyThisDossierSaveFirst.

**e2e:** flow-d-export.spec.js (sheet to .pdf file, as staff); flow-f-single-dossier.spec.js (`/Download (PDF|again)|Making the PDF/i` must match ONE visible button); box-action-lines, draft-actions-box, edit-mode-verbs-in-the-box; support/exportLine.js.

## 7. TEXTS THAT SPEAK OF THE PDF
None found that says A4, Letter, a number of pages, or the paper's colour.

**Must stay true in the new look**
- Guide, `src/components/HowToUse.jsx:457-460` "Export a dossier as a PDF" (drawn only when purchases are open): "...press "Export dossier" under "Actions", then "Export PDF". The PDF has a page called "Tonight" to run the session from. It also holds every secret, so give your players a private link instead." This is the natural place for a sentence on paper. After an edit, regenerate `src/lib/siteSearch/siteSections.generated.js` (tests/lib/siteSearchIndex.test.js).
  - A canon settlement's button reads "Export <Kind>", not "Export PDF", already today.
- `src/copy/en.js` promises "Founder badge on your dossiers": the cover's badge must survive.
- `THIRD-PARTY-NOTICES.md:666` and `public/third-party-notices.html:541` say of the site's paintings of unknown origin: "They are only displayed: none of them reaches a generated PDF or a paid artefact".
  - The vellum, cover and title-sheet pictures will be shipped files inside a paid PDF: they need rows in the notices and, if AI-made, in `scripts/ai-media-provenance.json`. If any derives from one of those paintings, the sentence becomes false.
  - Guards: tests/lint/shippedAssetLicence.test.js, tests/build/thirdPartyNoticesPage.test.js. Fonts are at THIRD-PARTY-NOTICES.md:303.

**Speak of the PDF, nothing on paper or look**
- Guide :394, :445
- Pricing: `src/copy/pricingPage.js:72-81,:143,:180`
- `src/copy/en.js:104,:120,:580,:600,:644,:670,:680,:716,:1175,:1186,:1269-1270,:1345-1352,:1472-1480,:1602-1655`
- Terms: TermsPage.jsx:186-194 (pins: tests/copy/pins/legal-terms.txt:43-44). Privacy: PrivacyPage.jsx:362-363
- SEO: `src/lib/seo.js:83,:100`
- Mail retention_warning: `src/lib/emailTemplates.js:141-161` and its twin `supabase/functions/send-email/index.ts:141,:145` ("export each as a PDF")
- `src/data/roadmapLedger.js:54`; App.jsx:265,:851; AccountDataPrivacySection.jsx:170-171; public/status.html:139
- Search words, `src/lib/siteSearch/siteWords.js`: :145 sends "printer friendly" and "print at home" to read-a-dossier, not export-a-pdf; :546 and :654 send "printer", "page cut", "cuts off" to export-a-pdf. With "Plain paper", the first two are candidates for export-a-pdf.
- Compendium: the only mentions found are the generated operation list (section 5).
