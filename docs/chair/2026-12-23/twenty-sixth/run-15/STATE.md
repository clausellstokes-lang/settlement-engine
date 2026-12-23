# STATE, SEAT RUN 15, 2026-12-23 (the twenty-sixth chair)

## REPORT
ENDED. 42 files, 79 red cases: 73 cases are green, 6 stay red (346 of 352 pass; the 42 files run by name at the last test commit).
Red by the SITE, 1: forcedServiceOffered. F1: a service the DM forces moves other services of the settlement; a cure is measured, not laid (a forge writes it).
Red for a RULING, 1: magicCountOnce. A magic house taken away moves nothing where the magic presence stands at its own ceiling (FOR THE CHAIR 1).
Red here and DIAL 5's, 4: houseOfWorkEarns, informantNoThievesGuild, layoutNamesWhatStands, nameHeldThroughAssembly. They turn green with its lane.
No question was softened: no expect out, no condition widened, no sample shortened. In goodsExcludeHolds six rows that proved nothing prove something again.
One case needed a house kept out by the form's own setting (incomeLinesSayTheRecord, a city with its own ore and no smith).
Recorded with old, new and cause: five figures, a commit each. The certification's advisory list fell from 23 to 17, with one new member.
Nothing in src/ was changed, so no letter of a forged settlement moved. Types 167 of 167, no regression; lint 0 errors.
Not run by this seat: the whole suite. Lane dial-6 did not exist and dial-7 had no STATE when last fetched, so their RE-AIMED lists were not checked.

## FINDINGS
F1  A SERVICE THE DM FORCES MOVES OTHER SERVICES OF THE SETTLEMENT (the promise of SAMPLE CURES S8 does not hold).
    Case, left red: tests/generators/forcedServiceOffered.test.js, "is offered once, by one house, and moves no other service of a settlement".
    Seed: town forced-b, no crisis. Forced: "Price reporting" of the Weekly market. The settlement then loses "Livestock auction" (Annual fair)
    and "Credit letters" (Merchant guilds) and gains "Entertainment" (Annual fair), which nobody asked for.
    How wide: every service not offered forced alone, five towns (forced-b, forced-a2, forced-b1, forced-b2, forced-b3), 145 forgings: 61 move
    another service. The old seed's town was green by luck.
    Where: src/generators/services/institutionServices.js, the roll loop, "(force || def.p >= 1 || _rng() < rollThreshold)": a forced row
    skips its own draw, so every later draw of the settlement shifts by one; and src/generators/services/serviceRollMaterialization.js, where
    the row, now on the list, makes up to two draws it would not have made. The comment there ("every roll below is made as it always was")
    is not true of either.
    Smallest cure, tried in a scratch copy and NOT laid (a forge writes it): in the first file
      const rolledIn = (!force || def.on) && (def.p >= 1 || _rng() < rollThreshold);
      (force || rolledIn) && ... , and the pushed row carries byForceAlone: true where force && !rolledIn;
    in the second: const rolled = leftOutBefore || service.byForceAlone === true || ( ... as it stands ).
    With it 2 of the 145 still move something, 143 nothing. The two are a house whose only row was the fallback's (forced-b, Front businesses):
    the forced row fills the list, so the fallback row is not given. A settlement with nothing forced takes the same draws as before.
    To be looked at when it is laid: whether byForceAlone is kept off the stored row.

## RE-KEYED (file: old seed to new seed; the cause stands in each file; each new seed the lowest of its family that shows the case)
- defenceTwinLines: soak1k-15 to 27, -6879 to 3051.
- desertWithholdsHouses: the named towns without a furrier, dp-city-54 55 65 149 and dp-metropolis-90 93 to dp-city-167 178 209 244 and dp-metropolis-70 143;
  crossroads dp-metropolis-19 143 to 90 93; spent grounds dp-metropolis-117 to 271.
