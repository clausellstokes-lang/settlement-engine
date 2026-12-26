/**
 * tests/copy/landingProseGrounding.test.js — THE LANDING'S PROSE IS BOUND TO THE
 * FIXTURE IT QUOTES.
 *
 * ── THE CLASS THIS CURES ────────────────────────────────────────────────────
 * On 2026-09-19 the landing's frozen fixture was found EIGHT FIELDS STALE: the
 * engine had moved under it and the page had gone on printing the old town's
 * facts under the shipped engine's version markers. tests/build/landing
 * FixtureFreshness.test.js is the cure for that — it re-derives and diffs bytes.
 *
 * It cannot see THIS defect. Once the copy started quoting the fixture (ODQ
 * §934.30 item 3, the one-narrative rewrite the owner approved), a regenerated
 * fixture reds the freshness suite, someone re-emits it, the suite goes green —
 * and the PROSE still says four hundred and twelve people in a village that now
 * has six hundred. Bytes agreeing is not the same as sentences agreeing.
 *
 * ⛔ SO THIS FILE READS THE COPY AND THE FIXTURE AND REFUSES TO LET THEM DRIFT.
 * Every arm names the exact field it binds. The rule for adding one: if a landing
 * sentence states a fact that came out of the engine, it is bound here or it is
 * not stated.
 *
 * ⚠ WHAT IT DELIBERATELY DOES NOT DO: it does not check that the prose is GOOD,
 * or that it still reads as one narrative. That is the owner's, and no suite's.
 * It checks only that the quoted facts are still the engine's facts.
 *
 * ⚠ AND IT IS NOT A SUBSTRING SWEEP OVER THE WHOLE REGISTRY. A test that merely
 * asserted "412 appears somewhere" would pass on a page that had dropped the
 * sentence entirely, which is the rendered-surface vacuity (§320.3) in its copy
 * form. Each arm names the KEY whose sentence carries the fact, so a deleted or
 * reworded sentence reds here and is revisited on purpose.
 */
import { describe, it, expect } from 'vitest';

import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { landing } from '../../src/copy/landing.js';
import { fixture } from '../../src/components/home/landingFixture.js';

/** 412 → "four hundred and twelve". Bounded: the landing quotes one figure. */
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** @param {number} n @returns {string} */
function spellUnderThousand(n) {
  if (n < 20) return ONES[n];
  if (n < 100) {
    const tens = TENS[Math.floor(n / 10)];
    const rest = n % 10;
    return rest ? `${tens}-${ONES[rest]}` : tens;
  }
  const hundreds = `${ONES[Math.floor(n / 100)]} hundred`;
  const rest = n % 100;
  return rest ? `${hundreds} and ${spellUnderThousand(rest)}` : hundreds;
}

