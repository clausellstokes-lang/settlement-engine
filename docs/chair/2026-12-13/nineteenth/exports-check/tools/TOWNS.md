# EXPORTS CHECK 1: the towns and campaigns the tool makes, and why

Run from the repository's root, after `npm ci`, with poppler's `pdftotext` on the PATH:

```
EXPORTS_OUT=/some/scratch/dir npx vitest run --config docs/chair/2026-12-13/nineteenth/exports-check/tools/vitest.tools.config.mjs
node docs/chair/2026-12-13/nineteenth/exports-check/tools/searchClosed.mjs /some/scratch/dir
```

`EXPORTS_ONLY` (comma separated) narrows the run: `worldbook`, `campaign`, `settlement`, `json`, `foundry`,
`card`. The run writes every export file and its text (`.txt` beside each PDF) under `EXPORTS_OUT`, with
`RUNS.json` (which file is which) and `TOWNS.json` (the towns' names, as generated). `searchClosed.mjs` prints each
line holding a closed thing's word; a hit is a place to read, never a finding by itself.

## THE TOWNS, ALL MADE TODAY

Made by `generateSettlementPipeline` from a configuration the Create page offers, with no custom content (the door is
closed), then `normalizeSettlement`, as every save is. Seeds are fixed, so a fresh clone makes the same towns.

| id | configuration | seed | name as generated | why |
|---|---|---|---|---|
| `xc1-village` | village, germanic, grassland, road | `xc1-village` | Niederhausen (292 souls) | the common small town |
| `xc1-metropolis` | metropolis, mediterranean, coastal, port | `xc1-metropolis` | Lidofossae (34,095) | the largest: most institutions, trade, factions, crises |
| `xc1-thorp` | thorp, norse, tundra, none | `xc1-thorp` | Ulfberg (24) | the smallest: the empty states of each chapter |

## THE CAMPAIGNS

| key | made how | reached today? |
|---|---|---|
| `today` | `buildNewCampaign` (the Library's own builder, `store/campaignImportedCreation.js:27`), the three towns canon | YES (a Cartographer's campaign folder) |
| `today-imported` | `today` after the folder's Import took three table events, one of each band, as `campaignSlice.js :: importTableEvents` writes them (`tableEvents.js :: tableEventToNewsEntry`) | YES (Import is open and not launch gated, `CampaignFolder.jsx:285-290`) |
| `today-linked` | `today-imported` with the towns linked village to metropolis (trade partner) and metropolis to thorp (rival), by a line-for-line copy of `SettlementsPanel.jsx :: handleLink` | YES BY READING: the Library's "Link a Neighbouring Settlement" card (`SettlementDetail.jsx:691-701`) asks no door. Whether anything open makes a neighbour is DOORS 26's measure (c); not measured here |
| `older` | `today-linked` with the data only the Realm writes, BUILT BY HAND in the shapes the readers read: `worldState.canonizedAt` (written only by `campaignSpatialCanonize.js:183` and `campaignWorldPulseDeferred.js:326`), a siege (`deployments`, read by `warStatus.js :: liveSieges`), war weariness and a pantheon seat (the fixture of `tests/pdf/campaignPdfLivingWorld.test.js`), and two advance headlines (`source: 'world'`) | NO: ONLY WITH OLDER DATA. It is NOT made by running the Realm; it shows which words need the Realm's data |

Every World Book is made in both faces (`dm`, `player`) and both faith states; every campaign PDF in both faith states.

## THE SETTLEMENT'S PDF (E1), 21 DOSSIERS

The Library card's draft of each town (`SettlementCard.jsx:168-171`: phase draft, no campaign); the saved page's
export (`SettlementDetail.jsx:414-440`) of each town canon in the `today-linked` campaign, in all four variants, the
faith seam open, `systemState` derived as the store derives it (`deriveSystemState`), no event log; and each town in
the `older` campaign, Canon Dossier and Campaign State. The campaign handed to the PDF is built as
`resolveExportSeam.js:24-56` builds it.

## THE FOUNDRY MODULE (E6) AND THE SHARE CARD (E7)

E6: the linked towns, canon, in Canon Dossier and Campaign State (campaign `today-linked`), and in Canon Dossier in the
`older` campaign; 9 modules, each unpacked. E7: the share card's SVG for the 3 towns made today.