- economicHistoryRecent: rw3-hamlet-calm-1 to rw3-village-calm-26 (no hamlet of 400).
- economicRatingCappedByProsperity: r2s-under_siege-town-0 to 6.
- faultsNeed: r2r-town-54 to 9, r2s-religious_conversion-town-0 to 6, bar0-town-occupied-rand-13 to 16, r2r-city-43 to 360, r2r-metropolis-19 to 160.
- faultsPeople: r2r-town-29 to 72, r2s-slave_revolt-town-0 to 13; two hooks read by their pool, not by one sentence.
- faultsRows: r2r-town-31 to 28, -54 to 41, bar0-town-occupied-rand-31 to 18, wartime-rand-28 to 54, r2r-metropolis-18 to 93, -0 to 3, -45 to 11, r2r-town-2069 to 967.
- faultsWatch: r2r-city-31 to 124, r2r-town-1 to 0, calm-rand-30 to 4, city-wartime-rand-51 to 136; r2s-plague_onset-town-9 added beside -0.
- fenceWordOfMouthTavern: r2r-village-55 to 26 (its first case), rww-town-famine-1 to 6. fishRowOnWater: soak1k-890 to 512.
- foodShareOneHome: r2s-wartime-village-14 to 229. foundingOneFounder: rr3-town-under_siege-rand-1 to 0.
- fortuneLawMerits: hxd-metropolis-73 to 239, -91 to 130 (read under today's law, not the older one); added hxd-thorp-0, visitor-village-185.
- gapSaysWhichKind: soak1k-9 to 50 (potter) and 143 (vintner), -1196 to 704. generationWorldLaw: generation-certification-5 to 0.
- goodsExcludeHolds: named gd-nat-5 to 11; of the fourteen, 5, 16, 22 to 21, 27, 29, and 10, 17, 23 by the good they export now. Those six were green and proved
  nothing; the premise is asserted for each now.
- highTempleCouncilGround127: dp-city-128 to 171. historyCrimeWaveSignal: 102, 830 to 82, 102.
- hookThemeDraws: the desert's town hk-probe-metropolis-6 to 55; the healer's stand-in held on hk-probe-hamlet-38.
- hookTruthAtBirth: rww-thorp-plague_onset-4 to 101, rww-city-insurgency-1 to 81, rww-metropolis-famine-5 to 38.
- houseDescLateReRead: r2s-occupied-town-1 to 28. isolationSupport: high-magic-random-isolation-10 to 13, -44 to 6.
- houseInputReaches: r2s-infiltrated-town-1 to 2, r2s-under_siege-town-1 to 13, r2r-town-16 to 70, r2r-city-49 to 48, r2r-metropolis-9 to 93, -44 to 238.
- incomeLinesSayTheRecord: rr2s-hamlet-calm-rand-1 to 18, rr2s-metropolis-wartime-rand-1 to 4 (the alchemist's anchor alone), rww-city-recently_betrayed-1 to 5,
  rr2s-city-wartime-rand-1 to 4 with its blacksmiths kept out by the form's own setting (no birth of 2,400 shows it by itself).
- npcStructureBody: rpf-town-calm-13 to 0, r2r-village-179 to 1166. outlookIssuesSayTheWorld: added v9-law-priorityMagic-town-calm-20 and -town-famine-15.
- people/boundCardLines: added dp-town-27, dp-town-376, dp-hamlet-1976. people/castMembersBeforeBase: c24-town-5 to 10; pl-occupied-town-13 stands.
- people/councilSeatsOfTheKind: ar28-create-527 to 262, -16 to 1, -9 to 139. people/lordNotGovernment: r2r-town-9 to 15.
- people/dualHatPoliticalMass: rvf-wartime-thorp-52 to 63 (lit arm), rvw-hamlet-66 to rvf-slave_revolt-hamlet-166.
- people/holderTitleForms: r2r-hamlet-24 to 72, r2r-town-12 to 17; r2r-town-19 stands. BY IDENTITY, the town stands: people/handlerPoolAdmits (ar28-create-430),
  people/dealingLineOnceInTown (dp-village-126).
- RECORDED, each a commit of its own: generationCertificationCorpus (advisory list 23 to 17), hookThemeDraws (cast 2125 to 2140, hooks 2123 to 2139),
  pdfCureCrimeGovtWaypoint (one crime type), magicCountOnce (one row of its list), people/castMembersBeforeBase (two towns' counts).

## CURED ON THE SITE
Nothing. The one fault found is written by the forge.

## FOR THE CHAIR
1. magicCountOnce, "a magic house, dropped alone, moves the magic part", STAYS RED at count6-calm-city-4 (Mages' guild), count6-famine-metropolis-4 and
   count6-under_siege-metropolis-4 (Wizard's tower). NOT a seed and not new: the magic presence has two ceilings of its own (src/generators/priorityHelpers.js,
   computeEffectiveMagicPresence: the houses' share stops at 40, the whole at the dial plus 30), and where one is reached a single house taken away moves nothing.
   Measured on 270 births of the file's own shape: 18 of 102 such houses today, 15 of 82 at bfd3bae1dd. The file's first six seeds simply held none before.
   RULE ONE OF TWO: (a) the case sets a town at a ceiling apart and asserts the ceiling there, as the file already does for the traditions' shared cap (what I would
   do: the reading is old and by design); or (b) the ceilings go, a change of the forge. I did not choose, since (a) narrows what the case asks.
2. F1's cure is a change of the forge: yours to give out.
3. THE CERTIFICATION'S ADVISORY LIST has one new member, magical-desert-village-bracken: a "Veteran Soldier" where no garrison and no hired company stands. The class
   is known to the list; the list is shorter by six.
4. people/dualHatPoliticalMass: no random hamlet of 700 lists the Monster Hunters, and in none of 400 hamlets under monsters would the old fold cut them. Their row stands on a revolt's hamlet now.
5. people/boundCardLines: a headman stands in about one hamlet of ninety, so his secrets are nearly never read (one birth in 1,977 drew the first of the three).

## LEFT, AND WHY
- forcedServiceOffered (1 case): red by F1. - magicCountOnce (1 case): red by FOR THE CHAIR 1.
- houseOfWorkEarns, informantNoThievesGuild, layoutNamesWhatStands (3 cases): DIAL 5's by its RE-AIMED list. My own search gave the same four seeds. Red on this lane.
- nameHeldThroughAssembly (1 case): it reads the golden master, a surface with a signed door; DIAL 5 recorded it and says it is green over its lane. Red on this lane.
- The harbour master of generation-certification-5 (DIAL 5's lead): no fault. In that isolated metropolis the office regulates the airship berths that stand there.
