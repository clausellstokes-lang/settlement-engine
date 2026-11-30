# 127b / U12, item (ii): every MATCHER of an office word in `src/` (a census; READ, 2026-11-30)

**How made.** A read-only search agent read `src/` for every matcher of an office word by its spelling: a regex, a word list, `===`, `includes` or `startsWith` against a role or title, or a keyword table. Comments and the three tables that WRITE words (`officeTitles.js`, `cultureOfficeTitles.js`, `faceHonorifics.js`) are left out.

**Spot-checked by me against the code** (CONFIRMED): row 12 (`stressInstitutionEffects.js :: HEAD_WORDS`, which holds mayor, alderman, burgomaster and reeve); row 6 (`roleCategory.js`, which holds elder, mayor, reeve, steward and governor); row 14 (`npcStructure.js:514`, `role.includes('mayor'|'governor'|'elder')`). The other rows are UNVERIFIED beyond the agent's read.

**The writer** (CONFIRMED). `castPowers.js :: rankPowers`, at line 436, `leader.card.role = officeTitleFor(power, tier)`. It runs again on a cast regeneration (`narrativeGenerator.js`, SEAT-1-PROPOSAL §15). Nothing else writes a leader's office word.

**What "pool role" means.** The matcher reads the role a card is DRAWN through, or the tier's seat role (`seatPoolFor(tier).role`). It does not read the `card.role` that U12 rewrites, so U12 does not break it.

## Total: 33 matchers

- **19 run at birth.** Three of them also run at read: 8, 16 and 19.
- **14 run at display or read.**
- **Six of the birth rows read a pool role or a house title, not the leader's `card.role`:** 1, 2, 3, 4, 5 and 7. U12 does not break these.
- **Three read rows read free text:** 31, 32 and 33. These should be left alone.

**So U12 must teach about 22 matchers** (rows 6, 8–19 and 20–30) to read `officeWordInfo(word)` or the stored government's family (`officeFamilyOfForm(powerStructure.government)`) instead of a word list. SEAT-1-PROPOSAL §15 ruled this ("each matcher reads `officeWordInfo` instead of its own list").

## At birth

| # | matcher (file :: name, line) | reads | words | could read instead |
|---|---|---|---|---|
| 1 | `generators/npcGenerator.js :: TIER_MANDATORY_ROLES` (1170), with `c.role === role` (1222) | pool role | Elder, Mayor, Governor | not affected |
| 2 | `generators/people/poolMap.js :: SEAT_ROLE_BY_TIER` (45), `seatPoolFor` (324) | the tier's seat role | Elder, Mayor, Governor | not affected |
| 3 | `poolMap.js :: POOL_BY_TITLE` (57) | house face title | 'the mayor', 'the doge', 'the first magnate', 'the reeve', … | not affected (reads the title) |
| 4 | `poolMap.js :: roleHasGoalPool` (286), through `npcData.js :: NPC_FACTION_GOALS` keys | pool role | Mayor, Governor, … | not affected |
| 5 | `generators/npc/powerBand.js :: powerBandOfRole` (13) | pool role, or `seatPoolFor(tier).role` | mayor, lord, governor, … | not affected today. SEAT-4 item 39 ("the band is read from the base office role") keeps it so |
| 6 | `generators/roleCategory.js :: ROLE_CATEGORY_KEYWORDS / roleToCategory` (39, 92), through `npcGenerator.js :: stressBucketOf` (377), from `people/goals.js:670` | **card.role**, after the cast | elder, mayor, reeve, governor, warden, marshal, lord | **affected**: a culture word falls out of the 'gov' bucket. Read through `officeWordInfo` families |
| 7 | `generators/npc/factionLeaderSecret.js :: classOfRole(holderRole)` (113) | pool role | ROLE_CLASS keys | not affected |
| 8 | `domain/roles/roleClass.js :: ROLE_CLASS / ROLE_OVERRIDES` (43, 76), `HOLDS_OFFICE` (88), `SEAT_ROLE` (107) | **card.role** | Elder, Mayor, Lord Mayor, Governor; Warden, Marshal, Captain, Archmage | `officeWordInfo` families give office / seat. Runs at birth (`tieKind.js`, `people/ties.js`) and at read (readerBattery) |
| 9 | `generators/people/rareSecrets.js :: BLOOD_TITLE` (103, 180) | **card.role and title** | lord, monarch, king, queen, jarl, emir, boyar, … | `officeWordInfo` .crown / .sovereign |
| 10 | `rareSecrets.js :: ELDER_OFFICE / isElder` (107, 187) | **card.role and title** | elder, eldest, headman | `officeWordInfo` families (elders, headman) |
| 11 | `rareSecrets.js :: holderAdmits`, through `wordsTest` (251–256) | **card.role** | the lists of rows 12 and 13 | `officeWordInfo` |
| 12 | `data/stressInstitutionEffects.js :: HEAD_WORDS / COMMAND_HOLDER / SIGNS_HOLDER` (39–45) | **card.role** | lord, mayor, governor, headman, monarch, elder, alderman, councillor, burgomaster, reeve, regent, marshal | `officeWordInfo` |
| 13 | `data/rareSecrets.js :: masterRuler holder.roles` (268) | **card.role** | elder, reeve, headman, eldest, household elder | `officeWordInfo` families |
| 14 | `generators/npcStructure.js :: npcRelevanceScore` (514) | **card.role** | mayor, governor, elder | `officeWordInfo` non-null |
| 15 | `generators/factionRoles.js :: ROLE_KEY_SYNONYMS` (128), through `ensureFactionStructuralNpcs` (351) | **card.role**, normalised | lordmayor (noble); marshal, warden, commander (watch) | `officeWordInfo` families |
| 16 | `domain/dossier/seatHolder.js :: SEAT_TITLES` (61), `TIER_HEAD` (69), `TITLE_WORDS / seatTitleRankOf` (78, 88), and an exact compare (131) | **card.role** | Governor, Mayor, Elder | rank by `officeWordInfo` family. Runs at birth (`npcStructure`, `holderOfSeat`, `crisisCast`) and at read (InstitutionsTab) |
| 17 | `domain/crisis/crisisCast.js :: SYSTEM_BASE` .role regexes (404–410) | **card.role** | mayor, reeve, steward, elder | `officeWordInfo` |
| 18 | `crisisCast.js`, an inline regex (938) | **card.role** | captain, marshal, warden, commander | `officeWordInfo` |
| 19 | `domain/facts/sovereign.js :: SOVEREIGN_WORDS / sovereignOf` (42, 83) | government, governing name, faction and house names, npcs[].role and title, the founding | lord(s), king, queen, governor, reeve, crown, earl, jarl, … | for the npc leg, `officeWordInfo` .sovereign; for the government, `officeFamilyOfForm`. Runs at birth and at read |

