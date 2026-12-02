// READER 127-4 (2): THE CENSUS CLASSIFIED. Every row of rolecensus.mjs's output (a read of `role` / a `*Role` key in src) gets:
//  NOT-PERSON (an account's role, a map/army/scene role, a crisis-cast or cause role, a prose piece's role, a link's role, …) by
//  file and key, else one of the brief's four for a PERSON's role: DOOR (through officeKeyOf / cultureTrueFaceOfRole /
//  titleWordKey / roleHandedTo), KEY (compared by a key or another stored word, never a printed-word test of the office),
//  PRINT (printed or carried as text), TEST (a printed-word test): every TEST row is judged by hand below, AGREES (answers alike
//  for "Elder Priest" and "Elder Priestess") or PARTS (answers differently).
// usage: node classify4.mjs <role-ast.jsonl> <out.tsv>
import { readFileSync, writeFileSync } from 'node:fs';
const [IN, OUT] = process.argv.slice(2);
const rows = readFileSync(IN, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const NOT_PERSON_FILE = /authSlice|lib\/auth\.js|staffEntitlements|AccountPage|useAccountSurveyorGate|surveyorGate|useSurveyorEntitled|GenerateWizard|AppViews|AdminPanel|authUI|AccountProfileSection|AccountMessagesSection|copyGuard|operatorMessage|gallery\/Gallery|accountImportBody|campaignImportedCreation|campaignSlice|galleryImport|townMap\/|townScene\/|townCartography\/|cartography|spatial\/|AddressChain|TravelersLayer|navalKernel|armyTransitKernel|warArmyRecord|momentum\.js|realmVerbExecution|roadScene|warStatus|forceComposition|PerspectiveStandings|peaceTermsCarriedSheet|composeStateProse|composedWalker|passageShapes|wiringCensus|causeConjunctionContent|causeLifecycleVocabulary|causeLifecycle\.js|crisisCastFindings|crisisFactFindings|crisisPage|CrisisTab|customSupplyChain|reviewedSupplyChain|upgradeOpportunities|canonicalRelationship|applyWorldPulseRelationshipGraph|genesisDiplomacy|EventComposerLinkNeighbourField|SettlementCard|FaithWar|HouseCountersealSeal|pulseKernel|foundersHall|WarTab|PowerStrata|powerStrata\.js|voices\/cardsOf|ClerkNote|manifestRecordValidation|registeredWords\.js:644|generatedNpcTitle|factionRoles\.js:2[0-9][0-9]|SettlementsPanel/;
const NOT_PERSON_KEY = /^(materialRole|colorRole|densityRungRole|economicRole|defenseRole|allowsRole|setRole|ringRole|familiesForRole|triRole|powerRole|crisisRole|senderRole|receiverRole|giverRole|sourceRole|targetRole|localRelationshipRole|localRole)$/;
// crisis-cast rows inside person files: `r.role` / `h.role` / `slot.role` / `holder.role` / `p.role === 'brunt'` …
const CAST = /\b(?:r|h|a|slot|holder|row|rec|p|tie|prize|base|meta|piece|entry|annex|node|n|l|last|candidate|range|building|stamp|k|key|dep|record|hit|loser|nr|ours|q)\.role\b\s*(?:===|!==)\s*(?:'(?:face|brunt|lever|instigator|target|collaborator|ruler|contender|proposer|responder|corrupted|siege|blockade|supplier|displaced|dependent|market|fill|glass|stone|bar|dwelling|institution|modifier|spine|turn|source|sink|settlement|retreat)'|ARMY_ROLES|role\b|slot\.role|a\b|b\b|range\.role)/;
// THE HAND JUDGEMENTS (each read in its file at 61c58ed56; "agrees" = the test answers alike for both words; see FINAL-4 (2))
const HAND = {
  'src/domain/regenerationPreservation.js:158': ['TEST', 'PARTS', 'chooseSlot: normalize(keeper.role) === normalize(npc.role): a kept holder misses the fresh holder of the other form (EXECUTED: 392/7,700 and 408/8,100)'],
  'src/domain/events/mutateEntities.js:621': ['TEST', 'PARTS', 'healsThisVacancy: description.includes("(" + payload.role + ")") against the kill stamp "(Elder Priestess)"; the prompt sends "Elder Priest" (EXECUTED by plant: the wound stays for 3 of 3 women, heals for 3 of 3 men; mint off heals all)'],
  'src/components/new/npcComponents.jsx:94': ['TEST', 'AS-PRINTED', "the roster search: the DM's typed query against the printed role (a search for 'priestess' finds her, 'priest' finds both): a search of the printed word, not a rule"],
  'src/data/people/personMention.js:185': ['TEST', 'AGREES', 'ROLE_AS_DESCRIPTION = /^the\\s/ refuses both; q.role === p.role compares two cards of one sentence'],
  'src/domain/coherence/readerBattery.js:338': ['TEST', 'AGREES', 'ENFORCEMENT_ROLE (guard|watch|…): neither'],
  'src/domain/display/defenseDisplay.js:877': ['TEST', 'AGREES', 'TENDS_THE_SICK (healer|physician|…): neither'],
  'src/domain/entities/npcs.js:147': ['TEST', 'AGREES', "inferImportance: /captain|priest|…/ substring: 'key' for both"],
  'src/domain/events/factionResponses.js:427': ['TEST', 'AGREES', 'an event payload role /captain|commander|sheriff/: neither'],
  'src/domain/roles/roleClass.js:158': ['TEST', 'AGREES', 'SEAT_ROLE = /^(?:Elder|Mayor|Lord Mayor|Governor)$/: neither'],
  'src/domain/worldPulse/envoyCasting.js:224': ['TEST', 'AGREES', '/envoy|legate|…|lord|lady/: neither'],
  'src/components/new/npcComponents.jsx:316': ['TEST', 'AGREES', 'NPC_ROLE_ARCHETYPES.includes: neither office word is an archetype'],
  'src/domain/npc/npcOps.js:228': ['TEST', 'AGREES', 'NPC_ROLE_ARCHETYPES.includes: neither'],
  'src/generators/npcGenerator.js:1139': ['TEST', 'AGREES', 'the pool roles before the mint (generation): no office word'],
  'src/generators/npcGenerator.js:1158': ['TEST', 'AGREES', 'the pool roles before the mint (generation)'],
  'src/generators/npcGenerator.js:1258': ['TEST', 'AGREES', 'the pool roles before the mint (generation)'],
  'src/generators/npcGenerator.js:1227': ['TEST', 'AGREES', 'mandatory pool roles before the mint'],
  'src/domain/roles/roleCatalog.js:84': ['TEST', 'AGREES', "importanceForRole: the composer's role (the prompt's bare key in both trees)"],
  'src/components/settlement/eventComposer/buildEvent.js:43': ['TEST', 'AGREES', "the composer's role (the event's, not a stored minted word)"],
  'src/domain/people/cardPowers.js:122': ['TEST', 'AGREES', 'role !== title: both words differ from her title'],
  'src/domain/people/cardPowers.js:148': ['TEST', 'AGREES', 'nameHoldsRole / role === title: neither'],
  'src/domain/rulingPower.js:738': ['TEST', 'AGREES', 'worn[0].role !== worn[0].title: both'],
  'src/generators/people/representatives.js:571': ['TEST', 'AGREES', 'card.role === institution.title: neither'],
  'src/data/holderTitleForms.js:72': ['DOOR', '', 'the door itself (faceOfRole)'],
  'src/components/new/npcComponents.jsx:320': ['TEST', 'AGREES', 'roleFacet !== npc.role: the facet IS the stored role'],
  'src/domain/dossier/seatHolder.js:89': ['TEST', 'AGREES', 'TITLE_WORDS \\bElder\\b: both rank "Elder"'],
  'src/domain/dossier/seatHolder.js:131': ['TEST', 'AGREES', "exact === 'elder': neither"],
  'src/domain/facts/sovereign.js:97': ['TEST', 'AGREES', 'SOVEREIGN_WORDS: no priest word'],
  'src/domain/institutions/institutionTable.js:396': ['PRINT', '', 'officesOf: a sorted column of values'],
  'src/domain/worldPulse/npcLedger.js:235': ['PRINT', '', 'identity facets carried'],
  'src/domain/display/governanceAccount.js:346': ['PRINT', '', 'text()'],
  'src/domain/dossier/faithReading.js:264': ['PRINT', '', 'text()'],
  'src/domain/dossier/faithReading.js:435': ['PRINT', '', 'the article stripped for print'],
  'src/domain/dossier/faithReading.js:478': ['PRINT', '', 'the article stripped for print'],
  'src/generators/narrativeGenerator.js:551': ['PRINT', '', 'topNPCRole: printed in the pressure sentence'],
  'src/domain/display/stateProse/warFaithStateProse.js:883': ['PRINT', '', 'properFill: printed'],
  'src/domain/summary/settlementQuickGuide.js:1180': ['PRINT', '', 'cleanText: printed'],
  'src/domain/worldPulse/envoyCasting.js:95': ['PRINT', '', 'text(): then the regex at :224 (agrees)'],
  'src/domain/worldPulse/eventProse.js:264': ['PRINT', '', 'capitalize: printed'],
  'src/utils/generateCampaignPDF.js:650': ['PRINT', '', 's(): printed'],
  'src/components/map/heraldWanderers.js:243': ['PRINT', '', '"former <role>"'],
  'src/domain/relationships/neighbourBackLink.js:65': ['PRINT', '', 'CONTACT_DESC templates'],
  'src/domain/relationships/neighbourBackLink.js:66': ['PRINT', '', 'CONTACT_DESC templates'],
  'src/components/SettlementDetail.jsx:152': ['PRINT', '', 'CONTACT_DESC templates'],
  'src/components/SettlementDetail.jsx:163': ['PRINT', '', 'CONTACT_DESC templates'],
  'src/components/new/npcComponents.jsx:167': ['PRINT', '', 'roleShown: the keeper form or the stored tie word'],
  'src/components/new/npcComponents.jsx:317': ['PRINT', '', 'humanizeNpcFacet only for an archetype'],
  'src/generators/generateSettlementPipeline.js:260': ['PRINT', '', 'styledTitleOf: the tie copy at birth (EXECUTED: the 29 leaves)'],
  'src/generators/generateSettlementPipeline.js:262': ['PRINT', '', 'styledTitleOf: the tie copy at birth'],
  'src/generators/people/ties.js:208': ['PRINT', '', 'styledTitleOf: the tie copy'],
  'src/generators/people/ties.js:209': ['PRINT', '', 'styledTitleOf: the tie copy'],
  'src/components/dossier/SettlementWorkbench.jsx:75': ['PRINT', '', 'firstText: the first non-empty text'],
  'src/components/settlement/eventComposer/editSeed.js:55': ['NOT-PERSON', '', "an event payload's role (re-editing an event), not a stored card"],
  'src/domain/coherence/readerBattery.js:472': ['TEST', 'AGREES', "factionRoleFits -> classOfRole: 'other' for both (EXECUTED)"],
  'src/domain/coherence/readerBattery.js:474': ['TEST', 'AGREES', "classOfRole: 'other' for both (EXECUTED)"],
  'src/domain/crisis/crisisCast.js:1109': ['NOT-PERSON', '', 'crisis-cast roles'],
  'src/domain/crisis/crisisHooks.js:171': ['NOT-PERSON', '', 'crisis-cast roles'],
  'src/domain/crisis/crisisHooks.js:284': ['NOT-PERSON', '', 'crisis-cast roles'],
  'src/domain/crisis/crisisHooks.js:285': ['NOT-PERSON', '', 'crisis-cast roles'],
  'src/domain/summary/tonightSheet.js:432': ['NOT-PERSON', '', 'crisis-cast roles'],
  'src/domain/dossier/seatHolder.js:102': ['TEST', 'AGREES', 'isOfficeStandIn: name === "the " + role: neither'],
  'src/domain/npc/npcBank.js:125': ['PRINT', '', 'the role facet is the stored word'],
  'src/domain/roles/roleClass.js:142': ['TEST', 'AGREES', "classOfRole: 'other' for both (EXECUTED)"],
  'src/domain/roles/roleClass.js:143': ['TEST', 'AGREES', 'holdsOffice: false for both (EXECUTED)'],
  'src/generators/npcGenerator.js:1230': ['NOT-PERSON', '', 'a pool row before the mint'],
  'src/generators/npcGenerator.js:1275': ['NOT-PERSON', '', 'a pool row before the mint'],
  'src/generators/npcGenerator.js:1285': ['NOT-PERSON', '', 'a pool row before the mint'],
  'src/generators/people/castPowers.js:437': ['NOT-PERSON', '', "the seat pool row's role (the office band)"],
  'src/generators/people/castPowers.js:667': ['NOT-PERSON', '', "the seat pool row's role (the office band)"],
  'src/generators/people/representatives.js:108': ['NOT-PERSON', '', 'a pool row before the mint'],
  'src/generators/people/representatives.js:508': ['NOT-PERSON', '', 'a pool row before the mint'],
  'src/generators/power/relationshipArchetypes.js:369': ['DOOR', '', 'inside the tie key read through cultureTrueFaceOfRole'],
};
const out = ['file:line\tkey\torigin\tclass\tverdict\tconsumer\tnote'];
const counts = {};
for (const r of rows) {
  const at = `${r.file}:${r.line}`; let cls, verdict = '', note = '';
  if (HAND[at] && HAND[at][0]) [cls, verdict, note] = HAND[at];
  else if (NOT_PERSON_KEY.test(r.key) || NOT_PERSON_FILE.test(r.file) || NOT_PERSON_FILE.test(at) || CAST.test(r.consumer || '')) cls = 'NOT-PERSON';
  else if (r.cls === 'DOOR') cls = 'DOOR';
  else if (['PRINT', 'COPY', 'TRUTHY', 'RETURN', 'WRITE', 'ALIAS-UNUSED', 'OTHER'].includes(r.cls)) cls = r.cls === 'WRITE' ? 'WRITE' : 'PRINT';
  else { cls = 'UNJUDGED'; note = `${r.cls} ${r.extra || ''}`; }
  counts[`${cls}${verdict ? `/${verdict}` : ''}`] = (counts[`${cls}${verdict ? `/${verdict}` : ''}`] || 0) + 1;
  out.push([at, r.key, r.origin || '', cls, verdict, (r.consumer || '').replace(/\t/g, ' ').slice(0, 160), note].join('\t'));
}
writeFileSync(OUT, `${out.join('\n')}\n`);
console.log(JSON.stringify(counts));
