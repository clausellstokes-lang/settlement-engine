# K2-12 MEASURE: THE CAMPAIGN's SURFACES AFTER A TOWN's RENAME (RENAME-TAIL, 02:07 UTC on 2026-11-29)

Tree: the line's source (d41511438 + K5; no K6 change reaches these surfaces). Harness: `tools/k212-harness.jsx` (esbuild bundle of
the tree, the store mocked, jsdom; `rename/tools/rboot-plain.mjs`). THE CAMPAIGN: `scripts/lib/observed-shape-corpus.mjs`'s
producer 2 as written (its 16 towns of CONFIGS x SEEDS, every discovered simulation flag lit but the epoch, the same spatial
pack and regional graph, `simulateCampaignWorldPulse` one month x 12, committed). THEN, ONE TOWN AT A TIME (16 runs), the
town renamed Quillmarsh as `renameSettlementImpl` writes it (`renameTownInRecord` on the save's record, the row's name), and
every surface rendered as its parent mounts it (`nameFor` / `nameById` from the saves, as `CampaignFolder.jsx:100` builds it),
before and after. Results: `results/k212.jsonl`. CONFIRMED by execution unless marked.

| surface | towns printing the OLD name after | lines with the old name, before -> after (16 renames summed) | new name after |
|---|---|---|---|
| `map/WizardNewsPanel` (the news) | 16 of 16 | 955 -> 847 | 436 |
| `map/ChroniclersLetterPanel` (the letters) | 16 of 16 | 660 -> 660 | 0 |
| `map/AdvanceReport` (the last advance) | 6 | 34 -> 27 | 7 |
| `map/ChronicleScrollback` | 9 | 36 -> 24 | 12 |
| `map/WorldPulsePanel` (proposals) | 0 | 0 -> 0 | 0 |
| `map/TimelapsePanel`, `map/RealmDashboard`, `settlements/RealmStrip` | 0 | 4 -> 0 | 4 |
| the town's `RumorsTab` | 0 | 16 -> 0 | 16 |
| the town's OWNER PAGE (every tab walked) | 0 | 477 -> 0 | 477 |
NOT RENDERED (named): the Herald (`HeraldCommandBody`, `HeraldBody`, `HeraldAdjudication`: their feed is built by the map shell),
`RealmInspector`, `WorldMapStage` (canvas), the campaign PDF/export. A line moves from "old" to "new" only where a surface
resolves the name by id; every line still old is STORED TEXT.

THE STORED LEAVES holding the renamed town's old name: 1,956 summed over the 16 renames (READER 124: 1,631 on its campaign).
By home: `wizardNews.entries[]` summary 471, headline 319, reasons 52, `settlementNames[]` 2; `worldState.pulseHistory[]`
(selected / consequence / mechanical outcomes, impact digest, roll explanations, war-termination reads) 851;
`worldState.proposals[]` 67; `regionalGraph.eventLog[].sourceSettlementName` 50; `regionalGraph.channels[]` explanation 35,
evidence 35; `worldState.relationshipStates` posture and memory 8. THE RECORD's two homes (`activeConditions[].causes[].reason`,
`populationHistory[].reason`): 0 here (this campaign's committed saves hold none; READER 124's 33 came by the store's own apply:
not reproduced on this road).

WHICH IS A RECORD OF THE PAST, AND WHICH A PRESENT STATEMENT (by what the text is and where it prints):
- PAST, dated, written as history and printed as such: the news items (`wizardNews.entries[]`, each at its tick), the pulse
  history (`pulseHistory[]`), the chronicler's letters (built from them), the regional event LOG's sentences. A dated item may
  keep the name it was written under ("Weißworth is paying for its campaign against Hartstadt").
