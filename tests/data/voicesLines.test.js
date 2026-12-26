/**
 * tests/data/voicesLines.test.js — THE VOICES' LINES AS DATA (S-G1, the eleventh chair's ruling E28 point 10).
 *
 * The two data files are generated once from VOICES-LINES' TSVs (`scripts/gen-voices-lines.mjs`). This holds what the
 * engine relies on: every line has an id of its pool, four non-empty versions and a speaker rule; every `needs` atom is
 * an atom of the vocabulary with a reader (asked of the record through the one door); a writer's `needs` word with no
 * atom makes its line INELIGIBLE, never silently dropped; the liar's lines each carry the DM's "in truth".
 */
import { describe, expect, it } from 'vitest';
import { SAID_LINES } from '../../src/data/voices/saidLines.js';
import { LIAR_LINES } from '../../src/data/voices/liarLines.js';
import { RUMOR_LINES } from '../../src/data/rumors/rumorLines.js';
import { assertDeclarable } from '../../src/domain/facts/factVocabulary.js';
import { CARD_WORDS } from '../../src/domain/voices/cardWords.js';
import { CELL_READING, CHANGED_WORDS, CLASS_ANSWERS, NEEDS_ATOM, routeOf, NOUN_DECLARATION, SPEAKER_KEY, TEMPERS, needsTermsOf, liarGroupOf, nounDeclarationOf } from '../../scripts/gen-voices-lines.mjs';

const said = Object.entries(SAID_LINES).flatMap(([pool, rows]) => rows.map((row) => ({ pool, row })));
const liar = Object.entries(LIAR_LINES).flatMap(([group, rows]) => rows.map((row) => ({ group, row })));

/** The pass over every sentence (2026-12-25) said 37 of the 54 changed words anew: the rulings' own words are held in CHANGED_WORDS, and the
 * line as it stands now is here beside them. */
