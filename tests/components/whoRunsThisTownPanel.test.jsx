/**
 * @vitest-environment jsdom
 *
 * tests/components/whoRunsThisTownPanel.test.jsx — THE DM VIEW renders on the DM's layer only (the
 * allegiance train, car 3, ALLEGIANCE-CAR3, 2026-11-08; design §9; the W7 receipt ruling: a DM layer
 * prints on the DM's own surfaces only — never a player surface or a public page).
 *
 * On a soak city holding agents, a handler and a boost: the DM's Power tab shows the part whole, every row of
 * display/whoRunsShown.js in its order and each fact once (the owner's words of 2026-12-25: no list of who the
 * ruling three are, no second word on who leads the criminals); the player view and the public dossier render none
 * of it (no head, no clerk's line, no person beside the power they answer to).
 */
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { dmPowerViewOf } from '../../src/domain/people/patronage.js';
import { agentWords, whoRunsShownOf, WHO_RUNS_HEADS } from '../../src/domain/display/whoRunsShown.js';
import { CLERKS_INFERENCE } from '../../src/copy/offTheRecord.js';

afterEach(cleanup);

/**
 * soak1k-5 (Suryanagar): a metropolis whose ruling three hold a face that answers to a guild, with a hidden boost.
 * Re-keyed BY IDENTITY birth(785) -> birth(5) (COHERENCE-POWERS-4, 2026-11-12), as the sibling whoRunsThisTownDm pin was by
 * the third seat (F11, db6f17dc5): the dual hat re-deals Silberbach's ruling three and it carries no answering face. Scanned
 * birth(0..) in order for a metropolis meeting this file's premise (an answering face in the ruling three, a hidden boost,
 * a handler): 5, 167, 209, 491; 5 is the first. Its assertions unchanged.
 * RE-KEYED BY ITS PREMISE birth(5) -> birth(167) (JOIN CURES 4, 2026-12-14, the chair's word): the trunk's engine step moved
 * the births and soak1k-5 no longer meets the premise. Scanned birth(0..599) in the same order for a metropolis meeting it
 * whole (an answering face in the ruling three, a hidden boost, a handler): 167 (Nishitian), 209; 167 is the first. The
 * premise is asserted in the fixture's own case and, for the faces' case, beside its secrets, so a later birth reddens it by
 * name. Its assertions unchanged.
 */
let s;
beforeAll(async () => { await ensureLaws(); s = birth(167).settlement; });

const tab = (props) => render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} {...props} />).container;

