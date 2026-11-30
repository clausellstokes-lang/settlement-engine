# R2 SWEEP, A DRAFT FOR RENAME-BUILD 3 (RENAME-BUILD 2, 2026-11-29 ~19:45 UTC; PLAUSIBLE: a read-only reading of src by a sub-agent, nothing executed)

Every place in `src` found deciding something from a POWER's name, grouped by WHEN it runs. Not yet routed, not yet judged; the walker (`tests/architecture/powerKindNameReads.test.js`) is not yet widened. Line numbers are as read at 3dddb781d's parent; re-check each.

## (A) After a rename (view, pulse, store, edit), NOT routed
- facts/sovereign.js:77-83: SOVEREIGN_WORDS.test over government, governingName, every f.faction (fact `sovereign`).
- facts/registeredWords.js:525 (powerNames :435): a "house: X" word holds because a power carries that name.
- facts/crisisBody.js:45 (NO_FACE :24): `named.includes(f.faction)` (the stressPowerRowOf half is routed; the NO_FACE half is not).
- causalState.js:896-902: LAWFUL_/ANARCHIC_GOVERNMENT_PATTERN on ps.government (public order +/-8).
- worldPulse/militaryStrength.js:255-258: MARTIAL_/PACIFIST_GOVERNMENT_PATTERN on government (war will).
- worldPulse/religionLegitimacy.js:151-153, 169, 436, 500-508; religiousContest.js:195, 945; religionState.js:686-689, 735-745, 766-769, 789: /theocra/, /monarch|feudal/ on government || governingName.
- worldPulse/applyWorldPulseOccupationAuthority.js:121-123: name includes 'military' / 'guard' (who is disarmed on conquest).
- rulingPower.js:461-463 (called :552): pairLicense(contestKindOf(winner), fromGovernment): seatTable's form tables by the form NAME; rulingPower.js:419-446 resolveGovernmentLabel (KNOWN :422).
- seat/holderOfSeat.js:127-131, 245, 255, 291 (KNOWN :107): isCrownedForm, formKindOf, APPOINTED_SEAT_FORMS on nameOf(governing).
- seat/seatTable.js:148 (KNOWN): FORM_KIND, formKindOf :257, pairLicense :265.
- data/cultureOfficeTitles.js:85 / officeFamilyOfForm :240 (KNOWN): GOVERNMENT_FAMILY[form].
- dossier/powerStrata.js:415: /claimant/i on nameOf(f) (claimants on a vacant seat).
- people/allegiance.js:158-160 isCriminalPower: /thie/i on nameOf (after the category; K3c8 measured 0 moved: re-check under every-power rename); feeds people/patronage.js:211, 216.
- people/cardPowers.js:92 (via :79): government === 'Household Council' (caretaker title).
- people/stressPowerFaces.js:46/:64 faceRowsOfName (KNOWN; dmFace-routed for the owner).
- display/guardLineUnderTheLaw.js:220-234: ONLY PARTLY ROUTED: NOBLE_NAMES.has(current name) first, then kind.families, then FAMILIES_NAMED over the names: a power renamed TO a noble name still flips it.

## (B1) Generator code the NPC / History section regen re-runs on a saved (maybe renamed) record (store/settlementRegenAction.js -> generateSettlementPipeline.js:521, :701)
- generators/people/representatives.js:208 (APPOINTED_GOVERNMENTS.includes), :260 (OFFICE_TITLES[government], used castPowers.js:436).
- generators/people/rareSecrets.js:150 (rulerKindOfLabel(ps.government), not rulerKindOf), :182 (NOBLE_POWER.test(m.power)).
- crimeSignal.js:168 crimeFactionNameOf (castPowers.js:314, goals.js:274); castPowers.js:292, 340, 402 isCriminalPower.
- generators/power/conflictIssues.js:298 COUNCIL_NAME; conflicts.js:239 touchesFirst.
- generators/npcGenerator.js:701-764 mergeNPCLists; narrativeGenerator.js:150-170 genSettSummary; historyGenerator.js:394-404; legacyGenerator.js:151-153.

## (B2) Birth only (full pipeline): one line each why not a kind reader (no rename can exist at birth)
generators/power/stressFactions.js (~40 tests), factionStanding.js, factionDynamics.js, density/applyDensityLaw.js:615, power/governanceNarrative.js:692-722, claimStanding.js:62, rulerKin.js, rosterText.js:62-67, factionCategories.js inferFactionCategory, rulingStructure.js:674, narrativeGenerator.js genCoherence, crisis/crisisCast.js:637 deriveStakes (called only from generators/steps/resolveCrisisCast.js:85), crimeSignal.js:157 isCriminalOrThievesPower (stressFactions only), conflicts.js:71-82 (dead: `_govFacName` is written nowhere).

## (C) Routed (powerKindOf(f)?.<key> ?? <name>)
rulerKind, rulingBody, officeForms, factionArchetypes, stressPowerFaces (dmFace), crisisCast isOccupier, powerStrata deciderOf, powerSupport, seatTable ownKindOf, seatCircumstances (dmCreditor), thievesGuild isGuildRow, crimeSignal, guild.js guildOf, settlementQuickGuide powersNamed, governanceAccount isOccupierNamed; the writer factionRename.js.

## (D) Unsure
worldPulse/migrationKernel.js:170 (factionArchetype on a name string); coherence/crisisFactFindings.js:201-203 (QA battery); recordBatteryFindings.js (QA); arcaneIdentity.js isArcaneFaction (tests only); facts/seatHeld.js (joins on the LABEL); factions/factionCatalog.js:56-63 (re-offers the old name); worldPulse/corruptionImpair.js:20-30 (substring join); prose-only gates (plural/possessive/properFill).
