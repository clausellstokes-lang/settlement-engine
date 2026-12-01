# READER 127 FINAL 4: DOES NOT STAND on 61c58ed56

**Seat:** READER 127, fourth seat, for the fourteenth chair (session_019yED1NvWK6am5kNmc2radA). Opus at max.
**Judged:** `lane/culture-titles-127-2026-11-30` at exactly 61c58ed5603c5b8ece01a1eec164f833e1dd632b (checked on origin), its delta
from 1a9fa6b12, against the line `lane/join-2026-11-14` at 08bbea4e7. **Date:** 2026-12-01, 22:32 to 23:40 UTC (`date -u`).
**How:** the brief's stop rule as a MEASUREMENT. My twin by a different road from the builder's: the same seed and config BORN
TWICE, on the tip (the mint on) and on the tip with `holderTitleForms.js :: officeForHolder` returning the office (the mint off, one
line, never committed), each record then run through every consumer I could reach on ITS OWN tree's code, the office word folded.
158 holders of the minted office (77 women, 81 men) from C and V (900 + 900), the soak 1,000 and 528 births of my own across the 11
cultures and 16 crisis settings. A syntax-tree census of every `role` read in `src`. Plants at the three hand-over sites. 22 + 7
mutants. Two builds. The builder's own twin re-run as it stands. Tools `tools/`, results `results/`, the run log `NOTES-4.md`.
CONFIRMED means executed or rendered; anything else is marked.

**What decides it:** the stop rule (127-31) is MET, twice: two rules read a person's office by its printed word and treat "Elder
Priestess" differently from "Elder Priest" (F1, F2), each CONFIRMED by execution, F1 also by render. Neither is reached by the
builder's twin, its rule list or its guards. On the pre-committed rule the mint-into-`role` design is dropped.

## FINDINGS (most severe first)

**F1. THE STOP RULE'S CASE: THE PEOPLE REROLL SEATS A KEPT HOLDER BY HER PRINTED OFFICE. CONFIRMED (executed and rendered).**
`src/domain/regenerationPreservation.js :: chooseSlot` (:158) places a person the DM has edited (`domain/userEdits.js ::
applyUserEdit` stamps `_authored`; the 'rebalance' reroll keeps canon) into the fresh roster by namesake, then by
`normalize(keeper.role) === normalize(npc.role)`, then by category. Not through `officeKeyOf`. With the mint on, a kept "Elder
Priestess" misses a fresh "Elder Priest" (and a kept "Elder Priest" misses a fresh minted woman), falls to the category rung and
takes another person's slot, while the fresh holder keeps the office.
- My twin (`regenNPCsPipeline` as `store/settlementRegenAction.js` calls it, 100 seeds a town, folded): the edited WOMAN 392 of
  7,700 rerolls differ beyond the office word, in 8 of 77 towns (49 of 100 each: V dp-village-126; H greek-famine,
  greek-mass_migration, mesoamerican-plague_onset, mesoamerican-under_siege, slavic-succession_void, south_asian-under_siege,
  steppe-monster_pressure); the edited MAN 408 of 8,100, in 8 of 81 towns. With the mint off she always takes the office's slot.
- Rendered (V dp-village-126, Eadgyth Klein edited, reroll seed r4-edit-1, owner's and players' pages): "Connection: Elder Priest
  Leopold Weber, the priest"; "House of worship · Elder Priest, first of Priestly Guidance" AND "House of worship · Elder
  Priestess, first of Priestly Guidance": two firsts of one office. Mint off: "Connection: Elder Priest Eadgyth Klein, the
  priestess", one holder.
- The rule is the line's own and, read (not executed), already parts the title-role forms of gendered faces ("the abbess" /
  "the abbot", M-1b); what the mint adds is the OFFICE, which at the line was one word for every holder.

**F2. A SECOND: FILLING HER SEAT LEAVES ITS WOUND OPEN. CONFIRMED by plant (executed through the event engine).**
`src/domain/events/mutateEntities.js :: assignNpcMutation` heals a staffing wound only where `description.includes('(' + role +
')')` (:621): a printed-word test. The kill stamps her stored word ("Lost key staff member: Eadgyth Klein (Elder Priestess)",
`entities/npcs.js` :238); the DM's successor prompt hands on the bare key (127-32: role "Elder Priest"). Plant (her house linked by
the DM's assign, a pillar KILL, the prompt's own fill through `applyEvent`): V dp-village-126, -127 and H greek-famine: the wound
STAYS (3 of 3); with the mint off it heals (3 of 3); the men's seats heal in both trees (V dp-village-122, -142, H arabic-indebted).
Reachable only on a card the DM has linked to a house (a born card carries no `linkedInstitutionIds`). It is made by the mint and
127-32's key-only hand-over together.

