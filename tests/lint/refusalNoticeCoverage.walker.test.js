/**
 * refusalNoticeCoverage.walker.test.js — NO GATE REFUSES SILENTLY, AND THE CLASS
 * CANNOT COME BACK.
 *
 * ── THE CLASS (owner ruling, ODQ §934.24(c)) ───────────────────────────────────
 * The generation lane refuses by returning `null`. For as long as that was ALL it
 * did, a caller could not say why, so four surfaces each hand-rolled their own
 * pre-flight for the same anonymous daily cap — and three of the four answered a
 * refusal by NAVIGATING with nothing said:
 *
 *   generate/FoundingWorlds.jsx   onNavigate('generate')  — and it renders ON /create
 *   home/LandingArtifacts.jsx     onNavigate('generate')
 *   howto/ForgeExactDemo.jsx      navigate('generate')
 *   GenerateWizard.jsx            onSignIn()              — a door with no reason on it
 *
 * The 2026-09-19 walk clicked one of them and reported, exactly: no settlement, no
 * toast, no role=alert, zero console output.
 *
 * ── WHAT IS PROVED HERE ────────────────────────────────────────────────────────
 * The cure is a REGISTER (src/lib/refusalReasons.js), one copy block
 * (copy/en.js `refusals`), and one component (primitives/RefusalNotice.jsx). Three
 * things can rot independently and each one silently:
 *
 *   1. COPY    — every registered reason resolves to a rubric AND a body (following
 *                `bodyRef` when the reason defers to an existing `errors.*` key).
 *                A reason with no words renders NOTHING, which is the defect again.
 *   2. RAISED  — every registered reason is raised somewhere in src/. A reason
 *                nothing raises is dead vocabulary that reads as coverage.
 *   3. RENDERED— RefusalNotice is mounted on every surface that can receive a
 *                refusal. A reason recorded on a page with no notice is a refusal
 *                the reader never sees.
 *
 * ⛔ ARM 3'S DENOMINATOR WAS SELF-FULFILLING, AND THAT IS WHY IT PROVED NOTHING
 * (adversarial review of the second wave). It read "every file that reads
 * `lastRefusal`" and then asked whether those files render the notice — but a surface
 * that never learned about the register reads no `lastRefusal`, so the three silent
 * ones (HomeHero, SettlementsPanel, SeedField) were not in the set being measured.
 * The walker was green over the exact defect it was written for.
 *
 * The denominator is now derived from the STORE'S OWN GENERATION ENTRY POINT: a
 * component that binds `s.generateSettlement` can receive a refusal, because that action
 * is the one thing in the tree that records one. That is a fact about the surface rather
 * than about how much of the cure it happens to have adopted, so a NEW caller is in the
 * denominator on the day it lands and must either render the notice or be admitted by
 * name with a reason. ARM 3c drives the detector over PLANTED sources so a walker that
 * stopped convicting reds here rather than in production.
 *
 * ⚠ KNOWN EDGE, STATED BECAUSE IT HID ONE OF THE THREE. The walk is per FILE. Measured
 * against the consist base 13ab242e3, this denominator convicts HomeHero.jsx and
 * SettlementsPanel.jsx — exactly the two surfaces that rendered no notice at all — but
 * NOT generate/LayeredConfigurationPanel.jsx, whose SeedField refused in silence while
 * the same file mounted the notice for a different reason a few lines above. A file-level
 * walker cannot see a second control inside a surface that already says something. The
 * per-CONTROL property is proved where controls exist: tests/components/
 * silentRefusalSurfaces.test.jsx clicks each one and reads the DOM back.
 *
 * …and the fourth arm is the habitat: NO surface may hand-roll the cap pre-flight
 * again. `anonAtCap()` is admitted in the generation lane (where the gate belongs)
 * and on the ONE surface that uses it to choose what to RENDER rather than to refuse
 * — HomeHero, whose at-cap unlock block is a deliberate, visible surface. Anywhere
 * else it is the class returning, and it reds.
 */

import { describe, expect, test } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix, relative } from 'node:path';

import { REFUSAL_REASON_IDS, REFUSAL_SURFACES } from '../../src/lib/refusalReasons.js';
import { en } from '../../src/copy/index.js';
import { codeOnly, commentsOnly } from '../helpers/codeOnlySource.js';

const ROOT = process.cwd();

/** The component every refusal must be said through. */
const NOTICE = 'src/components/primitives/RefusalNotice.jsx';

