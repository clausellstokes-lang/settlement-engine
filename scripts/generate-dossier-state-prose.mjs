#!/usr/bin/env node
/**
 * generate-dossier-state-prose.mjs — LANE P: the corpus projection.
 *
 * THE PROBLEM THIS SOLVES. docs/content/RECEIPT_POOLS_DOSSIER_STATE.md (77 dossier
 * surfaces, 59 blocks) and docs/content/RECEIPT_POOLS_CAUSAL_DOSSIER.md (78 join
 * families x 6) are the AUTHORED corpus, and they are the surface the chair and the
 * owner read and veto. Hand-transcribing ~2,400 variants into a JS data leaf would
 * fork the content: the doc would drift from the code and neither would be wrong.
 * So the doc IS the source, this script is the ONE projection of it, and the
 * projection is checked into src/data so the runtime never parses markdown.
 *
 * THE PARSER IS STRICT ON PURPOSE. A silently-dropped variant is the failure mode
 * that matters (a pool one line short still renders, just never says that thing
 * again), so every `[angle]`-tagged line inside a block region MUST be consumed by
 * a pool or the run throws. The per-block counts are printed so the totals are
 * measured, never asserted from the doc's own arithmetic.
 *
 * GRAMMAR (both annexes):
 *   `### DS-XXX-N — ...`   opens a state block   (a header containing FOLDED INTO is skipped)
 *   `### JF-...   — ...`   opens a causal family
 *   `**SLOTS:**` / `**SLOTS.**`    the block's slot palette
 *   `**SECTION-TARGET:**`          the dossier section the prose lands in
 *   `**ARMS:**`                    the causal family's two arms
 *   `**<label>**` alone on a line  opens a POOL keyed by <label>
 *   `N. \`[angle · tag]\` text`    a variant; `0. *(canonical)*` marks canonical-at-zero
 *
 * A trailing italic authoring note — ` *(...)*` at end of line — is an editorial
 * aside to the chair, never prose, and is stripped. Everything else is kept byte-for-byte.
 *
 * Run with --check in the gate (tests/data/dossierStateProseProjection.contract.test.js).
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';
import { ECONOMY_FRESHNESS_SENTENCES } from '../src/domain/display/economyFreshness.js';
import { isCovertPath } from '../src/domain/prose/wiringCensus.js';
import { parseSlotShapes, mergeSlotShapes, assertSlotShapesTotal } from './lib/dossier-slot-shapes.mjs';
import {
  CONNECTIVES_HEADING_RE, FACE_ROW_RE, assertCensusCurrent, assertFaces, assertNoAuthoringMarker, assertPoolDeclaration, kinSpines, parseConnectives, seatMeta, seatOf, vidsOf,
} from './lib/dossier-annex-grammar.mjs';
// ⭐ THE ESTATE'S ONE STOP LIST, read HERE and never in the composer (ARCH §4.1 refuses a
// `src/domain/prose/` import there; `kinSpines`'s docblock carries the measurement). A script
// is outside `src/`, so the island fence — which scans `src/` alone — is untouched.
import { contentWords } from '../src/domain/prose/composedWalker.js';
import {
  VARIANT_RE, CANONICAL_RE, COMPACT_BOLD_BRACES_RE, COMPACT_BULLET_RE, COMPACT_BOLD_RE, COMPACT_VARIANT_RE, slotsOn, parseAnnex, STATE_HEADER,
} from './lib/dossier-annex-parse.mjs';

const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');
/**
 * ⭐⭐ `--taste` — THE DOCK-ONLY FLAG OF TASTE car 6 (ARCH §12 row 6), AND THE ONE THING THE
 * SHIPPED BUILD NEVER PASSES.
 *
 * The taste lands seven modifier pools' TYPED LINES before their prose exists, because a
 * writer authors against a licence card that can only be printed once the pool has a census
 * row. Two rules relax behind this flag and NOTHING else does:
 *
 *   1. a variant whose text carries the authoring marker is admitted (without the flag the
 *      projector refuses it BY NAME, so a placeholder can never ship);
 *   2. T-F12's civic-object-class collision on an ATTACH is PRINTED rather than thrown,
 *      because the key-string proxy refuses four of the seven attach sites ARCH §6.3-§6.5
 *      specifies — three of them on the POLARITY MARKER that the sibling rule T-F3 requires
 *      the key to carry. The waivers are printed with the class each collided on and the
 *      sitting rules; arm A1 over the real text is unaffected and still gates.
 *
 * Every waiver taken is printed at the end of the run and counted, so a silent relaxation is
 * impossible: a flag whose effect nobody prints is a flag nobody can audit.
 *
 * ⛔ DARK AT THIS TIP (REWRITE car 8a-3): the flag landed with the taste's INSTRUMENTS and the
 * taste's seven annex rows did not, so there is no marker to admit and no modifier ATTACH to
 * collide, and `--taste` waives nothing — `node scripts/generate-dossier-state-prose.mjs
 * --taste` prints "NO refusal needed waiving". It lights the day 8b authors the first modifier
 * row, which is the day a writer first needs a card printed for a pool with no prose in it.
 */
const tasteMode = process.argv.includes('--taste');
/** @type {string[]} every refusal the taste flag relaxed, printed at the end of the run. */
const tasteWaivers = [];

const STATE_DOC = path.join(ROOT, 'docs/content/RECEIPT_POOLS_DOSSIER_STATE.md');
const CAUSAL_DOC = path.join(ROOT, 'docs/content/RECEIPT_POOLS_CAUSAL_DOSSIER.md');
const STATE_OUT_DIR = path.join(ROOT, 'src/data/dossierStateProse');
const CAUSAL_OUT = path.join(ROOT, 'src/data/dossierCausalProse.generated.js');

/**
 * ⭐ THE WIRING CENSUS, READ BESIDE THE ANNEX (ARCH §3.5, §12 row 4). The AUTHORING half of a
 * pool's metadata — what it tests, what it reads, its predicate, its rate — lives in this
 * committed JSON and never ships (181,956 B saved, X-F6). The projection reads it for three
 * things and writes it for none: to refuse a `READS:` token the census does not list under
 * this pool's tests, to emit the RENDER half of `poolMeta` and the norm bit, and to REFUSE TO
 * RUN when the census's own stamp is stale against the composers it was taken over.
 */
const CENSUS_JSON = path.join(ROOT, 'docs/content/wiring-census.json');

/** The three leaves ARCH §4.1 gives the composer, beside the kernel. */
const CONNECTIVES_OUT = path.join(ROOT, 'src/data/dossierConnectives.generated.js');
const NORMS_OUT = path.join(ROOT, 'src/data/proseNorms.generated.js');
const RELATIONS_OUT = path.join(ROOT, 'src/data/dossierRelations.generated.js');

/**
 * THE DESK SPLIT. One leaf per desk family rather than one 600 kB table, so a panel
 * pulls only the corpus its own sections read and the lazy-chunk derivation in
 * vite.config can route each desk with the tab that consumes it. The prefixes are
 * exhaustive over the annex's block ids and the split asserts it — a new block whose
 * prefix nobody claims fails the run rather than losing its prose silently.
 */
const DESKS = [
  { file: 'economy', constant: 'DOSSIER_STATE_PROSE_ECONOMY', prefixes: ['DS-ECO-', 'DS-SUP-'], title: 'THE ECONOMY + SUPPLY DESK' },
  { file: 'power', constant: 'DOSSIER_STATE_PROSE_POWER', prefixes: ['DS-POW-'], title: 'THE POWER DESK' },
  { file: 'defense', constant: 'DOSSIER_STATE_PROSE_DEFENSE', prefixes: ['DS-DEF-'], title: 'THE DEFENSE DESK' },
  { file: 'warFaith', constant: 'DOSSIER_STATE_PROSE_WAR_FAITH', prefixes: ['DS-WAR-', 'DS-FTH-'], title: 'THE WAR + FAITH DESK' },
  { file: 'stressors', constant: 'DOSSIER_STATE_PROSE_STRESSORS', prefixes: ['DS-STR-', 'DS-CND-'], title: 'THE STRESSOR + CONDITION DESK' },
  { file: 'general', constant: 'DOSSIER_STATE_PROSE_GENERAL', prefixes: ['DS-GEN-', 'DS-REL-', 'DS-POP-', 'DS-HK-'], title: 'THE OVERVIEW / RELATIONS / POPULATION / HOOKS DESK' },
];

/**
 * THE LIVE-STRING BINDINGS — the ONE-HOME rule, enforced at the projection.
 *
 * A handful of the annexes' `0. *(frozen, canonical)*` rows are not corpus prose at
 * all: they are a byte-copy of a string the ENGINE already owns and ships, recorded in
 * the doc so the chair can read the variants against the real sentence. Projecting such
 * a row as a JSON literal MINTS A SECOND HOME for that string, which is precisely the
 * hand-copy drift class the freshness walker
 * (tests/lint/economyReadModelCoverage.walker.test.js, "the freshness sentence is
 * minted only in the detector module") exists to forbid — and it re-appears on every
 * regeneration, so curing the leaf by hand would last exactly until the next run.
 *
 * So the projection BINDS instead of inlining: the generator imports the live constant,
 * finds its exact quoted form in the emitted JSON, and replaces it with a reference to
 * the constant, hoisting the import into the leaf. The runtime shape is unchanged (the
 * same string arrives at the same key); the SOURCE has one home again.
 *
 * `module` is repo-relative — the specifier is computed per output file, so a desk that
 * moves depth does not silently emit a broken import.
 *
 * FAIL-CLOSED BOTH WAYS (assertLiveStringsBound below):
 *   - a member that binds NOWHERE throws (the doc reworded the canonical row, or the
 *     engine reworded the sentence, and the binding quietly became decoration);
 *   - a raw literal surviving anywhere in the emitted text throws (the substitution
 *     missed an occurrence and a second home shipped).
 */
const LIVE_STRING_BINDINGS = [
  {
    symbol: 'ECONOMY_FRESHNESS_SENTENCES',
    module: 'src/domain/display/economyFreshness.js',
    members: ECONOMY_FRESHNESS_SENTENCES,
  },
];

/** Every member across every binding, as `symbol.member` → the live string. */
const BOUND_LITERALS = LIVE_STRING_BINDINGS.flatMap(({ symbol, members }) =>
  Object.entries(members).map(([member, literal]) => ({
    ref: `${symbol}.${member}`, literal, quoted: JSON.stringify(literal),
  })));

/** Which `symbol.member` refs actually landed, accumulated across every emitted file. */
const boundRefs = new Set();

/**
 * The ESM specifier for `module` as seen from `outPath`.
 * @param {string} outPath absolute path of the file being emitted
 * @param {string} moduleRel repo-relative path of the imported module
 * @returns {string}
 */
function specifierFor(outPath, moduleRel) {
  const rel = path.relative(path.dirname(outPath), path.join(ROOT, moduleRel)).split(path.sep).join('/');
  return rel.startsWith('.') ? rel : `./${rel}`;
}

/**
 * Replace every bound live string in an emitted JSON body with a reference to its
 * constant, and report which imports the leaf now needs.
 * @param {string} body the `JSON.stringify` output
 * @param {string} outPath absolute path of the file being emitted
 * @returns {{body: string, imports: string[]}}
 */
function bindLiveStrings(body, outPath) {
  let out = body;
  const used = new Set();
  for (const { ref, quoted } of BOUND_LITERALS) {
    if (!out.includes(quoted)) continue;
    // The quoted form carries its own delimiters, so this can only match a WHOLE JSON
    // string token — never a substring of a longer variant.
    out = out.split(quoted).join(ref);
    boundRefs.add(ref);
    used.add(ref.split('.')[0]);
  }
  const imports = LIVE_STRING_BINDINGS
    .filter(({ symbol }) => used.has(symbol))
    .map(({ symbol, module }) => `import { ${symbol} } from '${specifierFor(outPath, module)}';\n`);
  return { body: out, imports };
}

/**
 * The generator-side pin: a regeneration can never re-inline a bound string, and can
 * never carry a binding that no longer binds anything.
 * @param {Array<{path: string, text: string}>} files
 */
function assertLiveStringsBound(files) {
  const dead = BOUND_LITERALS.filter(({ ref }) => !boundRefs.has(ref));
  if (dead.length) {
    throw new Error(
      `live-string binding(s) matched NOTHING: ${dead.map((d) => d.ref).join(', ')}.`
      + ' The annex\'s canonical row and the engine constant have drifted apart —'
      + ' re-sync the `0. *(frozen, canonical)*` row with the live string, or drop the'
      + ' binding from LIVE_STRING_BINDINGS deliberately.',
    );
  }
  for (const file of files) {
    for (const { ref, quoted } of BOUND_LITERALS) {
      if (file.text.includes(quoted)) {
        throw new Error(
          `${path.relative(ROOT, file.path)} still INLINES the live string bound to ${ref}`
          + ' — a second home for it would ship. The substitution missed an occurrence.',
        );
      }
    }
  }
}

// The annex parse (VARIANT_RE … parseAnnex) lives in ./lib/dossier-annex-parse.mjs (CENSUS-1g unit 5),
// moved verbatim so the wiring census reads declarations through this projector's own parse.
/**
 * Every `[angle]`-tagged pool line inside a block region must land in a pool.
 * @param {string} src @param {RegExp} headerRe @param {Array<object>} blocks @param {string} label
 */
function assertNothingDropped(src, headerRe, blocks, label, options = {}) {
  const lines = src.split('\n');
  let inBlock = false;
  let tagged = 0;
  let faceRows = 0;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (headerRe.test(line)) { inBlock = !/FOLDED INTO/i.test(line); continue; }
    if (options.regionEnd && options.regionEnd.test(line)) { inBlock = false; continue; }
    if (!inBlock) continue;
    if (VARIANT_RE.test(line) || CANONICAL_RE.test(line)) { tagged += 1; continue; }
    // A FACE is not a numbered row, so the numbering guard never sees it and the drop check
    // has to count it separately or a wording set could go missing exactly as a variant could.
    if (FACE_ROW_RE.test(line)) { faceRows += 1; continue; }
    const braced = line.match(COMPACT_BOLD_BRACES_RE);
    const compact = line.match(COMPACT_BULLET_RE) || (braced ? `${braced[1]} ${braced[3]}` : line).match(COMPACT_BOLD_RE);
    if (compact) tagged += [...compact[2].matchAll(COMPACT_VARIANT_RE)].length;
  }
  const captured = blocks.reduce(
    (n, b) => n + b.pools.reduce((m, p) => m + p.variants.length, 0), 0,
  );
  const capturedFaces = blocks.reduce(
    (n, b) => n + b.pools.reduce((m, p) => m + p.variants.reduce((k, v) => k + v.wordings.length, 0), 0), 0,
  );
  if (captured !== tagged) {
    throw new Error(`${label}: ${tagged} tagged pool lines in block regions, ${captured} captured — ${tagged - captured} dropped`);
  }
  if (capturedFaces !== faceRows) {
    throw new Error(`${label}: ${faceRows} \`[face]\` rows in block regions, ${capturedFaces} captured — ${faceRows - capturedFaces} dropped`);
  }
  return { variants: captured, faces: faceRows };
}

/**
 * THE DOSSIER SECTIONS a block may be discovered under — the closed vocabulary a
 * SECTION-TARGET line is allowed to name.
 *
 * WHY A CLOSED VOCABULARY FOR A FIELD NOTHING ROUTES ON. `sectionTarget` is DISCOVERY:
 * the mount registry routes, and this field is not in the draw key (`drawVariant` keys on
 * `${seed}::${blockId}::${poolKey}`), so nothing renders differently for it being right.
 * It was still half unroutable prose, and a field that is half prose is a defect whether
 * or not anything reads it. The causal register came out 100% canonical under the same
 * parser only because its authors happen to write nothing but backticked tokens.
 *
 * THE EIGHT ARE THE DOC'S, NOT THIS FILE'S. assertSectionVocabulary re-reads them from the
 * causal annex's own §0e table on every run, so a ninth section added there reds this
 * projection instead of passing silently. `overview` and `viability` are STATE-ONLY and
 * declared here rather than in §0e: the state register speaks at two page surfaces the
 * causal register never reaches, while §0e speaks for the causal families, whose eight
 * ship to the runtime as CAUSAL_SECTION_TARGETS in
 * src/domain/display/stateProse/causalDossierProse.js.
 */
const SECTION_TARGETS_STATE_ONLY = Object.freeze(['overview', 'viability']);
const SECTION_TARGETS = Object.freeze([
  'economy', 'history', 'tensions', 'faith', 'power', 'population', 'defense', 'relations',
  ...SECTION_TARGETS_STATE_ONLY,
]);

