# Round 1: Magic, told one way on every page

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. Who works the magic is never counted (should)

- Rule: Lines about magic are chosen from the flag that a tower or a guild stands, or from a list that joins houses with persons; nothing counts distinct holders, so a lone wizard is both the only one, a staff, and two people.
- Where: src/domain/magicReliance.js:170-178 magicPractitioners (returns houses and then people, without dropping the keeper of a listed house); src/domain/display/stateProse/defenseStateProse.js:1686-1698 arcaneFixturePoolKey (first flag that matches); src/generators/safetyProfile.js:514-520 (Magical crime).
- Members:
  - src/domain/magicReliance.js:170-178 'Hedge wizard and Ghazan son of Daritai'
  - src/domain/display/defenseDisplay.js about 266 and 400, 'twoPractitioners ... detection, wards and counterspells'
  - src/domain/display/magicProvisionShown.js:371 arcaneWorkers, and the row 'supplied by the scroll scribe, the wizard's tower, ... and Chandramukha son of Kumarasena' (Atruolu, page line 1126)
  - src/domain/magicProfile.js:393 practitionerCount, one too many
  - src/data/dossierStateProse/defense.generated.js:6017, DS-DEF-5 'ARCANE: wizard's tower' 2 'would lose that defence if the wizard left'
  - src/data/dossierStateProse/defense.generated.js, DS-DEF-5 'ARCANE: mages' guild' 2 'hold only as long as the mages keep them up'
  - src/generators/safetyProfile.js:514-520 'Practitioners misuse tower resources for money.'
  - src/generators/safetyProfile.js:459-471 'Magical practitioners working outside the law'
- Cure proposed: In magicPractitioners drop a person whose workplace key is a house already on the list (npc.workplace.key holds it). Offer the count of distinct holders as an atom: ARCANE tower 2 needs exactly one, with a twin 'most of its defence against magic'; the tower crime needs two or more members of the Arcane, else 'Magic is sold on the quiet: false faces, scrying and curses. Nobody will say who works it.'
- THE CHAIR'S WORD: One person at one house is one caster.

## 2. Magic is only 'Tolerated' and 'Divided' where mages rule, and governed where nobody works it (should)

- Rule: Legality and control read the Arcane's share against fixed numbers and never whether it holds the seat, and the default word comes from the world's magic, not from who lives here.
- Where: src/domain/magicProfile.js deriveLegality (arcane.power >= 35), deriveInstitutionalControl (arcane.power >= 30), controlHeldBy l.583.
- Members:
  - 13 'Divided' and 'Tolerated' under a Conclave of Mages with 26 per cent
  - 05 'The government' and 'Regulated' in a thorp of 16 where nobody works magic
  - 02, 07, 09, 10, 11 and 14 print the same pair, 'The government' and 'Regulated', from the same default; 09 and 10 are small places too
  - magicProfile.js deriveLegality, default 'regulated' for moderate magic whatever the size
- Cure proposed: Beside faithGoverns add arcaneGoverns: control 'Guild' and legality one band up where the seat is the Arcane's. Where nobody practises and the place is below village, control 'None'.
- THE CHAIR'S WORD: Where the seat is the mages' own, the law of magic is theirs; where nobody practises and the place is below a village, nobody governs it. If the words are derived, cure the derivation; if they are stored, say them otherwise at the print.

## 3. Magic measured afresh on every page (must)