/**
 * ⛔ WHO MAY READ THE CAP COUNTER DIRECTLY, AND WHY.
 *
 * The gate itself belongs in the generation lane; everywhere else, reading the
 * counter to decide whether to ACT is the hand-rolled pre-flight this walker exists
 * against. The one admitted UI reader uses it to decide what to RENDER.
 */
const CAP_READERS_ADMITTED = Object.freeze({
  'src/store/settlementGenerateAction.js':
    'THE GATE. One point of enforcement for every generation path, which is what let the '
    + 'four surface copies be deleted rather than four times corrected.',
  'src/components/HomeHero.jsx':
    'RENDERS rather than refuses: `atCap` swaps the hero CTA for the at-cap unlock block '
    + '(a visible, deliberate surface with its own copy and its own door), and the '
    + 'free-today line reads the two buckets to say how much is left. Neither is a refusal.',
  'src/components/organic/DraftActions.jsx':
    'RENDERS rather than refuses: after a signed-out visitor\'s one forge of the day the draft\'s Actions line reads '
    + '"Sign in to forge again" and opens the sign-in pop-up; the gate still refuses every forge itself.',
});

/**
 * ⛔ THE STORE'S GENERATION ENTRY POINT — the ONE action in this tree that records a
 * refusal (store/settlementGenerateAction.js is its body). A component that binds it can
 * receive one, whether or not it has ever heard of `lastRefusal`.
 *
 * The lookahead is load-bearing: `generateSettlementPDF` and `generateSettlementPipeline`
 * are different calls with no gate behind them, and a bare prefix match would drag four
 * export surfaces and the Surveyor's direct-pipeline probe into a denominator they have
 * no business in. The leading dot is load-bearing too — it matches the store READ
 * (`useStore(s => s.generateSettlement)`), not whatever local name the caller gave it.
 */
const GENERATION_ENTRY_RE = /\.generateSettlement(?![A-Za-z0-9_$])/;

/**
 * Surfaces that may be handed a refusal and deliberately do not render it, BY NAME.
 *
 * Empty today, and that is the honest state: all seven generation callers render the
 * notice. The mechanism exists because the alternative to a named exception is a widened
 * detector — and a detector widened to stay green is exactly how arm 3's denominator came
 * to measure its own adoption. A row here must say WHY the reader is not told.
 * @type {Readonly<Record<string, string>>}
 */
const GENERATION_CALLERS_ADMITTED = Object.freeze({});

function walkSource(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walkSource(p, out);
    else if (/\.jsx?$/.test(entry) && !/\.test\./.test(entry)) out.push(p);
  }
  return out;
}

/**
 * ⛔ THE SAMPLE TOWNS' ACT IS A HOOK (hooks/useSampleFork.js; ruling 1, 2026-12-08). It binds the
 * entry point and reads the record ON BEHALF OF its callers, and hands back only the refusal it
 * raised. A caller is found BY THE MODULE IT IMPORTS, not by the local name it gives the hook: a
 * caller that imports it under another name is handed the same refusal, and a detector keyed to
 * the literal `useSampleFork(` lets it out of the denominator.
 */
const SAMPLE_FORK_HOOK = 'src/hooks/useSampleFork.js';

/**
 * The names under which a file imports the hook's module (a default binding, a named one with or
 * without `as`, or a namespace's `.default`), read from its static imports. The specifier is
 * resolved against the file's own folder, so a relative path names the module itself.
 * @param {string} rel the file's path from the repository root
 * @param {string} src its source
 * @returns {string[]}
 */