/**
 * The blocks whose SECTION-TARGET line names NO dossier section, because the surface they
 * are written FOR is not one: DS-GEN-10 targets the printed chapter openers and DS-HK-1
 * the hooks panel header. Both are honest, and minting a section id for them would invent
 * vocabulary no surface has. FROZEN so a new silent one cannot appear.
 */
const SECTION_TARGETLESS_BLOCKS = Object.freeze(['DS-GEN-10', 'DS-HK-1']);

/**
 * The section names the causal annex's §0e table declares, read rather than assumed.
 * @param {string} src the causal markdown
 * @returns {string[]}
 */
function parseSectionVocabulary(src) {
  const lines = src.split('\n');
  const at = lines.findIndex((l) => /^##\s+§0e\s+THE SECTION-TARGET CONVENTION\s*$/.test(l.trimEnd()));
  if (at < 0) return [];
  const found = [];
  for (let i = at + 1; i < lines.length && !/^##\s/.test(lines[i]); i++) {
    const row = lines[i].match(/^\|\s*`([a-z][a-z0-9_-]*)`\s*\|/);
    if (row) found.push(row[1]);
  }
  return found;
}

/**
 * FAIL-CLOSED BOTH WAYS, the shape assertLiveStringsBound already uses for this file's
 * other doc-bound constant: the vocabulary enforced here must be exactly §0e's list plus
 * the two state-only names, in §0e's own order.
 * @param {string} causalDoc
 */
function assertSectionVocabulary(causalDoc) {
  const declared = parseSectionVocabulary(causalDoc);
  const expected = SECTION_TARGETS.filter((s) => !SECTION_TARGETS_STATE_ONLY.includes(s));
  if (declared.join(' ') !== expected.join(' ')) {
    throw new Error(
      'the SECTION-TARGET vocabulary has drifted from the causal annex\'s §0e table.'
      + `\n  §0e declares:       ${declared.join(' ') || '(nothing: the heading or the table moved)'}`
      + `\n  this file enforces: ${expected.join(' ')}`
      + '\n  Move SECTION_TARGETS here and CAUSAL_SECTION_TARGETS in'
      + ' src/domain/display/stateProse/causalDossierProse.js together, or restore §0e.',
    );
  }
}

/**
 * Every SECTION-TARGET token the annexes declare is one of the closed vocabulary.
 *
 * An UNKNOWN BACKTICKED TOKEN THROWS rather than being dropped: on this line a backticked
 * token is indistinguishable from a target, and a plausible-looking wrong section id is
 * worse than the fragments this repair removed. Un-backticked prose is ignored by
 * construction, which is how both annexes spell a surface that is not a dossier section.
 * @param {Array<object>} blocks @param {string} label
 * @returns {{declaring: number, targetless: string[]}}
 */
function assertSectionTargets(blocks, label) {
  const strays = [];
  const targetless = [];
  let declaring = 0;
  for (const b of blocks) {
    if (b.sectionTargetRaw === null) continue;
    declaring += 1;
    for (const t of b.sectionTarget) {
      if (!SECTION_TARGETS.includes(t)) strays.push(`${b.id} names \`${t}\` in:${b.sectionTargetRaw}`);
    }
    if (b.sectionTarget.length === 0) targetless.push(b.id);
  }
  if (strays.length) {
    throw new Error(
      `${label}: ${strays.length} SECTION-TARGET token(s) name no dossier section:\n  `
      + `${strays.join('\n  ')}\n  The vocabulary is: ${SECTION_TARGETS.join(' ')}.`
      + ' Re-word the annex row so that only real targets are backticked.',
    );
  }
  return { declaring, targetless };
}

/**
 * THE MAXIMUM FACES A VARIANT MAY CARRY (ARCH §2.6). One today on every row; four after
 * Shift 1, and the seven `canonical` rows keep one by refusal.
 */
const FACE_PIN = 4;

/**
 * A modifier's DERIVED attach set (ARCH §2.5, E-F1): every RESOLVED spine of THIS block whose
 * selecting branch does NOT test the modifier's own field. No cap of three — the echo bound is
 * per fact and per page-set, not per pool.
 * @param {object} input
 * @returns {string[]}
 */
function derivedAttach({ pools, declaredRoleByPool, censusOf, field }) {
  return pools
    .map((p) => p.key)
    .filter((key) => (declaredRoleByPool[key] || 'spine') === 'spine')
    .filter((key) => {
      const row = censusOf(key);
      if (!row || row.status !== 'RESOLVED') return false;
      return !field || !row.tests.includes(field);
    })
    .sort();
}

/**
 * @param {Array<object>} blocks
 * @param {{meta?: {censusOf: Function, edgesFrom: Function, shapeOf: Function,
 *   clauseOpeners: ReadonlyArray<string>, relationRows: ReadonlyArray<object>,
 *   aliasOf: Map<string, string>,
 *   tally: {sentence: number, clause: number, reasons: Record<string, number>}}}}
 *   [options] when `meta` is given the block carries
 *   `poolMeta` and every variant carries its `vid`. The CAUSAL register takes no `meta`: its
 *   pools are not in the wiring census, §11 refuses wording sets on it in wave one, and its
 *   byte ceiling equals its own genesis bytes (the prose byte baseline's `_causalLeafGround`),
 *   so a `vid` per variant there would breach a ceiling that is a RULING.
 * @returns {object} the runtime shape
 */
function projectBlocks(blocks, options = {}) {
  const out = {};
  const meta = options.meta || null;
  for (const b of blocks) {
    if (b.pools.length === 0) continue;
    const pools = {};
    const poolMeta = {};
    const declaredRoleByPool = Object.fromEntries(
      b.pools.map((p) => [p.key, p.declared.role || 'spine']),
    );
    const blockPoolKeys = new Set(b.pools.map((p) => p.key));
    for (const p of b.pools) {
      // Two pools under one label inside a block would silently shadow; merge is wrong,
      // so the last-wins case is an error.
      if (pools[p.key]) throw new Error(`${b.id}: duplicate pool label "${p.key}"`);
      const label = `${b.id} :: ${p.key}`;
      if (meta) {
        const censusOf = (key) => meta.censusOf(b.id, key);
        assertPoolDeclaration({
          blockId: b.id,
          poolKey: p.key,
          variants: p.variants,
          declared: p.declared,
          censusOf,
          isCovert: isCovertPath,
          edgesFrom: meta.edgesFrom,
          blockPoolKeys,
          declaredRoleByPool,
          taste: meta.taste,
          waive: meta.waive,
        });
        assertNoAuthoringMarker(label, p.variants, meta.taste, meta.waive);
        const form = p.declared.form
          || (p.declared.relation === 'consequence' ? 'fragment' : 'sentence');
        for (const v of p.variants) {
          assertFaces({
            label: `${label} #${v.index}`,
            parent: { angle: v.angle, text: v.text, slots: [...new Set(slotsOn(v.text))] },
            faces: v.wordings,
            pinnedFaceCount: FACE_PIN,
            shapeOf: meta.shapeOf,
            clauseOpeners: meta.clauseOpeners,
            form,
          });
        }
      }
      pools[p.key] = p.variants.map((v) => ({
        angle: v.angle,
        ...(v.marks.length ? { marks: v.marks } : {}),
        text: v.text,
        slots: [...new Set(slotsOn(v.text))],
        ...(meta ? { vid: v.index } : {}),
        ...(v.wordings.length ? { wordings: v.wordings } : {}),
        ...(v.grammar ? { grammar: v.grammar } : {}),
      }));
      if (meta) {
        const role = p.declared.role || 'spine';
        const field = Array.isArray(p.declared.reads) ? p.declared.reads[0] : '';
        const attach = role === 'spine'
          ? []
          : (Array.isArray(p.declared.attach)
            ? p.declared.attach
            : derivedAttach({
              pools: b.pools,
              declaredRoleByPool,
              censusOf: (key) => meta.censusOf(b.id, key),
              field,
            }));
        const row = meta.censusOf(b.id, p.key);
        // ⭐⭐ THE SEAT LICENCE (car 4d). Asked HERE, where the census's `reads`, the relation
        // rows and the ratified aliases are all in hand, and frozen onto the pool — because
        // `reads` never ships (ARCH §16) and a composer that reads it is naming a field its
        // own input cannot carry. `seatMeta` emits the two keys only on a modifier; `seatOf`
        // answers for EVERY pool so the tally below is over all 708 and not over the seven
        // that happen to carry one.
        const licenceInput = {
          role,
          relation: p.declared.relation,
          attach,
          reads: p.declared.reads,
          censusOf: (key) => meta.censusOf(b.id, key),
          relationRows: meta.relationRows,
          aliasOf: meta.aliasOf,
        };
        const licence = seatOf(licenceInput);
        meta.tally[licence.seat] += 1;
        meta.tally.reasons[licence.reason] = (meta.tally.reasons[licence.reason] || 0) + 1;
        poolMeta[p.key] = {
          role,
          variantCount: p.variants.length,
          faceCounts: p.variants.map((v) => 1 + v.wordings.length),
          vids: vidsOf(label, p.variants, undefined, undefined),
          // ⭐ `readsCount` — the ADDENDUM's ruling, and the ONE authoring figure the RENDER
          // half carries. The composer bounds a unit at `k <= 3 - |spine.reads|` and `reads`
          // itself never ships (ARCH §16), so without this integer the composer reads every
          // spine as a one-fact spine and a three-fact spine would take modifiers it has no
          // budget for. It is READ from the census, never derived here, and it is ABSENT
          // where the census records no reading — the composer's one-fact default stands
          // there, unchanged.
          ...(row && row.reads.length ? { readsCount: row.reads.length } : {}),
          ...(p.declared.relation ? { relation: p.declared.relation } : {}),
          ...seatMeta(licenceInput),
          ...(p.declared.form ? { form: p.declared.form } : {}),
          ...(p.declared.move ? { move: p.declared.move } : {}),
          attach,
          // ⭐⭐ `kin` — THE THREAD RULE'S TYPED HALF (REWRITE car 8a-4; SITTING §T.4 / C″),
          // resolved beside the seat licence for the same reason: the `reads`, the relation
          // rows and the aliases are all in hand HERE, and the composer may read neither a
          // lexicon nor `src/domain/prose/`. Emitted only where non-empty, and only a MODIFIER
          // has an attach set, so it ships on none of the 708 spines and moves no leaf byte.
          ...(() => {
            const kin = kinSpines({
              pools: b.pools, attach, variants: p.variants, contentWordsOf: contentWords,
            });
            return kin.length ? { kin } : {};
          })(),
          // CENSUS-1b wave 1: the pool's brace group, emitted only where the annex wrote one, so
          // no leaf byte moves until a pool declares (`docs/DESIGN_POOL_CENSUS.md` §3.1, §3.5).
          ...(p.braces && p.braces.declares.length ? { declares: p.braces.declares } : {}),
          ...(p.braces && p.braces.crisisScoped ? { crisisScoped: true } : {}),
          ...(p.braces && p.braces.colour ? { colour: true } : {}),
          ...(p.declared.explains ? { explains: p.declared.explains } : {}),
          ...(p.declared.spines ? { spines: p.declared.spines } : {}),
          ...(p.declared.covers ? { covers: p.declared.covers } : {}),
        };
      }
    }
    out[b.id] = {
      title: b.title,
      ...(b.sectionTarget.length ? { sectionTarget: b.sectionTarget } : {}),
      ...(b.arms.length ? { arms: b.arms } : {}),
      slots: b.slots,
      pools,
      ...(meta ? { poolMeta } : {}),
    };
  }
  return out;
}

/** @param {string} name @param {object} data @param {string} note @param {string} outPath */
function emit(name, data, note, outPath) {
  const { body, imports } = bindLiveStrings(JSON.stringify(data, null, 2), outPath);
  return `// GENERATED by scripts/generate-dossier-state-prose.mjs. Do not edit by hand.\n`
    + `// ${note}\n`
    + `// Regenerate with \`npm run gen:dossier-prose\`; the gate runs it with --check.\n`
    + (imports.length
      ? `// A canonical row that IS a live engine string is IMPORTED, never inlined —`
        + ` see LIVE_STRING_BINDINGS in the generator.\n\n${imports.join('')}\n`
      : '\n')
    + `/** @type {Readonly<Record<string, object>>} */\n`
    + `export const ${name} = /* #__PURE__ */ Object.freeze(${body});\n`;
}

const stateSrc = await readFile(STATE_DOC, 'utf8');
const causalSrc = await readFile(CAUSAL_DOC, 'utf8');

const CAUSAL_HEADER = /^###\s+(JF-[A-Za-z0-9_-]+)\b/;

/** @param {string} text @returns {string} */
const sha256 = (text) => createHash('sha256').update(text).digest('hex');

// ═══════════════════════════════════════════════════════════════════════════════════
// ⭐⭐ THE NUMBERING GUARD, BY TEXT (FR7, the chair's CL19 debt; FAULTS-DESKS, 2026-11-18)
//
// A vid is the annex ROW NUMBER (`vidsOf`, ARCH §2.6): it names a variant across a rewrite and the draw is
// keyed by it. `vidsOf` refuses a numbering that runs backwards or repeats inside one run, but `projectBlocks`
// hands it no frozen vids, and a frozen-vids check compares POSITIONS: a line INSERTED before older ones, every
// later row renumbered, passes it. That is how BAR6-DEFDESK (be3585040) renumbered 14 lines of seven DS-DEF pools
// unrefused (the shift register's `vids` row; that row's digest stands as it is, this guard re-takes nothing).
//
// So the projection compares BY TEXT against THE BASELINE: the state leaves AS COMMITTED, read off disk before
// this run writes (the last projection; the numbering as it stands, the fourteen renumbered lines included).
// No second stored list of words: the leaf is the list. Per pool of the baseline it refuses:
//   RENUMBERED  a text that stood under vid a now stands under another vid b, and no longer under a;
//   RE-USED     a vid now names a text other than its own while its own text stands under another vid, or
//               while the text it now names stood under another vid (the number handed to another line);
//   DROPPED     a vid of the baseline (or a whole pool) is gone: nothing is ever removed (NEVER TRIM, §2.6);
//   REWORDED    a vid's words changed in place (its old text gone, its new text never numbered in the pool).
//               The draw is keyed by the number, so a correction in place moves no draw, and it passes ONLY
//               through its row of WORD_CORRECTIONS below (the pool, the number, the old and the new text's
//               sha256, the ruling): never by default.
// A new line at the NEXT number and a new pool pass. It runs BEFORE the projection's other refusals, so its
// message is the one a renumbering meets. ⛔ FAIL-CLOSED ON ABSENCE: a desk leaf that cannot be read is no
// baseline, and the run refuses.
// ═══════════════════════════════════════════════════════════════════════════════════

/**
 * THE NAMED ALLOWANCE: each correction of a line's words in place, by the ruling that made it. A row is inert
 * once its correction is projected (the baseline then holds the new text). Hashes: sha256 of the text as the
 * leaf holds it (hex).
 * @type {ReadonlyArray<{pool: string, vid: number, from: string, to: string, ruling: string}>}
 */
const WORD_CORRECTIONS = Object.freeze([
  { pool: 'DS-SUP-3 :: ONE EXPECTED CATEGORY MISSING', vid: 1, from: '2c1d41e0535160ed32cfb23b7c636009fa2c4a1d866f737eebc61d4872d64315', to: 'a7f54658a56c33315498743ea698b539c0f0e2e7ccfde6d839e6ecafbc437430', ruling: 'the order on the words of 2026-12-24: a clause a reader took for a yearly event is gone' },
  // the words of 2026-12-24: a depleted resource still gives a quarter of the usual at most, so nothing is left to sell, not to take
  { pool: 'DS-ECO-11 :: RESOURCE CONDITION: worked out, recovers in time', vid: 6, from: '380eb0312783557f003986a31072e8bd7ea0566e8e4d343f00464e683cebdf29', to: '49862d51a9d14481c57f167edbdda5869517589f43f52c4aaff41518f1e096a2', ruling: 'the order on the words of 2026-12-24: a depleted resource gives a quarter at most, and nothing to sell' },
  { pool: 'DS-ECO-11 :: RESOURCE CONDITION: worked out, recovers only with work', vid: 2, from: 'a9d5b47cb071eb6e9a144487a232d96c4ae3ce24b116ce6decc2d57883e0030f', to: '5a3ddcc70543f67f381b51c28b8ac5e4ec2e4928de1d512ef45df1109d22ddf8', ruling: 'the order on the words of 2026-12-24: a depleted resource gives a quarter at most, and nothing to sell' },
  // the owner's order on prices of 2026-12-24: "dear" states a price on no page; "late" says what the road does
  { pool: 'DS-GEN-6 :: isolated', vid: 3, from: '31a19c4ee19e9c01cfbedad992b9eae36aa68814ad61d77e70d799567cf84030', to: 'cecea35410a1d9ee4e7f6aba0cb7f2c9ab6fc89310d4a4b781e054cb2564eb25', ruling: 'the owner, 2026-12-24: the lines that state a price' },
  // R127 (the owner's word of 2026-12-23: every text pool in British spelling at its source, the -ize endings kept): 42 lines spelled anew in place
  { pool: 'DS-ECO-6 :: TIER: significant off-book activity (≥15)', vid: 6, from: '0563c1a6ffb99c921b015c1b0e01ceea5316b2495159ee7522a4bdb27b9eeb36', to: '01faaaebbb8ed36e5ebf022f0c01e94ae196e0e154afbc2ba7175f323bdf066c', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-ECO-6 :: TIER: minor shadow activity (≥3)', vid: 1, from: '0a555bdea3852b463e2d61d030253ee23c5afdb2af769e437135debe99be0998', to: 'aa9f1d210f4f65f42e3f529bd0a9ba281679be4bd0b1092f555087e393173422', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-ECO-6 :: TIER: minor shadow activity (≥3)', vid: 3, from: '959536053e639e0545cf951fcef2fd2ba66af1df55c6ba8d6c8ef93c9a187a6f', to: '3dee00db4e2eab227f7d2279070b4a2410d84f97903b2d798300cf14b9b62158', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-ECO-6 :: TIER: minor shadow activity (≥3)', vid: 4, from: 'e119523432adbcc87285b9d24d4f00a2a3c47c479b426492daf95c5cffa29964', to: '986a96f37390fc148138165ca5c5cc227dd294a031845ec9fbc3129c836eca19', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-ECO-6 :: TIER: minor shadow activity (≥3)', vid: 5, from: 'cd90248de740b94dce7fa761fe35be30fb0b4f49c0d3e088476984f2cb193e09', to: 'f5e235a149e0172471a81cee76e2ff51f0e38538805c9af6a2833b6157afec7d', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-SUP-3 :: A METROPOLIS-TIER CATALOG, COMPLETE', vid: 3, from: '4250a517c523587df8e13389c687e8bb29e5b39f319c4db4a67b6afb13325b65', to: '62cde1a13d1fc39a1539afb34f2a57499fba32ff353f899928d9c1a0319e2e31', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-1 :: terrain FAVOURABLE to the defender', vid: 2, from: 'cad2b8133bcd9f85b303c96b127100a69fb81dcbcbb21430a238a341defd5c72', to: '9ff952477bfc70eda2a2ede20814b0138cea1379774e734ae66a7aa4190fd824', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-1 :: strategic value LOW', vid: 4, from: '26028d0545a6e6f06b9462e07bec555aaa451421511e121852479f13c9cc9039', to: 'd58d5b475efb4b6ac0889d9513cad93e9ae23a2dcdcb43589e838cdefc690e69', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-2 :: Beasts & Monsters: plagued, perimeter AND organized force', vid: 2, from: '6693f30a6f94c083f3cb2f0f999b689f783f108ec1815198c67327a726739b1f', to: '3423c22f66983145ba0757278bae9aa965fdff69e6e26348d68ae1777bb494be', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-2 :: Beasts & Monsters: plagued, NO perimeter and NO force', vid: 3, from: '1d18fa11a60b0e45644b7a579bd07aef153928162c57ad0c0a38166fafe6f1e5', to: 'c2be2e6e686e8802ed462c38dce171fa8b19c1f6d7a2108b6d1f25b98b2e9f51', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-2 :: Beasts & Monsters: frontier, force without a perimeter', vid: 1, from: '50f7ea2da8a31a3b7f6a7f22bc8ae519b172fe30a67c811df43095532c95d08a', to: '214f1b976f6836830026395978d1d9e017e70e814f5b3f6b6d2703e0b77ae69a', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-2 :: Beasts & Monsters: settled, nothing organized', vid: 6, from: '29c20492c17b27f2627ee277da195eb8f9168091efdcf00bc19184441cb66329', to: '4bffcf6224c2ef5bd21e2a1f4fc0f9d42d1df644f34841bb75f1217f961031eb', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-2 :: Invasion & War: force with NO walls', vid: 2, from: 'f8962cce2b37014eb4c9179479982a0acbebcd145a711301498fd2cad9b55923', to: 'e05abe365913d3cf554f50dd42d5f42efd3806de2602d55642427bff8d9e2b30', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-4 :: structure semi-organized', vid: 4, from: '1055ba112ccc01414a90538311491ea9819e0d25e937e5044c47ea47a459b771', to: 'a2cf7940c83cacec32a7dcfa16ae2cfd057165c2212f73ffa892e22738983487', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-5 :: garrison PRESENT', vid: 1, from: 'd0ffeb9283893ff9e5a997de77f3d85fad14b334bcda6fff0b29511bcbb95284', to: 'f2e01822787cf0158732b3ce4dc1e3f5671775651a16f11a3b6880254559b665', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-5 :: militia PRESENT (no garrison)', vid: 1, from: '2989366336e876ee16147760c5c354965fa542dc6a3138ad7c53404ec4da8683', to: '0424ea44ba305c4bbd223cf33757e1d2c866f26ec70ede01db8239fad6bc62cf', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-5 :: NO organized force at all', vid: 1, from: 'fa217682b0ae4b35bfbb411639360d57881e9d0da37a835393dbad16b6d218eb', to: '06241eef35826cca4d99ec43a4bd2b795e625da7d81212333c5859a7e6641089', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-5 :: arcane defense ABSENT', vid: 1, from: 'b5332036d6e916fe8843169490189a1aa2aeb55f172f5d5fe1bd9388b16f3666', to: '0df3b64f0586c4a4a40bb64fb2191a0c7dbebb101161dee578c1feee2c498e2d', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-6 :: Economic Backing: Well-funded', vid: 1, from: 'c8f96828c462988a9fea536a90679c0fc324337252a3bebcc79d15baea4ffccb', to: '606e2d71566aecc6a43459ef7bb492da99b8771cd56eaae710e3a195fbf59016', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-6 :: Arcane Support: Present', vid: 1, from: '1a18fba6e556df02066207e57280f1f77e2a02a583f4288ac6b108653fac4475', to: 'fc19bec846169031c0d9a3df8f0b1fa0b68aa3b626e9670df87c989b4218fe68', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-6 :: Arcane Support: None', vid: 1, from: '8230846005ecfb5f7cf430cb3785687b6a473c338e8c117ea0030df71e5e1017', to: '26cae1d44d7f103803c418bb4644539ea289ea5b12fc046b88d013143c8b10fc', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-7 :: band strained', vid: 1, from: '8c4d7ab36b6ca2c42b38a91c2d13a84b3b99f2848f45a4d55bbc633c643c1b88', to: 'd4bb65ac81b2c57f8a2320b6aaa3b74bf87104af8f92e4a242f06ed1ae277b9f', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-10 :: posture COMMAND SPLIT (politically fractured)', vid: 1, from: '5e6c7bdd6e8af2fee4d9a975efc3b54842468e24385d27881c76f5a1ed6efe7a', to: 'cb5c1cefc4e7db212e9a4bc0b0f4cad162699a4760fab0bee23b59a95f3aec1d', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-10 :: posture UNDER TRIBUTE (indebted)', vid: 1, from: '94bfae47fe4031c32194ac9b40cd7b1fa8f5b1c5907b974201b142cb0ef3a443', to: '294b610d61e186cd4d33134a716e01240f405e805b91c883fcf5ecfa7453b8f4', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-DEF-10 :: posture SUCCESSION CONTESTED', vid: 1, from: '503fe6c96c0f4e8992cbb8ebeb56a6c1e854e3b24a55840cbc3c898d0fec2722', to: '12291bb08b355dc21379e616c625a10b8315df75bc57edb2ad3255e1d1d78441', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-WAR-1 :: warExhaustion: war-weary', vid: 3, from: '64366cb4d0c3132c763801979be3601ab4059b643ea913ca2905497c878c0fa7', to: '8ba6290c9a6d8816b626d885781bb35569384e1a4e03c883190613015c594e28', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-WAR-1 :: mobilization: climbing the ramp, still distant', vid: 1, from: 'a784403e75888944048e72bf54f4640938984488b07482f7fd2bf7bafa50871f', to: '4cef8658c38d330a5a9fecc746bb90dc5b430df401a1f3019db113d1098459dc', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-WAR-1 :: feasibility require_magic', vid: 2, from: 'dc2132c6103cf960fab39b5eba61630f6f94e14ac2aa4f85547213f021412e41', to: '9ff518d415dbc50b38d9d330dd891e72a4afb890c54b6b21a0b8a04dd8b6b532', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-WAR-2 :: security · honored', vid: 1, from: 'aa6ea51814773430cfaf4a0b367a6ef85efd1ebf367831f08c9ba8e2c61158b1', to: 'dc493910dbfeb6a8ecc97ca96c06ba29df8942566c625351f35b7738e4e1a240', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-WAR-5 :: posture war_preparation', vid: 2, from: 'e928134459f823fec54377c9b490ee96652529c16933535c80b8de50a33c7651', to: '59cbd235449780451171f19aa3f38f9879716c2cf4985431aa8d04497c9fc4c9', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-WAR-5 :: resistance simmering', vid: 2, from: 'd5a9b932958de976ac6018d8a38e225ec0d43e746529a3c98debe4cd6bf5c5b2', to: 'e0455918dbe0e579621aef4e3de685f1c62c427a3778399cb48e23f8075ceaa8', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-FTH-3 :: FALL: discredited', vid: 2, from: 'cfb584e9dc41ab4e9664ea1ed55b56d6b9e392dfcb13cb18382f75a369415a08', to: '3a35435610c1b4b38b421328f8bb6d9cae52bd8921cc8e1f1e42b2568ecf639f', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-FTH-3 :: PILGRIM SEASON: heavy', vid: 1, from: '1a3c6a297d229dac1af00d400e39e2378cdebb0acf925e51b314423719250eba', to: '2715d0a1d3ce9dd5080611844074e1cc1f172a7571c99a2e4d705a75fe7542b9', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-STR-1 :: POLITICALLY FRACTURED', vid: 2, from: '07d87433f649c7c193f05cd20e93b496f5fa09bdd24e53bb0ee93f642e618004', to: '6899ec641cba80a5fffd7c61fb0880b8b24c5b1fbe101b768636c37e9363e204', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-STR-1 :: BEAST & RAIDER THREAT', vid: 1, from: '13102b0a79110ed2be18a7a5e2dd4f4a90604a37d920f3fb7cbd9c8e2db92c72', to: '9d8d3ebfe049f43e12cea1edc05843eef38880de1234a851dd0cddce6647ead5', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-STR-1 :: SLAVE REVOLT', vid: 2, from: '0fd07e11fbfcbf5e5cc8722a5313e9a9a0c11df15d3bf7a24027ed5d1517bb1c', to: '3fe0f33d4de53e6ff0273fec48988402e461ec47b8681b6761c236f008fd20df', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-GEN-3 :: scores.monster: WEAK', vid: 2, from: '3e317c62541b04050f2eb7e2f39899a70e9d5a768cab2a60b56278712b20fb4e', to: 'acc571112820a330f17530c6bb0f4792bd6879b2a69524f1f1ae185e255cf15b', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-GEN-3 :: prosperity: Poverty / Impoverished', vid: 3, from: 'e60587b1f9f360ca901f01641ec33e13b54895e6bd16df9ab25d64e4a6bf967e', to: 'b774bda1163092ac08b2f3aa2ee25e8558122608fd82118f29a64e22a8be7aa9', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-GEN-6 :: tier overlay: metropolis', vid: 2, from: '6b070ccba34af4df3ab4a2c97e1b662c898db7a215e17db6303e3751c4455845', to: 'c65c6358da58ae17d4c1abf08dac2549f046a32f7752e94be3d9d7465195fd02', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-GEN-7 :: power_economic: powerful criminal faction in a prosperous settlement', vid: 2, from: '9ef76f427eedc66bb1073df68384eae126672f3131d5a05fb152dec72291c0d1', to: 'c10a1f1ddc6c565e6ab68586f1935682391ecc8f0b26383b3b5fd88711459282', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-REL-2 :: flagDriven count zero', vid: 2, from: '9de7142334ad99fa027de21de25be1c91883493c0636b2dddfddaf3ff59789f6', to: 'aeedc4569bee10cea190c5f20c7bac20877f2d68063aa03ea5ce5d0063529e43', ruling: 'R127, the owner, 2026-12-23' },
  { pool: 'DS-GEN-17 :: GARRISONED', vid: 2, from: 'cbaf147b509073657dbdc1ebd1c2fc722d5629427656a855901588e5619eb923', to: '9d46ea3d7da3dda6bf13258b5d4a9151b42fa17de04e72d0b019abc8f46b9922', ruling: 'R127, the owner, 2026-12-23' },
  // THE SECOND PASS OF THE WORDS, sheet 6 row 569 (the owner's word of 00:20 UTC on 2026-12-22): "town" was said on the
  // page of a hamlet or a city too
  { pool: 'DS-ECO-7 :: TALLIES', vid: 0, from: 'f5830bcf9c92aaf643ea653512790f7a70d1885799161ff4c2c2fdaf76bbc513', to: 'eb1b19f702cb3a2518c493d52c9ba616b8385a4c578a767b527db155316ef798', ruling: 'second pass row 569, 2026-12-22' },
  { pool: 'DS-ECO-7 :: CATALOG', vid: 0, from: '6dbd728a9ae9bf3af7e6f02b441497cf7dec4746d398a50274fae5989c9b68f7', to: '41d2f26cd626910673f1b60ef8a736349c486615daeb29ab3ea23c8cb475e18d', ruling: 'second pass row 569, 2026-12-22' },
  // POINT 128 U1 (PAGE-TRUTH; the twelfth chair's Q3 ruling of 2026-11-30: a line of the town says what happens, never who
  // arrives): DS-POW-6 GM ADVISORY v1 ended "every one of them is a thread the party can pull"; the party clause deleted in place
  { pool: 'DS-POW-6 :: GM ADVISORY: officials with criminal arrangements', vid: 1, from: 'bdb17ebfbb15137c22896937b3a3dc41a55792abcefd9c575f40e92d118a8003', to: '71fbf287256a29853ab9d31891f6e52d9bb7caa7a26e7502ed9d9ce8b12aa3e4', ruling: 'POINT128-U1, the twelfth chair, 2026-11-30' },
  // SURVEY S-B-3 (the eleventh chair's ruling of 2026-11-28, on the independent reader's fault): DS-ECO-8 COMFORTABLE v6 (S-B2's line,
  // released with no town yet) said "keeps nothing back for a bad one" beside the food line "…with some to put by against a bad
  // year" (94 of its 97 towns of C); re-worded in place to name the money: "with no money set aside for a bad one"
  { pool: 'DS-ECO-8 :: COMFORTABLE', vid: 6, from: '90226db5eb10ecf83278917fd73ad98eb798be0d3c33bd8042e4fbd49c34bb72', to: 'f631d7606f791c46373edf907e2a8ab043f45d70f14a74d18fe732167764ddbc', ruling: 'S-B-3, the eleventh chair, 2026-11-28' },
  // RULING-R (the eleventh chair, 2026-11-27), R10 (unit B2): DS-POW-6 'operation role unlicensed revenue' v2 said "The town's
  // debts" (the gambling house's debts read as the town owing, beside "money laid by"); re-worded in place so the debts are the gamblers', not the town's
  { pool: 'DS-POW-6 :: operation role unlicensed revenue', vid: 2, from: '2e380625627741894b4b92065daf750adc1313ab5bb0aa70b66bfd9b82e8fb42', to: 'df37236e7c07e23fb0146335aadc3abd8807fefa2e2043329113641b7f84b442', ruling: 'RULING-R, the eleventh chair, 2026-11-27' },
  // FR18 (1), the chair's ruling of 2026-11-18: DS-DEF-3 Unsafe v4's words (the twin of b86d8122d), corrected in place
  { pool: 'DS-DEF-3 :: Unsafe', vid: 4, from: '4bad941347dd4b9259d2aae2873bb678fd6f48a7ddf73bf3a28411dd9f6033d2', to: '214b6eabc4403e1c31abbc03fe102943eb6136d844aaa15445777c78b4aff6a3', ruling: 'FR18' },
  // LR6 (1), the chair's ruling of 2026-11-18 (after READ-LAST): DS-DEF-3 Moderate v9 (LAST-VARIETY's line) said the safety
  // profile's own sentence beside it again ("what trouble there is, everyone soon hears of"); its words corrected in place
  { pool: 'DS-DEF-3 :: Moderate', vid: 9, from: '97ee2d2bfed958aed1424ef8ae564f85f32108a781cb3ac9a0089b02d637e338', to: 'e9b1763b01cb54eb3f5380b090a6ad4d92a016d8821e61ff2a97ee1c48ac0e74', ruling: 'LR6' },
  // LR6 (2): DS-DEF-3 Unsafe v6 (LAST-VARIETY's line) repeated the safety profile's travellers' advice and the guard line's
  // "There is no watch"; its words corrected in place
  { pool: 'DS-DEF-3 :: Unsafe', vid: 6, from: '2ab8fa180378f08d13e1fa047c7d8df733c1ea70fe18f996ed526428850200ed', to: '87c78172c08ce1e0a54bb926c8ea0cdd9cb1676156ab2783767d0de5ae258e3d', ruling: 'LR6' },
  { pool: 'DS-POW-2 :: recentConflict present', vid: 1, from: 'b9c7576493170bf4b61ba47e4f30b6485372953aff2b0ed5441021b41f8c329f', to: '5f631039f93489f9a1b9bbddfe2a307bc26decd9f4097240d716e40035ea48b4', ruling: 'CHAIR-2026-11-20-17:38' },
  // POINT89-CHAIR-2026-11-22 (the chair's rulings on LINES-FOR-THE-CHAIR, point 89's own reds): five of BUILD-1's appended members corrected in
  // place: DS-GEN-13 NO-MARKET v9 and v12 to the pool's contract; DS-ECO-8 PROSPEROUS v7 no longer presumes halls and
  // defences; DS-ECO-11 worked-out v4 off the plural-resource fault; DS-ECO-12 land-cannot-give v4 a shortfall, not an absence
  { pool: 'DS-ECO-11 :: RESOURCE CONDITION: worked out, recovers in time', vid: 4, from: '199350795cb8021b65417d8b1d01b242386b3d201063c815687fa243fb6825f7', to: 'db6bf3aa7c38940bdba811c6fb1cf40d0213df93ca7f3fa4679c2ce0c01a112a', ruling: 'POINT89-CHAIR-2026-11-22' },
  { pool: 'DS-ECO-12 :: CRITICAL IMPORT: the land cannot give it', vid: 4, from: '088efe12e309b545361cd9de64179993f36e07a41c77b1865c89163deae7bf11', to: 'ded9eebe20cde9e321e795c28f2164fbc8b39d35edb621e8853319fed433bb11', ruling: 'POINT89-CHAIR-2026-11-22' },
  { pool: 'DS-ECO-8 :: PROSPEROUS', vid: 7, from: '68d8269711c72f99fab0db5311cdcbfdebef5531c3bceca53d09c74aa9687ea0', to: 'a6db5e16c25ce8870a9a1699e8801e2d473be6f487d862e3740dde2204c74397', ruling: 'POINT89-CHAIR-2026-11-22' },
  { pool: 'DS-GEN-13 :: NO-MARKET', vid: 12, from: 'aa699fd8f0ba666bb491464d98ba96f23f8b4d68a80f0e4c0084933a5108b7d6', to: '895382b92022c26a53aaabed4b71ffd26279f589338925cf7e06199fc894dd25', ruling: 'POINT89-CHAIR-2026-11-22' },
  { pool: 'DS-GEN-13 :: NO-MARKET', vid: 9, from: 'ed9b87202d6238bfa3ea617f4cd0a3021c32b99fefc78f8cdd50588b12098cf1', to: 'a45295d9e4755046ed06108e8441ccf11d43ec2b14341d85babc74403d1db582', ruling: 'POINT89-CHAIR-2026-11-22' },
  // POINT89-CHAIR-2026-11-22-V6 (the chair's ruling with v6's whole text in hand): DS-ECO-11 worked-out v6, the same plural-resource fault
  { pool: 'DS-ECO-11 :: RESOURCE CONDITION: worked out, recovers in time', vid: 6, from: 'f745a2b64d58f148a15563dcdfdf61ca42ec3a4f2817aba09771fea9930fd8cc', to: '380eb0312783557f003986a31072e8bd7ea0566e8e4d343f00464e683cebdf29', ruling: 'POINT89-CHAIR-2026-11-22-V6' },
  // CHAIR-2026-11-23-03:45 (DISAGREE, PROSE-6; the chair's GO on the builder's stops): DS-DEF-2 Economic Survival: WEAK v2 said
  // "no money to pay them" beside GEN-17 GARRISONED v2's "pays wages for its defense"; re-worded in place, on its own marks
  { pool: 'DS-DEF-2 :: Economic Survival: WEAK', vid: 2, from: 'a757b74778ece2e2f23b5f5b9fae504d37b3b40cdf4b5bc4310bf10c6645b7ba', to: 'f81f0b3a2608bf34fc5f667ba0849b091267f6d048293016d8470ea395b4cceb', ruling: 'CHAIR-2026-11-23-03:45' },
  // CHAIR-2026-11-23-03:55 (DISAGREE, PROSE-6; the chair's word on the builder's stop at addendum 1 item 4): DS-DEF-2 Economic
  // Survival: WEAK v1 said "always short of money for its defence" beside GEN-17 GARRISONED v2 (dz-town-2); re-worded in place
  { pool: 'DS-DEF-2 :: Economic Survival: WEAK', vid: 1, from: 'b782767dfd38e3998769b6c74b43f313fb795f203fe1c2b0170b11183c71170c', to: '99ffc2d6bd7fa5d6f172e071d0e25cd03085c606fe88e1d199fae6faa5da4a8e', ruling: 'CHAIR-2026-11-23-03:55' },
  // CHAIR-2026-11-23-N70 (PROSE-E, PROSE-6; the lines FINAL at 24d8edf83): GEN-13 NO-MARKET v10, cut by the site mount to
  // "goes as far as neighbours can carry it", denied trade beyond the neighbours beside ECO-10 `POSTURE: established`;
  // re-worded in place to the market institution's absence, on its own marks
  { pool: 'DS-GEN-13 :: NO-MARKET', vid: 10, from: '6ab96482b14b28a785b1d4312217d49e7a889032f42073b271e7b58fb08cf9b4', to: '907d0e57ea8f24942d9816e9ba09d625c5f9d12f59558344409956224283b715', ruling: 'CHAIR-2026-11-23-N70' },
  // CHAIR-2026-11-23-N70: DS-DEF-2 Internal Security: full legal chain v1 and v2 said every wrong is reliably dealt with,
  // beside DS-DEF-3 Unsafe's crime outrunning the watch; re-worded in place to what the court does with the cases that reach it
  { pool: 'DS-DEF-2 :: Internal Security: full legal chain (court AND prison)', vid: 1, from: '105c6bbe69c29bcfcf3b5a9bc53d499b0ffb3a87707bde88732c7be3d86ff88c', to: '1fbce63b9b973c060b7e4701cdd707ce579235121b2617b8fd2c29cd0346764e', ruling: 'CHAIR-2026-11-23-N70' },
  { pool: 'DS-DEF-2 :: Internal Security: full legal chain (court AND prison)', vid: 2, from: 'ecc6aeaf24b17c74a5184d53935cdc392f15cf5cde9c6e772458bfd3ba6f0eb3', to: '11896bafb817bbc9425a423ad544850233a40ece1476a66973e146d7fc772468', ruling: 'CHAIR-2026-11-23-N70' },
  // CHAIR-2026-11-23-N70: DS-DEF-2 CHAIN: food trades working v1 said the town "would not run short at once" beside
  // DS-ECO-9 PRESSURED v1's shortfall every season (dz-city-50); re-worded in place
  { pool: 'DS-DEF-2 :: CHAIN: food trades working', vid: 1, from: '6dc700253ac610253da5a3d683e6c8fd95439f542a6fcb9074dfc49e4bd1e839', to: 'a548e9235f68bc3ad800f5c77ceb4ffa080283322edba627695d7c80576a6cac', ruling: 'CHAIR-2026-11-23-N70' },
  // CHAIR-2026-11-23-N70: DS-DEF-2 Economic Survival: CRITICAL v1 said the town "cannot fund a response to anything" beside
  // DS-GEN-17 GARRISONED v1's people under arms (dz-village-7); re-worded in place
  { pool: 'DS-DEF-2 :: Economic Survival: CRITICAL', vid: 1, from: '241d7d7ffb3cdd7e9da1f23faf6f334094d789268e9da77cc056a7e77df95903', to: '35865f5965dd6be471f4d8172eb644b624b107c252094089643bea7322eaa192', ruling: 'CHAIR-2026-11-23-N70' },
  // WORDS-2 E9 (the tenth chair's PRERELEASE-LIST E9; the ninth chair's intake): DS-GEN-17 GARRISONED v2's tail "and the
  // money is found every season" printed on no page (the place's trim, `generalDeskRead.js :: siteClause`, cuts it), so
  // the source now says what the page prints; re-worded in place
  { pool: 'DS-GEN-17 :: GARRISONED', vid: 2, from: 'c79be9f74b113a7a991921a860891bdd50d602a2841edaa578f3deb4007266b2', to: 'cbaf147b509073657dbdc1ebd1c2fc722d5629427656a855901588e5619eb923', ruling: 'TENTH-CHAIR-E9' },
  // WORDS-2 E4, the tenth chair's RULING G3 (a): DS-ECO-1 COMBINATION C4 v6 said "There is no market at {settlement}" a third
  // time on its pages (GEN-13 NO-MARKET and the yield line already say it); re-worded in place, its closing clause kept (C4 is
  // a low rung: `economyStateProse.js :: prosperityHeaderPoolKey`, rank <= LOW_RUNG_TO, Subsistence/Struggling/Poor)
  { pool: 'DS-ECO-1 :: COMBINATION C4: a low rung on a working approach', vid: 6, from: 'e284cf5f1f6d43f5c199642c081a0f6f4ac6d78bc417b75ed3ffe9879493023e', to: 'e6244f4fc36979daaf0fc289bf29a5a0b3e006fd4150a6d00083c632d669dd35', ruling: 'TENTH-CHAIR-G3' },
  // VIABILITY-TRUE (the tenth chair's G61 (2)): DS-GEN-18 BOUGHT-IN v2 said the place buys in what it cannot make beside the
  // page's own "Needed, and not brought in" (9 of 10 prints on V's small places); its words take "some of", corrected in place
  { pool: 'DS-GEN-18 :: BOUGHT-IN', vid: 2, from: '354d370b49e159b5d19d38ee84a13b7b455b07ebdd9d399aa34d3c3a5079ffde', to: 'e463113d4cf56b027fe83e7bfafb339769612e435bec7cb0480eb38ff9e09136', ruling: 'G61' },
  // CURE-119 (the tenth chair's G72 (2)): DS-POW-5 merchant_league v2 (street, no mark) said the rulers are "the people it owes
  // money to", a debt no fact of the record holds, on any merchant-league place; its words say trade instead, corrected in place
  { pool: 'DS-POW-5 :: merchant_league', vid: 2, from: '10c498483048964bff9990379caf15de7f12d1f6ca1a4dd1a177c627c6f279a1', to: '2b8da301096da05faf441e389407f30783a9fe09b3b8c2473c1b1e097289d28c', ruling: 'G72' },
  // CURE-119 (the tenth chair's G72 (5), replacing G70's wording): DS-ECO-1 COMBINATION C4 v8 said "being easy to reach" beside
  // "the roads are dangerous"; the gate knows a working trade route, not a safe road: "being well placed for trade", in place
  { pool: 'DS-ECO-1 :: COMBINATION C4: a low rung on a working approach', vid: 8, from: 'f67d750251eee21153a3aef8117a04529bc3019fb68ffa7dfca93f772fd8421c', to: 'ac6b5ec285eeb33f75a7693a2f414f1f1d764eb01957c421487c31a10c37cc13', ruling: 'G72' },
  // FAITHCURE AR-8 (the fifteenth chair's ruling on ACCEPT B STOP 2, 2026-12-04: CURE, not a named limit): DS-FTH-4's eight
  // lines that printed one faith's words (church, pulpit, crusaders) in every culture re-worded in place to the product's own
  // culture-neutral words (the temple, the clergy, the faith, the rites), as point 127 words its culture-blind fallbacks
  { pool: 'DS-FTH-4 :: FLAG: crusaderSynthesis', vid: 1, from: 'dac7d42ed1149cee2edb4fb902fc6dcc499a6218b5cea9db4bf9cbf802313dd8', to: 'bbacb40112e0a50928c874fc6b0b0b0c303b833082975da06d308bd75fb2ae40', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  { pool: 'DS-FTH-4 :: FLAG: crusaderSynthesis', vid: 2, from: '514c8db34d435d7a2b478dada6797f9518038833aa3e819be056adbf49c81505', to: 'e7f65489b189c8329ccc9b0cf6223a3f8f52f4626ac8f05fa9dda9b93edbfd35', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  { pool: 'DS-FTH-4 :: FLAG: heresySuppression: hunted', vid: 1, from: '248f68a589794067cb3eb044429343a39175b55701503c785059f541a88833d4', to: '0660a634f443974c0102d4c8b7519899af5e94d42652a4795b432296559c2d4e', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  { pool: 'DS-FTH-4 :: FLAG: heresySuppression: hunted', vid: 2, from: '009f169bc17f7ef916fcfdf48b99e259b336bb2711a51428c48ff687f8ee125e', to: 'f9cb8e0301c8bc628bfdfb42387d723e81ca053b3a251e7b4fc719df1f7a281f', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  { pool: 'DS-FTH-4 :: FLAG: heresySuppression: preached', vid: 1, from: '3d28361f7d0de22b7b4813497596a48487d475933b3729b530f3bde923f58291', to: 'a8304ef3e8fbf8cd6e9836b68f8ef96fd901d8b1dfeacf326b5db8a9424250a1', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  { pool: 'DS-FTH-4 :: FLAG: heresySuppression: preached', vid: 2, from: '6aebfed5bea976cc0fcd596ac499f94597cbd06345b101548a05bc8e59db040f', to: '25efc0689d57b8fcc622284d8ce4c22ed66f4e5b898437cfdea35bd739062aba', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  { pool: 'DS-FTH-4 :: FLAG: religiousFraud', vid: 2, from: '9622b65942cafccbff94d123f2dac3e699634ef23b73f6f45c16957d9b610670', to: '731d4c6cd7457ca2b6f1306a7e4e74c03dead709971ffb81ba558c1dba047534', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  { pool: 'DS-FTH-4 :: FLAG: mageTheocracy', vid: 1, from: 'd11364183b4138859e5839cc38a2ba9cf2455c9f9d3ff06d738ee71e8e15cd03', to: '9d2f957cbc75434f23dd06f71e832e441d702c9021a76c2e34d8e01ae7ebe314', ruling: 'FAITHCURE-AR8, the fifteenth chair, 2026-12-04' },
  // FAITHCURE AR-8c (the fifteenth chair's ruling of 2026-12-04, 18:54 UTC: every pool of the war-and-faith document walked):
  // DS-WAR-3 v2's "no parish books" (one faith's word, in every culture) re-worded in place to "no rolls of the faithful"
  { pool: 'DS-WAR-3 :: *', vid: 2, from: 'be4dd6c0b90651ef8e29fee8f45a653efd5e5740d3ebf716ef0509359f17e5f9', to: 'c7cf5c9624f5f9a45a310af1db396b0f4c700d02c122eec2aa5d3b770bd4e8e6', ruling: 'FAITHCURE-AR8c, the fifteenth chair, 2026-12-04' },
  // SIEGE 1 (the owner's word of 02:36 UTC on 2026-12-22 and the twenty-fifth chair's ruling on it): under a siege goods are smuggled
  // in by night, so a line that said nothing comes in says that nothing comes in openly; four lines, that one word added in place
  { pool: 'DS-ECO-9 :: DEFICIT', vid: 4, from: '91a70b0594cb681b5b3e57a02058cef8bd2b788f1d71c2b3bdf3dceb5c62408f', to: 'c83e7d4dc6979f0b366efc201fd771392392d57325f139a07838f344e634f856', ruling: 'SIEGE-1, the twenty-fifth chair, 2026-12-22' },
  { pool: 'DS-GEN-7 :: stress_economic: siege against trade income', vid: 2, from: '34e9bfe65e6d0c42f69d544a1f81bbb7af0792127cb9b3a89ba3d3bf6cf7f1a5', to: '04fc59094c161ede5abcbb5d3fe44178203e42b755c56b5d07fc90b8104d6f62', ruling: 'SIEGE-1, the twenty-fifth chair, 2026-12-22' },
  { pool: 'DS-GEN-18 :: STALLED', vid: 4, from: 'dc4a4dce8f04113058d7fb8d5ed619f58fbf88d4a3cfe3d6eec075b74c2377e6', to: '662040ae0e980b72bbeb949c86b6e65fd637c7d234b34ab91b245c00c0850e6b', ruling: 'SIEGE-1, the twenty-fifth chair, 2026-12-22' },
  { pool: 'DS-GEN-18 :: BOUGHT-IN', vid: 7, from: 'd967c5f3c1c1ab45cf76b9b9c13e44db0dd22e075071d70ad674f3ee0210f839', to: 'bcce0333a5b1e35d00a7319ceb577ac3947c044560f0361ef0f0d1a70128c5dd', ruling: 'SIEGE-1, the twenty-fifth chair, 2026-12-22' },
  // ROUND 1, wealth (2026-12-25): money that is left over is called money, no line says that nothing but the road feeds the place, and the carrier is the food record's
  { pool: 'DS-ECO-1 :: COMBINATION C3: the middle rungs', vid: 1, from: 'b141d0aaa77fc8dc1dc475fb40fab0f3f2c5e02de0d27934ece4b4129923d396', to: 'b2de6f95a2e5cba235a583678dbea6969be81bd8a96be6b28402499229174e36', ruling: 'ROUND 1 wealth' },
  { pool: 'DS-ECO-1 :: COMBINATION C5: a low rung on a narrow approach', vid: 1, from: '85168aa83bbc1dfd2f785aa68d01366d180a7821066b8abb5932a4cd8121a266', to: 'dbe32b4b1041498897b7bb2b797123f3be04a815895aa2901c5c905b064297df', ruling: 'ROUND 1 wealth' },
  { pool: 'DS-ECO-9 :: HOW THE NEED IS MET: much of it brought in', vid: 2, from: '027a3362b22f2d23bf8df08c706193d03dcac6e71b98baf232740b5f2e7226a5', to: 'fbc34bbb978a5a81d5ff37bd058a15e710969500c5ee42f212c40085c8c4e802', ruling: 'ROUND 1 wealth' },
  // ROUND 2, trade 14 (2026-12-25): a line on the market says nothing of who builds: three others name the builders
  { pool: 'DS-ECO-1 :: COMBINATION C3: the middle rungs', vid: 3, from: '352e4977a32e5767dcac965c32bdf55593e8fa99717a1aa9506830e69f293cd7', to: 'e0c22adc573558916e6ba2d4068b44b2d77e6b877bbffb04ca90971610fcb569', ruling: 'ROUND 2 trade' },
  // ROUND 2, trade 9 (2026-12-25): a place that raises two parts in three of what it eats is not "a little" short
  { pool: 'DS-DEF-12 :: CAPACITY: ample', vid: 5, from: '4d2342aa2f3e05333a99c00c5146c622fa9723a1e6d6782977bc74f568643f4f', to: 'f853d92ecdcc6a07e04651ae823bec9146ab8ea4911dc9dc15d06b6f3369c5f6', ruling: 'ROUND 2 trade' },
  { pool: 'DS-DEF-12 :: CAPACITY: ample', vid: 6, from: 'c54ebc8bccc88d682f5e0109022eeefcb7e08238764ca73c194f9c9a876cf26e', to: 'd432924fc582a7f8e903053e6a3e00db590b83bb6a56934ba58def7a5a4b70e1', ruling: 'ROUND 2 trade' },
  { pool: 'DS-DEF-12 :: CAPACITY: ample', vid: 9, from: '550c2132f1a5a35a52ae010384c3d333450a5988f54cb55272c7f2b059c22dcf', to: 'e247eca50037fa7042309ac62509eb4d675b68940f20f90dff4c2f6cdfad8bd7', ruling: 'ROUND 2 trade' },
  { pool: 'DS-DEF-12 :: CAPACITY: ample', vid: 10, from: '46ffdd9cfaaa9bb02657c9db2c0a1266b1b5d3ee4e2d01e9c4966c9042b2abf4', to: 'b1036bc288aab1397fe67d2483e8d79304ddffc2d77cb2d1494623685271e613', ruling: 'ROUND 2 trade' },
  { pool: 'DS-DEF-5 :: watch PRESENT', vid: 3, from: 'b08c3b094ba0c84b58d86db1536fff2c6b91b265b7ea69e991f40a6a8cb2f786', to: '14f8ad76f58654fabb5071d27a9b7f78cac75d7a872cb24b740a707cb4199be5', ruling: 'SLIPS defence' }, // a curfew may stand
  // SLIPS (2026-12-25): the law row says that nothing is written down, and no longer who keeps order (the safety lines say that)
  { pool: 'DS-DEF-2 :: Internal Security: no legal infrastructure', vid: 1, from: '935839f362f460040aed4055f4e6e305f0c77a1628d02bec782dd6aa7cb769c2', to: 'e261706944af3eb123803952fea91dcf6d0ccb79710cbb7a592aead01847982b', ruling: 'SLIPS defence' },
  { pool: 'DS-DEF-2 :: Invasion & War: neither walls nor force', vid: 2, from: 'bbb8b0b8f927c8ebb793b2c8361889120c5a0b2864a843cadede216faa9e71a3', to: 'be4596a208627beee5b861c1e69d10e1826ed3b9974be28b008ee94895f2152f', ruling: 'SLIPS defence' }, // the row beside it says that raiders can be turned away
  // ROUND 2 (2026-12-25): the two plain lines of the posture bear a siege and an occupation alike
  { pool: 'DS-DEF-1 :: readiness WEAK', vid: 11, from: 'ca3456ce7d1116ed7d07aabec5af57101e94008fd7fa75d1f1e864e687cd5609', to: '447aed1c339f705f79579e56b3d074dc7d3a7153763d80611d93f46de9b6aa88', ruling: 'ROUND 2 force' },
  { pool: 'DS-DEF-1 :: readiness CRITICAL', vid: 5, from: '014efc80d3283d13a9df819a03d82565b7f872c426d8580ba9c8e185d6b020ee', to: '4b9046e0ecdb103540a2a3dd3be2ece30b3a89e43d0a81b2e3a07cf724f1f433', ruling: 'ROUND 2 force' },
  // ROUND 1 (2026-12-25): a gap has nobody to count at it; no lack is explained by a distance, a smallness or a luck the record does not hold
  { pool: 'DS-DEF-5 :: walls PRESENT', vid: 5, from: '05f2f6e537a676380c08df792edf44833323317ef155d6a10e58a6e6b556a154', to: '6e5a327e4975cf6fbed9c0da1251e4a706e107f256053375ca671e519a8fbae5', ruling: 'ROUND 1 defence' },
  { pool: 'DS-DEF-2 :: Invasion & War: neither walls nor force', vid: 1, from: 'e07df6f2e2c3f3f4b55d05d96ad73aba5088bf4836883463746b0db609a9b9cf', to: '502db714c0ca46bf3cbbecee5c50a1cc9010904ea7ce1a00616e88282a9430c1', ruling: 'ROUND 1 defence' },
  { pool: 'DS-DEF-2 :: Beasts & Monsters: plagued, NO perimeter and NO force', vid: 1, from: '72232438acac3b245aa3b8c84c299d43be033723319dda1bc9b4d9683ff6119d', to: '4e191e26bd575a76a1bed7eaafbbf4f1fa314863ce6f149a16da7be9ca48af8c', ruling: 'ROUND 1 defence' },
  { pool: 'DS-DEF-11 :: UNWALLED-SMALL', vid: 1, from: 'fab84ba88f78030846605f4f4e58ce7f97edf247b142a6523b138736a58f479e', to: 'f53b142a8b2ad7cf7081ae011e9f8c4ab64f1e0cf7729c204ec2cf495ad10b53', ruling: 'ROUND 1 defence' },
  // the chair's word on the owner's word of 2026-11-03: the Defence page's one reading of stored food is the Food endurance line
  { pool: 'DS-DEF-2 :: Invasion & War: walls AND professional garrison', vid: 1, from: '0354993074b09fba4b1b0c72f60cd21e038086eaf95a3cb29f46d8360fd89058', to: 'a75c75f7af22f33bd04a011c41995435df34c04ae570640108e3db740a5480fd', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades working', vid: 1, from: 'a548e9235f68bc3ad800f5c77ceb4ffa080283322edba627695d7c80576a6cac', to: 'ed1e59b297b0f7cc4929ae04d78d50b662bb77862e9375066076319999b042ad', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades working', vid: 3, from: '6586a0d59f312742380dfbd14057720ef6428f0a3a93f1e4bddfcea8b8ddd8d9', to: '6478fa24eae9ff536bb2d6d99665833e058e6fd1588cd46a55f6c86b496061f8', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades working', vid: 4, from: '3ad936f4b3cad987b4bb3aafec4654a125a299b82628c066fa28be7fc7f5e6bc', to: 'd989f598ad291408b6c8491923aad67ab3002a1eb0357a7901785fb9ffd17b5a', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades working', vid: 5, from: '7a54c93636b6f55492895cf18254e86d7b73245028cd546caa1d34f6d65619e2', to: 'e0fa3f38d5ac6a18b4167489dd2d70b4ebf43bf3898f0dd385447fc9d0724003', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades working', vid: 6, from: 'b4b81de6f865caeefd378a0241cbe968b5ade344baef4aea4232047760fe9eee', to: 'efbb3e988e7ce8811a8fa41230f72e110fa6e5476df1b5bc568a17d54996a824', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades working', vid: 7, from: '87a8eb16704eec48b34c3526f789c6c34880eb63a5d6d7809f1effd847288c30', to: 'bc612bc30e36f67826697fee3e9b53b1e2fa4581f851078c72ffc9ebbc01870b', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 1, from: 'c509ed1aae7499af857b5126659bf37b1a09bc04e25e206741647b8462d99225', to: '4e926460e3aa81865b2bd0b1937e4ed4962998fd13fe87f73cf084f30e39860a', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 2, from: 'f31c9d954d22f3c5e59dea10c80aa309cad313d811974a6733eca9d5d14a8920', to: 'f0189b1bde81110b398eb54464e2dd3a3b1565a9785325e73c1737ae454cdd1f', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 3, from: 'e7534ee781dad82068134c7dddd757fa21e655ea0019c2c56fe955e6bb341304', to: '04e7bcfc3059ab01dca7b83d997d4976e7b2797b1441d41d60d4a19119fb6876', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 4, from: '4affe5c12cd0ab63c3cbe4341130e281c461650536ce3a997358003c215c4046', to: 'abaa9288aed4b9b9573f3adf6e7ab45c70a5492473ee77100fb7e7a33eae579e', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 5, from: '2bc7f3e25a684aa9f2c2b7f9ba7e74c460c9abf5b0d04f09515ae3bc4dbc2532', to: '7fbff46f464380b5b020e01a4a2fc9f268f2e7015cd431e7da883ba87e7be913', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 6, from: 'a3228d453cfa235e3c85b8eb1588d8993fdc877228cd68098f1546050a21f1d6', to: '0e084892b4fab402ad18c30296946b5597d0d0178e53ddab011897b1b13b2beb', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 7, from: '9bba769228fcddf44d2a825c717bd3185409413c44e1ff2777eb112a2f35ee46', to: '48bbe1625af8daedeeeeca0e4cf4233cf532836f4d6e172af82200027bbeb512', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 8, from: 'ff47e8e009ce52253f4923e43eddd94ae38a9e566083aa7a47914bb91bf93726', to: '252958dbc07bb4e9ff199852c888d199b148740c555db7e499d5a70c5773fc16', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 9, from: '6c45a54f8e2c3a0d69de251d2f839fa7bc8075c1fba3e398d956c4163d1313e7', to: 'b60872b296fb006cd9974e2ad722cd1eb972ead90504c82c8531ae6bbde5a940', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 10, from: 'b22065775678400a93c468921ae92b5e53ed9729b32a71df1f4761abecde13f8', to: '1039bf5946ba7aa9888efd3e21786aa97bffedc9f298933e623d11955347d139', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 11, from: '517d3bd1f38d700d7e5096f51120191685772c226976da480021c9835225623d', to: '18e5db366a25ac4962f6ab35aaeabda87ce88c060fd2561b100ae21db4eb7cdb', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-2 :: CHAIN: food trades failing', vid: 12, from: 'b2d5a8f7c1147bf19cbeb5bac493c987dfd6f8527d993e7ab1460b33fc3baff8', to: '507fd5e5d468eb552a3e5d502d796a0987179ecec68d9f8c4b83dae57582ef77', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-8 :: override: ACTIVE SIEGE', vid: 1, from: '758adf879fca4c913086d55afbec5dc745b031da1d14e7491ac42de8d38e2836', to: '78eefe8414de7b3ecfc0300f9e76bdf0547b0c1c260d09d71defcb4d102c2cd1', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-8 :: override: ACTIVE SIEGE', vid: 3, from: 'd051f09fe968d97f8ba7e89bb0c3bc2c07a68778c7e72bb353872fbdb0c21d5e', to: '402e0b378551d0ae7718ec1497253857ac45ad565386b3f5f339d7d9950284bd', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-8 :: override: INTERNAL PRESSURE (famine)', vid: 2, from: '6e2a1173606e8a8b3bfd160aaeb9285a9d0e28b3d469d07068c7e1c0b495d4a6', to: '9989433d2e486a0d21e5ba6b127868832f690260aacb8d493443602b0c4336af', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-8 :: override: INTERNAL PRESSURE (famine)', vid: 3, from: '64af7f8fa3304a8e58231be7a7b3f393f1e899e9424c41aa5f476e5448028aab', to: 'aa1c60ddadb38020094cbb56c9002209770dea07ab94d045e5d36735545b60e2', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-8 :: override: INTERNAL PRESSURE (famine)', vid: 4, from: 'd9d0a8d8ea88624a8933967f4ac0f5ca0f7805c35a9893dde0bcbb8bbf64c233', to: '482743950fa772360c38ed668d37d2d5990eba7deecca727ad1223df1850dd66', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-8 :: override: WAR FOOTING', vid: 1, from: 'e180210cac1cabc2f76a5db5f8d1c0f753450207839262ef6765741bed1e76b9', to: '8b3f04b2e05ba44ceba79521a292a6b4c55ddeb0d21f4a303c4efadc235ffb58', ruling: 'ROUND 1 defence, no stored food' },
  { pool: 'DS-DEF-3 :: Very Safe', vid: 2, from: 'd8f64a94c67a106d36ee551c3b4742b349267a6c60ee0f2d2feb7ba1a867a333', to: 'dbe2a5b38f09bf9919d1f659b583524ce6ad9ad96183ecc42139a756ffbd57bd', ruling: 'ROUND 1 defence, a curfew' },
  { pool: 'DS-GEN-3 :: safetyProfile.safetyLabel: head word in {Secure, Controlled, Quarantined}', vid: 1, from: 'c87cbacfbf0b02312dc20a976fe23f93de8c60d258d9c50fb7fd82582c1fbcbe', to: '88b55e1bfdadcd9eda4765a3b9f0b443cb593eba28b273c6a1383289d12f0cdd', ruling: 'ROUND 1 defence, a curfew' },
  { pool: 'DS-DEF-2 :: Invasion & War: militia only', vid: 3, from: '7d33b58b20fc1708c4b2f8a7a2df5ef29e8c6a227b8a90468f6df7667ff7846a', to: 'b964fb76dd80a22b29b761f84a49f019cbb246084ef2d6830807d43085aa9369', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-DEF-4 :: structure semi-organized', vid: 2, from: 'e8a73143fc977bb28b78cbe13c1fcd3c5cafbd67dcb7ba1ef20047d64d27252d', to: 'a8c6df798609c088bbcfd49f4cf6015ccf3c36c708f6aec9073e4b96e57e88d3', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-GEN-13 :: COMMERCE: a bank', vid: 1, from: '6c0148c7dac776e0ac8490507de2b1227dfc301f20630ba966e9c705c7542559', to: 'f63b8afb33c7e55fb4f66eda0eedb5472dc47eff921dfcf3b83a9db89560bee2', ruling: 'SLIPS PLACE (2026-12-25), the slip 247: one bank or a whole quarter of them, and the line says bankers' },
  { pool: 'DS-GEN-13 :: COMMERCE: a bank', vid: 2, from: 'b42445eea6395d12eac19d20e45505303fd22c4933324d5a30cde6efe1677f93', to: '47cd2f5bf073081106073390bbabe281052e109676ff8bcc4e2bca70c0c68e06', ruling: 'SLIPS PLACE (2026-12-25), the slip 247: one bank or a whole quarter of them, and the line says bankers' },
  { pool: 'DS-GEN-13 :: COMMERCE: a bank', vid: 3, from: '945c0bda15d3b3dbab714a514582915da69ff36dd7f3b863e50e9512612298a3', to: '988bd50b3c705decb0828371f06fd7051d432675a5db80f6c233be46d0438e7e', ruling: 'SLIPS PLACE (2026-12-25), the slip 247: one bank or a whole quarter of them, and the line says bankers' },
  { pool: 'DS-GEN-13 :: COMMERCE: a bank', vid: 4, from: '916125dd51b6f27ecc440c9d2af52a018ee4df1076013bb42d49dbbc43224cf1', to: 'b7f0013c04f2ed5e1344634947028704cbfacda9b27b2e4188b062d04a9b7b35', ruling: 'SLIPS PLACE (2026-12-25), the slip 247: one bank or a whole quarter of them, and the line says bankers' },
  { pool: 'DS-GEN-14 :: FOUNDED-OLD', vid: 4, from: '6c31c76d42f9808960257581da52689fa4a180b67a95fd10fcff8f8b7ffbc28c', to: 'c4f35ce435cf81e08c52c20723550390d877be4b8ff94e2d6502472f374dfee1', ruling: 'SLIPS PLACE (2026-12-25), the slips 35 and 250: the middle is the oldest part, and a fire may have taken its houses' },
  { pool: 'DS-GEN-17 :: ADMINISTERED', vid: 2, from: 'd63a120c2cb3a468edaba24035a9441b7da346f45aadee76f0c7480d686ce466', to: '3e199fd2cd8dd55475a59f2db89e234f74cef01353dfa35b248ccc33cc5aebae', ruling: 'SLIPS PLACE (2026-12-25), the slip 247: one court or several, and the line names neither' },
  { pool: 'DS-GEN-17 :: ADMINISTERED', vid: 3, from: 'a242f875e2fca1eb8f09610830b99f271a8dc63cec594e61c93539507692d96a', to: '6704f5c81069db23e163a29c4246366bb8e4edc30881968615e0bd473ea170d2', ruling: 'SLIPS PLACE (2026-12-25), the slip 247: one court or several, and the line names neither' },
  { pool: 'DS-GEN-17 :: GREAT HOUSE: cathedral', vid: 1, from: 'bd615ce5e29b80c6ab3bab366b07983360f30907f9d301f4c3f25427d0d70bf3', to: '8a4bc17a007478c7b4652d97752b7394c556c891190b95707125fbd02a9b4400', ruling: 'SLIPS PLACE (2026-12-25), the slip 248: the great house prints as a temple' },
  { pool: 'DS-GEN-17 :: GREAT HOUSE: cathedral', vid: 2, from: '50dcfcc3b914ebdb5092f215435a411732b00130f5384633f489e9b8373abf20', to: '69ce143d3ec4b13ec9f1f256dd25e2ab0eb42c2a35254a56dd032082666b1209', ruling: 'SLIPS PLACE (2026-12-25), the slip 248: the great house prints as a temple' },
  { pool: 'DS-GEN-17 :: GREAT HOUSE: cathedral', vid: 3, from: '617c63e6a7e69b59896ff2c5b9a9d5c53137a3fd3de7822f26eb937f7c262da2', to: '155684963871915f183df78351b060eb9dc8921b03813f1b28d0e462d442c5fb', ruling: 'SLIPS PLACE (2026-12-25), the slip 248: the great house prints as a temple' },
  { pool: 'DS-GEN-17 :: GREAT HOUSE: cathedral', vid: 4, from: '33dd69a42fa0e35995c994a58cd1d31d2f34973f0eb27c5f699561ea76afb60b', to: '68ea6f4b94b1c0ccfc7a5a6f078888377f89587c115f73daab71b314d8ae6099', ruling: 'SLIPS PLACE (2026-12-25), the slip 248: the great house prints as a temple' },
  { pool: 'DS-DEF-2 :: Invasion & War: walls with citizen militia', vid: 1, from: 'b8a123e790d8d4c5372bd8d2aa3cf52a5f034dae543a7e15284fe374a39f3555', to: '0a1d41b2c6dfe07ad0a3db110031418aca8a777772af71a2ae2f7172c92e5a5d', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-DEF-2 :: Invasion & War: walls with citizen militia', vid: 3, from: '8215f67ade5fd653890eeeac1c143e46efa891592351f3af4ea3b35f9a49cdda', to: '92d62a65c8f3c6a148235378613f325420e719fbbcd6cbf13f41df29f406aaf4', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-DEF-2 :: Invasion & War: walls with citizen militia', vid: 4, from: '1e83c56305ae3813e0bacd877fa3a16ce7f113afaca3b29e5a546c77610ea017', to: '80defc21f8502f9901e23e8db57ef872ed277504f18f7b93053ae14cafb2931c', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-DEF-2 :: Invasion & War: walls with NO force', vid: 6, from: '404eb6a2b46ec3ba95e6ce5d6c656f0cedda755dd024482e22a40b329c63781f', to: 'c5d587498cdfcb7337f433557828643457336e32eabb98520fff31932f43c270', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-DEF-8 :: override: UNDER OCCUPATION', vid: 1, from: '4d09f4cc403264d2e8f9f2d5b018fffde777781d8f7619f5c39b8bd25a163a0f', to: '56ce345cb1cacd50b04d3c360080b7c7a969f3eafadaaae15cffe7556215acec', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-WAR-1 :: occupation.pays false (the occupation is a net drain on the holder)', vid: 3, from: 'af77efc8e613e75b09c8048e4af7c5c868265a890e140eb861f90698d427eda2', to: '722220f73cc1b085aace9cc81f7babd12b9da9b4a3b6804dc94aa5b6ff93980c', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-WAR-2 :: territorial · strained', vid: 1, from: 'bed9b8571f03878158dec55bea1ad627559a921ca30f1162bc61357678407579', to: '63e8bd1da0d2f841e8f4ee99d87757cb354fc856c2ac55175e155718a9a1e2e5', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-WAR-2 :: territorial · strained', vid: 4, from: '7738859ccf2df7c15d7b4eb21356e4b5497fbda0b6d4a9aedba0d29e0fa0c37d', to: '494886fc16286fb9c46ab27d0847178e47f223745a1d56e4306858ec40b397bf', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-WAR-2 :: territorial · defaulted', vid: 1, from: 'fbc5212fd7a50ebc139c7b9496b7229cc3a6735c4fa347be05685e319342a7ae', to: 'c4d210a756ab537c277a93003f21544efc70a0bac1dbcf714bb741f99119131f', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-GEN-7 :: power_stress: occupation against stated stability', vid: 4, from: '9f1e0d9fe81478f3aa21a5822770e8f809b4a0815638e5ea2e281a977fc691f2', to: '4cd4d13bfa77402ceebd3deb3d34ef113d798118c2375a7b4ffbe069a0d615ba', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-GEN-11 :: the MARGINAL arm: neither verdict returned', vid: 3, from: '8d83a048b42bb2e661f24ff90f31e11008845feba61ef31d367f321564764039', to: '6f5e01166a58dd56669840617df80b0cceca18604be09c64902060a8cb3f6afd', ruling: 'SLIPS PLACE (2026-12-25), the slips on the words of a size: the line is said of a hamlet as of a town' },
  { pool: 'DS-ECO-9 :: FOOD SOURCES: one source', vid: 3, from: '647a5c0e7d828cca92b9b7ab2dd6861e8afe6306ad0328e4faddaa5ec5bdb7a0', to: 'ccc41be6b6b484537566c6f82a6263319b29748ead56743db77be657bd07bc67', ruling: 'SLIPS ECONOMY, the chair, 2026-12-25' },
  { pool: "DS-ECO-11 :: STRATEGIC VALUE: the generator's assessment, framed", vid: 1, from: 'f3ab63598dc0468627d22fcdb646d2fd5ff74e7f2377454cdf21d5350fb92010', to: '688b00f1f7e0d57adb7e30959c75c9dc21a0170da4248d622c1d1e41ce83dc79', ruling: 'SLIPS ECONOMY, the chair, 2026-12-25' },
  { pool: "DS-ECO-11 :: STRATEGIC VALUE: the generator's assessment, framed", vid: 4, from: '8df47ee1721592b131f665c011640e5d2a7ab9318184d1b4c668d202f33dc72d', to: '56f219964edf77899896786d8b28890925967b984d290373b88401dc9eac82a8', ruling: 'SLIPS ECONOMY, the chair, 2026-12-25' },
  { pool: 'DS-ECO-11 :: EXPLOITATION: partiallyExploited', vid: 1, from: 'e50fd0005365fb8321d51730a9430ae1a78d5551befbf59d436436e41049fef3', to: '1baaf61fe64a2cd81257cbf6ae304e6e57ba51718ec68861a65a63ca9641f6eb', ruling: 'SLIPS ECONOMY, the chair, 2026-12-25' },
  { pool: 'DS-ECO-11 :: EXPLOITATION: partiallyExploited', vid: 2, from: 'a5b540c4e36dea97d6ff91aac8128f8f776da1a6fc20d6be687e3be8874461a3', to: '5eb24c331adb9797b9e8f0d3f79819c20f2706bae72f029a7a9d3ae818a4291d', ruling: 'SLIPS ECONOMY, the chair, 2026-12-25' },
  { pool: 'DS-ECO-11 :: EXPLOITATION: partiallyExploited, nothing exported', vid: 1, from: '601db961035973a121ebc1f32c4cdca407caabd357796aac4abbd2875a08f0a4', to: 'e677c1413d5aa2e695395bd0c3f565ce96260c94d14355c255b14c2878ed09d6', ruling: 'SLIPS ECONOMY, the chair, 2026-12-25' },
  { pool: 'DS-GEN-18 :: BOUGHT-IN', vid: 5, from: 'cb676bfc1cb35cff8183fd09855ded54a76c12be037de0ca184a60db03f5651f', to: '3c443c4c6cddb9906f1f872a5ec3c6389d7076ad98e27126e9998d9cd9df0301', ruling: 'SLIPS ECONOMY, the chair, 2026-12-25' },
  { pool: 'DS-GEN-13 :: MARKET-OPEN', vid: 5, from: '57c9112f05ef7844626baf2ce0275a2aa35aa714eb8d1af0f05b9207e5843e6d', to: '06dc688e235125f16e4b7a0bb16b0e22138aecb899a1b3b70f4cedab14413f3a', ruling: 'R1 ECONOMY 13, the chair, 2026-12-25: a market under a siege may not be held' },
  { pool: 'DS-GEN-13 :: COMMERCE: a market, no guild', vid: 5, from: '25f59a14c5fd57561498db034a8171a8bc5cbeb66aaac0cd94d674d0522f8018', to: '64594affea4937b78b58e2a6712deed83c610bf2c24a8a41cb6a2ee38e845d32', ruling: 'SLIPS POWER, 2026-12-25: "the guilds are a power" stood where no guild does; the power is of those who make and sell' },
  { pool: 'DS-DEF-11 :: WALLED-STRAINED', vid: 1, from: '05072f7324598eccc3674ca6fd86422ce489018cb3a0c093704b8a90365c348a', to: 'e504ac338aac93a4451c30c8b9223ca30e057375e6eb8ac3da821a787896f651', ruling: 'R1 CRISIS (2026-12-25), the chair: the pool is chosen where the upkeep is short, so no line of it says that the works are kept in repair' },
  { pool: 'DS-DEF-11 :: WALLED-STRAINED', vid: 2, from: 'd57c5eb30d1ebfc7f1a91f9e43fae82aee52e9b00eb01651f797313c1d8f813d', to: '996605ac2ee4864fa171d706a709f32316280caf0c2557a58ecb6cc66a81bfdf', ruling: 'R1 CRISIS (2026-12-25), the chair: the pool is chosen where the upkeep is short, so no line of it says that the works are kept in repair' },
  { pool: 'DS-DEF-11 :: WALLED-STRAINED', vid: 5, from: '9c38b90c2b43ed26cdba05b463fabaaef1553d1701d575e2b6ffb0a677905f15', to: 'f12ffbdfaac18591c5d85e8ece97baec27be5fe62d97ff11f1f853f0da98de91', ruling: 'R1 CRISIS (2026-12-25), the chair: the pool is chosen where the upkeep is short, so no line of it says that the works are kept in repair' },
  { pool: 'DS-DEF-11 :: WALLED-STRAINED', vid: 6, from: 'be98ca4107c929b84ffc8be424be6f41d14a3e7f11eacd66df1202cf92b4a7df', to: '8db8aea8f688fe63a92fc2783d3d657536645204afaf68d9b09f4f770896e7f6', ruling: 'R1 CRISIS (2026-12-25), the chair: the pool is chosen where the upkeep is short, so no line of it says that the works are kept in repair' },
  { pool: 'DS-DEF-11 :: WALLED-STRAINED', vid: 7, from: 'cee646a1e0dc968bbd49d645f652496d969430ac9ac054bf61723b1265813ae6', to: 'fc5e601fd1ffe6fde63564d903b87a4fbc3c680d92a9b70635657c32bc3803c1', ruling: 'R1 CRISIS (2026-12-25), the chair: the pool is chosen where the upkeep is short, so no line of it says that the works are kept in repair' },
  { pool: 'DS-DEF-11 :: WALLED-STRAINED', vid: 8, from: 'eb90e00d08979e500d4bf0eae84bc7d53391db8786d74ab3cccf69b30758764b', to: 'ec74846ebba4fff9ea52f6c3df30d3e26f7f2132fc345e7c7de936f6864f8562', ruling: 'R1 CRISIS (2026-12-25), the chair: the pool is chosen where the upkeep is short, so no line of it says that the works are kept in repair' },
  { pool: "DS-DEF-5 :: ARCANE: wizard's tower", vid: 2, from: '47c3c3596966d3bb6e6e7cba4715d6afc65f59f6b7ea053ace32f7c688b243f3', to: 'd26f096430fc63d9ec6e8b2d2936f3ecc98c9c49b747267ff86f5a5c1e8b230f', ruling: 'ROUND 1 magic (2026-12-25): one person at one house is one caster' },
  { pool: 'DS-DEF-5 :: ARCANE: practitioners', vid: 1, from: '096c38fcf6472bf6930cfffe0c2ba8bbf1c09a2855254d8522f42282e29ceaaf', to: 'ae704a33a88b6353bf534bcdcca47de75f594f5d4c61fa8898c8058e45107834', ruling: 'ROUND 1 magic (2026-12-25): one person at one house is one caster' },
  { pool: 'DS-DEF-5 :: ARCANE: practitioners', vid: 2, from: '0bf086c2ddcbcd801e0fae72004088d83b5d2b42dbcb67590d384eca2990d137', to: 'e961b05da25fe7905bf3c34f24027873ecc3f576c2687fa8e0ce4d9a79aa16a2', ruling: 'ROUND 1 magic (2026-12-25): one person at one house is one caster' },
  { pool: 'DS-GEN-17 :: LETTERED', vid: 1, from: '4cc9d5a263929b9d00deaaef34f29e6e04595b6f66e46d2aaccaedb72b3460f7', to: 'a1a3b34c7d5d27ba059ff00b4b58b0d18b248fa1565259a3b5d48f639fe65ee1', ruling: 'ROUND 1 magic (2026-12-25): one person at one house is one caster' },
  { pool: 'DS-ECO-6 :: FLAG: arcaneBlackMarket', vid: 3, from: '5cfef90695b2f0bcbe2f12d40344f0b8bf826c2d1075213de6b99883955a756e', to: '3c1056e6532e1ecc8db41dfdae7b3e82cf95ec5f869db14c096731b3877e1c5e', ruling: 'ROUND 1 magic (2026-12-25): one person at one house is one caster' },
  { pool: 'DS-ECO-3 :: SHORTAGE × trade-dependent', vid: 2, from: '87812d6132b3e03647c2616b62110918f1fb41a8a5c012414ca36eb5a525e26c', to: '085f75d2c3ed6b93b9a0b62ad38140089391a61667bd7df3c2293594362e81f7', ruling: 'SLIPS PLACE (2026-12-25), the past that claims a standing thing, and one place that keeps to one side' },
  { pool: 'DS-WAR-1 :: statusLabel: On campaign', vid: 4, from: '8a396410baa49eacb84b9c29f555c21df364815f6a25b8974aef378b9d31a207', to: 'e715e6f5a6d231e22d4d15819b5eac14cd8e937b977f6bf71421521dc975c2d7', ruling: 'SLIPS PLACE (2026-12-25), the past that claims a standing thing, and one place that keeps to one side' },
  { pool: 'DS-GEN-1 :: guild_conflict', vid: 5, from: '443fb66c144cacd7b7a823d34bf22941641ba1116ff81febb53309c1e8cba394', to: 'd647a2d4b9c3180b0e905d5924c1035985fab0c1852be69e2ec6aeb7541be9be', ruling: 'SLIPS PLACE (2026-12-25), the past that claims a standing thing, and one place that keeps to one side' },
  { pool: 'DS-GEN-3 :: safetyProfile.safetyLabel: head word in {Secure, Controlled, Quarantined}', vid: 3, from: '326e30dd0654177590f9b9de0c9c3b3497ffd0784523dba7c4a1665509decc58', to: 'cbd5192fb3150ab199366bef0af5f36282293e1c088efde014e0bd26715cce8f', ruling: 'SLIPS PLACE (2026-12-25), the past that claims a standing thing, and one place that keeps to one side' },
  { pool: 'DS-GEN-3 :: foodSecurity.label: Secure', vid: 3, from: '0047feaaf96081d59d6935f691aa1978f3ee0b05f23432ec7d1305166ca408b9', to: '9922b6f3dea49c1f1d4a51bf6d53d6bd38408d8e7c8305a353e5fadb0f7accee', ruling: 'SLIPS PLACE (2026-12-25), the past that claims a standing thing, and one place that keeps to one side' },
  { pool: 'DS-GEN-9 :: event type: religious', vid: 4, from: 'd23e285f9e9eb9612bfd9f164a50189080efbace3ae47e93f532ab883d97bb75', to: '08add621c51d4d49871b9c599c5b99a3e640ba3a3a4f02f2af72b55906bfc598', ruling: 'SLIPS PLACE (2026-12-25), the past that claims a standing thing, and one place that keeps to one side' },
  { pool: 'DS-GEN-9 :: event type: magical', vid: 2, from: 'ccf67e4c66acca607b7d113324beff91949d5af75384f385fd766e03431e6e6b', to: 'c60270589fcbde61a889e89a50e06a62e1e3f40a3a668f4ce6c3e613b0abbfd1', ruling: 'SLIPS PLACE (2026-12-25), the past that claims a standing thing, and one place that keeps to one side' },
  { pool: 'DS-DEF-9 :: magicDependency true', vid: 1, from: 'a1c7348d6bedc38bf01c02de54b849abde88c54a48c9a6a25717afb964ed239a', to: 'b5652a004ecad53b50f1b0400c3dd52bc579d8190c9151f76ac3c133c6b72cf9', ruling: 'SLIPS PLACE (2026-12-25), round 1 of the place: the monastery whoever lives there, and help that may come from elsewhere' },
  { pool: 'DS-DEF-9 :: magicDependency true', vid: 2, from: '6e90a5306074381c8473c304ac6b2e9cf55d932dedbb707e1db5eb018a8d96d1', to: 'a00ef6bc548b4f1a5370a2f519a8f2d2e4b9ada5b6600d4401d1e28ab4157f65', ruling: 'SLIPS PLACE (2026-12-25), round 1 of the place: the monastery whoever lives there, and help that may come from elsewhere' },
  { pool: 'DS-DEF-9 :: magicDependency true', vid: 3, from: '10d6ed683f7767be37c5f85619aa39a880d9b63f8c6e7d2899ff904ff76ea418', to: 'c46fe0d813f939b33cb4026adfcd071025899785257e7abde2abd12bbc414263', ruling: 'SLIPS PLACE (2026-12-25), round 1 of the place: the monastery whoever lives there, and help that may come from elsewhere' },
  { pool: 'DS-GEN-17 :: GREAT HOUSE: monastery', vid: 2, from: 'af30febb25006fb246cee188a046363742c36d80a356a5ac07bc007811e27a50', to: 'c0c26559976150e0122d881db30047b40fc5ad6d72a99bef0f668ed873b0385b', ruling: 'SLIPS PLACE (2026-12-25), round 1 of the place: the monastery whoever lives there, and help that may come from elsewhere' },
  { pool: 'DS-GEN-17 :: GREAT HOUSE: monastery', vid: 3, from: '99e6da369c37d54a771a379c4bfcb2df0e5f4e746fe456df07a70190d32aa7d5', to: '40f7ca6af76fda145db1f90c3f8e3bee5230877bafdbc00fdfabff73fc86713a', ruling: 'SLIPS PLACE (2026-12-25), round 1 of the place: the monastery whoever lives there, and help that may come from elsewhere' },
  { pool: 'DS-GEN-17 :: GREAT HOUSE: monastery', vid: 4, from: '6e6b90d1eb064aa356dfb09954c27a131960455c0c4f5039c909ee48fd6e95ec', to: '0dc22993e6fe0c3b60cffb0e744d003ac47f5b9085854eab05b9a2d75a83d6e8', ruling: 'SLIPS PLACE (2026-12-25), round 1 of the place: the monastery whoever lives there, and help that may come from elsewhere' },
  { pool: 'DS-ECO-12 :: CRITICAL IMPORT: a house needs what the land lacks', vid: 8, from: '47efc7ccef142381d4b8a4ee2e6539736c476d5d465208304a9a58567aaee319', to: 'f5c7f49ad6767e695eba6e9a9de26f5ceccf92bc450a6c365b717f5242c49fb3', ruling: 'R3 LANDS (2026-12-26), class 20: a good in the plural beside a verb in the singular' },
]);

async function readNumberingBaseline() {
  /** @type {Map<string, Array<{vid: number, text: string}>>} */
  const byPool = new Map();
  for (const desk of DESKS) {
    const leafPath = path.join(STATE_OUT_DIR, `${desk.file}.generated.js`);
    let leaf;
    try {
      leaf = (await import(url.pathToFileURL(leafPath).href))[desk.constant];
    } catch (e) {
      throw new Error(`the numbering guard (FR7): ${path.relative(ROOT, leafPath)} cannot be read as the`
        + ` baseline (${e.message}); restore it from the commit before projecting.`, { cause: e });
    }
    if (!leaf || typeof leaf !== 'object') {
      throw new Error(`the numbering guard (FR7): ${path.relative(ROOT, leafPath)} exports no ${desk.constant}.`);
    }
    for (const [blockId, block] of Object.entries(leaf)) {
      for (const [key, variants] of Object.entries(block.pools || {})) {
        byPool.set(`${blockId} :: ${key}`, variants.map((v) => ({ vid: v.vid, text: v.text })));
      }
    }
  }
  return byPool;
}

/**
 * @param {string} label `${block} :: ${pool}`
 * @param {ReadonlyArray<{vid: number, text: string}>} before the baseline's rows
 * @param {ReadonlyArray<{vid: number, text: string}>} after this run's rows
 * @returns {string[]} the refusals, one a line
 */
function numberingRefusals(label, before, after) {
  /** @param {ReadonlyArray<{vid: number, text: string}>} rows */
  const index = (rows) => {
    const textOf = new Map(rows.map((r) => [r.vid, r.text]));
    /** @type {Map<string, number[]>} */
    const vidsOfText = new Map();
    for (const r of rows) vidsOfText.set(r.text, [...(vidsOfText.get(r.text) || []), r.vid]);
    return { textOf, vidsOfText };
  };
  const was = index(before);
  const now = index(after);
  const quote = (t) => `"${t.length > 72 ? `${t.slice(0, 69)}...` : t}"`;
  const out = [];
  for (const { vid, text } of before) {
    if (now.textOf.get(vid) === text) continue;
    if (!now.textOf.has(vid)) out.push(`${label}: DROPPED: v${vid} ${quote(text)} stood at the baseline and is gone`);
    for (const moved of (now.vidsOfText.get(text) || []).filter((v) => !(was.vidsOfText.get(text) || []).includes(v))) {
      out.push(`${label}: RENUMBERED: the text ${quote(text)} stood at v${vid} at the baseline and would take v${moved}`);
    }
  }
  for (const { vid, text } of after) {
    const old = was.textOf.get(vid);
    if (old === undefined || old === text) continue;
    const stoodAt = (was.vidsOfText.get(text) || []).filter((v) => v !== vid);
    const oldStandsAt = (now.vidsOfText.get(old) || []).filter((v) => v !== vid);
    if (stoodAt.length || oldStandsAt.length) {
      out.push(`${label}: RE-USED: v${vid} named ${quote(old)} at the baseline and would name ${quote(text)}`
        + (stoodAt.length ? `, the baseline's v${stoodAt.join(', v')}` : '')
        + (oldStandsAt.length ? `; its own text would stand at v${oldStandsAt.join(', v')}` : ''));
      continue;
    }
    const from = sha256(old);
    const to = sha256(text);
    const rows = WORD_CORRECTIONS.filter((r) => r.pool === label && r.vid === vid);
    if (!rows.some((r) => r.from === from && r.to === to && r.ruling)) {
      // Say what is true (FR18 (3)): no row at all, or a row whose hashes or ruling do not answer these words.
      const why = rows.length === 0
        ? 'with no row of WORD_CORRECTIONS'
        : `and its row of WORD_CORRECTIONS does not answer them (${rows.map((r) => [
          r.from !== from ? 'the row\'s old-text hash is not the baseline\'s words' : '',
          r.to !== to ? 'the row\'s new-text hash does not match the new words' : '',
          r.ruling ? '' : 'the row names no ruling',
        ].filter(Boolean).join(', ')).join('; ')})`;
      out.push(`${label}: REWORDED: v${vid} would change its words in place, from ${quote(old)} to ${quote(text)},`
        + ` ${why}; the row these words need: { pool: '${label}', vid: ${vid}, from: '${from}', to: '${to}', ruling: <the ruling> }`);
    }
  }
  return out;
}

{
  // The annex parsed once more, here, so the guard answers before the census interlock and every other refusal
  // (the projection's own parse below is the one it emits from; the two read the same bytes).
  const stateBlocks = parseAnnex(stateSrc, STATE_HEADER, 'DOSSIER_STATE', { regionEnd: CONNECTIVES_HEADING_RE, closedMarks: true });
  const baseline = await readNumberingBaseline();
  /** @type {Map<string, Array<{vid: number, text: string}>>} */
  const projected = new Map();
  for (const b of stateBlocks) {
    for (const p of b.pools) projected.set(`${b.id} :: ${p.key}`, p.variants.map((v) => ({ vid: v.index, text: v.text })));
  }
  const refusals = [];
  for (const [label, before] of baseline) {
    const after = projected.get(label);
    if (!after) {
      refusals.push(`${label}: DROPPED: the pool stood at the baseline (v${before.map((r) => r.vid).join(', v')}) and is gone`);
      continue;
    }
    refusals.push(...numberingRefusals(label, before, after));
  }
  if (refusals.length) {
    throw new Error(`the numbering guard (FR7) refuses ${refusals.length} move(s) against the baseline (the state`
      + ' leaves as committed), compared by text:\n  ' + refusals.join('\n  ')
      + '\n  A new line takes the NEXT number; nothing is renumbered, no number is re-used or dropped, and words'
      + ' change in place only through their row of WORD_CORRECTIONS (§2.6; the shift register\'s `vids` row).');
  }
}

/**
 * ⭐⭐ THE SHA INTERLOCK (ARCH §3.5, §12 row 4). The census records the sha256 of every file it
 * was taken over; if one has moved since, the census's reading of what a pool tests is a
 * reading of a composer that no longer exists, and a `poolMeta` projected from it would be a
 * confident wrong answer. So the projection REFUSES TO RUN rather than emit one.
 *
 * ⛔ FAIL-CLOSED ON ABSENCE TOO: a missing or empty census is not "no metadata", it is a
 * projection that cannot know what it is claiming.
 * @returns {Promise<object>}
 */
async function readCensus() {
  const raw = await readFile(CENSUS_JSON, 'utf8').catch(() => null);
  if (raw === null) {
    throw new Error(`${path.relative(ROOT, CENSUS_JSON)} is missing. The RENDER half of poolMeta`
      + ' is projected from it; run `node scripts/wiring-census.mjs` first.');
  }
  const census = JSON.parse(raw);
  const stamped = Object.keys(census.stamp?.files || {});
  const bytes = new Map(await Promise.all(
    stamped.map(async (rel) => [rel, await readFile(path.join(ROOT, rel), 'utf8')]),
  ));
  assertCensusCurrent(census, (rel) => bytes.get(rel), sha256);
  return census;
}

const census = await readCensus();

/** `${block} :: ${pool}` -> the census row, for the projection's own reads. */
const CENSUS_ROWS = new Map(census.rows.map((r) => [`${r.block} :: ${r.pool}`, r]));

/**
 * What the census says about one pool. `tests` is the FUNCTION-WIDE field set (every field the
 * key function evaluates) and `reads` is the SELECTING BRANCH's, which is the grain SITTING
 * §O.1 ruled and the grain `readsCount` reports.
 * @param {string} block @param {string} pool
 */
function censusOf(block, pool) {
  const row = CENSUS_ROWS.get(`${block} :: ${pool}`);
  if (!row) return null;
  return {
    tests: row.fieldsRead || [],
    reads: row.reads || [],
    status: row.status,
    objectClass: row.objectClass ?? null,
    objectClasses: row.objectClasses || [],
    sites: row.sites || [],
  };
}

/** Every typed provenance edge between two field paths, in the ORDERED direction (ARCH §5.2). */
const RELATION_EDGES = new Map();
for (const row of census.relations?.rows || []) {
  const key = `${row.a}|${row.b}`;
  RELATION_EDGES.set(key, [...(RELATION_EDGES.get(key) || []), row]);
}
/** @param {string} from @param {string} to */
function edgesFrom(from, to) {
  if (!from || !to) return [];
  return [
    ...(RELATION_EDGES.get(`${from}|${to}`) || []).filter((r) => r.direction === 'a->b'),
    ...(RELATION_EDGES.get(`${to}|${from}`) || []).filter((r) => r.direction === 'b->a'),
  ];
}

/**
 * The RATIFIED ALIASES as a lookup, read HERE rather than at the relations leaf below because
 * the SEAT LICENCE (car 4d) needs them while the blocks are being projected: an alias is what
 * turns a producer token into the desk read root it is the same fact as (SITTING §P.2-27).
 * @type {Map<string, string>}
 */
const RATIFIED_ALIASES = new Map(
  (census.ratifiedAliases?.rows || []).map((r) => [r.endpoint, r.readRoot]),
);
/** The seat tally, filled as the blocks project and printed with the other census lines. */
const SEAT_TALLY = { sentence: 0, clause: 0, reasons: /** @type {Record<string, number>} */ ({}) };

/** §7b, read before the blocks: the face refusals need the clause lists. */
const connectives = parseConnectives(stateSrc);
const CLAUSE_OPENERS = Object.values(connectives.lists)
  .flatMap((bySeat) => (bySeat.clause || []))
  .map((joint) => joint.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, ''))
  .filter(Boolean);

const stateBlocks = parseAnnex(stateSrc, STATE_HEADER, 'DOSSIER_STATE', { regionEnd: CONNECTIVES_HEADING_RE, closedMarks: true });
const causalBlocks = parseAnnex(causalSrc, CAUSAL_HEADER, 'CAUSAL_DOSSIER');

const stateDrop = assertNothingDropped(stateSrc, STATE_HEADER, stateBlocks, 'DOSSIER_STATE', { regionEnd: CONNECTIVES_HEADING_RE });
const causalDrop = assertNothingDropped(causalSrc, CAUSAL_HEADER, causalBlocks, 'CAUSAL_DOSSIER');
const stateCount = stateDrop.variants;
const causalCount = causalDrop.variants;

assertSectionVocabulary(causalSrc);
const stateTargets = assertSectionTargets(stateBlocks, 'DOSSIER_STATE');
const causalTargets = assertSectionTargets(causalBlocks, 'CAUSAL_DOSSIER');
const targetless = [...stateTargets.targetless, ...causalTargets.targetless].sort();
if (targetless.join(' ') !== [...SECTION_TARGETLESS_BLOCKS].sort().join(' ')) {
  throw new Error(
    'the set of blocks whose SECTION-TARGET names no dossier section has moved.'
    + `\n  recorded: ${[...SECTION_TARGETLESS_BLOCKS].sort().join(' ')}`
    + `\n  measured: ${targetless.join(' ') || '(none)'}`
    + '\n  A block whose target surface IS a dossier section must name it in backticks;'
    + ' one whose surface is not may join SECTION_TARGETLESS_BLOCKS deliberately.',
  );
}

const slotShapes = mergeSlotShapes([
  parseSlotShapes(stateSrc, 'RECEIPT_POOLS_DOSSIER_STATE.md §0c/§0c-2'),
  parseSlotShapes(causalSrc, 'RECEIPT_POOLS_CAUSAL_DOSSIER.md §0c'),
]);

const stateData = projectBlocks(stateBlocks, {
  meta: {
    taste: tasteMode,
    waive: (message) => tasteWaivers.push(message),
    censusOf,
    edgesFrom,
    shapeOf: (slot) => slotShapes.shapeOf(slot),
    clauseOpeners: CLAUSE_OPENERS,
    relationRows: census.relations?.rows || [],
    aliasOf: RATIFIED_ALIASES,
    tally: SEAT_TALLY,
  },
});
const causalData = projectBlocks(causalBlocks);

/**
 * THE SHAPE GATE. A slot has a NAME, a SEMANTIC gloss and — since 2026-09-02 — a declared
 * GRAMMATICAL SHAPE (§0c). The projection refuses to run when a variant names a slot no
 * register declares, so a slot can never again reach a desk implementer with its shape
 * left to guess. That guess is what shipped `ACCESS_PROSE.road = 'the road'` into eight
 * seams that already carried their own determiner.
 *
 * It runs HERE rather than in a test because a test can be skipped and a projection cannot:
 * every path to a leaf byte goes through this line.
 * @param {Record<string, object>} data
 * @returns {string[]}
 */
function slotsUsedIn(data) {
  return Object.values(data).flatMap((block) => Object.values(block.pools)
    .flat().flatMap((variant) => variant.slots));
}

const shapeGaps = assertSlotShapesTotal(
  slotShapes, [...slotsUsedIn(stateData), ...slotsUsedIn(causalData)],
);
if (shapeGaps.undeclared.length || shapeGaps.deadPrefixes.length) {
  throw new Error(
    'the slot SHAPE register is not total over the corpus.'
    + (shapeGaps.undeclared.length
      ? `\n  used but undeclared: ${shapeGaps.undeclared.map((s) => `{${s}}`).join(' ')}`
        + '\n  Add a row to §0c (or §0c-2, or the causal annex\'s §0c) with a Shape cell.'
      : '')
    + (shapeGaps.deadPrefixes.length
      ? `\n  declared but matching nothing: ${shapeGaps.deadPrefixes.join(' ')}`
        + '\n  A wildcard row that covers no live slot hides the next missing declaration.'
      : ''),
  );
}

const emitted = [];
for (const desk of DESKS) {
  const slice = {};
  for (const [id, block] of Object.entries(stateData)) {
    if (desk.prefixes.some((p) => id.startsWith(p))) slice[id] = block;
  }
  const variants = Object.values(slice)
    .reduce((n, b) => n + Object.values(b.pools).reduce((m, p) => m + p.length, 0), 0);
  if (Object.keys(slice).length === 0) throw new Error(`desk ${desk.file} matched no blocks`);
  const outPath = path.join(STATE_OUT_DIR, `${desk.file}.generated.js`);
  emitted.push({
    path: outPath,
    text: emit(
      desk.constant, slice,
      `${desk.title} — projected from docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`
      + ` (${desk.prefixes.join(' + ')}): ${Object.keys(slice).length} blocks, ${variants} variants.`,
      outPath,
    ),
    blocks: Object.keys(slice).length,
    variants,
  });
}
// Every block must land in exactly one desk, or a surface silently loses its prose.
const assigned = emitted.reduce((n, e) => n + (e.blocks || 0), 0);
if (assigned !== Object.keys(stateData).length) {
  throw new Error(`desk split covers ${assigned} of ${Object.keys(stateData).length} blocks`);
}
emitted.push({
  path: CAUSAL_OUT,
  text: emit(
    'DOSSIER_CAUSAL_PROSE', causalData,
    `Projected from docs/content/RECEIPT_POOLS_CAUSAL_DOSSIER.md —`
    + ` ${Object.keys(causalData).length} join families, ${causalCount} variants.`,
    CAUSAL_OUT,
  ),
  blocks: Object.keys(causalData).length,
  variants: causalCount,
});

// ═══════════════════════════════════════════════════════════════════════════════════
// THE THREE LEAVES ARCH §4.1 GIVES THE COMPOSER BESIDE THE KERNEL (§2.3, §12 row 4)
//
// They ship at their FLOORS. That is a measurement and not a placeholder, and the header of
// each says which floor it stands at and what is OWED, because a reader of a leaf holding an
// empty list must be able to tell "nobody has authored this yet" from "this is empty by law".
// ═══════════════════════════════════════════════════════════════════════════════════

/** @param {string} name @param {object} data @param {string[]} noteLines */
function emitLeaf(name, data, noteLines) {
  return `// GENERATED by scripts/generate-dossier-state-prose.mjs. Do not edit by hand.\n`
    + noteLines.map((l) => (l ? `// ${l}\n` : '//\n')).join('')
    + `// Regenerate with \`npm run gen:dossier-prose\`; the gate runs it with --check.\n\n`
    + `/** @type {Readonly<Record<string, object>>} */\n`
    + `export const ${name} = /* #__PURE__ */ Object.freeze(${JSON.stringify(data, null, 2)});\n`;
}

/**
 * CENSUS-1h unit 7 (R-AQ): the POSITION-KEYED declarations, parallel to each phrase list
 * (`[i]` = the tag array of joint i, or null). The draw never reads them: the composer draws by
 * the modulus over the full list, then `resolveDeclaredPosition` checks the drawn position.
 * @param {Record<string, Record<string, Array<string[]|null>>>} declarations
 */
function connectiveDeclarationsLeaf(declarations) {
  return '\n// THE POSITION-KEYED DECLARATIONS (CENSUS-1h unit 7, the chair\'s R-AQ): parallel to each list\n'
    + '// above, [i] = the atoms joint i declares (null = silence). Never a draw key.\n'
    + '/** @type {Readonly<Record<string, Readonly<Record<string, ReadonlyArray<ReadonlyArray<string>|null>>>>>} */\n'
    + `export const DOSSIER_CONNECTIVE_DECLARATIONS = /* #__PURE__ */ Object.freeze(${JSON.stringify(declarations, null, 2)});\n`;
}

const connectivePins = connectives.pins
  .map((r) => `${r.relation}.${r.seat} ${r.pin}${r.owed ? ` (floor ${r.floor}, OWED)` : ''}`)
  .join(' · ');
emitted.push({
  path: CONNECTIVES_OUT,
  text: emitLeaf('DOSSIER_CONNECTIVES', connectives.lists, [
    'THE STATE CONNECTIVES, projected from RECEIPT_POOLS_DOSSIER_STATE.md §7b.',
    'The comma and the word that join a modifier to its spine live HERE and nowhere else: never',
    'inside a variant\'s own text (T-F1). FOUR REACHABLE (relation, seat) pairs; a fifth is a',
    'projector error. The empty string IS the empty opener: adjacency, adding no claim.',
    `PINNED LENGTHS: ${connectivePins}.`,
    'A list length is a mechanism of the SHIFT REGISTER (docs/content/prose-shift-register.json):',
    'a longer list changes the modulus of every joint drawn on it, so growth is a DECLARED row.',
    'ALL FOUR STAND AT THEIR FLOORS since REWRITE car 8a-9, as PUBLIC-COPY DRAFTS signed at the',
    'walk (§13 row 27). They are DATA behind the shipped draw and move no rendered byte: no',
    'shipped pool declares `role: modifier`, so no joint of any list is drawn on any town, and',
    'growing a list from one to three re-rolls nothing because nothing was ever rolled.',
    'THE TWO THAT WERE OWED ARE STILL UNLICENSED, which is a different thing from unwritten: no',
    'engine relation row joins two fields a desk reads (car 0 F1), so `seatOf` answers',
    '`not-consequence` on all 708 pools and the composer cannot reach either list. What the',
    'floors buy is that the day a licence exists the writers are not also inventing the joinery.',
  ]) + connectiveDeclarationsLeaf(connectives.declarations),
  label: `${connectives.pins.length} (relation, seat) lists, `
    + `${connectives.pins.reduce((n, r) => n + r.pin, 0)} joints, `
    + `${connectives.pins.filter((r) => r.owed).length} OWED against their floors`,
});

const DEPARTURE_LINE_BP = census.rate?.departureReport?.lineBp ?? null;
if (DEPARTURE_LINE_BP === null) throw new Error('the census carries no departure line; the norm leaf has no ground');
const norms = {};
let departureOnes = 0;
for (const row of census.rows) {
  if (row.rateBp === null || row.rateBp === undefined) continue;
  const departure = row.rateBp < DEPARTURE_LINE_BP ? 1 : 0;
  departureOnes += departure;
  norms[`${row.block}::${row.pool}`] = { departure };
}
const normRows = Object.keys(norms).length;
emitted.push({
  path: NORMS_OUT,
  text: emitLeaf('DOSSIER_PROSE_NORMS', norms, [
    'THE DEPARTURE BIT per pool: `${blockId}::${poolKey}` -> {departure: 0|1}, read off the',
    'wiring census\'s RATE corpus and FROZEN at the pool\'s birth car (P-F4).',
    'A BIT AND NOT A RATE, deliberately: a rate re-measured by an unrelated car would re-order',
    'installed worlds without anyone intending it. The measured rate stays a REPORT in the census.',
    // ⛔ THE DENOMINATOR IS THE POOLS THE RATE CORPUS COULD MEASURE, WHICH IS THE SPINE COUNT
    // (TASTE car M-2). `census.rows.length` gained the taste's seven modifier rows, and no
    // modifier has a rate yet — its predicate lives in a candidate leaf the corpus walk does
    // not call — so "271 of 715" would report seven pools as measured-and-silent when they were
    // never measured at all. `totals.pools` is the census's own spine count.
    `MEASURED: ${normRows} of ${census.totals.pools} pools fired on the RATE corpus (768 towns,`,
    `192 cells, 4 seeds); ${departureOnes} of them read 1 at the departure line of`,
    `${DEPARTURE_LINE_BP} basis points.`,
    'A POOL WITH NO ROW IS ABSENT, NOT ZERO, and the composer reads an absent row as "not a',
    'departure": the same reading as 0, and the honest one. A pool the RATE corpus never fired',
    'has no measurable norm, so its bit is OWED rather than assumed. The remainder are those.',
  ]),
  label: `${normRows} pools with a measured bit, ${departureOnes} of them a DEPARTURE`,
});

const relations = {};
for (const row of census.relations?.rows || []) {
  const key = `${row.a}|${row.b}`;
  // The census spells the direction in ASCII; the composer's own reader spells it with the
  // arrow (composeStateProse.js `edgesFrom`), and the leaf is what that reader reads.
  const entry = {
    relation: row.relation,
    source: row.source,
    direction: row.direction === 'a->b' ? 'a→b' : 'b→a',
    ...(row.whenA ? { whenA: row.whenA } : {}),
  };
  relations[key] = [...(relations[key] || []), entry];
}
const aliasRows = (census.ratifiedAliases?.rows || [])
  .map((r) => ({ endpoint: r.endpoint, readRoot: r.readRoot, evidence: r.evidence, at: r.at }));
const aliasOf = new Map(aliasRows.map((r) => [r.endpoint, r.readRoot]));
const deskRoots = new Set(census.rows.flatMap((r) => r.reads || []).map((path_) => String(path_).split('.')[0]));
const resolves = (endpoint) => aliasOf.has(endpoint)
  || deskRoots.has(String(endpoint).split('.')[0]);
const joinable = (census.relations?.rows || []).filter((r) => resolves(r.a) && resolves(r.b)).length;
emitted.push({
  path: RELATIONS_OUT,
  text: emitLeaf('DOSSIER_RELATIONS', relations, [
    'THE RELATION TABLE: `${fieldA}|${fieldB}` -> the typed provenance edges between them, each',
    'with a DIRECTION. Projected from the engine\'s OWN tables through the wiring census',
    '(ARCH §5.2 sources (a) condition archetype -> system variable, (b) CAUSE_SIGNAL, (c) the',
    'generator\'s recorded derivations); source (d), the sitting\'s ratified axis pairs, is empty.',
    `MEASURED: ${Object.keys(relations).length} pairs over`,
    `${(census.relations?.rows || []).length} rows, every one running a->b.`,
    '',
    '⛔ THE JOIN IS EMPTY, AND THAT IS THE MEASUREMENT CAR 0 LANDED (F1, ARCH §16 item 9).',
    `With the ratified aliases applied, ${joinable} of ${(census.relations?.rows || []).length}`,
    'rows have BOTH endpoints resolving to a field a desk reads. The rows are keyed on PRODUCER',
    'tokens (`condition:plague`, `system:food_security`) and the desks read settlement paths, so',
    'no `consequence` and no `tension` joint is authorable anywhere on the shipped corpus and',
    'every joint stands at the `addition` floor. The cure is the ALIAS TABLE below.',
  ])
    + `\n/**\n`
    + ` * THE RATIFIED ALIASES (SITTING §P.2-27). The chair ratified the alias draft's\n`
    + ` * \`identifier\` rows, the same identifier standing on both sides, one of them ARCH §5.2's\n`
    + ` * own worked edge — and WITHDREW the four "would join" rows and every \`generator-write\`\n`
    + ` * citation that was a comment, a prose string, a template string or an arrow parameter.\n`
    + ` * A row here maps a relation ENDPOINT to the desk READ ROOT it is the same fact as.\n`
    + ` * @type {ReadonlyArray<{endpoint: string, readRoot: string, evidence: string, at: string}>}\n`
    + ` */\n`
    + `export const DOSSIER_RELATION_ALIASES = /* #__PURE__ */ Object.freeze(${JSON.stringify(aliasRows, null, 2)});\n`,
  label: `${Object.keys(relations).length} pairs, ${aliasRows.length} ratified aliases, `
    + `${joinable} rows joining a desk read on both endpoints`,
});

// Every bound live string landed as a reference, and none survived as a literal.
assertLiveStringsBound(emitted);

/**
 * ⭐ THE SEAT CENSUS (car 4d) — one line, over every state pool, with the reason each took.
 * "No clause can seat today" is this tally and not a sentence in a header: the day an alias
 * makes the first `consequence` authorable, this line moves and the SHIFT REGISTER's `seat`
 * row stops being a named non-mechanism.
 */
const seatLine = Object.entries(SEAT_TALLY.reasons).sort()
  .map(([reason, n]) => `${reason} ${n}`).join(' · ');
console.log(`[dossier-prose] seats: ${SEAT_TALLY.sentence} sentence / ${SEAT_TALLY.clause} clause`
  + ` over ${SEAT_TALLY.sentence + SEAT_TALLY.clause} state pools (${seatLine})`);

// ⭐⭐ EVERY WAIVER THE `--taste` FLAG TOOK, PRINTED AND COUNTED. A relaxation nobody prints is
// a relaxation nobody can audit, so the run says exactly which refusals it did not make and
// why. Without the flag this list is empty by construction: each waiver site throws first.
if (tasteWaivers.length > 0) {
  console.log(`[dossier-prose] ⛔ --taste WAIVED ${tasteWaivers.length} refusal(s) that the shipped`
    + ' build makes. The shipped projector (no --taste) refuses each of these BY NAME:');
  for (const line of tasteWaivers) console.log(`[dossier-prose]   ${line}`);
} else if (tasteMode) {
  console.log('[dossier-prose] --taste was passed and NO refusal needed waiving.');
}

if (checkOnly) {
  for (const e of emitted) {
    const have = await readFile(e.path, 'utf8').catch(() => null);
    if (have !== e.text) {
      throw new Error(`${path.relative(ROOT, e.path)} is stale; run \`npm run gen:dossier-prose\`.`);
    }
  }
  console.log(`[dossier-prose] section targets: ${stateTargets.declaring + causalTargets.declaring} blocks declare one over ${SECTION_TARGETS.length} sections; ${targetless.length} name none (${targetless.join(', ')})`);
  console.log(`[dossier-prose] verified ${Object.keys(stateData).length} state blocks / ${stateCount} variants across ${DESKS.length} desks, ${Object.keys(causalData).length} causal families / ${causalCount} variants`);
} else {
  await mkdir(STATE_OUT_DIR, { recursive: true });
  for (const e of emitted) await writeFile(e.path, e.text);
  for (const e of emitted) {
    console.log(`[dossier-prose]   ${path.relative(ROOT, e.path)} — `
      + (e.label || `${e.blocks} blocks, ${e.variants} variants`));
  }
  console.log(`[dossier-prose] section targets: ${stateTargets.declaring + causalTargets.declaring} blocks declare one over ${SECTION_TARGETS.length} sections; ${targetless.length} name none (${targetless.join(', ')})`);
  console.log(`[dossier-prose] wrote ${Object.keys(stateData).length} state blocks / ${stateCount} variants across ${DESKS.length} desks, ${Object.keys(causalData).length} causal families / ${causalCount} variants`);
}