## At display or read

| # | matcher | reads | words | could read instead |
|---|---|---|---|---|
| 20 | `domain/coherence/seatHolderFindings.js` (127, 151, 155) | **card.role**, through `seatTitleRankOf` | Governor, Mayor, Elder | fixed with row 16 |
| 21 | `domain/coherence/readerBattery.js :: ENFORCEMENT_ROLE` (322, 338) | **card.role** | Warden, Captain, Commander, … (today it also catches Lord Warden, Captain-Mayor, Captain of the Muster) | `officeWordInfo`, to exclude the civic offices |
| 22 | `domain/people/cardPowers.js :: CROWN_OFFICES / caretakerFormOf` (89, 106), with `/^Regent\|^Acting/` (107) | the office | King, Queen, Monarch | `officeWordInfo` .crown (the chair's SEAT-1 §15 ruling) |
| 23 | `cardPowers.js :: DESCRIPTIVE_TITLES` (92) | honorific | Eldest → Elder or Household Elder | the stored government |
| 24 | `cardPowers.js :: cardHatsOf`, `lastWordOf(title) === lastWordOf(office)` (139) | card.title against card.role | any word | compare families |
| 25 | `domain/people/seatKeeperDisplay.js :: shownHonorificOf`, `OFFICE_WORDS.includes` (34) | house honorific | today's OFFICE_WORDS only | `CULTURE_OFFICE_WORDS` / `officeWordInfo` |
| 26 | `domain/dossier/faithReading.js :: CLERIC_RANKS` (171, 260) | `faceOfRole(npc)` | archbishop, patriarch, high priest, abbot, priest, chaplain | the faith family (Elder Priest is unranked today) |
| 27 | `domain/entities/npcs.js :: inferImportance` (148–150) | role, else title | lord mayor, archmage, captain, warden, magister | `officeWordInfo` |
| 28 | `domain/worldPulse/envoyCasting.js :: envoyCandidate` (225) | identity.role | mayor, lord, ruler, steward, council | `officeWordInfo` |
| 29 | `domain/worldPulse/npcAgency.js :: NPC_ROLE_ARCHETYPES / inferRoleArchetype` (25–72, 284) | name, label, role, title, description | lord, mayor, governor, reeve, chief, marshal, elder, council | `officeWordInfo` |
| 30 | `domain/facts/registeredWords.js :: peopleHold`, over `ROLE_FAMILIES` (624, 631) | card.role and title | priest(s), clergy, chaplain | marginal (faith words only) |
| 31 | `domain/hookEscalation.js :: ORIGIN_RULES 'npc'` (170) | free text | reeve, mayor, elder, warden, lord | leave alone (free text) |
| 32 | `domain/prose/moveGrammar.js :: PERSON` (234) | free text | the mayor, the warden | leave alone |
| 33 | `domain/customContent.js` (85) | the DM's text | lord, elder, captain | leave alone |

**Left out as not office-word readers** (they match government or institution names):
- `rulerKindLabel.js` 31–33; `religionState.js` 689 and 745; `religionLegitimacy.js` 144; `rulingStructure.js` 415; `historyGenerator.js` 108–111; `registeredWords.js` 213 and 524; `factionArchetypes.js`; `settlementQuickGuide.js` 457; `npcProfile.js` 331.
- `castPowers.js :: lineMemberOf` (508) reads `card.title`, which U12 does not change.
- `holderOfSeat.js` already reads `officeWordInfo` and `officeFamilyOfForm`.
- `cardVeil.js` holds no office-word matcher.
