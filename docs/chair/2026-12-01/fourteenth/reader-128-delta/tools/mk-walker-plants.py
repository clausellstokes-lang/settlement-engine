import json, sys
W = ["tests/lint/partyPlacingLines.walker.test.js"]
P = []
def add(i, rule, f, old, new): P.append({"id": i, "rule": rule, "file": f, "old": old, "new": new, "tests": W})
add("W1", "NAMED pool: a second-person line in narrativeData.js ARRIVAL_SCENES", "src/data/narrativeData.js",
    "export const ARRIVAL_SCENES = {\n  market: [\n",
    "export const ARRIVAL_SCENES = {\n  market: [\n    (r) => `You arrive in ${r} at dusk, and a planted lamp greets you.`,\n")
add("W2", "NAMED pool: a second-person line in arrivalProse.js ARRIVAL_SENSES", "src/data/arrivalProse.js",
    "      { text: () => 'You hear the forge work before you see it: hammer on iron, steady as a heartbeat.', needs: ['trade at work: ironwork'] },\n",
    "      { text: () => 'You smell the planted forge before you see it.', needs: ['trade at work: ironwork'] },\n      { text: () => 'You hear the forge work before you see it: hammer on iron, steady as a heartbeat.', needs: ['trade at work: ironwork'] },\n")
add("W3", "UNNAMED pool, same file: a second-person line in narrativeData.js STRESS_DESCS", "src/data/narrativeData.js",
    "export const STRESS_DESCS = {\n  under_siege: [\n",
    "export const STRESS_DESCS = {\n  under_siege: [\n    { text: r => `You find ${r} quiet under a planted sky.` },\n")
add("W4", "UNNAMED pool: a second-person 'How they deal' row (npcData.js NPC_PRESENTATION_MODES)", "src/data/npcData.js",
    "      behaviour: 'Volunteers information before you ask. Seems invested in your success here.',",
    "      behaviour: 'Volunteers information before you ask. Seems invested in your journey to this planted town.',")
add("W5", "UNNAMED pool: 'your group' in STRESS_DESCS (the party, named)", "src/data/narrativeData.js",
    "export const STRESS_DESCS = {\n  under_siege: [\n",
    "export const STRESS_DESCS = {\n  under_siege: [\n    { text: r => `A planted guard at ${r} waves your group through.` },\n")
add("W6", "F3 cured line put back: 'any party willing' (the widened PARTY_RE)", "src/domain/events/factionResponses.js",
    "bidding for anyone willing to source a substitute supply.",
    "bidding for any party willing to source a substitute supply.")
add("W7", "F3's class, a sibling form the widened regex does not name: 'any party prepared to'", "src/domain/events/factionResponses.js",
    "bidding for anyone willing to source a substitute supply.",
    "bidding for any party prepared to source a substitute supply.")
json.dump(P, open(sys.argv[1], "w"), indent=1)
print(len(P))