- PRESENT, printed as standing fact: `worldState.proposals[]` (pending: "Kleinhausen mobilizes for war · still amendable", the
  Advance Report), `regionalGraph.channels[].explanation` and `evidence[].reason` (a standing channel's why),
  `relationshipStates.*.postureReasons` (a current posture).
- NAME FIELDS, not sentences (an identity held by name): `regionalGraph.eventLog[].sourceSettlementName` (50),
  `wizardNews.entries[].settlementNames[]` (2).
- THE MIXED LINE the reader sees today: the news panel heads an item with the id-resolved NEW name and prints its stored
  sentence with the OLD one, for the same town: "Quillmarsh: In Spitzmark, the rivalry over defense readiness between Imma Kaiser
  and Cyriak Schenk closed without a victor." (Spitzmark renamed Quillmarsh).

## ADDENDUM (02:33 UTC on 2026-11-29): THE CHAIR's (2), (4), (5) BEFORE THE BUILD
**(2) DOES ANY READER JOIN ON A NAME? YES, ONE: THE NEWS's METRONOME.** By execution (`results/k212-join.jsonl`): for each of the 16
renames, ONE MORE MONTH pulsed over the renamed saves against the same month over the un-renamed ones, the new name put back.
15 of 16 equal; 1 differs (Weißworth): the renamed run emits an EXTRA rumor seed (`mechanicalRumorSeeds`: a war-conscription
item). THE CAUSE (read, then confirmed): `worldPulse/worldPulseFeedCuration.js :: isMetronomeRepeat` suppresses a repeat when a
prior applied entry has the same `impactKind`, `settlementIds`, `reasons` AND `headline`; the stored prior headline holds
the OLD name, so the repeat is not recognised. With the campaign's stored text renamed too (a plain whole-word pass), the next
month is EQUAL again (`results/k212-join-weissworth.jsonl`). The ids already sit beside the headline in that test; the rewrite
in the same act cures it without touching the predicate (a file outside the rename's write path).
THE NAME FIELDS by reading: `regionalGraph.eventLog[].sourceSettlementName` (and the impacts') is read ONLY as a display
fallback after the id lookup (`RegionalGraphSummary.jsx:269`, `RegionalImpactInbox.jsx:125`, `RegionalCausalChainViewer.jsx:58`,
`lib/regionalMapOverlay.js:106`); `wizardNews.entries[].settlementNames[]` rides beside `settlementIds` (`region/wizardNews.js:712`)
and no reader joins on it (PLAUSIBLE: grep). Per surface, every line count is equal before and after the rename (16 of 16, 10
surfaces): no item is orphaned on a page.
**(4) MEMBERSHIP AND SAVING.** By execution (`tools/k212-member.test.js.txt`): `addToCampaign` RE-HOMES a town among the ACTIVE
campaigns (it leaves A, joins B) but skips an ARCHIVED one: the town is then a member of B and of the archived C at once; A,
which it left, lists it no more while A's stores still name it. A campaign row is written by `persistCampaignState` (the
campaign store's own writer); the rename writes none today. NOT EXECUTED: a rename before `campaignsLoaded` (the store holds no
campaigns then, so an in-act rewrite has nothing to write; the loaded campaign would print the old name).
**(5) THE RECORD's TWO HOMES**: NOT REPRODUCED. READER 124's 33 leaves came "by the store's own apply"; its notes on
`lane/reader-124-2026-11-28` (ad52bffe9, unchanged since) describe the producer-2 pulse this harness runs, which leaves 0 such
leaves. The recipe is asked of the chair.

## AFTER THE BUILD (02:52 UTC on 2026-11-29): f1c62858e + e88337b02, ON THE LIVED WORLD (READER 124's recipe: each month applied by `campaignPulseHelpers.js :: applyWorldPulseResultToState`)
CONFIRMED by execution (`results/k212-after-lived.jsonl`; the born world's re-run: `results/k212-after-born.jsonl`, the same zeros):
| surface (16 renames summed) | old-name lines before -> after | new name after | line count before = after = with the name FIELDS stale |
|---|---|---|---|
| WizardNewsPanel | 973 -> 0 | 973 | 30,848 = 30,848 = 30,848 |
| ChroniclersLetterPanel | 733 -> 0 | 733 | 13,104 (all three) |
| ChronicleScrollback | 18 -> 0 | 18 | 656 |
| AdvanceReport | 16 -> 0 | 16 | 1,456 |
| WorldPulsePanel, Timelapse, RealmDashboard, RealmStrip | 4 -> 0 | 4 | 448 |
| RumorsTab | 16 -> 0 | 16 | 32 |
| the town's owner page | 600 -> 0 | 600 | 15,731 |
THE CAMPAIGN's STORED LEAVES holding the renamed town's old name: 2,087 -> 0 (READER 124 on the tip: 2,085, 0 left). THE SURFACES NOT
RENDERED (the Herald bodies, RealmInspector, the map canvas, the campaign export) read these stores: proved by leaf count 0, named.
(c) THE NAME FIELDS: with every sentence rewritten and every town name FIELD left stale (`sourceSettlementName`, `settlementNames`,
`*SettlementName`, `townName`), all 16 x 10 line counts equal and no old name prints: no surface reads those fields for its lines.
(b) THE JOIN on the lived world (`results/k212-join-lived.jsonl`): the month after a rename, the record renamed alone: 14 of 16
equal (Cerrovilla and Fortemare differ through the metronome; Weißworth equal here); with the campaign renamed in the same act:
16 of 16 (`customName` set aside: K2-11's home holds the current name). Pinned by tests/store/townRenameReachesCampaign.test.js (e).
FOR AFTER THE RELEASE (named, not built): a cooldown decided by a sentence's wording (`isMetronomeRepeat`'s `headline` test)
belongs on the stored line's id and slots.
LIMITS A PERSON CAN MEET: (1) A CAMPAIGN THE TOWN LEFT keeps the old name in its stores (its news, its letters), and its pages print
those lines as stored, while their id-resolved labels take the town's current name (PLAUSIBLE: the stores are untouched by
construction, `(f)`; not rendered). (2) A RENAME BEFORE THE CAMPAIGNS ARE IN MEMORY (`campaignsLoaded` false) writes no campaign;
the campaign loaded afterwards prints the old name (178 news lines on Hartstadt's: `tools/k212-before-loaded.test.js.txt`): the
chair's ruling on whether the rename awaits `loadCampaigns()`. (3) Where the old name IS another stored name of the campaign (two
towns of one name; a person named as the town), nothing in the campaign is rewritten (the record's own do-nothing rule).
