/** @vitest-environment node */
/**
 * tests/domain/rumors/rumorWords.test.js: THE TOWN'S OWN RUMORS, IN WORDS (RUMORS 1, unit 3; N-108 point 2).
 *
 * The lines' data file is what the table makes (the converter's own check). Over born towns of every tier: every rumor of
 * the set is told; no telling leaves a slot unfilled or holds a long dash or a secret's text; a half right rumor of a person
 * names the wrong one in its telling and the right one in what is so; every rumor says where it is heard, and names no
 * person there; the maker's fold holds its kind, what is so and the card that holds the matter.
 */
import { execFileSync } from 'node:child_process';
import { beforeAll, describe, expect, it } from 'vitest';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../../src/domain/rumors/townRumors.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { institutionSentenceNoun } from '../../../src/domain/display/institutionSentenceNoun.js';
import { powerNameWithArticle } from '../../../src/domain/display/powerSentenceName.js';

const TIERS = Object.freeze(['hamlet', 'village', 'town', 'city', 'metropolis']);
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const tier of TIERS) {
    for (let i = 0; i < 2; i += 1) {
      const seed = `rw-${tier}-${i}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier }), null, { seed, customContent: {} }) });
    }
  }
}, 240_000);

describe('the town\'s own rumors, in words', () => {
  it('the lines\' data file is what the table makes', () => {
    expect(() => execFileSync('node', ['scripts/gen-rumor-lines.mjs', '--check'], { stdio: 'pipe' })).not.toThrow();
  });

  it('every rumor is told, whole, and holds no secret', () => {
    for (const { seed, s } of born) {
      const set = townRumorsOf(s);
      const words = townRumorWordsOf(s);
      expect(words.map((w) => w.id), seed).toEqual(set.map((r) => r.id));
      const secrets = s.npcs.flatMap((/** @type {any} */ n) => (n.secret && typeof n.secret === 'object' ? [n.secret.what, n.secret.stakes] : [])).filter((/** @type {any} */ t) => typeof t === 'string' && t.length > 12);
      const names = s.npcs.map((/** @type {any} */ n) => n.name).filter(Boolean);
      for (const w of words) {
        const all = [w.telling, w.heard, w.kind, w.so, w.card.tab, w.card.name];
        for (const t of all) {
          expect(t, `${seed} ${w.id}`).toBeTruthy();
          expect(/[{}\u2013\u2014]/.test(t), `${seed} ${w.id}: ${t}`).toBe(false);
          for (const x of secrets) expect(t.includes(x), `${seed} ${w.id}`).toBe(false);
        }
        expect(/^[A-Z]/.test(w.telling) && /[.!?]$/.test(w.telling), `${seed} ${w.id}: ${w.telling}`).toBe(true);
        for (const n of names) expect(w.heard.includes(n), `${seed} ${w.id}: ${w.heard}`).toBe(false);
        expect(['True', 'Half right', 'False'], `${seed} ${w.id}`).toContain(w.kind);
      }
    }
  });

  it('a half right rumor of a person names the wrong one in its telling and the right one in what is so', () => {
    let seen = 0;
    for (const { seed, s } of born) {
      const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
      const nameOf = (/** @type {unknown} */ id) => s.npcs.find((/** @type {any} */ n) => n.id === id)?.name;
      for (const r of townRumorsOf(s).filter((x) => x.kind === 'half' && x.wrongIs === 'person')) {
        const w = /** @type {any} */ (words.get(r.id));
        const right = r.matter === 'secret' ? nameOf(r.person) : nameOf(r.other);
        expect(w.telling, `${seed} ${r.id}`).toContain(nameOf(r.wrong));
        expect(w.telling, `${seed} ${r.id}`).not.toContain(right); // anchored: the same telling holds the wrong name on the line above
        expect(w.so, `${seed} ${r.id}`).toContain(right);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('within one town no telling and no hearing prints twice (N-112 point 1)', () => {
    for (const { seed, s } of born) {
      const words = townRumorWordsOf(s);
      for (const field of /** @type {const} */ (['telling', 'heard'])) {
        const seen = words.map((w) => w[field]);
        expect(new Set(seen).size, `${seed} ${field}: ${seen.join(' | ')}`).toBe(seen.length);
      }
    }
  });

  it('every telling names what is the town\'s own: a person, a power, a house, a good or the town (N-112 point 1 (c))', () => {
    for (const { seed, s } of born) {
      const own = [s.name, ...s.npcs.map((/** @type {any} */ n) => n.name), ...s.powerStructure.factions.flatMap((/** @type {any} */ f) => [f.faction, powerNameWithArticle(f.faction, false)]),
        ...s.institutions.map((/** @type {any} */ i) => institutionSentenceNoun(i.name)), ...(s.economicState?.factionWants || [])]
        .filter((/** @type {unknown} */ x) => typeof x === 'string' && x.length > 2).map((/** @type {string} */ x) => x.toLowerCase());
      for (const w of townRumorWordsOf(s)) {
        expect(own.some((x) => w.telling.toLowerCase().includes(x)), `${seed} ${w.id}: ${w.telling}`).toBe(true);
      }
    }
  });

  it('every rumor pool holds five lines at the least', () => {
    for (const [pool, lines] of Object.entries(RUMOR_LINES)) {
      if (/^(true|half|false|heard|teller)\b/.test(pool)) expect(lines.length, pool).toBeGreaterThanOrEqual(5);
    }
  });
});