const SAID_ANEW = Object.freeze(/** @type {Record<string, string>} */ ({
  'SAID.inst.workshop-ordinary.4 cautious': "Ask me tomorrow and the price might be different.", // was Prices are hard to guess these days.
  'SAID.trad.feast.3 welcoming': "If you're short of pans, we've got some.", // was Neighbours lend each other pans and dishes for the feast.
  'SAID.person.powerface.1 welcoming': "I do listen, when they come to me for favours.", // was People come with favours to ask, and most are heard.
  'LIE.front.trade.1 welcoming': "You can look at the accounts whenever you like, except today.", // was Anyone may look at the accounts, and plenty have.
  'LIE.front.trade.1 cautious': "Nobody's ever asked about the accounts before.", // was The accounts here have never had a question asked of them.
  'SAID.inst.hall-ordinary.5 transactional': "We burn lights half the night, and it all costs money.", // was The lights burn here long after dark, and someone pays for them.
  'SAID.inst.inn-ordinary.2 transactional': "We keep the lamps lit half the night, and we buy the oil.", // was Keeping the lamps lit late costs a fair bit.
  'SAID.trad.vigil.3 transactional': "We're asked for more every year to light it.", // was Lighting the vigil costs more each year.
  'SAID.trad.vigil.3 welcoming': "My turn at the lights is always the coldest one.", // was Families take turns tending the lights all night.
  'SAID.tension.arcane.2 welcoming': "I'd stand up for a neighbour, magic or no magic.", // was Neighbours still stand up for those who work magic.
  'SAID.tension.arcane.3 cautious': "I don't know where all this bad luck's coming from.", // was What's causing all the bad luck isn't clear.
  'SAID.tension.calamity.1 welcoming': "I know what I'm grabbing first, if it comes.", // was Every family knows what to grab first if it comes.
  'SAID.tension.crime.6 cautious': "I don't know which officials I can talk to now.", // was It's hard to tell which officials can still be trusted.
  'SAID.tension.faith.2 welcoming': "I go to all the rites, just to keep the peace at home.", // was Families still go to every rite, just to keep the peace.
  'SAID.tension.neighbours.6 cautious': "Who else are you going to tell?", // was Anyone might be passing on what's said.
  'SAID.tension.rule.5 cautious': "There are meetings at night now. It worries the older ones.", // was Quiet meetings at night have the older people worried.
  'SAID.tension.threat.3 cautious': "I think it's closer than they're telling us.", // was The danger may be closer than it looks.
  'SAID.tension.trade.2 welcoming': "I still get the old price. Don't tell the others.", // was Sellers still give the old price to old friends.
  'SAID.crisis.faith.2 cautious': "They listen to the preachers and go home and say nothing.", // was Those who listen to the preachers often go quiet at home.
  'SAID.crisis.newcomers.3 welcoming': "The one we took on works harder than me.", // was Families who gave the newcomers work find it's working out.
  'SAID.crisis.newcomers.1 cautious': "I don't know half of these people.", // was Most of the new faces are strangers to everyone.
  'SAID.crisis.newcomers.3 cautious': "I asked how long they're staying. They don't know either.", // was How long the newcomers mean to stay hasn't been said.
  'SAID.crisis.rising.2 cautious': "I don't open up unless I know the knock.", // was Doors only open to a known knock now.
  'SAID.crisis.rising.3 cautious': "I haven't said which side I'm on. You can probably guess.", // was Which side people are on goes unsaid, though most can guess.
  'SAID.crisis.sickness.3 cautious': "There's been nothing from that house today.", // was Houses have gone very quiet.
  'SAID.trad.offering.2 cautious': "One or two could have given more. Don't tell them I said so.", // was A few give much less than they could afford.
  'SAID.trad.any-crisis.3 cautious': "I don't think many will come this year.", // was Worry may keep people away this year.
  'LIE.office.hall.4 cautious': "Nobody important has ever asked me to change a ruling.", // was Rulings here have never been bent for anyone important.
  'SAID.inst.any-crisisunmarked.1 cautious': "I don't know how long we can keep going.", // was Nobody knows how long this place can keep going.
  'SAID.inst.any-crisisunmarked.2 transactional': "People aren't spending, not with the {crisisNoun} on.", // was Everyone holds on to their money with the {crisisNoun} on their minds.
  'SAID.inst.any-crisisunmarked.4 cautious': "I keep getting asked how we're still open.", // was Staying open through all this gets a place talked about.
  'SAID.inst.any-crisisunmarked.5 transactional': "We get asked for help more often since the {crisisNoun}.", // was People ask for help more often since the {crisisNoun}.
  'SAID.inst.any-short.7 welcoming': "It's all late, and people have been very good about it.", // was People have been kind about the work running late.
  'SAID.trad.any-crisis.1 cautious': "I'm not sure we should be holding it at all.", // was Some say it shouldn't be held at all this year.
  'SAID.trad.any-crisis.3 welcoming': "I cried at the old songs this year, with the {crisisNoun}.", // was The old songs mean more this year, with the {crisisNoun}.
  'SAID.inst.workshop-ordinary.2 cautious': "I'd show you how it's done, but then you'd know.", // was Nobody here shows an outsider how it's really done.
  'SAID.tension.neighbours.8 welcoming': "If a newcomer tells us their business, we're friendly enough.", // was Most people still welcome a newcomer who's open about their business.
}));

