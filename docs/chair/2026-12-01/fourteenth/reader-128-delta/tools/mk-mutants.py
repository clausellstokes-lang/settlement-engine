import json, sys
F2T = ["tests/generators/people/dealingLineOnceInTown.test.js", "tests/generators/regenPreservesUserCanon.test.js", "tests/generators/regenNpcEnrichment.test.js", "tests/generators/locksSurviveReroll.test.js", "tests/generators/regenDerivedState.test.js", "tests/generators/regenRngRestore.test.js"]
F5T = ["tests/domain/crisisHooks.test.js", "tests/components/publicCrisisHookLabel.test.jsx", "tests/generators/resolveCrisisCast.test.js", "tests/domain/crisisStandInWords.test.js", "tests/security/crisisHookPrintGate.test.jsx", "tests/domain/tailCrisisBatch6.test.js", "tests/data/w2FixData6Rows.test.js", "tests/lint/partyPlacingLines.walker.test.js", "tests/lint/presumedThings.walker.test.js"]
F6T = ["tests/pdf/customRitesPdfChapter.test.jsx", "tests/pdf/statePrintParity.test.jsx", "tests/pdf/faithWarGate.test.js"]
F7T = ["tests/ui/frozenExportNoLiveRites.test.jsx", "tests/ui/frozenExportRightsFloor.test.jsx", "tests/lint/presumedThings.walker.test.js"]
M = []
def add(i, rule, f, old, new, tests): M.append({"id": i, "rule": rule, "file": f, "old": old, "new": new, "tests": tests})
G = "src/generators/generateSettlementPipeline.js"
add("D01", "F2: the reroll hands the overlay no kept lines (enrichNpcCoherence(view) alone)", G,
    "const enrichedNpcs = enrichNpcCoherence(view, { heldDealing: new Set(keptNpcsOf(",
    "const enrichedNpcs = enrichNpcCoherence(view, { heldDealingOFF: new Set(keptNpcsOf(", F2T)
add("D02", "F2: enrichNpcCoherence ignores opts.heldDealing", "src/generators/narrativeGenerator.js",
    "[...(opts.heldDealing || [])].reduce((held, line) => held.add(line), heldByOthers(dealingNow, idx))",
    "heldByOthers(dealingNow, idx)", F2T)
add("D03", "F2: keptNpcsOf returns no keeper", "src/domain/regenerationPreservation.js",
    "  return keepersOf(previousNpcs, options.mode, lockedNpcIdSet(options.locks), options.lockedIdsOnly === true);\n}\n\n/**\n * How many",
    "  return [];\n}\n\n/**\n * How many", F2T)
add("D04", "F2: keptNpcsOf reads the lock map only (the full-generate carry's policy): a DM-edited card's line not held", "src/domain/regenerationPreservation.js",
    "  return keepersOf(previousNpcs, options.mode, lockedNpcIdSet(options.locks), options.lockedIdsOnly === true);\n}\n\n/**\n * How many",
    "  return keepersOf(previousNpcs, options.mode, lockedNpcIdSet(options.locks), true);\n}\n\n/**\n * How many", F2T)
add("D05", "F2: the reroll holds EVERY previous card's line (over-holding; a dormant reroll no longer byte-identical)", G,
    "keptNpcsOf(/** @type {{npcs?: Array<Record<string, unknown>>}} */ (settlement).npcs, { mode: options.mode, locks: options.locks })",
    "(/** @type {any} */ (settlement).npcs || [])", F2T)
add("D06", "F5: the collaborator sentence printed with a double space", "src/domain/crisis/crisisHooks.js",
    "fill: `known faces. ${OCCUPIED_COLLABORATOR_SENTENCE}`", "fill: `known faces.  ${OCCUPIED_COLLABORATOR_SENTENCE}`", F5T)
add("D07", "F5: the slot keyed on 'known faces' (no stop): the sentence lands before the hook's own full stop", "src/domain/crisis/crisisHooks.js",
    "phrase: 'known faces.', fill: `known faces. ${OCCUPIED_COLLABORATOR_SENTENCE}`", "phrase: 'known faces', fill: `known faces ${OCCUPIED_COLLABORATOR_SENTENCE}`", F5T)
