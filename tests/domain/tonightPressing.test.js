/**
 * "TONIGHT" CARRIES WHAT PRESSES, WHOLE, WITH ITS PEOPLE (the chair's order of 2026-12-25; tonightPressing.js, tonightSheet.js).
 * T1 the tensions, T2 the people and their reasons, T3 safety, T4 the hooks, T5 who may read it. A record built by hand holds
 * each rule alone; two dozen births of the forge, all six sizes, a third of them in crisis, hold them together.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../../src/domain/openSettlement.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { markVeiled } from '../../src/domain/display/galleryVeil.js';
import { safetyShownOf } from '../../src/domain/display/safetyShown.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import { CRISIS_ROLES } from '../../src/domain/crisis/crisisCast.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { composeTonightSheet, hookGroupsOf, moreLinesOf, personTagOf, reasonLineOf, secretLeadOf, TONIGHT_COPY, urgentOf } from '../../src/domain/summary/tonightSheet.js';
import { crisisInSentence, namedIn, reasonOf, tensionInSentence, TONIGHT_REASONS } from '../../src/domain/summary/tonightPressing.js';

const OWNER = { audience: 'owner' };
const member = (power, rank = 1) => [{ power, rank }];
const person = (id, name, more = {}) => ({ id, name, role: 'Clerk', power: 5, category: 'economy', goal: { short: `Mend the roof of house ${id}` }, secret: null, plotHooks: [], memberships: [], ...more });
/** A town with a crime wave: a Military, a Merchants' seat, no criminal power on the roster. */
const town = (npcs, more = {}) => ({
  name: 'Emberhold', tier: 'town', population: 2400, npcs,
  powerStructure: { factions: [{ faction: 'Merchants', category: 'economy', isGoverning: true, power: 9 }, { faction: 'Military', category: 'military', power: 7 }] },
  history: { currentTensions: [{ type: 'crime_wave', description: 'Crime is rising.', factions: ['Military', 'Those who would take the law into their own hands', 'the criminal network'], plotHooks: ['A door was found open.'] }] },
  economicState: { safetyProfile: { safetyLabel: 'Unsafe' } }, pressureSentence: 'The hall has met twice', ...more,
});
const names = (sheet) => sheet.people.map((p) => p.name);
const reasonFor = (sheet, name) => sheet.people.find((p) => p.name === name)?.reason;

describe('T1: what is urgent', () => {
  test('every tension with its sides, then the pressure sentence', () => {
    const { crisis, urgent } = urgentOf(composeTonightSheet(town([]), OWNER));
    expect(crisis).toBeNull();
    expect(urgent.head).toBe(TONIGHT_COPY.urgent);
    expect(urgent.tensions).toEqual([{ name: 'Crime wave', text: 'Crime is rising.', sides: ['Military', 'Those who would take the law into their own hands', 'The criminal network'] }]);
    expect(urgent.line).toBe('The hall has met twice.');
  });

  test('beside a crisis: the crisis under its own heading, then the tensions and the pressure', () => {
    const { crisis, urgent } = urgentOf(composeTonightSheet(town([], { stress: { type: 'famine', label: 'Famine' } }), OWNER));
    expect(crisis.head).toBe(TONIGHT_COPY.crisis);
    expect(crisis.line).toContain('Famine');
    expect([urgent.tensions.length, urgent.line]).toEqual([1, 'The hall has met twice.']);
  });

  test('a calm settlement with no tension reads as today: the pressure sentence alone under the same heading', () => {
    const calm = town([], { history: { currentTensions: [] } });
    const today = urgentOf(composeTonightSheet(calm));
    expect(urgentOf(composeTonightSheet(calm, OWNER))).toEqual(today);
    expect(today).toEqual({ crisis: null, urgent: { head: 'What is urgent', tensions: [], line: 'The hall has met twice.' } });
  });
});