describe('the said lines (the first load, 197 lines, and the second writers\' 65, 48, 5 and A3\'s 6, B3\'s 5, and the chair\'s 2, appended: 328 in 54 pools; and PEOPLE VOICES 1\'s 235 in 47 pools of a person\'s card: 563 in 101; and PEOPLE VOICES 2\'s 225 in 45 pools of the place and 30 in 6 of the hearth: 818 in 152)', () => {
  it('holds every line of the writer once, filed by its kind and state', () => {
    expect(said).toHaveLength(197 + 65 + 48 + 5 + 6 + 5 + 2 + 235 + 225 + 30 + 30 + 10 + 11); /* 2026-12-25 (round 1): six lines the seat's own people say of a doubted or a captured seat, five for the heads of guilds and banks */ /* PEOPLE VOICES 3: the hearth's two named pools, 10 lines (`P2-hearth-lines.tsv`) */ /* RUMORS 1: the whisper's 30 in 6 pools (`docs/chair/2026-12-13/nineteenth/rumors/R2-whisper-lines.tsv`) */ // PEOPLE VOICES 2: what a person likes and cannot stand of the place, and the hearth (`docs/chair/2026-12-13/nineteenth/people-voices-2/P2-place-lines.tsv`, `P2-hearth-lines.tsv`); PEOPLE VOICES 1: the twelve grounds' lines, the roots' 50 and the memory's 15 among them (`docs/chair/2026-12-13/nineteenth/people-voices/P1-person-lines.tsv`); and writer A's five for the infiltrated crisis's own pool (V-3 (A)); A3's six, B3's five; the chair's crisis.rising.6 (V-9 (3)) and inn-ordinary.9 (V-9 (4))
    expect(Object.keys(SAID_LINES)).toHaveLength(54 + 47 + 45 + 6 + 6 + 2 + 1); // 2026-12-25: 'institution.guild-ordinary'
    expect(new Set(said.map(({ row }) => row.id)).size).toBe(328 + 235 + 225 + 30 + 30 + 10 + 11);
    const ABBR = { inst: 'institution', trad: 'tradition' };
    for (const { pool, row } of said) {
      const [, kind, state] = /^SAID\.(\w+)\.([\w-]+)\.\d+$/.exec(row.id) || [];
      // the six lines of a tension's own type moved to their own state (ruling G1-1 (3)); their ids stand
      const moved = { 'SAID.tension.crime': 'tension.graft', 'SAID.tension.neighbours': 'tension.mistrust' }[row.id.replace(/\.\d+$/, '')];
      expect([`${ABBR[kind] || kind}.${state}`, moved].includes(pool), row.id).toBe(true);
    }
  });

  // every line holds ALL FOUR tempers: the plan reads `l.versions[temper]` without a guard (`voicePlan.js :: domainOf`, the
  // V-9 (4) correction), so a missing temper would throw on a page; this case, and the liar lines' below, keep it from one
  it('gives every line four non-empty versions, one a stored disposition, and a speaker rule', () => {
    for (const { row } of said) {
      expect(Object.keys(row.versions)).toEqual([...TEMPERS]);
      for (const t of TEMPERS) expect(row.versions[t].text.trim().length, `${row.id} ${t}`).toBeGreaterThan(0);
      expect(row.speaker.length, row.id).toBeGreaterThan(0);
      for (const k of row.speaker) expect(Object.values(SPEAKER_KEY), `${row.id} ${k}`).toContain(k);
      expect(Object.isFrozen(row) && Object.isFrozen(row.versions)).toBe(true);
    }
  });

  it('declares only atoms of the vocabulary that have a reader, on each version (the carrier the door reads)', () => {
    for (const { row } of [...said, ...liar]) {
      for (const a of [...(row.needs || []), ...(row.excludes || [])]) expect(() => assertDeclarable(a), `${row.id} ${a}`).not.toThrow();
      for (const t of TEMPERS) {
        for (const a of [...(row.versions[t].needs || []), ...(row.versions[t].excludes || [])]) expect(() => assertDeclarable(a), `${row.id} ${t} ${a}`).not.toThrow();
      }
    }
    for (const a of Object.values(NEEDS_ATOM)) expect(() => assertDeclarable(a), a).not.toThrow();
    for (const d of Object.values(NOUN_DECLARATION)) for (const a of [...(d.needs || []), ...(d.excludes || []), ...Object.values(d.byWord || {}).flat()]) expect(() => assertDeclarable(a), a).not.toThrow();
  });

  it('declares on every version the nouns its own words name (the rule book\'s answer), and the writer\'s needs', () => {
    for (const { row } of [...said, ...liar]) {
      for (const t of TEMPERS) {
        const own = nounDeclarationOf(row.versions[t].text, row.id);
        for (const a of own.needs) expect(row.versions[t].needs || [], `${row.id} ${t}`).toContain(a);
        for (const a of own.excludes) expect(row.versions[t].excludes || [], `${row.id} ${t}`).toContain(a);
      }
    }
    const streets = said.find(({ row }) => row.id === 'SAID.tension.crime.2').row;
    expect(streets.versions.welcoming.needs).toEqual(['tier: ≥ village']);
    expect(streets.versions.transactional.needs).toBeUndefined();
  });

  it('answers each needs word by an atom, by the card, or nowhere; a word answered nowhere leaves its VERSION out (ruling G1-2)', () => {
    const out = said.flatMap(({ row }) => TEMPERS.filter((t) => row.versions[t].ineligible).map((t) => `${row.id} ${t}: ${row.versions[t].ineligible.join(',')}`));
    // none since the four candle versions were reworded (the chair's G1-4 (d)): the count is pinned with its list in
    // tests/domain/voices/voicesIneligible.test.js
    expect(out).toEqual([]);
    const carded = said.flatMap(({ row }) => TEMPERS.flatMap((t) => row.versions[t].card || []));
    for (const w of carded) expect(Object.keys(CARD_WORDS)).toContain(w);
    expect(new Set(carded).size).toBe(14); // the first eight, B's lodging, food and drink and company (G1-9), V-4 (I)'s town watch and keeps records, and B3's hired force
    for (const { row } of said) expect(row.ineligible, row.id).toBeUndefined();
  });

  it('carries the changed words (G1-3 (3), G1-4) and the class answers (G1-3 (1), (2)) onto the versions they name', () => {
    const all = [...said, ...liar].map(({ row }) => row);
    const at = (/** @type {string} */ k) => { const [id, w] = k.split(' '); const row = all.find((r) => r.id === id); return w === 'inTruth' ? { text: row.inTruth, needs: row.needs, excludes: row.excludes } : row.versions[w]; };
    expect(Object.keys(SAID_ANEW).filter((k) => !(k in CHANGED_WORDS))).toEqual([]);
    for (const [k, c] of Object.entries(CHANGED_WORDS)) expect(at(k).text, k).toBe(SAID_ANEW[k] ?? c.to);
    for (const [k, a] of Object.entries(CLASS_ANSWERS)) {
      for (const x of a.needs || []) expect(at(k).needs, k).toContain(x);
      for (const x of a.excludes || []) expect(at(k).excludes, k).toContain(x);
      for (const x of a.card || []) expect(at(k).card, k).toContain(x);
      for (const x of a.crisis || []) expect(at(k).crisis, k).toContain(x);
      for (const x of a.power || []) expect(at(k).power, k).toContain(x);
    }
    expect(Object.keys(CHANGED_WORDS).length).toBe(10 + 24 + 18 + 2); // the second writers' old re-wordings, A 18 and B 6 (G1-8); B2's 20, two on keys above (V-3 (B)); V-7 (13)'s two ("a stranger" struck, 22:18 UTC)
    expect(Object.keys(CLASS_ANSWERS).length).toBe(9 + 9 + 3 + 1 + 14 + 8 + 22 + 12 + 7 + 11 + 5 + 2); // V-9 (13)-a: the two no-rival rows; V-9 (2): the five table rows; V-9 (1): the sweep's eleven power-word rows; // B's inn card words (G1-8), any-short.2's three (14:11), any-short.3 T (V-3 (B)); V-4 (E): crisis.seat's 14 nobody-rules versions, crisis.rising's 8; V-4 (I): the watch's 22 `town watch`, the hall's 12 `keeps records`; V-4 (K): 7 more (watch-ordinary.1 W's own merged into its (I) row)
  });

  it('carries every hand-read cell of the second files onto the versions it names (CELL_READING, G1-9)', () => {
    const all = [...said, ...liar].map(({ row }) => row);
    for (const [key, { terms }] of Object.entries(CELL_READING)) {
      const [id, col] = key.split(' ');
      const row = all.find((r) => r.id === id);
      for (const { word, tempers } of terms) {
        const road = routeOf(word);
        expect(road.road, `${key}: ${word}`).not.toBe('nowhere');
        if (road.road === 'type' || road.road === 'state') continue;
        for (const t of tempers || TEMPERS) {
          const v = row.versions[t];
          const crisisList = road.road === 'atom' && /^crisis:\s*[^,]+,/.test(road.value) ? road.value.replace(/^crisis:\s*/, '').split(',').map((x) => x.trim()) : null;
          const got = col === 'excludes' ? v.excludes : crisisList ? v.crisis : { atom: v.needs, card: v.card, cardNot: v.cardNot, power: v.power }[road.road];
          for (const want of crisisList || [road.value]) expect(got, `${key} ${t}`).toContain(want);
        }
      }
    }
    expect(Object.keys(CELL_READING).length).toBe(25 + 3 + 6); // A3's three needs cells; B3's five needs cells and its one excludes cell
  });

  it('gives SAID.inst.any-short.2\'s delivery and buying versions the negated card word (the chair\'s 14:11 ruling, inside G1-9)', () => {
    const v = said.find(({ row }) => row.id === 'SAID.inst.any-short.2').row.versions;
    // W "until the {good} comes" and D "Waiting on {good}." wait on a delivery; C "going elsewhere, for a better price" is buying
    for (const t of ['welcoming', 'cautious', 'dismissive']) expect(v[t].cardNot, t).toEqual(['digs or grows its own']);
    expect(v.transactional.cardNot, 'T names no delivery: "Without {good}, the work is worse and sells for less."').toBeUndefined();
  });

  // PEOPLE VOICES 3, unit 2: a name slot prints the name the door gives, and a power's or a house's name carries its own
  // article ("the Town Council"), so no article stands before a name slot, nor an article and one word ("A strong {power}"
  // printed "A strong the Town Council"), nor an adjective before a slot that a power's or a house's name fills. Held over
  // every line a person says of their own card (the converter's tables, the whisper's among them, and the power's face).
  it('prints no article twice: nothing of an article\'s or an adjective\'s stands before a name slot (the converter\'s tables)', () => {
    const NAME = '\\{(?:power|seat|house|ruler|other|partner)\\}';
    const ARTICLE_BEFORE = new RegExp(`\\b(?:a|an|the)\\s+(?:[\\w'-]+\\s+)?${NAME}`, 'i');
    const ADJECTIVE_BEFORE_ARTICLED = /\b(?:strong|great|mighty|proud|rich|poor|old|young|good|dear|little|small|big|new)\s+\{(?:power|seat|house)\}/i;
    const own = said.filter(({ row }) => row.speaker.length === 1 && row.speaker[0] === 'own-person');
    expect(own.length).toBeGreaterThan(0);
    const found = own.flatMap(({ row }) => TEMPERS.filter((t) => ARTICLE_BEFORE.test(row.versions[t].text) || ADJECTIVE_BEFORE_ARTICLED.test(row.versions[t].text)).map((t) => `${row.id} ${t}`));
    expect(found).toEqual([]);
  });

  // PEOPLE VOICES 6 (N-125 point 9): a power's or a house's name is singular or plural as the town holds it ("the Town
  // Council", "the Merchant Guilds"), so NOTHING AGREES WITH ITS SLOT IN NUMBER: no such slot stands as a subject before a
  // verb of the short list, or "it"/"its" later in its clause; and none takes a contraction or a possessive ("{seat}'s"),
  // wherever it stands. A slot after a preposition is no subject ("a word from {power} goes"). Held over every said line,
  // the liar's and the rumors'.
  it('agrees nothing in number with a power\'s or a house\'s name: no "{power} has", "{seat}\'s" or "{power} ... its"', () => {
    const SLOT = /\{(?:power|seat|otherPower|rightPower|house|wrongHouse|where|place)\}/g;
    const PREP = /\b(?:of|from|to|with|by|at|for|about|near|under|behind|through|around|round|between|like|on|in|into|over|against|without|than)\s+$/i;
    const VERB = "(?:is|isn't|was|wasn't|has|hasn't|does|doesn't|wants|keeps|holds|runs|needs|likes|makes|gets|gives|counts|matters|carries|looks|goes|earns|asks|plans|pays|seems|says|answers)";
    const AGREES = new RegExp(`^(?:(?:\\s+(?:still|also|only|always|never|just|now|even|already))?\\s+${VERB}\\b|[^,;:.?!]*\\bits?\\b)`, 'i');
    const texts = [
      ...said.flatMap(({ row }) => TEMPERS.map((t) => [`${row.id} ${t}`, row.versions[t].text])),
      ...liar.flatMap(({ row }) => [...TEMPERS.map((t) => [`${row.id} ${t}`, row.versions[t].text]), [`${row.id} inTruth`, row.inTruth]]),
      ...Object.values(RUMOR_LINES).flatMap((rows) => rows.map((r) => [r.id, r.text])),
    ];
    const HAS_SLOT = new RegExp(SLOT.source);
    const slotted = texts.filter(([, text]) => HAS_SLOT.test(text));
    expect(slotted.length).toBeGreaterThan(150);
    const found = slotted.filter(([, text]) => [...text.matchAll(SLOT)].some((m) => {
      const after = text.slice(m.index + m[0].length);
      return after.startsWith("'s") || (!PREP.test(text.slice(0, m.index)) && AGREES.test(after));
    }));
    expect(found).toEqual([]);
  });

  it('reads the writer\'s needs cell: a word, its gloss, and the tempers that need it', () => {
    expect(needsTermsOf('clerks (a hall with a staff) (W); candles (T)')).toEqual([
      { word: 'clerks', tempers: ['welcoming'] }, { word: 'candles', tempers: ['transactional'] },
    ]);
    expect(needsTermsOf('type: corruption_scandal; a hearing (C)')).toEqual([
      { word: 'type: corruption_scandal', tempers: null }, { word: 'a hearing', tempers: ['cautious'] },
    ]);
    expect(needsTermsOf('fish (a fishing house; not a ferry or a boatyard) (D); (the water family holds no well or bath-house)'))
      .toEqual([{ word: 'fish', tempers: ['dismissive'] }]);
    expect(needsTermsOf('')).toEqual([]);
  });
});