- Rule: Each magic line reads its own private sign of magic (the world's setting, the count of kinds of chain, the healing bucket of services, the presence of clergy) instead of one reading of what help by magic can be had here, for what, and how much hangs on it.
- Where: src/data/dailyLife/outsiderImpressions.js l.214-217 'services.magical' (chosen by the magic setting's strain); src/domain/magicReliance.js deriveMagicReliance l.236 (integral = two or more kinds of dependent); src/domain/display/magicProvisionShown.js relianceDepth l.272 and magicRoleHeld l.311-317 (healing read only from availableServices.healing; infrastructure held by any practising house); src/data/dossierStateProse/defense.generated.js l.6103 (clergy heal by prayer)
- Members:
  - src/data/dailyLife/outsiderImpressions.js:215 'Those who work magic here have more asked of them than they can give.'
  - src/data/dailyLife/outsiderImpressions.js:216 'Magical help is hard to come by here, however much it is wanted.'
  - src/domain/display/magicProvisionShown.js:311 medical row: potions on sale stand under magical services, so the row prints HEALING: Absent
  - src/domain/display/magicProvisionShown.js:317 INFRASTRUCTURE: Common, held by any practising house though none does it (the settlement)
  - src/domain/magicProfile.js:381-427 deriveRoles: medical from HEALING_PATTERN, which knows no parish church and no alchemist; infrastructure from arcaneInstCount >= 1
  - src/domain/healingLedger.js HEALING_INSTITUTION_PATTERN: apothecary, no alchemist, no church
  - src/data/dossierStateProse/defense.generated.js:6103 pool 'ARCANE: divine' 'The clergy at {settlement} heal and ward by prayer', and its sibling 'the priests who heal its wounded'
  - src/data/dossierStateProse/defense.generated.js, the named-chain pool from l.9330: 'the trade that makes its {good} would yield less than it does now' printed under 'Integral'; siblings 'part of the town's work now holds up only with help beyond ordinary labour'
  - src/data/arrivalProse.js:412 'People in the lanes of {n} talk about spells as plainly as about the weather.'; same pool 'So much spellwork is done here that the air prickles.', 'Magic is a trade in {n} like any other'
  - The seat's 'RELIGION: Hostile' on the magic page beside the clergy's prayer, without the words 'outside the faith's own houses' (the settlement)
- Cure proposed: One reading of magic on the ground, made from the live houses and their services: for each use (healing, wards, trade, works) who gives it and how freely. The daily-life line, the uses panel, the clergy line and the arrival scene all read it. Healing counts a potion on sale and a clergy that heals by prayer. Works needs a service of works. 'Integral' needs a weight, by share of income or food or by the only healing, not a count of kinds; and the consequence line tells the largest dependence, not the first chain.
- THE CHAIR'S WORD: ONE READER for magic at hand, made from the houses that stand, their services and the people who practise, and every line, chip and first sentence that says how much magic is here asks it. No new row. Magic's stored level, its law and its bars stay. The builder of slips-economy has already cured what the trade leans on (src/domain/**/magicReliance.js: a share is spoken of by its size): read that first and leave its lines to it.

## 4. 'Magic exists' read as magic at hand everywhere (must)

- Rule: A line that supposes plentiful magic or a class of learned people asks only for the atom 'magic' (magic is possible in this world) or for any one magic house, never how strong or how many.
- Where: src/data/institutionDescVariants.js l.2219-2229 (compelled truth, needs ['magic']); src/domain/display/stateProse/generalStateProse.js l.1316 (key LETTERED for any hasMagicInst), printing src/data/dossierStateProse/general.generated.js l.11645 and l.11655
- Members:
  - src/data/institutionDescVariants.js:1335-1336 and 2219-2229 gambling district: 'compelled truth to enforce fair play'
  - src/domain/display/institutionDescPlain.js 'A quarter of gaming houses, where magic that compels the truth keeps the play honest.'
  - src/data/institutionDescVariants.js:2205-2216 dungeon delving supply: 'Warded weapons, silver weapons, and such.'
  - src/domain/display/institutionDescPlain.js 'Gear for adventurers: warded weapons, silver weapons and the like.'
  - src/data/institutionDescVariants.js:1351-1352 'Dream-walking magic sold as experience' (dream houses)
  - src/data/institutionDescVariants.js:1355-1356 mooring towers with magical weather protection
  - src/data/defenceWeights.js:104 clergy with 'compelled truth'
  - src/data/dossierStateProse/general.generated.js:11645 '{settlement} supports trained practitioners of the Art, which few towns its size can afford.' (printed for one hedge wizard)
  - src/data/dossierStateProse/general.generated.js:11655 'There are people in {settlement} whose whole trade is knowing things, and the town has decided it can afford them.'
- Cure proposed: Add one atom for magic's strength in the place (for instance 'magic: common', from the magic level and the count of trained casters) and ask it of these lines, each with a twin without magic ('play kept honest by house rules and hired eyes'). LETTERED should ask for a tower, a school, a library, a college or a scribe; a hedge wizard, midwife or apothecary alone falls through to PROVISIONED or BARE.
- THE CHAIR'S WORD: The atom asks who practises here or what house stands, not whether magic exists in the world. Each line that loses its ground gets a twin without magic.

## 5. Magic 'Common' in the trade of a place with none (should)

- Rule: The uses of magic are read from the power of the arcane party and from any practitioner by name, not from a house, a service or an income of magic.
- Where: domain/magicProfile.js deriveRoles (about 381-426): economic = arcanePower >= 30 or practitionerCount >= 1
- Members:
  - magicProfile.js 'Economy: Common' beside 'Nobody here works arcane magic' (807)
  - magicProfile.js military = arcanePower >= 35: 'Defence: Common' by the same reading
  - magicProfile.js 'occasional' for every role where the level is above low, with nothing on the record
  - the printed summary summarizeMagic 'Uses of magic. Economy: ...; Defence: ...'
- Cure proposed: Ask domain/facts/magic.js for the trade it already reads (an export or income of magic), or a practising house, before 'common' in economy; ask a practitioner before 'common' in defence.
- THE CHAIR'S WORD: By the same one reader.