function hookNamesIn(rel, src) {
  const names = [];
  // `commentsOnly`: the specifier is a string, which `codeOnly` blanks; an import inside a comment is not one.
  for (const m of commentsOnly(src).matchAll(/\bimport\s+([^'";]+?)\s+from\s+['"]([^'"]+)['"]/g)) {
    const spec = m[2];
    const isHook = spec.startsWith('.')
      ? /^src\/hooks\/useSampleFork(\.js)?$/.test(posix.normalize(posix.join(posix.dirname(rel), spec)))
      : /(^|\/)hooks\/useSampleFork(\.js)?$/.test(spec);
    if (!isHook) continue;
    const clause = m[1].trim();
    const ns = clause.match(/\*\s*as\s+([A-Za-z_$][\w$]*)/);
    if (ns) names.push(`${ns[1]}.default`);
    const def = clause.match(/^([A-Za-z_$][\w$]*)/);
    if (def) names.push(def[1]);
    const braces = clause.match(/\{([^}]*)\}/);
    for (const part of braces ? braces[1].split(',') : []) {
      const [, local] = part.trim().match(/(?:^|\sas\s+)([A-Za-z_$][\w$]*)$/) || [];
      if (local) names.push(local);
    }
  }
  return names;
}

/**
 * Does the file CALL the hook, under whatever name it imported it? Read through `codeOnly`, so
 * a call written in prose is not one.
 * @param {string} rel
 * @param {string} src
 * @returns {boolean}
 */
function callsSampleFork(rel, src) {
  const code = codeOnly(src);
  return hookNamesIn(rel, src).some((name) => new RegExp(
    `(^|[^\\w$.])${name.replace(/[.$]/g, '\\$&')}\\s*\\(`,
  ).test(code));
}

const SOURCES = walkSource(join(ROOT, 'src'))
  .map((abs) => ({ rel: relative(ROOT, abs).replace(/\\/g, '/'), src: readFileSync(abs, 'utf8') }))
  .sort((a, b) => a.rel.localeCompare(b.rel));

/**
 * THE DENOMINATOR, as a function over SOURCE ROWS so the plants below can drive the same
 * code the live walk drives. A surface qualifies two ways, and both are needed: it BINDS
 * the store's generation entry point (it can be handed a refusal), or it already READS
 * `lastRefusal` (a route-raised reason — the Realm's and the admin route's — reaches a
 * page that never generates anything).
 *
 * Read through `codeOnly`: a call cannot execute from inside a comment, and three of the
 * files that merely DISCUSS `generateSettlement` in prose would otherwise be convicted for
 * describing it.
 * @param {{rel: string, src: string}[]} files
 * @returns {string[]}
 */
function refusalSurfacesIn(files) {
  return files
    .filter(({ rel, src }) => rel.startsWith('src/components/') && rel !== NOTICE
      && (GENERATION_ENTRY_RE.test(codeOnly(src)) || /\blastRefusal\b/.test(codeOnly(src))
        // A component that runs the sample towns' act through its hook (hooks/useSampleFork.js,
        // which binds the entry point on its behalf; ruling 1, 2026-12-08) is handed the same refusal:
        // found by the module it imports, under any local name.
        || callsSampleFork(rel, src)))
    .map((f) => f.rel)
    .sort();
}

/**
 * Of those, the ones that say NOTHING: no notice mounted and no admission on record.
 * @param {{rel: string, src: string}[]} files
 * @param {Readonly<Record<string, string>>} [admitted]
 * @returns {string[]}
 */
function silentSurfacesIn(files, admitted = GENERATION_CALLERS_ADMITTED) {
  const srcOf = new Map(files.map((f) => [f.rel, f.src]));
  return refusalSurfacesIn(files)
    .filter((rel) => !(rel in admitted) && !/<RefusalNotice\b/.test(codeOnly(srcOf.get(rel) || '')));
}

/**
 * ⛔ THE MIRROR-IMAGE DEFECT, AND WHY IT NEEDS ITS OWN ARMS (REVIEW-P F12).
 *
 * Arms 1–4 prove a refusal is never SILENT. They say nothing about it being said in the
 * wrong place, and `lastRefusal` is ONE record that every mount renders — so on
 * /create, forking the Black Crag city card raised TWO `role="alert"` nodes with
 * byte-identical copy, one above the hero CTA and one above the sample strip. One
 * click, announced twice, with the copy pointing at a control the reader never touched.
 * The walk met the smallest instance; the config stage pairs the wizard with SeedField,
 * and /home on desktop carries three.
 *
 * A surface now names itself when it asks (`{ at: REFUSAL_SURFACES.X }`) and renders
 * only what it raised (`raisedHere(lastRefusal, REFUSAL_SURFACES.X)`). Those are TWO
 * halves of one join in two different expressions, so either can rot alone and neither
 * rots loudly: a key passed but never compared silences a surface for its own clicks; a
 * key compared but never passed leaves it mute for every click. Arm 6 holds them
 * together the way arm 2 holds a reason to its raiser.
 */
const PASSES_KEY_RE = /\bat:\s*REFUSAL_SURFACES\.([A-Z0-9_]+)/g;
const COMPARES_KEY_RE = /raisedHere\([^)]*REFUSAL_SURFACES\.([A-Z0-9_]+)/g;

/**
 * ⛔ WHO MAY RENDER AN UNATTRIBUTED RECORD, AND WHY.
 *
 * Attribution costs a surface nothing when it is alone on its page, and a rule nobody
 * can fail is a rule nobody reads. These two are the ONLY store-fed mounts in the tree
 * with no second mount able to share a page with them, so they keep the pre-cure
 * behaviour — an unkeyed record, said by whoever is there. A row here must say why the
 * file can never be doubled; if one ever gains a neighbour it attributes like the rest.
 * @type {Readonly<Record<string, string>>}
 */
const ATTRIBUTION_EXEMPT = Object.freeze({
  'src/components/SettlementsPanel.jsx':
    'THE LIBRARY IS ALONE ON ITS ROUTE. /library renders this panel and nothing else that '
    + 'can receive a refusal, so its notice can never be the second copy of anyone\'s.',
  'src/components/howto/ForgeExactDemo.jsx':
    'ONE CONTROL ON /about/guide. The how-to page carries a single forging demo and no '
    + 'other store-fed mount, so there is no other surface for a record to reach.',
});

/**
 * `rel -> [files]` for each surface key a pattern finds, read through `codeOnly` so a
 * key mentioned in prose is not mistaken for a join.
 * @param {{rel: string, src: string}[]} files
 * @param {RegExp} re a /g pattern whose first group is the key
 * @returns {Map<string, string[]>}
 */
function keysBy(files, re) {
  const out = new Map();
  for (const { rel, src } of files) {
    for (const m of codeOnly(src).matchAll(new RegExp(re.source, 'g'))) {
      const rows = out.get(m[1]) || [];
      if (!rows.includes(rel)) rows.push(rel);
      out.set(m[1], rows);
    }
  }
  return out;
}

/**
 * The surfaces that render the record without asking whether they raised it, as a function over
 * SOURCE ROWS so the plants drive the same code the live walk drives.
 *
 * ⛔ THE HOOK'S COMPARISON IS CREDITED ONLY TO THE REFUSAL THE HOOK RETURNS. A component that
 * reaches the record ONLY through the hook renders what the hook handed back, which the hook has
 * already compared (`raisedHere(..., REFUSAL_SURFACES.FOUNDING_WORLDS)`), so the hook's code is
 * judged with it. A component that ALSO reads `lastRefusal` itself, or binds the entry point
 * itself, renders a record the hook never compared: its own reads are judged by its own code
 * alone, as they were before the hook existed.
 * @param {{rel: string, src: string}[]} files
 * @param {Readonly<Record<string, string>>} [exempt]
 * @returns {string[]}
 */
function unattributedIn(files, exempt = ATTRIBUTION_EXEMPT) {
  const srcOf = new Map(files.map((f) => [f.rel, f.src]));
  // A fresh, NON-global copy: `/g`.test() carries `lastIndex` between calls, so the
  // shared pattern would skip every other file and quietly under-convict.
  const comparesKey = new RegExp(COMPARES_KEY_RE.source);
  const hookCode = codeOnly(srcOf.get(SAMPLE_FORK_HOOK) || '');
  return refusalSurfacesIn(files)
    .filter((rel) => {
      const src = srcOf.get(rel) || '';
      const code = codeOnly(src);
      if (comparesKey.test(code)) return false;
      const readsItself = GENERATION_ENTRY_RE.test(code) || /\blastRefusal\b/.test(code);
      if (readsItself || !callsSampleFork(rel, src)) return true;
      return !comparesKey.test(hookCode);
    })
    .filter((rel) => !(rel in exempt));
}

/** `dailyCap` -> `DAILY_CAP`, the register's own SCREAMING_SNAKE spelling. */
function screamingOf(id) {
  return id.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase();
}

/** Resolve a dotted key against the `en` table. */
function resolveKey(dotted) {
  let cur = en;
  for (const part of dotted.split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[part];
  }
  return cur;
}

describe('THE REFUSAL REGISTER — every reason has words, a raiser and a render site', () => {
  test('the walk is live', () => {
    // ⛔ ANTI-VACUITY: every arm below is "this list is empty" or "this set matches",
    // which an empty corpus or an empty register also satisfies.
    expect(SOURCES.length, 'the src tree is empty — has it moved?').toBeGreaterThanOrEqual(2200);
    expect(REFUSAL_REASON_IDS.length, 'the refusal register is empty').toBeGreaterThanOrEqual(5);
    expect(SOURCES.some((f) => f.rel === NOTICE), `${NOTICE} is gone`).toBe(true);
  });

  test('1. COPY: every registered reason resolves to a rubric and a body', () => {
    const broken = [];
    for (const reason of REFUSAL_REASON_IDS) {
      const row = resolveKey(`refusals.${reason}`);
      if (row == null || typeof row !== 'object') { broken.push(`${reason}: no refusals.${reason} block`); continue; }
      if (typeof row.rubric !== 'string' || !row.rubric.trim()) broken.push(`${reason}: no rubric`);
      if (typeof row.bodyRef === 'string') {
        const target = resolveKey(row.bodyRef);
        if (typeof target !== 'string' || !target.trim()) {
          broken.push(`${reason}: bodyRef "${row.bodyRef}" resolves to nothing`);
        }
      } else if (typeof row.body !== 'string' || !row.body.trim()) {
        broken.push(`${reason}: no body and no bodyRef`);
      }
    }
    expect(
      broken,
      '\nA registered refusal reason has no words. RefusalNotice renders NOTHING for a reason it '
      + 'cannot resolve, so this is the silent refusal coming back through the dictionary.\n'
      + 'Give it `rubric` plus `body` in copy/en.js `refusals`, or `bodyRef` pointing at an '
      + 'existing key that already carries the sentence:\n'
      + `${broken.join('\n')}\n`,
    ).toEqual([]);
  });

  test('1b. no copy row without a registered reason (dead vocabulary reds too)', () => {
    const rows = Object.keys(en.refusals || {});
    expect(rows.length, 'the refusals copy block is empty').toBeGreaterThanOrEqual(5);
    expect(
      rows.filter((r) => !REFUSAL_REASON_IDS.includes(r)),
      'copy/en.js `refusals` carries a row no reason in lib/refusalReasons.js names — '
      + 'register it or delete it; an unreachable sentence reads as coverage',
    ).toEqual([]);
  });

  test('2. RAISED: every registered reason is raised somewhere in src/', () => {
    // Matched by the CONSTANT a raiser uses, not by the bare string: the register
    // exists so that nobody writes these ids by hand, and a walker that accepted the
    // literal would quietly bless the habit it is meant to prevent.
    const unraised = REFUSAL_REASON_IDS.filter((reason) => !SOURCES.some(
      ({ rel, src }) => rel !== 'src/lib/refusalReasons.js'
        && src.includes(`REFUSAL_REASONS.${screamingOf(reason)}`),
    ));
    expect(
      unraised,
      '\nA registered refusal reason is raised by nothing in src/. Either a gate stopped recording '
      + 'it (the refusal is silent again) or the reason is dead and should be deleted from the '
      + 'register and the dictionary together:\n'
      + `${unraised.join('\n')}\n`,
    ).toEqual([]);
  });

  test('3. RENDERED: the notice is mounted on every surface that can receive a refusal', () => {
    const surfaces = refusalSurfacesIn(SOURCES);
    // ANTI-VACUITY: the denominator is the tree's generation callers, so an entry point
    // that was renamed (or a strip that broke) empties it and every arm below goes green
    // on nothing. Measured against this tree: seven callers, all rendering the notice.
    expect(
      surfaces.length,
      'no component binds the store\'s generation entry point — has `generateSettlement` '
      + 'been renamed? The denominator is empty, so this arm proves nothing.',
    ).toBeGreaterThanOrEqual(7);
    const silent = silentSurfacesIn(SOURCES);
    expect(
      silent,
      '\nA surface can be handed a refusal and never renders <RefusalNotice>. The lane answers '
      + 'a gate by returning null, so a caller that does not render the recorded reason IS the '
      + 'silent refusal — whether or not it has ever read `lastRefusal`:\n'
      + `${silent.join('\n')}\n`
      + 'Render the notice where the reader clicked, or admit the surface by name in '
      + 'GENERATION_CALLERS_ADMITTED with the reason the reader is not told.\n',
    ).toEqual([]);
  });

  test('3a. no stale admission: every named exception is still a generation surface', () => {
    const surfaces = refusalSurfacesIn(SOURCES);
    expect(
      Object.keys(GENERATION_CALLERS_ADMITTED).filter((rel) => !surfaces.includes(rel)),
      'GENERATION_CALLERS_ADMITTED names a file that can no longer receive a refusal — delete '
      + 'the stale row rather than leaving a standing permission nothing needs',
    ).toEqual([]);
  });

  test('3c. GUARD-THE-GUARD: the detector convicts a planted silent caller', () => {
    const CALLER = 'const forge = useStore((s) => s.generateSettlement);\nawait forge();';
    const planted = [
      { rel: 'src/components/PlantedSilent.jsx', src: CALLER },
      { rel: 'src/components/PlantedSaying.jsx', src: `${CALLER}\nreturn <RefusalNotice refusal={r} />;` },
      // A file that only TALKS about the entry point is prose, not a call site.
      { rel: 'src/components/PlantedProse.jsx', src: '// s.generateSettlement is called by its parent' },
      // …and the two homonyms that have no gate behind them.
      { rel: 'src/components/PlantedPdf.jsx', src: 'const p = useStore((s) => s.generateSettlementPDF);\np();' },
      { rel: 'src/components/PlantedPipeline.jsx', src: 'core.generateSettlementPipeline(cfg, null, { seed });' },
    ];
    expect(
      refusalSurfacesIn(planted),
      'the denominator no longer sees a plain generation caller, or it now sees prose and the PDF',
    ).toEqual(['src/components/PlantedSaying.jsx', 'src/components/PlantedSilent.jsx']);
    expect(
      silentSurfacesIn(planted, {}),
      'a planted caller that renders NOTHING was not convicted — the walker has stopped walking',
    ).toEqual(['src/components/PlantedSilent.jsx']);
    // …and the named admission really is the escape hatch it claims to be.
    expect(
      silentSurfacesIn(planted, { 'src/components/PlantedSilent.jsx': 'planted, for this arm' }),
      'an admitted surface was convicted anyway',
    ).toEqual([]);
  });

  test('3b. the notice is the ONLY renderer of refusal copy', () => {
    const offenders = SOURCES.filter(({ rel, src }) => rel !== NOTICE
      && /t\(\s*[`'"]refusals\./.test(src)).map((f) => f.rel);
    expect(
      offenders,
      '\nA surface reads the `refusals.*` copy directly instead of rendering <RefusalNotice>. '
      + 'One reason, one sentence, ONE component — a second renderer is a second idiom that '
      + 'agrees today and drifts by the month:\n'
      + `${offenders.join('\n')}\n`,
    ).toEqual([]);
  });

  test('4. HABITAT: no surface hand-rolls the cap pre-flight again', () => {
    // The counter's OWN module is the definition site, not a reader — it names and
    // calls its own export. Excluded by path rather than admitted by prose, because
    // "the module that defines it" is a structural fact and not a judgement anyone
    // should have to re-make.
    const COUNTER = 'src/lib/anonGenCounter.js';
    const readers = SOURCES
      .filter(({ rel, src }) => rel !== COUNTER && /\banonAtCap\s*\(/.test(src))
      .map((f) => f.rel);
    expect(readers.length, 'nothing reads the cap counter — has it moved?').toBeGreaterThanOrEqual(2);
    const unadmitted = readers.filter((rel) => !(rel in CAP_READERS_ADMITTED));
    expect(
      unadmitted,
      '\nA module calls anonAtCap() outside the generation lane. That is how the class began: four '
      + 'surfaces each checking the cap themselves and each answering a refusal their own way, '
      + 'three of them by navigating with nothing said.\n'
      + 'Let the lane refuse — it already enforces this gate for every path — and render its '
      + 'recorded reason with <RefusalNotice>. If a surface genuinely needs the counter to decide '
      + 'what to RENDER (not whether to act), admit it in CAP_READERS_ADMITTED with the reason:\n'
      + `${unadmitted.join('\n')}\n`,
    ).toEqual([]);
    expect(
      Object.keys(CAP_READERS_ADMITTED).filter((rel) => !readers.includes(rel)),
      'CAP_READERS_ADMITTED names a module that no longer reads the counter — delete the stale row',
    ).toEqual([]);
  });

  test('6. ATTRIBUTED: every registered surface key is both PASSED and COMPARED, by one file', () => {
    const passed = keysBy(SOURCES, PASSES_KEY_RE);
    const compared = keysBy(SOURCES, COMPARES_KEY_RE);
    const broken = [];
    for (const key of Object.keys(REFUSAL_SURFACES)) {
      const p = passed.get(key) || [];
      const c = compared.get(key) || [];
      if (p.length !== 1 || c.length !== 1) {
        broken.push(`${key}: passed by ${p.length} file(s) [${p}], compared by ${c.length} [${c}]`);
      } else if (p[0] !== c[0]) {
        broken.push(`${key}: passed in ${p[0]} but compared in ${c[0]} — a surface that speaks for another surface's clicks`);
      }
    }
    expect(
      broken,
      '\nA refusal surface key is not a join any more. A key that is PASSED and never COMPARED '
      + 'silences that surface for its own clicks; COMPARED and never passed leaves it mute for '
      + 'every click; passed in one file and compared in another makes a surface answer for a '
      + 'control the reader never touched — which is F12 with the blame moved rather than removed:\n'
      + `${broken.join('\n')}\n`,
    ).toEqual([]);
    // …and the LANE really stamps what the surfaces pass. Without this the arm above
    // proves a convention among components while every record ships unkeyed.
    const lane = codeOnly(SOURCES.find((f) => f.rel === 'src/store/settlementGenerateAction.js').src);
    expect(lane, 'the generation lane no longer reads options.at').toMatch(/options\?\.at/);
    expect(
      /refusalOf\(/.test(lane.replace(/const refusedAt[^\n]*\n/, '')),
      'a refusal in the generation lane is minted around the click-keyed helper, so the '
      + 'record it records carries no surface and every mount paints it again',
    ).toBe(false);
  });

  test('6a. no store-fed mount goes unattributed without a named reason', () => {
    // A card that runs the sample towns' act asks through the hook that owns the act
    // (hooks/useSampleFork.js; ruling 1, 2026-12-08): the hook's comparison is credited only
    // to the refusal the hook returns (unattributedIn).
    const unattributed = unattributedIn(SOURCES);
    expect(
      unattributed,
      '\nA surface renders the store\'s ONE refusal record without asking whether it raised it. '
      + 'On any page carrying a second such mount, one click is then announced twice with '
      + 'identical copy (REVIEW-P F12, measured on /create forking the Black Crag card).\n'
      + 'Pass `at: REFUSAL_SURFACES.<key>` with the generation call and render through '
      + '`raisedHere(lastRefusal, REFUSAL_SURFACES.<key>)`, or admit the file in '
      + 'ATTRIBUTION_EXEMPT with the reason it can never be doubled:\n'
      + `${unattributed.join('\n')}\n`,
    ).toEqual([]);
    expect(
      Object.keys(ATTRIBUTION_EXEMPT).filter((rel) => !refusalSurfacesIn(SOURCES).includes(rel)),
      'ATTRIBUTION_EXEMPT names a file that can no longer receive a refusal — delete the stale row',
    ).toEqual([]);
  });

  test('6b. GUARD-THE-GUARD: the key detectors convict a planted half-join', () => {
    const planted = [
      { rel: 'src/components/PlantedBoth.jsx', src: 'generate(s, { at: REFUSAL_SURFACES.HOME_HERO });\nraisedHere(r, REFUSAL_SURFACES.HOME_HERO)' },
      { rel: 'src/components/PlantedPassOnly.jsx', src: 'generate(s, { at: REFUSAL_SURFACES.FOUNDING_WORLDS });' },
      { rel: 'src/components/PlantedCompareOnly.jsx', src: 'raisedHere(r, REFUSAL_SURFACES.GENERATE_WIZARD)' },
      // A file that only TALKS about a key is prose, not a join.
      { rel: 'src/components/PlantedProse.jsx', src: '// at: REFUSAL_SURFACES.HOME_HERO is passed by the hero' },
    ];
    expect(
      [...keysBy(planted, PASSES_KEY_RE).entries()].sort(),
      'the PASSES detector stopped seeing an `at:` key, or it now reads a comment',
    ).toEqual([['FOUNDING_WORLDS', ['src/components/PlantedPassOnly.jsx']], ['HOME_HERO', ['src/components/PlantedBoth.jsx']]]);
    expect(
      [...keysBy(planted, COMPARES_KEY_RE).entries()].sort(),
      'the COMPARES detector stopped seeing a `raisedHere` key',
    ).toEqual([['GENERATE_WIZARD', ['src/components/PlantedCompareOnly.jsx']], ['HOME_HERO', ['src/components/PlantedBoth.jsx']]]);
  });

  test('6c. GUARD-THE-GUARD: a hook caller is found by the module it imports, and the hook clears only the refusal it returns', () => {
    const HOOK = {
      rel: SAMPLE_FORK_HOOK,
      src: 'const generate = useStore((s) => s.generateSettlement);\nconst lastRefusal = useStore((s) => s.lastRefusal);\n'
        + 'export default function useSampleFork() { return { refusal: raisedHere(lastRefusal, REFUSAL_SURFACES.FOUNDING_WORLDS) ? lastRefusal : null }; }',
    };
    const at = (name) => `src/components/generate/${name}.jsx`;
    const planted = [
      HOOK,
      // Renders only what the hook handed back: in the denominator, saying it, attributed by the hook.
      { rel: at('PlantedHookSaying'), src: "import useSampleFork from '../../hooks/useSampleFork.js';\nconst { refusal } = useSampleFork({});\nreturn <RefusalNotice refusal={refusal} />;" },
      // The hook under another local name, a named import and a namespace: each a caller.
      { rel: at('PlantedRenamedSilent'), src: "import useCardsAct from '../../hooks/useSampleFork.js';\nconst { forkSample } = useCardsAct({});" },
      { rel: at('PlantedNamedSilent'), src: "import { default as forkAct } from '../../hooks/useSampleFork';\nforkAct({});" },
      { rel: at('PlantedNamespaceSilent'), src: "import * as fork from '../../hooks/useSampleFork.js';\nfork.default({});" },
      // Reads the record itself and renders it raw: the hook's comparison does not clear it.
      { rel: at('PlantedRawRecord'), src: "import useSampleFork from '../../hooks/useSampleFork.js';\nuseSampleFork({});\n"
        + 'const lastRefusal = useStore((s) => s.lastRefusal);\nreturn <RefusalNotice refusal={lastRefusal} />;' },
      // Binds the entry point itself beside the hook: judged by its own code, as at the base.
      { rel: at('PlantedHookAndEntry'), src: "import useSampleFork from '../../hooks/useSampleFork.js';\nuseSampleFork({});\n"
        + 'const forge = useStore((s) => s.generateSettlement);\nreturn <RefusalNotice refusal={r} />;' },
      // Not callers: an import of another module, an import never called, a call in prose.
      { rel: at('PlantedOtherModule'), src: "import useSampleFork from '../../hooks/useSampleForkLike.js';\nuseSampleFork({});" },
      { rel: at('PlantedImportOnly'), src: "import useSampleFork from '../../hooks/useSampleFork.js';\nexport { useSampleFork };" },
      { rel: at('PlantedProse'), src: "// import useSampleFork from '../../hooks/useSampleFork.js'; useSampleFork({})" },
    ];
    expect(
      refusalSurfacesIn(planted),
      'the denominator no longer finds a hook caller by the module it imports',
    ).toEqual([at('PlantedHookAndEntry'), at('PlantedHookSaying'), at('PlantedNamedSilent'), at('PlantedNamespaceSilent'),
      at('PlantedRawRecord'), at('PlantedRenamedSilent')]);
    expect(
      silentSurfacesIn(planted, {}),
      'a hook caller that renders NOTHING was not convicted',
    ).toEqual([at('PlantedNamedSilent'), at('PlantedNamespaceSilent'), at('PlantedRenamedSilent')]);
    expect(
      unattributedIn(planted, {}),
      'the hook\'s comparison cleared a record the component read, or bound, itself',
    ).toEqual([at('PlantedHookAndEntry'), at('PlantedRawRecord')]);
    // …and the hook's credit is real: without its comparison the caller that renders only
    // what the hook returns is convicted too.
    expect(
      unattributedIn(planted.map((f) => (f.rel === SAMPLE_FORK_HOOK ? { ...f, src: f.src.replace(/raisedHere\([^)]*\)/, 'true') } : f)), {}),
      'the hook\'s own comparison is no longer what clears its callers',
    ).toContain(at('PlantedHookSaying'));
  });

  test('5. the exemption is an ARGUMENT, never a persisted config key', () => {
    // ⛔ THE STICKY-EXEMPTION TRAP (ODQ §934.24(b), and the 2026-09-16 production bug
    // it rhymes with). store/persistProjection.js persists `config`, so an exemption
    // read off a config key would outlive the fork that earned it and quietly un-cap
    // that browser for good.
    const lane = SOURCES.find((f) => f.rel === 'src/store/settlementGenerateAction.js').src;
    expect(lane, 'the lane no longer reads the intent argument').toMatch(/intentOf\(\s*options\s*\)/);
    expect(
      /_forkedFromSample/.test(lane.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')),
      'the generation lane reads `_forkedFromSample` in CODE — the exemption must never be '
      + 'derived from the persisted config, only from the call argument',
    ).toBe(false);
  });
});