describe('the liar\'s lines (the first load: 40 lines)', () => {
  it('holds every liar line once, filed by its group, each with the DM\'s truth', () => {
    expect(liar).toHaveLength(40 + 13); // and writer B's thirteen (G1-8)
    expect(new Set(liar.map(({ row }) => row.id)).size).toBe(53);
    for (const { group, row } of liar) {
      expect(group).toBe(liarGroupOf(row.id));
      expect(Object.keys(row.versions)).toEqual([...TEMPERS]);
      for (const t of TEMPERS) expect(row.versions[t].text.trim().length, `${row.id} ${t}`).toBeGreaterThan(0);
      expect(row.inTruth.trim().length, row.id).toBeGreaterThan(0);
    }
    expect(Object.keys(LIAR_LINES).sort()).toEqual(['blackmarket', 'extortion', 'front.other', 'front.trade', 'killing',
      'office.faith', 'office.hall', 'retainer', 'secrets', 'smuggling', 'theft', 'tunnels']);
  });
});

describe('A3 and B3, imported (the chair read and accepted both, 19:04 and 19:05 UTC: A3 at b3b5605c3, B3 at 12a06c035)', () => {
  const row = (/** @type {string} */ id) => said.find(({ row: r }) => r.id === id)?.row;
  it('A3: six member lines of the secure seat, .9 a body\'s, .12 and .14 a small place\'s', () => {
    for (let n = 9; n <= 14; n++) expect(row(`SAID.power.seat-secure.${n}`)?.speaker, `.${n}`).toEqual(['member']);
    for (const t of TEMPERS) expect(row('SAID.power.seat-secure.9').versions[t].power, t).toEqual(['a body with members and meetings', 'decides round a table']); // the writer's word kept; V-9 (2)'s beside it
    for (const n of [12, 14]) for (const t of TEMPERS) expect(row(`SAID.power.seat-secure.${n}`).versions[t].needs, `.${n} ${t}`).toContain('tier: ≤ village');
    expect(row('SAID.power.seat-secure.9').versions.dismissive.text).toBe('We argue, then we decide.');
  });
  it('B3: five hired-force lines of the watch, every version on a hired company\'s card; .11 leaves the place', () => {
    for (let n = 9; n <= 13; n++) {
      const r = row(`SAID.inst.watch-ordinary.${n}`);
      expect(r?.speaker, `.${n}`).toEqual(['keeper', 'works-there']);
      for (const t of TEMPERS) expect(r.versions[t].card, `.${n} ${t}`).toEqual(['hired force']);
    }
    for (const t of TEMPERS) {
      expect(row('SAID.inst.watch-ordinary.11').versions[t].needs, t).toContain('route open');
      expect(row('SAID.inst.watch-ordinary.11').versions[t].excludes, t).toContain('crisis: under_siege');
    }
    // B3's temper letters are W T G C (warm, counting the cost, guarded, CURT): the curt column is the dismissive version
    expect(row('SAID.inst.watch-ordinary.9').versions.dismissive.text).toBe('Sign, do the job, get paid.');
    expect(row('SAID.inst.watch-ordinary.9').versions.cautious.text).toBe('Not every contract says who is really paying for it.');
    expect([...CARD_WORDS['hired force']].sort()).toEqual(['adventurers_charter_hall', 'free_company_hall', 'hired_blades', 'mercenary_quarter', 'multiple_adventurers_guilds']);
  });
});