describe('who really runs this town — the DM layer only', () => {
  it('fixture premise: agents in the ruling three, a hidden boost, handlers', () => {
    const v = dmPowerViewOf(s);
    expect(v?.rulingThree.some((f) => f.answersTo)).toBe(true);
    expect(v?.boosts.some((b) => b.hidden)).toBe(true);
    expect(v?.answers.length).toBeGreaterThan(0);
  });

  it('the DM view renders the part, its groups in order and every row once; the hunts slot is mounted empty and hidden', () => {
    const c = tab({});
    const panel = c.querySelector('[data-testid="who-runs-this-town"]');
    expect(panel).toBeTruthy();
    const text = panel?.textContent || '';
    const shown = /** @type {any} */ (whoRunsShownOf(dmPowerViewOf(s), s));
    const heads = [WHO_RUNS_HEADS.hall, ...(shown.answers.length ? [WHO_RUNS_HEADS.answers] : []), ...(shown.fronts.length ? [WHO_RUNS_HEADS.fronts] : []), ...(shown.serves.length ? [WHO_RUNS_HEADS.serves] : [])];
    expect(shown.answers.length, 'the premise: criminals who hold people here').toBeGreaterThan(0);
    expect([...(panel?.querySelectorAll('.lk-group__text') || [])].map((h) => h.textContent)).toEqual(heads);
    // the clerk's own line stands under the head, before the first group
    expect(text.indexOf(CLERKS_INFERENCE)).toBeGreaterThan(-1);
    expect(text.indexOf(CLERKS_INFERENCE)).toBeLessThan(text.indexOf(WHO_RUNS_HEADS.hall));
    expect(panel?.querySelector('[data-testid="dm-hall"]')?.textContent).toBe(`${shown.hall.label}. ${shown.hall.line}`);
    // each criminal power with its people, in the order of the one function the book and the journal read
    const groups = [...(panel?.querySelectorAll('[data-testid="dm-answers-group"]') || [])];
    expect(groups).toHaveLength(shown.answers.length);
    shown.answers.forEach((/** @type {any} */ g, /** @type {number} */ i) => {
      const rows = [...groups[i].querySelectorAll('p')].map((p) => p.textContent || '');
      const people = g.handled.flatMap((/** @type {any} */ h) => [...(h.through ? [[h.through, '']] : []), ...h.agents.map((/** @type {any} */ a) => [a, `${a.place ? `, ${a.place}` : ''}`, agentWords(a)])]);
      expect(rows[0]).toBe(`${g.guild}${g.strength ? ` · ${g.strength}` : ''}`);
      expect(rows.slice(1)).toHaveLength(people.length);
      people.forEach(([face, place, words = ''], /** @type {number} */ k) => {
        const row = rows[k + 1];
        for (const x of [face.name, place, words].filter(Boolean)) expect(row, `${g.guild}: ${face.name}`).toContain(x);
      });
    });
    const serves = [...(panel?.querySelectorAll('[data-testid="dm-serves"]') || [])].map((d) => d.textContent || '');
    expect(serves).toEqual(shown.serves.map((/** @type {any} */ x) => `${x.powerName}${x.strength ? ` · ${x.strength}` : ''}${x.lines.join('')}`));
    // EACH FACT ONCE: no list of who the three are, no second word on who leads the criminals, no group of borrowed strength
    for (const gone of ['The ruling three of', 'led by', 'Borrowed strength', 'handled by']) expect(text, gone).not.toContain(gone); // anchored: the part and its rows are asserted above
    // the title names the settlement by its own tier (the soak's coh:tier-noun: never "town" for a metropolis)
    expect(s.tier).toBe('metropolis');
    expect(text).toContain('Who really runs this metropolis');
    // anchored: the same text is asserted to carry the panel's metropolis title on the line above
    expect(text).not.toMatch(/\btown\b/);
    // a power that gains from a ruling face says so once, beside its name, and in no other sentence
    const v = dmPowerViewOf(s);
    expect(text.match(/own members (?:make|could make)/g)).toHaveLength(v?.boosts.length || 0);
    expect(text).not.toContain(String(v?.boosts.find((b) => b.hidden)?.line)); // anchored: the strengths are counted on the line above
    const slot = panel?.querySelector('[data-slot="who-hunts-whom"]');
    expect(slot?.hasAttribute('hidden')).toBe(true);
    expect(slot?.textContent).toBe('');
  });

  it('the player view and the public dossier render none of it', () => {
    const shown = /** @type {any} */ (whoRunsShownOf(dmPowerViewOf(s), s));
    const people = shown.answers.flatMap((/** @type {any} */ g) => g.handled.flatMap((/** @type {any} */ h) => h.agents));
    const secrets = [
      'Who really runs this', CLERKS_INFERENCE, WHO_RUNS_HEADS.answers, `${shown.hall.label}. `,
      ...shown.answers.filter((/** @type {any} */ g) => g.strength).map((/** @type {any} */ g) => `${g.guild} · ${g.strength}`),
      ...people.map((/** @type {any} */ a) => agentWords(a)).filter(Boolean),
    ];
    expect(people.some((/** @type {any} */ a) => a.place), 'the premise: a ruling face among those who answer').toBe(true);
    const own = tab({}).textContent || '';
    cleanup();
    for (const x of secrets) expect(own, x).toContain(x);
    for (const props of [{ playerView: true }, { publicDossier: true }, { playerView: true, publicDossier: true }]) {
      const c = tab(props);
      expect(c.querySelector('[data-testid="who-runs-this-town"]'), JSON.stringify(props)).toBeNull();
      // anchored: every secret is asserted to stand on the DM's own page just above
      for (const x of secrets) expect(c.textContent, `${JSON.stringify(props)}: ${x}`).not.toContain(x);
      cleanup();
    }
  });
});