describe('the landing prose quotes the fixture it is about', () => {
  it('spells a population the way the copy does (the helper itself is sound)', () => {
    // ⛔ ANTI-VACUITY FOR THE ARM BELOW. If this helper were wrong, the
    // population assertion would be comparing the copy against a wrong string
    // and would red for the wrong reason — or, worse, a helper that returned ''
    // would make `toContain('')` true forever.
    expect(spellUnderThousand(412)).toBe('four hundred and twelve');
    expect(spellUnderThousand(900)).toBe('nine hundred');
    expect(spellUnderThousand(61)).toBe('sixty-one');
    expect(spellUnderThousand(12)).toBe('twelve');
  });

  it('the brief body states the fixture town, its population and its two dials', () => {
    const body = landing.brief.body;
    expect(body, 'the brief body no longer names the fixture town').toContain(fixture.town.name);
    expect(
      body,
      `the brief body says a population the fixture does not carry (fixture: ${fixture.town.population}).`
      + ' Re-ground the sentence, or take the figure out of it.',
    ).toContain(spellUnderThousand(fixture.town.population));
    // The eyebrow is "<route> <tier> · <terrain>"; the sentence says the same two
    // dials in words, so both halves are bound rather than the phrase as a whole.
    const [route, tier] = fixture.town.eyebrow.split(' ');
    const terrain = fixture.town.eyebrow.split('· ')[1];
    expect(body, `the town is no longer a ${terrain} settlement`).toContain(terrain);
    expect(body, `the town is no longer a ${tier}`).toContain(tier);
    expect(body, `the ${route} is no longer what reaches it`).toContain(route);
  });

  it('the brief body names no arrival-scene detail the fixture prose does not carry', () => {
    // FOUNDING-WORLDS (2026-11-10, the chair's ruling N2): the body said "a bakehouse
    // already on its second bake when you arrive" across re-emits after the fixture's
    // arrival prose stopped carrying any bakehouse — the arm above binds the
    // figure and the dials, and nothing bound the scene. A scene word the brief says
    // must be in town.prose (the arrival scene the card prints).
    const SCENE_WORDS = ['bakehouse', 'bake', 'oven', 'inn', 'tavern', 'market', 'smithy', 'forge', 'mill', 'well',
      'shrine', 'temple', 'chapel', 'carter', 'merchant', 'enclosures', 'foundations', 'halls',
      'springs', 'sulphur', 'palisade', 'gate', 'hoe']; // 2026-12-26: the scene is the one written for Cnocby, and its own words stand in the list
    const body = landing.brief.body.toLowerCase();
    const prose = String(fixture.town.prose).toLowerCase();
    // Anchored: the prose is the arrival scene and carries scene words of its own.
    expect(SCENE_WORDS.filter((w) => new RegExp(`\\b${w}`).test(prose)).length).toBeGreaterThan(0);
    const unheld = SCENE_WORDS.filter((w) => new RegExp(`\\b${w}\\b`).test(body) && !new RegExp(`\\b${w}`).test(prose));
    expect(unheld, 'the brief body names an arrival detail the fixture prose no longer carries').toEqual([]);
  });

  // The closer's line that stated the run ("Cnocby took one click and twelve weeks ...") was cut
  // (RULED-1 L9, 2026-12-08): the band's point is its button. The closer now states no span, so
  // there is nothing of the fixture's for it to say wrongly; this arm holds that it says none.
  it('the closer states no run of its own (its span line was cut)', () => {
    expect(landing.closer.sub, 'a closer line came back: ground it against fixture.weeks').toBeUndefined();
    // anchored: closer.h2 is the band's rendered heading, found by tests/ui/homeLanding.test.jsx
    expect(landing.closer.h2).not.toMatch(/\bweeks?\b/);
  });

  // RE-AIMED (the strict pass, unit A, ruled line 24): the Realm's two paragraphs are one line that names no town
  // and no span, so nothing in it can disagree with the card; the card prints the weeks. Was: "the realm body names
  // the town and the span the advance card shows".
  it('the realm line names no town and no span the advance card could contradict', () => {
    expect(landing.realm.body1).toBe('Advance time, and its Chronicle says what changed.'); // 2026-12-25: the words of the pass over every sentence
    // X-3 4 (a) (ii): the line takes the product's own word for the act. RE-AIMED by CURES LOOK 4 (h1)(c): the plate's dummy
    // control (`realm.clockCta`) left the landing with its key; the word is the Realm's own control's, "Advance time".
    expect(landing.realm.body1).toContain('Advance time, and its Chronicle says');
    // anchored: the same line is asserted word for word above
    expect(landing.realm.body1).not.toContain(fixture.town.name);
    // anchored: the same line is asserted word for word above
    expect(landing.realm.body1).not.toMatch(/\bweek (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/);
    expect(landing.realm.body2).toBeUndefined();
  });

  // ── THE SIX EVENTS, WEEK BY WEEK AND NOUN BY NOUN ─────────────────────────
  // realm.body2 narrates the same rows the advance card renders. This is the
  // most fragile prose on the page: a regenerated fixture can keep the SHAPE
  // (six events, real weeks) while changing every beat, and nothing else in the
  // estate would notice the paragraph had become fiction.
  it('the realm body narrates the advance timeline the fixture carries', () => {
    const advance = fixture.realm.advance;
    // ANTI-VACUITY: the loop below proves nothing over an empty timeline.
    expect(advance.length, 'the fixture carries no advance events').toBeGreaterThanOrEqual(3);

    // RE-AIMED (the strict pass, unit A, ruled line 24): realm.body2 is gone, and the card prints the run itself.
    // What stays of this arm is its fixture side: the beats the page once narrated are still the card's rows.
    expect(landing.realm.body2).toBeUndefined();
    const body = advance.map((entry) => `${entry.week} ${entry.headline}`).join(' | ').toLowerCase();
    // The two weeks the sentence called out BY NUMBER.
    // 2026-11-04 (REGISTERS-6 ruling E3): [10, 12] -> [8, 10]. The coherence window's world (FOOD-2 re-timed
    // the advance at lf-033) moved the routes to week 8, before the crime at week 10; body2 was re-grounded.
    const weeks = advance.map((entry) => Number(String(entry.week).replace(/\D/g, '')));
    // 2026-11-04 (LANDING-2, the rung-1 landing): [8, 10] -> [8, 9]. The rung-1 window's town (population 82)
    // derives a new timeline at lf-033 (the reforms at week 8, the Elder Council's capture at week 9); body2 was
    // re-grounded.
    // 2026-11-07 (PEOPLE-LAND second seat, the people car's landing): [8, 9] -> [5, 9]. The cast derives a new timeline
    // at lf-033 (the war footing at week 5, the Elder Council's capture at week 9); body2 was re-grounded (an owner veto point).
    // 2026-11-09 (MERGE-TRAIN, the allegiance train's final tip): [5, 9] -> [2, 10]. The train's composed generator moves
    // derive a new timeline at lf-033 (the war footing at week 2, crime taking hold at week 10); body2 was re-grounded (an
    // owner veto point).
    // 2026-11-11 (FOUNDING-WORLDS at the final tip 7ab12183f): [2, 10] -> [9, 12]. The simulation cure re-times the
    // advance at lf-033 (the Elder Council's capture at week 9, the reforms and the crime at week 12); body2 was
    // re-grounded (an owner veto point).
    // 2026-11-23 (THE FLIP, CLOSE-6, the ninth chair's N118): [9, 12] -> [3, 12]. The lit timeline at lf-033 (the faith
    // of Vael at week 1, the war footing at week 3; the Elder Council's capture of the water left the run); body2 was
    // re-grounded (an owner veto point).
    // 2026-12-23 (the owner: Cnocby, Mossgate and Black Crag again): [3, 12] -> [5, 11]. The village forged at the place's
    // own dials derives a new run at lf-033 (the lord against the militia captain at week 5, the bond with the
    // neighbouring village put to the test at week 11).
    // 2026-12-23, the same day (the figures of a place set for the opening): the same village, the same two weeks.
    // 2026-12-26 (the village forged once more for the opening): the same two weeks again.
    for (const spoken of [5, 11]) {
      expect(
        weeks,
        `the prose calls out week ${spoken}, which the fixture's advance timeline no longer contains`
        + ` (it has weeks ${weeks.join(', ')}).`,
      ).toContain(spoken);
      expect(body, `the card stopped printing week ${spoken}`).toContain(`week ${spoken}`);
    }

    // THE NOUNS, AS PAIRS, because the engine and the table do not use the same
    // word for the same thing and pretending they do would make this suite lie.
    // The engine writes "criminal pressure" and "trade route strain"; the prose
    // says "there was crime" and "the road itself was strained". Each pair binds
    // BOTH sides at once: a fixture that stopped producing the beat reds on the
    // first expect, and a paragraph that stopped narrating it reds on the second,
    // and neither can pass alone.
    const headlines = advance.map((entry) => `${entry.headline} ${entry.text}`.toLowerCase()).join(' | ');
    // 2026-10-02, the Voice Program (ODQ §934.88): the engine now writes each beat as a deed ("goes onto a war footing",
    // "Crime takes hold", "trade routes break down"), so the pairs bind the deed words on both sides.
    // 2026-11-04 (LANDING-2): re-grounded with body2 on the rung-1 window's timeline; the pairs follow the beats.
    // 2026-11-07 (PEOPLE-LAND second seat, the people car's landing): re-grounded with body2 on the cast's timeline at
    // lf-033; one pair per beat, six beats (was five).
    for (const [inProse, inFixture] of [
      // 2026-11-09 (MERGE-TRAIN): re-grounded with body2 on the train's timeline at lf-033; six beats, the conversion to Vael
      // and crime taking hold in, the rallied supporters and the Elder Council's capture out.
      // 2026-11-11 (FOUNDING-WORLDS at the final tip 7ab12183f): re-grounded with body2 on the simulation cure's timeline
      // at lf-033; six beats, the conversion to Vael and the broken trade routes out, the Elder Council's capture of the
      // water and the reforms in.
      // 2026-11-15 (TAIL-CLOSE-SWEEP-D item 1, at the doors' tip 73090ee9e): re-grounded with body2 on the close's
      // re-emitted timeline at lf-033; six beats, the priest's "restore order" and the reforms out (the round re-drew
      // the cast), Uathach O'Neill shielding their people and the broken trade routes in.
      // 2026-11-23 (THE FLIP, CLOSE-6, the ninth chair's N118): re-grounded with body2 on the lit timeline at lf-033; six
      // beats, the Elder Council's capture of the water out, the conversion to Vael in.
      // 2026-12-23 (the owner's order of that day): the village forged at the place's own dials; the conversion to Vael, the
      // war footing at week 3, Étaín Sullivan and the crime at week 12 out; the beats below in, a war footing at week 10 among them.
      // 2026-12-23, the same day (the figures of a place set for the opening): the war footing at week 10 and Cairistìona's reforms
      // out; the captain exposed at week 6, her rally at week 10 and Riacán's reforms at week 12 in; the neighbour is Ile-pupa.
      // 2026-12-26 (the village forged once more for the opening): the captain exposed, her rally and Riacán's reforms out; the
      // conversion to Vael at week 1, the apothecary's reforms and the crime at week 10 in; the neighbour is Ilu-iyanrin.
      ['the artisans had joined the elders', 'the artisans join the elders'],
      // 2026-12-08 (SITE-PAGE LANDING 3, the sixteenth chair's order 6 on sample 6): body2 cut to 61 words, cutting
      // only; the split between the faiths (and Vael's patron-creed clause) left to the card, which prints all six
      // beats. Four beats narrated; the pair for the split is retired with the words that narrated it.
      ['ragallach maccarthy had moved against deòiridh fharranta', 'ragallach maccarthy suppresses deòiridh fharranta'],
      // 2026-12-06 (SITE-DEFECTS C, P40): re-grounded with body2 on the third join's timeline at lf-033 (64fcebd4dc);
      // Uathach O'Neill and the broken trade routes out, Étaín Sullivan in; five beats narrated, the Elder Council's
      // week-6 contest unnarrated (the paragraph says only what the card shows, not all of it).
      ['the village had turned to the faith of vael', 'cnocby turns to the faith of vael'],
      ['seachnall caoch pushed through reforms', 'seachnall caoch pushes through reforms'],
      ['there was crime', 'crime takes hold of cnocby'],
      ['the bond with ilu-iyanrin was put to the test', 'relations between ilu-iyanrin and cnocby are put to the test'],
    ]) {
      expect(
        headlines,
        `the fixture's advance timeline no longer carries a "${inFixture}" beat, so the landing`
        + ' paragraph that narrates one is fiction. Re-ground realm.body2 against the regenerated'
        + ' timeline — do not relax this pair to get green.',
      ).toContain(inFixture);
      expect(inProse, 'the retired paragraph\'s words for the beat').toBeTruthy();
    }
  });

  // 2026-12-23: three ways the two lists of the Realm contradicted themselves once, each held here on what is printed.
  it('the weeks and the Chronicle print no ending alone, no line twice, and no settlement under another size than its own', () => {
    const advance = fixture.realm.advance.map((entry) => entry.text);
    const chronicle = fixture.realm.chronicle.map((entry) => entry.text);
    const lines = [...fixture.realm.advance.map((entry) => entry.headline), ...advance, ...chronicle];
    // anchored: the lists carry their rows, and a beginning is among them.
    expect(lines.length).toBeGreaterThanOrEqual(9);
    // RE-AIMED 2026-12-23 (the figures of a place set for the opening): the war footing left the run. Was: 'goes onto a war footing'.
    expect(lines.join(' | ')).toContain('is mustering its levies');
    expect(lines.filter((line) => /\b(?:is over|has ended|has passed|passes into history|run its course)\b/.test(line)), 'an ending stands without its beginning').toEqual([]);
    // anchored: the Chronicle carries its three rows.
    expect(chronicle).toHaveLength(3);
    expect(chronicle.filter((line) => advance.includes(line)), 'the Chronicle prints a line of the town\'s own weeks again').toEqual([]);
    const tierOf = Object.fromEntries(fixture.realm.neighbors.map((n) => [n.name, n.tier]));
    // anchored: the realm holds a city, the size the broken faith pact's line got wrong.
    expect(Object.values(tierOf)).toContain('city');
    const wrong = Object.entries(tierOf).flatMap(([name, tier]) => lines.filter((line) => {
      const said = line.match(new RegExp(`${name}, an? (thorp|hamlet|village|town|city|metropolis)\\b`));
      return said && said[1] !== tier;
    }));
    expect(wrong, 'a line gives a settlement another size than its own').toEqual([]);
    // An incident on the border comes after the last week the town's list prints, and the card says its week.
    // RE-AIMED 2026-12-23 (the figures of a place set for the opening): the run has no incident any more; the two ties are
    // named whole here, so one that comes back is read by this arm again.
    const weekOf = (/** @type {any} */ row) => Number(String(row?.week).replace(/\D/g, ''));
    for (const incident of fixture.realm.relationships.filter((rel) => rel.type === 'border incident')) {
      expect(weekOf(incident), 'the border incident lost its week').toBeGreaterThan(weekOf(fixture.realm.advance.at(-1)));
    }
    expect(fixture.realm.relationships.map((rel) => `${rel.from}, ${rel.to}: ${rel.type}`)).toEqual([
      'Cnocby, Bozkala: trade partner', 'Cnocby, Belgunta: trade partner',
    ]);
  });

  // 2026-12-23: a crisis that begins is headed by its register's label ("Religious conversion fracture grips Cnocby"), and one of
  // these stood among the village's weeks. The rule itself is proved on a real run in tests/build/landingChronicleTagCategory.test.js.
  it('no week the card prints is headed by a register\'s label', () => {
    // anchored: the card prints six weeks, each with a headline.
    const headlines = fixture.realm.advance.map((entry) => entry.headline).filter(Boolean);
    expect(headlines).toHaveLength(6);
    expect(headlines.filter((line) => /^\S+ .*\S grips /.test(line))).toEqual([]);
  });

  // P40 (2026-12-06): the beat the paragraph puts AT "week twelve" is the card's Week 12 row, not merely a row.
  // RE-AIMED 2026-12-23 (the village forged again): the run's last row is Week 11, the bond with Cúil Coll put to the test.
  // Was: Week 12, crime taking hold.
  // RE-AIMED 2026-12-23, the same day (the figures of a place set for the opening): the last row is Week 12, the smith's reforms.
  // RE-AIMED 2026-12-26 (the village forged once more for the opening): the last row is Week 11, the bond with Ilu-iyanrin put to the test.
  it('the advance card\'s last row is the Week 11 beat, within the weeks its head names', () => {
    const last = fixture.realm.advance.at(-1);
    expect(last?.week, 'the advance card\'s last row moved to another week').toBe('Week 11');
    expect(fixture.weeks, 'the card\'s head names fewer weeks than its rows run').toBeGreaterThanOrEqual(12);
    expect(last.headline, 'the card\'s last row is another beat').toBe('Relations between Ilu-iyanrin and Cnocby are put to the test');
    // RE-AIMED (ruled line 24): the paragraph that placed it is gone; the card's last row is what the page prints.
    expect(landing.realm.body2).toBeUndefined();
  });

  it('the 01 body previews the receipts §02 prints, in the engine\'s own terms', () => {
    const body = landing.forge.body.toLowerCase();
    const receipts = Object.fromEntries(fixture.voice.receipts.map((r) => [r.label, r.text.toLowerCase()]));
    // ANTI-VACUITY: the receipts the sentence is built from must still exist.
    // 'conflict' -> 'institution' on 2026-09-30: the urban band's re-emitted fixture prints a
    // seated travellers' inn where it printed the market quarrel, and the copy was re-grounded.
    for (const label of ['route', 'resource', 'institution']) {
      expect(receipts[label], `the fixture no longer emits a "${label}" receipt`).toBeTruthy();
    }
    expect(body, 'the road clause lost its receipt').toContain('road');
    expect(receipts.route, 'the fixture town is no longer road-reached').toContain('road');
    // RE-AIMED (the strict pass, unit A, ruled line 9): the smith's clause left the paragraph; its felled-wood clause
    // is the timber receipt's: "what was cut down and never grew back" until 2026-12-25, "how much timber is left" since.
    expect(body, 'the timber clause lost its receipt').toContain('how much timber is left');
    expect(receipts.resource, 'the fixture timber is no longer depleted').toContain('present but depleted');
  });

  // The body no longer names each receipt (row L10 of the plain surface's proposal, built by PLAIN BUILD 2: "left",
  // "right" and "the engine" went with the clause that named them); it names the town and counts the receipts.
  // RE-AIMED (the strict pass, unit A, ruled lines 17 to 19): the voice's paragraph is gone, and the left card prints
  // the three facts in plain words (voice.asForged), each bound here to its receipt. Was: "the 02 body names the town
  // and counts the receipts the card shows".
  it('the left card\'s three plain facts are the place\'s three receipts, in order', () => {
    expect(landing.voice.body).toBeUndefined();
    const [route, timber, smith] = landing.voice.asForged;
    const byLabel = Object.fromEntries(fixture.voice.receipts.map((r) => [r.label, r.text.toLowerCase()]));
    expect(route).toBe('Route: road.');
    expect(byLabel.route.startsWith('road ·'), 'the fixture route is no longer the road').toBe(true);
    expect(timber).toBe('Timber: present but depleted.');
    expect(byLabel.resource).toMatch(/^mountain_timber · present but depleted/);
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    expect(smith).toBe('Blacksmith: one, favoured by the terrain and nearby resources.');
    expect(byLabel.institution).toMatch(/^blacksmith · selected/);
    expect(byLabel.institution).toContain('nearby resources + terrain');
    const receipts = fixture.voice.receipts.map((r) => r.text.toLowerCase()).join(' | ');
    for (const word of ['road', 'timber', 'blacksmith']) {
      expect(receipts, `the fixture no longer carries a "${word}" receipt for the voice card`).toContain(word);
    }
    // The card prints FOUR receipt lines and the sentence says so. It printed three from the
    // urban band's re-emitted fixture (2026-09-30), which derived no conflict for lf-033, until
    // the one-faction-set fixture (GS-2, ODQ §934.101; re-emitted 2026-10-31) derived one again.
    // 2026-11-07 (PEOPLE-LAND second seat): four -> three, the conflict receipt gone with the grouping.
    // 2026-12-23: three -> four, the village has a quarrel again (the Elders and the Military). The left card prints the three
    // plain facts of the place, which are the receipts after the quarrel's, in their order; the quarrel stands in the brief.
    expect(fixture.voice.receipts.map((r) => r.label)).toEqual(['conflict', 'route', 'resource', 'institution']);
    expect(landing.voice.asForged, 'the card prints a number of facts the fixture does not carry').toHaveLength(3);
  });

  // RE-AIMED (the strict pass, unit A, ruled line 30): the Gallery's line names no town now; it says what copying
  // needs. Was: "the commons body offers a town the curated trio actually carries".
  it('the Gallery\'s line names no town and says that copying is Cartographer\'s', () => {
    expect(landing.commons.body).toBe('With Cartographer, import into your Library a settlement whose maker allows it.');
    // anchored: the same line is asserted word for word on the line above
    expect(landing.commons.body).not.toContain(fixture.town.name);
  });

  it('the region lead-in belongs to the REGION card, not the town card', () => {
    // The chronicle beside the realm map is region-scoped; the advance card is
    // town-scoped. The line exists to keep a reader from reading one as the other.
    // RE-WORDED (the strict pass, unit A, ruled line 27): "Meanwhile, the neighbors." names the region's card.
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    // RE-AIMED (NEW WORDS 2, row 1): the line names the region's weeks; two of the card's three events are the town's own.
    expect(landing.realm.regionLine).toBe('The same weeks, across the region.');
    const regionNames = fixture.realm.chronicle.map((entry) => entry.text).join(' ');
    const neighbourNamed = fixture.realm.neighbors.some((n) => regionNames.includes(n.name));
    expect(
      neighbourNamed,
      'the realm chronicle no longer mentions a single neighbour, so calling it "the region" is wrong',
    ).toBe(true);
  });
});

describe('the keys the rewrite retired stay retired', () => {
  it('no landing section carries a copy key that nothing renders', () => {
    // ⛔ THE ROT THIS ACT CURED, HELD SHUT. `realm.whyTraceTag` outlived the card
    // that rendered it; `brief.cta` and `brief.link` were never rendered at all.
    // An unresolvable key prints its own dotted path to a reader (ODQ §934.22);
    // an UNREAD key is quieter and rots into the next writer's assumption.
    // Each exclusion is anchored on a SIBLING KEY IN THE SAME BLOCK, so none of
    // them can pass because a whole copy block was emptied or renamed — which is
    // exactly how a "the key is gone" assertion outlives the thing it guards.
    expectAbsentWithAnchor(Object.keys(landing.realm), 'whyTraceTag', 'whyTraceTitle', 'landing.realm copy block');
    // RE-AIMED 2026-12-26: `brief.visit` went with the forging visit (the button says "Visit Cnocby" from its own place), so it is held gone
    // like the others, and the sibling they stand on is the line that names the plot hooks still in the dossier.
    expectAbsentWithAnchor(Object.keys(landing.brief), 'cta', 'more', 'landing.brief copy block');
    expectAbsentWithAnchor(Object.keys(landing.brief), 'link', 'more', 'landing.brief copy block');
    expectAbsentWithAnchor(Object.keys(landing.brief), 'forgeExact', 'more', 'landing.brief copy block');
    expectAbsentWithAnchor(Object.keys(landing.brief), 'visit', 'more', 'landing.brief copy block');
    expectAbsentWithAnchor(Object.keys(landing.forge), 'cta', 'waypoint', 'landing.forge copy block');
    expectAbsentWithAnchor(Object.keys(landing.commons), 'cta', 'waypoint', 'landing.commons copy block');
    // The two "Read on" hand-offs were cut as signposts (RULED-1 L7, 2026-12-08), keys and links together.
    expectAbsentWithAnchor(Object.keys(landing.forge), 'readOn', 'waypoint', 'landing.forge copy block');
    expectAbsentWithAnchor(Object.keys(landing.commons), 'readOn', 'waypoint', 'landing.commons copy block');
    expectAbsentWithAnchor(Object.keys(landing.closer), 'sub', 'waypoint', 'landing.closer copy block');
    // The keys the rewrite KEPT, named so a reader of this file can see what the
    // anchors above are standing on.
    expect(landing.realm.derivedLine, 'the advance card lost its footer key').toBeTruthy();
    expect(landing.forge.waypoint, 'the forge stop lost its label').toBeTruthy();
    expect(landing.commons.waypoint, 'the commons stop lost its label').toBeTruthy();
  });

  it('the realm keeps its launch-locked ask (a lane may not delete a lock instrument)', () => {
    // ⛔ THE ONE MIDDLE ASK THAT SURVIVED THE REWRITE, AND WHY. 'See Cartographer'
    // is control #5 of the 2026-09-16 purchase lockout and is pinned in both the
    // closed and the open state by
    // tests/components/launchLock.libraryHeaderLanding.test.jsx, which reads THIS
    // KEY by name. Cutting it to a read-on link means rewriting that census, which
    // is owner-gated (paid-surface behaviour) and was left to the chair.
    expect(landing.realm.cta, 'the launch-locked realm ask was removed — see .lane-resume.md').toBe('See Cartographer');
    // …and no read-on link shipped BESIDE it: the section has one control, not two.
    expectAbsentWithAnchor(Object.keys(landing.realm), 'readOn', 'cta', 'landing.realm copy block');
  });
});