describe('THE CHAIR\'S LINES (C4-chair-lines.tsv): each ruled by the chair in its words', () => {
  const row = (/** @type {string} */ id) => said.find(({ row: r }) => r.id === id)?.row;
  it('V-9 (3), ruled 03:55 UTC 2026-11-29: crisis.rising.6, anyone\'s, no crisis gate, true under the insurgency and the slave revolt alike', () => {
    const r = row('SAID.crisis.rising.6');
    expect(r?.speaker).toEqual(['anyone']);
    expect(Object.fromEntries(TEMPERS.map((t) => [t, r?.versions[t].text]))).toEqual({
      welcoming: 'People still help whoever\'s hurt, whichever side they\'re on.',
      transactional: 'Nobody\'s buying much until it\'s settled.',
      cautious: 'People keep their voices down in the street now.',
      dismissive: 'Trouble, every day.',
    });
    for (const t of TEMPERS) {
      expect(r?.versions[t].crisis, `${t}: no crisis gate`).toBeUndefined();
      expect(r?.versions[t].ineligible, `${t}: eligible`).toBeUndefined();
    }
  });
  it('V-9 (4), ruled 03:58 UTC 2026-11-29: inn-ordinary.9, keeper and works-there as its sisters, NO card word, true of every house of the family', () => {
    const r = row('SAID.inst.inn-ordinary.9');
    expect(r?.speaker).toEqual(row('SAID.inst.inn-ordinary.8')?.speaker);
    expect(r?.speaker).toEqual(['keeper', 'works-there']);
    expect(Object.fromEntries(TEMPERS.map((t) => [t, r?.versions[t].text]))).toEqual({
      welcoming: 'Strangers get the same welcome as anyone else here.',
      transactional: 'Folk who only pass through rarely spend much.',
      cautious: 'Not everyone passing through gives their real name.',
      dismissive: 'In, out, and never a thank-you.',
    });
    for (const t of TEMPERS) {
      expect(r?.versions[t].card, `${t}: no card word`).toBeUndefined();
      expect(r?.versions[t].cardNot, `${t}: no negated card word`).toBeUndefined();
      expect(r?.versions[t].ineligible, `${t}: eligible`).toBeUndefined();
    }
  });
});