**F3. THE CLOSED LISTS DO NOT CLOSE THE CLASS: SIX OF MY EIGHT NEW SHAPES SURVIVE. CONFIRMED (each alone on a scratch worktree,
its named files run through `scripts/gate-tail.sh`, the files restored; control C0 green).** The predecessor's eight (S1b, S2b,
S3b, S4, C1 to C4) and K1: all RED (the builder's claim CONFIRMED). Mine: SURVIVE G1 the mint reads `gender` in `castPowers.js`
(the gender list skips `src/generators`; 9 files, 36 tests green, `representatives.test.js` among them); G3 a count-preserving
swap in a listed file (`personMention.js`: one token folded into `includes()`, one new reader deriving the office's form; 43
green); G4 a sex helper in a NEW file under `src/generators` used by the Tonight sheet to derive her form at print (56 green);
C6n the renamed words in a new data module that reads no name; C7n a new file reading `powerStructure.governingName` (the guard's
NAME pattern does not know the accessor); C8n the words in a `.json` (the scan reads `.js`/`.jsx`) (20 green each). KILLED: G2
(the title-door line scan) and C5 (the 127-13 line guard). The lists are per-file counts over a file set chosen by a pattern, so a
file outside the set, a word moved out of the file, or a count-preserving edit escapes silently. The title-door guard (127-17/18)
is blind to F1 and F2 for the same reason: an equality inside a callback (`read(fresh[i]) === value`) and a role as the NEEDLE of
`.includes()` are no shape it scans.

**F4. THE REPRESENTATIVES TEST IS STRICT BOTH WAYS AGAINST THE FUNCTION, NOT THE TABLE. CONFIRMED.** Alone on
`tests/generators/people/representatives.test.js`: RED with the mint removed at `officeForHolder` (R1r) and with the mint on every
holder (R2r: a man holds "Elder Priestess"); GREEN with the mint removed at its table (R3r, `OFFICE_HOLDER_FORMS` emptied) and with
the form misspelled (R4r): its oracle is src's own table. `seatHatsFace127` reds R3 and R4.

**F5 (minor, titles, not the office).** `src/lib/structuralFingerprint.js` counts the 147 fallback faces by the PRINTED title:
summed over C and V, the line 42,099, the tip 41,687 (127's every-holder forms "the overseer", "the keeper of the sick" no longer
count). Telemetry only; no page reads it. CONFIRMED by count.

## THE TEN QUESTIONS

**(1) THE TWIN, TWICE.** The builder's `tools/twin127/` re-run as it stands (only its scratch paths changed, as its README says):
14 towns, 52 leaves put back; rules 0 of 1,550 checks; the rare deal 0 of 14,000; 760 surfaces, 39,546 lines, 0 differ, 0 errors:
its figures exactly. It cannot see F1 or F2: its rules arm calls a chosen list. MY TWIN (each consumer on its own tree; office word
folded): births whole 0 of 2,347 (C+V 1,800, H 528, soak 19; raw exactly the women's towns: 29, 261 and 23 leaves); 77 women pairs:
plain people reroll 0/1,540, the edited reroll F1, history regeneration 0/770, the rare deal 0/154,000 (2,000 seeds a town), crisis
casting under each of the 15 crisis types 0/1,155 and its hooks 0/1,155, every hook kind 0/77, the account export, import and
re-export 0/77; the pages (owner's, players' shared, DM's shared, every tab) 4,680 surfaces, 128,854 lines, 0; the surfaces (PDF
model, PDF, Foundry draft and full, World Book DM and player, Tonight owner and players, the AI grounding, voices, search, the
session) 1,445 surfaces, 793,998 lines, 0; the advance: 10 campaigns, 60 weekly ticks, every holder ousted at tick 20 by the
pulse's own successor: 600 of 600 ticks equal (4,620 updates, not vacuous). 81 men pairs: 0 on every arm but the reroll. 28
consumers reached. NOT reached: a real browser, Foundry itself, the PDF file, the campaign PDF, the AI narration and the AI copy,
the edge functions, the realm pages, the hosted gallery, the DM's role editor through the store; the full generate's lock carry is
dormant (`lockedNpcIdSet` is always empty).

**(2) THE STATIC SIDE.** Every `role` / `*Role` read in `src` by syntax tree (aliases followed): 567 rows. 299 are no person's
role. Of a person's: 189 printed or carried, 18 through the door, 5 writes, 56 printed-word tests: 51 agree (each pattern read or
executed: `classOfRole` "other" and `holdsOffice` false for both words), 1 the roster search (the DM's typed query against what
prints), **2 part: F1 and F2, neither exercised by the builder's twin.** Table: `results/census/role-classified.tsv`. Titles
compared as strings (358 rows): face-first or through the door, but F5.

**(3) THE HAND-OVER.** Plants at the three sites, both directions, and the chain (`results/hand/`): site 1 `transferRulingPower`
(a kept seat's heir): man "Elder Priest", woman "Elder Priest"; site 2 `replaceOustedNpcs`: a sexless successor "Elder Priest"
from a woman and from a man; site 3 the prompt (`computePendingSuccession`, its own fields, `applyEvent`): man "Elder Priest",
woman "Elder Priest", ADD_NPC "New Elder Priest"; the chain woman, man, woman: "Elder Priest", "Elder Priest". A man never
receives the woman's form: CONFIRMED. The woman receiver's base office is exactly the named limit, at all three sites; the
successor's title-role limit as said (C dp-village-0: "Elsa", no sex, role "the priestess"). Not named, and outside both: F2.

**(4) THE GUARDS: F3.** Kept complete only for a new token or literal in a file the pattern already scans.

**(5) THE REPRESENTATIVES TEST: F4.**

**(6) NOTHING ELSE MOVED: CONFIRMED by my own diff.** 1a9fa6b12 to the tip: 0 of 1,800 (byte-equal, stamps included). The line to
the tip: 1,115 on the born record and stamps in 399 (23 towns stamps only): the builder's figures (its 1,062 / 2 / 43 / 8 split not
re-derived). One word for 77 women holders on every surface I rendered: 3,809 lines print "Elder Priestess", 0 lines beside her
name print "Elder Priest".

**(7) THE WORDS AND THE LIMITS.** OWNER-VETO §5b3's quoted lines render as printed ("Connection: Elder Priestess Eadgyth Klein,
the priestess"; "House of worship · Elder Priestess, first of Priestly Guidance"); "Acting Elder Priestess" listed. The 127-32
limits are true and exactly as said. F1 and F2 are not named anywhere. The 8 saved women: not re-run by me (FINAL 3 rendered them).

**(8) THE COST: CONFIRMED, exactly as claimed.** `npm run build` exit 0 on the line and the tip (23:35 to 23:36); first paint
(the entry's static closure, 8 files): the line 1,211,785 / 386,830 / 324,619, the tip 1,213,072 / 387,402 / 325,005: **+1,287 raw
/ +572 gzip / +386 Brotli** (`data` +1,010, `engine-core` +264, `index` +13 raw), inside 127-32's +1,500.

**(9) THE WHOLE WORD: DOES NOT STAND** (F1, F2: the stop rule met). Everything else the delta claims is CONFIRMED: the door
(rules and the rare deal 0 on 158 holders), the key-only hand-over, the eight killed, births, first paint.

**(10) THE RULINGS.**
- **127-29: RIGHT to ask the cause, TOO NARROW in its frame:** it asked for a role compared with the house's OFFICE word; F1
  compares a role with a role, F2 a role with a stamped role.
- **127-30: RIGHT** to refuse the looser line; "strict both ways from src's own table" holds against the function only (F4).
- **127-31: the door RIGHT but TOO NARROW** (it governs only its callers; F1 and F2 read outside it, and its executed twin chose
  its rules); **THE STOP RULE RIGHT, and met.**
- **127-32: RIGHT in its bound** (a man never receives the woman's form: CONFIRMED) **and BLIND to F2**, which its bare key makes.
- **THE DESIGN, on what I measured: the print-time design should replace the mint.** The crux: the rules that read `role` are an
  open class (two more after three readings, each surfacing only in a DM's workflow: an edit then a reroll; a link, a kill, a
  fill), and a missed rule changes the TOWN (two firsts of one office; a wound that never heals); the prints are enumerable and
  checkable by render (6,125 surfaces here), and a missed print shows the line's word, not a different town. What would change
  it: a print-time door that cannot stay out of first paint inside the budget, or a print (the AI grounding and copy) that cannot
  be made to read it.

## WHAT I DID NOT CHECK
The whole suite (the shards LAND127E). A real browser; Foundry itself; the PDF file; the campaign PDF; the AI narration and copy
(a server); the edge functions (no Deno); the realm and world pages; the hosted gallery's publish and import. The DM's role and
title editors through the store. The 8 saved women re-rendered. The builder's 1,062 / 2 / 43 / 8 split. F1's line-side claim for
older forms (read, not executed). Towns above village size for the office (Priestly Guidance is born only in villages here).
Any cure (I build nothing).
