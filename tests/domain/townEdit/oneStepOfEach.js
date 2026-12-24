/** One change of every kind the one door takes, each as the change pages would offer it for this settlement as it stands. */
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { OWN_RUMOUR_PREFIX } from '../../../src/domain/rumors/rumourEdits.js';
import { readyRumoursOf } from '../../../src/domain/rumors/rumorWords.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { offeredPointsOf } from '../../../src/domain/townEdit/pushedPowers.js';
import { removalStepOf } from '../../../src/domain/townEdit/removalStep.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { tieChoices } from '../../../src/domain/townEdit/setTie.js';
import { heldEntries } from '../../../src/components/townPages/heldNames.js';

const idOf = (card, row) => cardPartAddress(card, row)?.replace(/^card:[a-z]+:/, '');
const gone = (card, rows) => (rows?.length ? removalStepOf(card === 'npc' ? `card:npc:${rows[0].id}` : cardPartAddress(card, rows[0])) : null);

/** @param {any} s the settlement @returns {any[]} the changes, each kind once, a kind with nothing to offer here left out */
export function oneStepOfEach(s) {
  const without = (names) => names.find((n) => !s.institutions.some((i) => i.name === n));
  const other = (rows) => rows.filter((r) => !r.on).at(-1)?.id;
  const house = s.institutions.map((i) => i.name).find((n) => (offeredPointsOf(s, n)?.listed.length ?? 0) > 1);
  const points = house && offeredPointsOf(s, house);
  const tie = s.relationships.map((r) => [idOf('relationship', r), r]).map(([id, r]) => [id, r, tieChoices(s, id)]).find(([, r, c]) => c?.kinds.some((k) => k.fits && k.key !== r.archetypeKey));
  const quarrel = (s.conflicts || []).map((c) => [idOf('conflict', c)]).map(([id]) => [id, quarrelChoices(s, id)]).find(([, c]) => c?.kinds.some((k) => k.fits && k.key !== c.about));
  const ruler = other(rulerChoicesOf(s)); const government = other(governmentChoicesOf(s));
  return [
    { kind: 'add-institution', name: without(['Glassblower', 'Bathhouse', 'Cooper']) },
    { kind: 'add-export', label: ['Honey and beeswax', 'Trained falcons'].find((g) => !(s.economicState.primaryExports || []).includes(g)) }, { kind: 'add-import', label: 'Spices' }, { kind: 'add-crisis', type: s.stress?.some?.((x) => x.type === 'famine') ? 'plague_onset' : 'famine' },
    { kind: 'add-person', role: 'the fishmonger', institution: s.institutions[0].name },
    ...['institution', 'crisis'].map((of) => heldEntries(of, s).at(-1)?.change), ...['export', 'import'].map((side) => heldEntries('trade', s).find((e) => e.side === side)?.change),
    gone('npc', s.npcs), gone('event', s.history?.historicalEvents), gone('tension', s.history?.currentTensions), gone('relationship', s.relationships), gone('conflict', s.conflicts),
    { kind: 'set-person-attribute', id: s.npcs.at(-1).id, attribute: 'name', ask: 0 },
    house && { kind: 'set-backs', house, split: points.listed.map((n, i) => [n, i ? 0 : 100]), at: 0 },
    ruler && { kind: 'choose-ruler', power: ruler }, government && { kind: 'choose-government', name: government },
    { kind: 'rename-powers', renames: [[s.powerStructure.factions.find((f) => !f.isGoverning).faction, 'The Quiet Hands']] }, { kind: 'rename-government', to: 'The Long Table' },
    tie && { kind: 'set-tie', id: tie[0], from: tie[2].from, to: tie[2].to, tie: tie[2].kinds.find((k) => k.fits && k.key !== tie[1].archetypeKey).key },
    quarrel && { kind: 'set-quarrel', id: quarrel[0], from: quarrel[1].from, to: quarrel[1].to, about: quarrel[1].kinds.find((k) => k.fits && k.key !== quarrel[1].about).key },
    { kind: 'edit-rumours', rumours: { edits: {}, removed: [], added: [{ id: `${OWN_RUMOUR_PREFIX}1`, words: readyRumoursOf(s)[0]?.words ?? 'It is said.', truth: 'It is so.', place: '' }] } },
    { kind: 'change-place', ...(s.population === 9000 ? { size: 'town', population: 700 } : { size: 'city', population: 9000 }) },
    { kind: 'change-resource', key: s.config.nearbyResources.includes('coal_deposits') ? 'salt_flats' : 'coal_deposits', state: 'there' },
  ].filter(Boolean);
}
