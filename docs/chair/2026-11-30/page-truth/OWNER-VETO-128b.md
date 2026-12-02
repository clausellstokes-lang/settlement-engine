# OWNER-VETO 128b: the 26 rewordings, as they print (PAGE-TRUTH 2, 2026-11-30)

The chair accepted the wording at 128b-1 (08:10 UTC): T1–T12 and F1–F14, with F3 and F13 AMENDED (marked below). The rule
(the chair's Q3, 06:30 UTC): where the rest of the line stands, the party clause is deleted; where the party is the object,
the act becomes the town's own; no new fact. Each line below is the text as it prints; `${x.name}` is the rite's name and
`${x.town}` the town's. The old text of each is in `INBOX-128b-WORDING.md`. The owner may veto any line; a veto restores
nothing automatically (the walker's OWED list would red on the old line): it comes back to the chair as its own question.

| # | Where | As it prints now |
|---|---|---|
| T1 | TRAD_HOOKS (`src/data/traditionProse.js`) | ${x.name} failed badly this year, and the townsfolk are looking for someone to blame. |
| T2 | TRAD_HOOKS (`src/data/traditionProse.js`) | The failure of ${x.name} has soured the mood in ${x.town}; muttered blame is hardening into sides. |
| T3 | TRAD_HOOKS (`src/data/traditionProse.js`) | ${x.name} came apart this year. Someone profited from the disgrace, or arranged it. |
| T4 | TRAD_HOOKS (`src/data/traditionProse.js`) | ${x.town} set aside ${x.name} this year, and the older folk call it an ill omen. |
| T5 | TRAD_HOOKS (`src/data/traditionProse.js`) | The setting-aside of ${x.name} has emboldened those who always resented it and alarmed those who need it kept. |
| T6 | TRAD_HOOKS (`src/data/traditionProse.js`) | ${x.name} was a triumph this year, and ${x.town} is thick with visitors, coin, and the cut-purses who follow both. |
| T7 | TRAD_HOOKS (`src/data/traditionProse.js`) | The triumph of ${x.name} has made ${x.town} the envy of its neighbours; someone means to spoil it. |
| T8 | TRAD_HOOKS (`src/data/traditionProse.js`) | ${x.name} was traded away under the overlord and now survives only in secret. |
| T9 | TRAD_HOOKS (`src/data/traditionProse.js`) | The banned rite of ${x.name} is still kept behind closed doors in ${x.town}, and word of it has reached the wrong ears. |
| T10 | TRAD_HOOKS (`src/data/traditionProse.js`) | ${x.name} has returned to ${x.town} now the overlord is gone, but the first free keeping stirs up who collaborated and who resisted. |
| T11 | TRAD_HOOKS (`src/data/traditionProse.js`) | ${x.name}, brought by newcomers, has taken root in ${x.town}, and it chafes against the older custom. |
| T12 | TRAD_HOOKS (`src/data/traditionProse.js`) | The settlers' rite of ${x.name} has grown too large for the old families of ${x.town} to ignore. |
| F1 | hookSeed (`src/domain/events/factionResponses.js`) | A junior factor is offering a fast-money proposition involving 'reorganized' goods. |
| F2 | hookSeed (`src/domain/events/factionResponses.js`) | A young acolyte is begging for someone to escort relief carts past hostile checkpoints. |
| F3 **(AMENDED by the chair)** | hookSeed (`src/domain/events/factionResponses.js`) | A cleric is quietly offering evidence of similar corruption inside the temple itself. |
| F4 | hookSeed (`src/domain/events/factionResponses.js`) | A captain is offering gold to whoever identifies the one who set the fire: accuracy not strictly required. |
| F5 | hookSeed (`src/domain/events/factionResponses.js`) | A rookie watch member is begging for help. They have evidence pointing higher up than anyone wants to look. |
| F6 | hookSeed (`src/domain/events/factionResponses.js`) | A wrongly-accused merchant is offering a fortune to whoever clears their name before the watch makes the charge stick. |
| F7 | hookSeed (`src/domain/events/factionResponses.js`) | A refugee family is offering shelter in exchange for help getting past the watch checkpoint. |
| F8 | hookSeed (`src/domain/events/factionResponses.js`) | The captain is offering a contract: track the raiders to their hideout. |
| F9 | hookSeed (`src/domain/events/factionResponses.js`) | A senior officer wants the new captain's background looked into. |
| F10 | hookSeed (`src/domain/events/factionResponses.js`) | A shop owner who used to be untouchable will pay anything for protection. |
| F11 | hookSeed (`src/domain/events/factionResponses.js`) | A cell leader is offering a cut to whoever silences a witness who saw too much during the granary fire. |
| F12 | hookSeed (`src/domain/events/factionResponses.js`) | A guild fixer is offering impossible coin for someone to escort a caravan along the secret route. |
| F13 **(AMENDED by the chair)** | hookSeed (`src/domain/events/factionResponses.js`) | A guild contact is looking for someone to make sure a specific candidate becomes the next watch captain. |
| F14 | hookSeed (`src/domain/events/factionResponses.js`) | A refugee elder is looking for help to free a young relative from the guild's grip. |
| F15 | hookSeed (`src/domain/events/factionResponses.js` :: respondAsMerchantGuild, DEPLETE_RESOURCE) | Two guild houses are now openly bidding for anyone willing to source a substitute supply. |

CONFIRMED (executed 2026-11-30, `date -u`), carried by the 128b commit:
- the measure first (19:05–20:06 UTC, 900 + 900, the merged tip against the tip + these 26 rows): births moved 0 / 0, and
  the owner's page, the session view, the players' page and every grade moved 0 / 0. These lines print only past birth: a
  lit town's tradition plot hook after a keeping (`traditions/prose.js`), the event composer's preview and the PDF's
  Timeline (the faction responses' `hookSeed`);
- every wording above is the source's line as it prints (26 of 26 checked against the tree);
- the OWED list of `tests/lint/partyPlacingLines.walker.test.js` by its own door, 28 → 2: red first (the old register on
  the reworded source, 2 of 4), green 4 of 4, the mutant (F1's party clause back) red 2 of 4.

ADDED BY PAGE-TRUTH 3 (2026-12-01; READER 128's finding 3, the chair's ruling 128-S7 F3, THE CHAIR'S WORDING): F15, a 15th
faction seed of the same class the 128b census missed (its line was "…bidding for any party willing to source a substitute
supply."; the walker's PARTY_RE read "a party could|may", never "any party willing"). The walker now reads "any party
willing|who|that": red on the old line (2 of 4), green on the new (4 of 4). Like F1–F14 it prints past birth only (the
event composer's preview and the PDF's Timeline). So the list is 27 wordings.

## F7: THE FROZEN CARD'S EXPORT SENTENCE (for the owner's veto; the chair's rulings 128-S7 F7 and 128-S8)

PAGE-TRUTH 3, 2026-12-01; READER 128's finding 7. The frozen
card's PDF export reads the DM's library at the click (U5 option (a), as ruled): a rite renamed after freezing prints
renamed, a deleted one drops; a snapshot on the save is a stored shape, the owner's, NOT built. The card's sentence is
made true (`src/components/settlements/SettlementCard.jsx`, the export button's title):

| | The sentence |
|---|---|
| Before | Export this settlement as a PDF, yours to keep even while frozen |
| Now (128-S14 (1)) | Export this settlement as a PDF, yours to keep even while frozen. |
| 128-S9's form, withdrawn | Export this settlement as a PDF, yours to keep even while frozen; it prints your own traditions as they are today. |

The chair's 128-S9 accepted this form, replacing the first draft ("…as they are in your library today."), which the
presumed-things walker rightly read as naming a library house; the walker was not taught an exception.

## F5: TWO CRISIS HOOKS (for the owner's veto; the chair's rulings 128-S7 F5 and 128-S8)

U1's rule: no new fact; no clause the town already says; with no collaborator cast, no new words (the sentence omitted).

| Where | As it prints now |
|---|---|
| `src/data/stressTypes.js` occupied, ON THE LINE 08bbea4e7 | A resistance cell needs outside help: people who aren't known faces. The occupation's local collaborators include {name}, someone the players will recognise. (no collaborator cast: "…include someone the players will recognise.") |
| `src/data/stressTypes.js` occupied, AT THE TIP, a collaborator cast (6 of the 21 occupied births of C and V) | A resistance cell needs outside help: people who aren't known faces. The occupation's local collaborators include {name}. |
| `src/data/stressTypes.js` occupied, AT THE TIP, no collaborator cast (15 of 21: C 8, V 7) | A resistance cell needs outside help: people who aren't known faces. |
| `src/data/stressTypes.js` succession_void | The would-be successors each believe theirs is the legitimate or best claim. Each of them is partly right. |

## U1's DS-POW-6 advisory, the party clause dropped (for the owner's veto; the chair's ruling 128-S12 (3))

`src/data/dossierStateProse/power.generated.js` (DS-POW-6), regenerated by U1 from its source. It is drawn at print, so a
town saved under the line prints the new form too: 61 of the 1,800 towns of C and V, on the owner's Systems/Power tab and
in the PDF. As printed (V dp-city-120, Palaiochori):

| | As printed |
|---|---|
| Before (the line 08bbea4e7) | Some officials of the Council of Syndics at Palaiochori have an understanding with the Thieves' Guild, and each owes it something different; every one of them is a thread the party can pull. |
| After (the tip) | Some officials of the Council of Syndics at Palaiochori have an understanding with the Thieves' Guild, and each owes it something different. |

128-S14 (1) (READER 128 DELTA's finding 2): 128-S9's clause was false for a LIT save, whose export prints none of the DM's
traditions (its chapter is the mirror's). The sentence now claims only what is true of every town: it is the card's
sentence of the line again, word for word. The export still reads the DM's library at the click (U5 (a)), as said nowhere.

## THE TIMELINE PACKET'S DESCRIPTION (for the owner's veto; the chair's ruling 128-S14 (2))

F6 (kept) prints an unlit town's DM rites in every owner variant, the Timeline Packet included (8 of 8 variant x phase,
READER 128 DELTA). The packet's description in the export picker said "timeline only", which was false for those towns.
F6's behaviour is unchanged; the sentence now says what the packet prints. A lit town's packet prints no Traditions
chapter (its chapter row stays `false`); an unlit town with the DM's rites prints them.

| | `src/pdf/variants.js :: PDF_VARIANTS.timeline_packet.description` |
|---|---|
| Before (fea8cff6b) | Lean recap: cover, current state, timeline only. For reviewing what changed. |
| Now (128-S14 (2)) | Lean recap: cover, current state, the timeline, and your own traditions where the town has none of its own. For reviewing what changed. |

Held by `tests/pdf/customRitesPdfChapter.test.jsx` ("POINT 128 (128-S14 (2))"): the description by equality, the unlit
town's packet printing each of the DM's rites, the lit town's packet printing no Traditions chapter, in draft and canon.
Red at fea8cff6b on the description.