describe('T2: the people of what presses', () => {
  const captain = person('c', 'Five Movement', { role: 'Watch captain', goal: { short: 'Get enough on Ten Lizard to hold them' }, structuralPosition: null });
  const boss = person('b', 'Ten Lizard', { role: 'Gang boss', category: 'criminal', power: 6, secret: { what: 'Owes the harbour a favour' } }); // a card held whole: the mark alone names nobody
  const commander = person('m', 'Thirteen Reed', { role: 'Garrison commander', category: 'military', memberships: member('Military') });

  test('the first person of the power a side names; the criminal network is the criminals; a crowd names nobody', () => {
    const sheet = composeTonightSheet(town([captain, person('m2', 'Two Rain', { memberships: member('Military', 2), power: 8 }), boss, commander]), OWNER);
    expect(reasonFor(sheet, 'Thirteen Reed')).toBe('Leads the Military, one side in the crime wave.');
    expect(reasonFor(sheet, 'Ten Lizard')).toBe('Stands with the criminal network, one side in the crime wave.');
    expect(names(sheet).slice(0, 2)).toEqual(['Thirteen Reed', 'Ten Lizard']);
    expect(names(sheet), 'the second of the Military is no first person and has no tie').not.toContain('Two Rain');
  });

  test('a tie in so many words brings a person: a want, a want in life, a secret, a tie, a hook', () => {
    const s = town([commander, boss, captain,
      person('l', 'Six Dog', { goal: { short: 'Mend a wall', long: 'Rise past Thirteen Reed one day' } }),
      person('s', 'One Rain', { secret: { what: 'takes coin from Ten Lizard' } }),
      person('t', 'Four Wind'), person('h', 'Seven Deer', { plotHooks: ['A letter for Ten Lizard came to the wrong door.'] }), person('x', 'Nine Grass'),
    ], { relationships: [{ from: 't', to: 'b', type: 'debt', description: 'Four Wind owes Ten Lizard for a roof.' }] });
    const sheet = composeTonightSheet(s, OWNER);
    expect(Object.fromEntries(sheet.people.map((p) => [p.name, p.reason]))).toMatchObject({
      'Five Movement': 'Has plans that involve Ten Lizard.', 'Six Dog': 'Has hopes that involve Thirteen Reed.',
      'One Rain': 'Has a secret to do with Ten Lizard.', 'Four Wind': 'Four Wind owes Ten Lizard for a roof.', 'Seven Deer': 'Has a plot hook to do with Ten Lizard.',
    });
    expect(names(sheet), 'no tie, no person').not.toContain('Nine Grass');
    const of = (name) => sheet.people.find((p) => p.name === name);
    expect(of('Five Movement').line).toBe('get enough on Ten Lizard to hold them.');
    expect(moreLinesOf(of('Six Dog'))).toEqual([{ label: 'Wants in life:', text: 'Rise past Thirteen Reed one day.' }]);
    expect(moreLinesOf(of('One Rain'))).toEqual([{ label: 'Secret:', text: 'Takes coin from Ten Lizard.' }]);
    expect(reasonLineOf(of('Four Wind'))).toBe('Four Wind owes Ten Lizard for a roof.');
    expect(moreLinesOf(of('Seven Deer'))).toEqual([{ label: 'Plot hook:', text: 'A letter for Ten Lizard came to the wrong door.' }]);
  });

  test('a tie whose words leave the other unnamed is announced; a member who wants something of their own power is told by it', () => {
    const s = town([commander, boss, person('t', 'Four Wind'),
      person('o', 'One Flint', { memberships: member('Military', 3), goal: { short: 'Do one thing for the Military this season' } }),
      person('v', 'Two Flint', { goal: { short: 'Keep the Military out of the square' } }),
    ], { relationships: [{ from: 't', to: 'b', type: 'debt', description: 'A debt no one has named.' }] });
    const { people } = composeTonightSheet(s, OWNER);
    const line = (name) => reasonLineOf(people.find((p) => p.name === name));
    expect(line('Four Wind')).toBe('Has ties to Ten Lizard. A debt no one has named.');
    expect(line('One Flint')).toBe('Belongs to the Military, one side in the crime wave.');
    expect(line('Two Flint')).toBe('Has plans that involve the Military.');
  });

  test('whoever the pressure sentence names stands on the page, and nobody is tied to them for it', () => {
    const { people } = composeTonightSheet(town([person('a', 'Four Wind'), person('b', 'Six Dog', { goal: { short: 'Warn Four Wind of any trouble' } }), person('c', 'Four Wind Rabbit')],
      { history: { currentTensions: [] }, pressureSentence: 'Four Wind owes a debt, and it is about to be called in' }), OWNER);
    expect(people.map((p) => [p.name, p.reason])).toEqual([['Four Wind', '']]);
    expect([reasonLineOf(people[0]), personTagOf(people[0])], 'the sentence that names them has said it').toEqual(['', 'Clerk']);
  });

  test('a cleric who rules is the senior cleric too, by the office under the ruler\'s title, and no second is called so', () => {
    const ruler = person('r', 'Eleven Flower', { role: 'Baale', title: 'the senior priestess', power: 9, category: 'religious', memberships: member('Merchants'), isRuler: true });
    const { people } = composeTonightSheet(town([ruler, person('f', 'Two Monkey', { role: 'the head nun', category: 'religious' })], { history: { currentTensions: [] } }), OWNER);
    expect(people.map((p) => [p.name, p.reason, p.senior])).toEqual([['Eleven Flower', 'Holds the seat.', true]]);
  });

  test('one cast in two crises is told by the part a first line may name', () => {
    const cast = (nature, rank, role) => ({ nature, rank, roles: [{ role, kind: 'npc', id: 'm', name: 'Thirteen Reed', reason: '' }], stakes: [], levers: [] });
    const { people } = composeTonightSheet(town([commander], { stress: [{ type: 'under_siege', label: 'Under Siege', cast: cast('external', 0, 'profiteer') }, { type: 'succession_void', label: 'Succession Void', cast: cast('social', 1, 'instigator') }] }), OWNER);
    expect(people[0].reason).toBe('Is behind the succession crisis.');
  });

  test('one the pressure sentence names says their tie, their seat or their plot hook; a tie of two is said once', () => {
    const calm = { history: { currentTensions: [] }, pressureSentence: 'Four Wind and Six Dog both want the post, and Eleven Flower must choose' };
    const seat = person('r', 'Eleven Flower', { role: 'Mayor', power: 9, memberships: member('Merchants'), isRuler: true });
    const s = town([person('a', 'Four Wind', { power: 7 }), person('b', 'Six Dog', { power: 6 }), seat], { ...calm, relationships: [{ from: 'a', to: 'b', type: 'rival', description: 'Four Wind and Six Dog have wanted the same things since they were children.' }] });
    const of = (sheet) => Object.fromEntries(sheet.people.map((p) => [p.name, reasonLineOf(p)]));
    expect(of(composeTonightSheet(s, OWNER))).toEqual({ 'Eleven Flower': 'Holds the seat.', 'Four Wind': 'Four Wind and Six Dog have wanted the same things since they were children.', 'Six Dog': 'Has ties to Four Wind.' });
    const hooked = composeTonightSheet(town([person('a', 'Four Wind', { plotHooks: ['A letter came to the wrong door.'] })], calm), OWNER);
    expect([reasonLineOf(hooked.people[0]), moreLinesOf(hooked.people[0])]).toEqual(['', [{ label: 'Plot hook:', text: 'A letter came to the wrong door.' }]]);
    expect(hooked.hooks.map((h) => h.text)).not.toContain('A letter came to the wrong door.');
  });

  test('a house that only says the office again is not printed', () => {
    const { people } = composeTonightSheet(town([person('b', 'Ten Lizard', { role: 'the brewer', category: 'criminal', secret: { what: 'Waters the beer' }, institution: { kind: 'house', key: 'Brewer' } })]), OWNER);
    expect([people[0].role, people[0].house]).toEqual(['the brewer', undefined]);
  });

  test('nobody dead, exiled, jailed or removed is there to be voiced; a missing one may walk back in', () => {
    const at = (status) => names(composeTonightSheet(town([{ ...commander, status }, captain]), OWNER)).includes('Thirteen Reed');
    expect(['dead', 'exiled', 'jailed', 'removed', 'missing', 'active', undefined].map(at)).toEqual([false, false, false, false, true, true, true]);
  });

  test('a power the maker renamed keeps its people, and the side that holds its new name is read by its old one', () => {
    const s = town([person('g', 'Ten Reed', { memberships: member('Copper Hand') })], {
      powerStructure: { factions: [{ faction: 'Copper Hand', formerNames: ['Artisans'], kind: { families: false, craftPower: true }, category: 'economy', power: 5 }, { faction: 'Traders', formerNames: ['Merchants'], category: 'economy', power: 4 }] },
      history: { currentTensions: [{ type: 'guild_conflict', description: 'A quarrel.', factions: ['Guild members'] }, { type: 'population_friction', description: 'A second.', factions: ['Traders who benefit from cheap newcomer labour'] }] },
    });
    expect(reasonFor(composeTonightSheet(s, OWNER), 'Ten Reed')).toBe('Leads the Copper Hand, one side in the guild conflict.');
    s.npcs.push(person('m', 'Two Reed', { memberships: member('Traders') }));
    expect(reasonFor(composeTonightSheet(s, OWNER), 'Two Reed')).toBe('Leads the Traders, one side in the population friction.');
  });

  test('the force that keeps order is its house and its officers, not every trade with the word in it', () => {
    const wave = { history: { currentTensions: [{ type: 'crime_wave', description: 'Crime is rising.', factions: ['The watch'] }] } };
    const of = (role, more = {}) => names(composeTonightSheet(town([person('w', 'One Reed', { role, ...more })], wave), OWNER));
    expect([of('the watch-maker'), of('the watch captain'), of('Captain of the watch'), of('Sergeant', { institution: { kind: 'house', key: 'Town watch' } })]).toEqual([[], ['One Reed'], ['One Reed'], ['One Reed']]);
  });

  test('the mark alone names nobody; the senior of a faith power is the senior cleric; a part no vocabulary holds brings nobody', () => {
    const bare = person('b', 'Ten Lizard', { category: 'criminal', role: '', title: '' });
    expect(names(composeTonightSheet(town([bare]), OWNER))).toEqual([]);
    const faith = town([person('w', 'Two Rain', { role: 'the midwife', power: 9, category: undefined, memberships: member('Religion') }), person('p', 'Six Rain', { role: 'High Priestess', category: undefined, memberships: member('Religion') })], { powerStructure: { factions: [{ faction: 'Religion', category: 'religious', power: 3 }] } });
    expect(composeTonightSheet(faith, OWNER).people.map((p) => [p.name, p.reason]), 'a midwife of the faith is no cleric').toEqual([['Six Rain', 'Is the senior cleric.']]);
    const cast = { nature: 'natural', rank: 0, roles: [{ role: 'no_such_part', kind: 'npc', id: 'x', name: 'One Wind' }], stakes: [], levers: [] };
    expect(names(composeTonightSheet(town([person('x', 'One Wind')], { stress: { type: 'famine', label: 'Famine', cast } }), OWNER))).toEqual([]);
  });

  test('the holder of the seat and the senior cleric say their tie where they have one, and their place in the line under the name', () => {
    const seat = person('r', 'Eleven Flower', { role: 'Mayor', power: 9, memberships: member('Merchants'), isRuler: true, goal: { short: 'Warn Ten Lizard of any trouble' } });
    const cleric = person('f', 'Two Monkey', { role: 'Priest', category: 'religious', goal: { short: 'Win over one of the friends of Ten Lizard' } });
    const { people } = composeTonightSheet(town([boss, cleric, seat]), OWNER);
    const of = (name) => people.find((p) => p.name === name);
    expect([of('Two Monkey').reason, personTagOf(of('Two Monkey'))]).toEqual(['Has plans that involve Ten Lizard.', 'Priest · Senior cleric']);
    expect([of('Eleven Flower').reason, personTagOf(of('Eleven Flower'))]).toEqual(['Has plans that involve Ten Lizard.', 'Mayor · Holds the seat']);
  });

  test('a crisis\'s hook that says a part and a power and no more is not said again; the same words of another crisis are', () => {
    const cast = (nature) => ({ nature, rank: 0, roles: [{ role: 'defender', kind: 'npc', id: 'm', name: 'Thirteen Reed', reason: 'leads the military' }], stakes: [], levers: [] });
    const { hooks, people } = composeTonightSheet(town([commander], { stress: { type: 'under_siege', label: 'Under Siege', cast: cast('external') } }), OWNER);
    expect(people[0].reason).toBe('Leads the defence in the siege.');
    expect(hooks.map((h) => h.text).filter((t) => /leads the defence\.$/.test(t))).toEqual([]);
  });

  test('a tension with no sentence keeps its name and its sides', () => {
    const { urgent } = urgentOf(composeTonightSheet(town([], { history: { currentTensions: [{ type: 'crime_wave', factions: ['Military'] }] } }), OWNER));
    expect(urgent.tensions).toEqual([{ name: 'Crime wave', text: '', sides: ['Military'] }]);
  });

  test('a name is matched whole, in its own letters, and never inside a longer name', () => {
    const power = { kind: 'power', forms: ['Merchants'], said: 'the Merchants' };
    expect(namedIn('Win one ally of the Merchants over', power, [])).toBe('Merchants');
    expect(namedIn('Pay what the merchants ask', power, [])).toBe('');
    const reed = { kind: 'person', forms: ['Reed'], said: 'Reed' };
    expect(namedIn('Outlast Thirteen Reed', reed, ['Thirteen Reed', 'Reed'])).toBe('');
    expect(namedIn('Reeds by the river', reed, [])).toBe('');
    // a name that is a common word too: the head of a sentence, after an article, before another capital
    const rose = { kind: 'person', forms: ['Rose'], said: 'Rose' };
    expect(['Rose is all they have', 'See a Rose bloom', 'Once courted Rose Hill', 'Owes Rose a debt'].map((t) => namedIn(t, rose, []))).toEqual(['', '', '', 'Rose']);
    expect(namedIn('Rose has said no', rose, [], true)).toBe('Rose');
    expect(namedIn("Pay O'Hart\u2019s debt", { kind: 'person', forms: ["O'Hart"], said: '' }, [])).toBe("O'Hart");
  });

  test('up to eight, each once, and the holder of the seat and the senior cleric keep their places', () => {
    const many = Array.from({ length: 12 }, (_, i) => person(`p${i}`, `Person ${'ABCDEFGHIJKL'[i]}`, { goal: { short: 'Settle a debt with Ten Lizard' } }));
    const seat = person('r', 'Eleven Flower', { role: 'Mayor', power: 9, memberships: member('Merchants'), isRuler: true });
    const cleric = person('f', 'Two Monkey', { role: 'Priest', category: 'religious' });
    const sheet = composeTonightSheet(town([...many, commander, boss, seat, cleric], { stress: null }), OWNER);
    expect(sheet.people).toHaveLength(8);
    expect(new Set(names(sheet)).size).toBe(8);
    expect(reasonFor(sheet, 'Two Monkey')).toBe('Is the senior cleric.');
  });

  test('every role a crisis casts has its sentence, and no sentence is left with a gap', () => {
    for (const role of CRISIS_ROLES) expect(TONIGHT_REASONS[role], role).toBeTruthy();
    for (const kind of Object.keys(TONIGHT_REASONS)) expect(reasonOf(kind, { x: 'Ten Lizard', it: 'the famine' })).toMatch(/^[A-Z][^{}]*\.$/);
    expect([crisisInSentence('under_siege'), crisisInSentence('no_such'), tensionInSentence('crime_wave'), tensionInSentence('heresy_trial'), tensionInSentence('no_such')])
      .toEqual(['the siege', 'the crisis', 'the crime wave', 'the quarrel over heresy', 'the tension']);
  });

  test('a secret says it is one, and the line under a name is the office, the house and the seat', () => {
    expect(secretLeadOf({ why: 'secret', says: 'secret', reason: 'Is hiding something about the siege.' })).toBe('Secret:');
    expect(personTagOf({ role: 'First Magnate', house: 'Trading hall', seated: true, why: 'side', reason: 'x' })).toBe('First Magnate · Trading hall · Holds the seat');
    expect(personTagOf({ role: 'First Magnate', why: 'seat' }), 'a reader\'s sheet as it was').toBe('First Magnate · Holds the seat');
  });
});

