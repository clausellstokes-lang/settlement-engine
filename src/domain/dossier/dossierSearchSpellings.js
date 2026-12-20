/**
 * dossierSearchSpellings.js - THE SPELLING PAIRS the dossier's own search reads (SEARCH 1, W4; the chair's ruling of
 * 00:16 UTC on 2026-12-20, point 5: either spelling finds both). A closed list of the words the search's names or text
 * can hold in a British and an American spelling, each pair `[British, American]`, found by walking the catalogue and
 * the data's prose. A typed query is also matched with each of its words replaced by its twin, AS THE QUERY ITSELF:
 * the same matcher, the same four steps, the same rank. This is the search's reading alone: no spelling of the site
 * moves, and nothing here is printed.
 *
 * A word whose twin is a different word in common use (a story and a storey, a tire and a tyre, a check and a cheque)
 * is left out, as is a twin short enough to sit inside other words.
 *
 * Data only. Read by the search's lazy chunk alone, never by first paint.
 *
 * @enforced-by tests/domain/dossier/dossierSearchWords.test.js
 * @type {ReadonlyArray<readonly [string, string]>}
 */
export const SEARCH_SPELLING_PAIRS = Object.freeze([
  ['ageing', 'aging'], ['amphitheatre', 'amphitheater'], ['annulled', 'annuled'], ['apologise', 'apologize'],
  ['apologises', 'apologizes'], ['armour', 'armor'], ['armoured', 'armored'], ['armourer', 'armorer'],
  ['armourers', 'armorers'], ['armoury', 'armory'], ['authorise', 'authorize'], ['authorised', 'authorized'],
  ['behaviour', 'behavior'], ['behavioural', 'behavioral'], ['behaviourally', 'behaviorally'],
  ['behaviours', 'behaviors'], ['cancelled', 'canceled'], ['cancelling', 'canceling'], ['catalogue', 'catalog'],
  ['catalogued', 'cataloged'], ['catalogues', 'catalogs'], ['categorised', 'categorized'],
  ['centralised', 'centralized'], ['centre', 'center'], ['centres', 'centers'], ['chiselled', 'chiseled'],
  ['colour', 'color'], ['coloured', 'colored'], ['colourfully', 'colorfully'], ['colours', 'colors'],
  ['cosy', 'cozy'], ['counselling', 'counseling'], ['defence', 'defense'], ['defences', 'defenses'],
  ['delegitimisation', 'delegitimization'], ['delegitimise', 'delegitimize'], ['destabilises', 'destabilizes'],
  ['dialogue', 'dialog'], ['enrol', 'enroll'], ['favour', 'favor'], ['favourable', 'favorable'],
  ['favoured', 'favored'], ['favourite', 'favorite'], ['favourites', 'favorites'], ['favouritism', 'favoritism'],
  ['favours', 'favors'], ['fervour', 'fervor'], ['fibre', 'fiber'], ['fibres', 'fibers'], ['flavour', 'flavor'],
  ['flavouring', 'flavoring'], ['flavours', 'flavors'], ['formalise', 'formalize'], ['formalised', 'formalized'],
  ['fulfil', 'fulfill'], ['gaol', 'jail'], ['gaoler', 'jailer'], ['generalisation', 'generalization'],
  ['generalises', 'generalizes'], ['grey', 'gray'], ['harbour', 'harbor'], ['harbouring', 'harboring'],
  ['harbourmaster', 'harbormaster'], ['harbourmistress', 'harbormistress'], ['harbours', 'harbors'],
  ['honour', 'honor'], ['honourable', 'honorable'], ['honoured', 'honored'], ['honouring', 'honoring'],
  ['honours', 'honors'], ['hospitalised', 'hospitalized'], ['humour', 'humor'], ['humoured', 'humored'],
  ['imperilled', 'imperiled'], ['instalment', 'installment'], ['itemise', 'itemize'], ['jewelled', 'jeweled'],
  ['jeweller', 'jeweler'], ['jewellers', 'jewelers'], ['jewellery', 'jewelry'], ['judgement', 'judgment'],
  ['judgements', 'judgments'], ['labelled', 'labeled'], ['labour', 'labor'], ['labourer', 'laborer'],
  ['labourers', 'laborers'], ['labouring', 'laboring'], ['labours', 'labors'], ['legitimise', 'legitimize'],
  ['legitimising', 'legitimizing'], ['levelling', 'leveling'], ['licence', 'license'], ['licences', 'licenses'],
  ['manoeuvres', 'maneuvers'], ['manoeuvring', 'maneuvering'], ['mediaeval', 'medieval'],
  ['minimising', 'minimizing'], ['mitre', 'miter'], ['modelled', 'modeled'], ['monopolise', 'monopolize'],
  ['mould', 'mold'], ['moulds', 'molds'], ['mouldy', 'moldy'], ['neighbour', 'neighbor'],
  ['neighbourhood', 'neighborhood'], ['neighbourhoods', 'neighborhoods'], ['neighbouring', 'neighboring'],
  ['neighbourly', 'neighborly'], ['neighbours', 'neighbors'], ['neutralise', 'neutralize'],
  ['normalisation', 'normalization'], ['normalise', 'normalize'], ['normalised', 'normalized'],
  ['normalising', 'normalizing'], ['offence', 'offense'], ['offences', 'offenses'], ['organisation', 'organization'],
  ['organisations', 'organizations'], ['organise', 'organize'], ['organised', 'organized'],
  ['organises', 'organizes'], ['organising', 'organizing'], ['parcelled', 'parceled'], ['parlour', 'parlor'],
  ['parlours', 'parlors'], ['plough', 'plow'], ['ploughland', 'plowland'], ['ploughs', 'plows'],
  ['practise', 'practice'], ['practised', 'practiced'], ['practises', 'practices'], ['practising', 'practicing'],
  ['pretence', 'pretense'], ['privatised', 'privatized'], ['programme', 'program'], ['programmes', 'programs'],
  ['quarrelled', 'quarreled'], ['quarrelling', 'quarreling'], ['rationalising', 'rationalizing'],
  ['realise', 'realize'], ['realised', 'realized'], ['recognise', 'recognize'], ['recognised', 'recognized'],
  ['recognises', 'recognizes'], ['recognising', 'recognizing'], ['rumour', 'rumor'], ['rumours', 'rumors'],
  ['scandalises', 'scandalizes'], ['sceptical', 'skeptical'], ['signalling', 'signaling'], ['sombre', 'somber'],
  ['specialisation', 'specialization'], ['specialisations', 'specializations'], ['specialise', 'specialize'],
  ['specialised', 'specialized'], ['stabilisation', 'stabilization'], ['stabilise', 'stabilize'],
  ['standardised', 'standardized'], ['standardises', 'standardizes'], ['sulphur', 'sulfur'],
  ['synthesised', 'synthesized'], ['theatre', 'theater'], ['theatres', 'theaters'], ['totalling', 'totaling'],
  ['travelled', 'traveled'], ['traveller', 'traveler'], ['travellers', 'travelers'], ['travelling', 'traveling'],
  ['tumours', 'tumors'], ['uncategorised', 'uncategorized'], ['unrealised', 'unrealized'],
  ['unrecognised', 'unrecognized'], ['wilful', 'willful'], ['woollen', 'woolen'], ['woollens', 'woolens'],
]);