add("D08", "F5: the refused filler for a town with no collaborator ('…include someone here.')", "src/data/stressTypes.js",
    "\"A resistance cell needs outside help: people who aren't known faces.\",",
    "\"A resistance cell needs outside help: people who aren't known faces. The occupation's local collaborators include someone here.\",", F5T)
add("D09", "F5: U1's occupied fact back ('{holder}, someone everyone here knows.')", "src/data/stressTypes.js",
    "export const OCCUPIED_COLLABORATOR_SENTENCE = \"The occupation's local collaborators include {holder}.\";",
    "export const OCCUPIED_COLLABORATOR_SENTENCE = \"The occupation's local collaborators include {holder}, someone everyone here knows.\";", F5T)
add("D10", "F5: the succession clause the tension already prints, back", "src/data/stressTypes.js",
    "\"The would-be successors each believe theirs is the legitimate or best claim. Each of them is partly right.\",",
    "\"The would-be successors are each gathering support, each believing theirs is the legitimate or best claim. Each of them is partly right.\",", F5T)
add("D11", "F6: a LIT town prints the DM's rites too (the !lit test dropped)", "src/pdf/variants.js",
    "  return !lit && (dmRites ?? 0) > 0 && spec.audience === 'owner';", "  return (dmRites ?? 0) > 0 && spec.audience === 'owner';", F6T)
add("D12", "F6: the DM's chapter gated on the variant's traditions row again", "src/pdf/SettlementPDF.jsx",
    "  const showTraditions = (litTraditions && inc('traditions')) || dmRitesOnly;", "  const showTraditions = (litTraditions || dmRitesOnly) && inc('traditions');", F6T)
add("D13", "F6: the lit chapter handed the DM's rites", "src/pdf/SettlementPDF.jsx",
    "customTraditions={dmRitesOnly ? customTraditions : null}", "customTraditions={customTraditions}", F6T)
add("D14", "F6: the Timeline Packet declared a players' variant", "src/pdf/variants.js",
    "  timeline_packet: {\n    audience: 'owner',", "  timeline_packet: {\n    audience: 'players',", F6T)
add("D15", "F7: the card's sentence promises a snapshot ('…as they were when frozen.')", "src/components/settlements/SettlementCard.jsx",
    "it prints your own traditions as they are today.\"", "it prints your own traditions as they were when frozen.\"", F7T)
add("D16", "128-S4: HBF-101's reason reverted to the seeded week (a register row's words)", "src/domain/worldPulse/habitForkRegistry.js",
    "MEASURED AT PAGE TRUTH (U3 (a)): the adapter DRAWS NOTHING.", "A DM-authored custom tradition's `startWeekOfYear` is seeded off the tradition's OWN id (randInt(0,51)+1).",
    ["tests/domain/habitForkRegistry.test.js", "tests/lint/chooserTotality.walker.test.js", "tests/lint/styleLaw.walker.test.js", "tests/copy/voiceMechanics.test.js"])
add("D17", "F3: the 15th seed's party clause back", "src/domain/events/factionResponses.js",
    "bidding for anyone willing to source a substitute supply.", "bidding for any party willing to source a substitute supply.", ["tests/lint/partyPlacingLines.walker.test.js"])
add("M13b", "F8 (predecessor's M13b): the compromised mode unguarded", "src/generators/npcGenerator.js",
    "presentationOnce(NPC_PRESENTATION_MODES.compromised_presents_professional, held)", "presentationOnce(NPC_PRESENTATION_MODES.compromised_presents_professional, null)", ["tests/generators/people/dealingLineOnceInTown.test.js"])
add("M18", "F8 (predecessor's M18): every field of a rite handed to the document", "src/utils/generateSettlementPDF.js",
    "id: str(c.id), name: str(c.name),", "...c, id: str(c.id), name: str(c.name),", ["tests/pdf/customRitesPdfChapter.test.jsx", "tests/ui/frozenExportNoLiveRites.test.jsx"])
json.dump(M, open(sys.argv[1], "w"), indent=1)
print(len(M))