describe('T4: the hooks', () => {
  test('those of what presses first, each under its source; none that already stands with a person; eight at most', () => {
    const hook = 'A letter for Ten Lizard came to the wrong door.';
    const s = town([person('b', 'Ten Lizard', { category: 'criminal', secret: { what: 'Owes the harbour a favour' }, plotHooks: ['Two of their people have asked to leave.'], power: 2 }), person('h', 'Seven Deer', { plotHooks: [hook] }),
      ...Array.from({ length: 9 }, (_, i) => person(`o${i}`, `Other ${'ABCDEFGHI'[i]}`, { power: 10, plotHooks: [`Hook number ${i + 1} of the rest.`] }))]);
    const { hooks } = composeTonightSheet(s, OWNER);
    expect(hooks).toHaveLength(8);
    expect(hooks.slice(0, 2).map((h) => h.source)).toEqual(['Crime wave', 'Ten Lizard']);
    expect(hooks.map((h) => h.text)).not.toContain(hook);
    expect(new Set(hooks.map((h) => h.text)).size).toBe(8);
    expect(hookGroupsOf([{ source: 'A', text: '1' }, { source: 'A', text: '2' }, { source: 'B', text: '3' }])).toEqual([{ source: 'A', texts: ['1', '2'] }, { source: 'B', texts: ['3'] }]);
  });
});

describe('the forge\'s own settlements, and who may read the page', () => {
  const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
  const KINDS = Object.keys(STRESS_TYPE_MAP);
  const ROWS = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (let i = 0; i < 26; i += 1) {
      const st = i % 3 === 0 ? [KINDS[(i / 3) % KINDS.length], ...(i % 2 ? [KINDS[(i + 5) % KINDS.length]] : [])] : [];
      const config = { ...DEFAULT_CONFIG, settType: TIERS[i % 6], ...(st.length ? { selectedStresses: st, selectedStressesRandom: false } : {}) };
      // as the Forge button makes one; the last two under the older law, as a saved settlement may stand
      const born = generateSettlementPipeline(i < 24 ? birthConfig(config) : config, null, { seed: `tonight-press-${i}`, customContent: {} });
      ROWS.push(printRecordOf(foldSeat(born), OWNER));
    }
  }, 120000);

  test('T1, T2, T3, T4 hold together: every tension, nobody twice, a reason each, safety, eight and no more', () => {
    let tensions = 0; let people = 0;
    for (const s of ROWS) {
      const sheet = composeTonightSheet(s, OWNER);
      expect(sheet.tensions.map((t) => t.sides.length)).toEqual((s.history.currentTensions || []).map((t) => t.factions.length));
      tensions += sheet.tensions.length; people += sheet.people.length;
      expect(new Set(names(sheet)).size).toBe(sheet.people.length);
      expect(Math.max(sheet.people.length, sheet.hooks.length)).toBeLessThanOrEqual(8);
      expect(sheet.people.every((p) => (p.reason || p.why === 'named') && !/[{}]|undefined/.test(p.reason) && p.sourcePath)).toBe(true);
      const safety = safetyShownOf(s, 'owner');
      expect(sheet.facts.map((f) => f.id)).toEqual(['food', 'defence', 'safety']);
      expect(sheet.facts[2].text).toBe(safety.qualifier || `${safety.band}.`);
      const record = new Set(collectPlotHooks(s).map((h) => h.text.replace(/[.!?]$/, '').toLowerCase()));
      expect(sheet.hooks.length).toBeGreaterThan(0);
      if (s.tier !== 'thorp') expect(sheet.hooks.every((h) => record.has(h.text.replace(/[.!?]$/, '').toLowerCase()))).toBe(true);
    }
    expect(tensions).toBeGreaterThan(24);
    expect(people).toBeGreaterThan(72);
  });

  test('nobody the page of a calm settlement voiced is lost', () => {
    let calm = 0;
    for (const s of ROWS.filter((r) => ![r.stress].flat().filter(Boolean).length)) {
      calm += 1;
      const now = names(composeTonightSheet(s, OWNER));
      // where the holder of the seat is the senior cleric too, one person stands for both, and no second cleric is called the senior
      const both = composeTonightSheet(s, OWNER).people.some((p) => (p.seated || p.why === 'seat') && p.senior);
      for (const p of composeTonightSheet(s).people.filter((x) => !(both && x.why === 'cleric'))) expect(now).toContain(p.name);
    }
    expect(calm).toBeGreaterThan(5);
  });

  test('T5: any audience but the owner\'s, or none, or a veiled copy, is given the page as it was, with none of the new lines', () => {
    for (const s of ROWS) {
      const reader = composeTonightSheet(s);
      expect(reader.tensions).toEqual([]);
      expect(reader.pressure).toBe('');
      expect(reader.people.length).toBeLessThanOrEqual(3);
      expect(reader.hooks.length).toBeLessThanOrEqual(3);
      expect(reader.facts.map((f) => f.id)).toEqual(['food', 'defence']);
      for (const p of reader.people) expect(Object.keys(p).filter((k) => ['reason', 'house', 'seated', 'tie', 'life', 'secret', 'hook'].includes(k))).toEqual([]);
      for (const audience of ['reader', 'players', 'Owner', true, null]) expect(composeTonightSheet(s, { audience })).toEqual(reader);
      const veiled = { ...s };
      markVeiled(veiled, ['block:defense.criminalStructure']);
      expect(composeTonightSheet(veiled, OWNER)).toEqual(reader);
    }
  });
});
