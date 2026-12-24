/**
 * tests/architecture/playerViewMount.test.js — THE PLAYER VIEW IS A PUBLIC PAGE'S, NEVER THE OWNER's (SURVEY S-E-4-c, the
 * chair's ruling of 23:15 UTC, 2026-11-28, in the place of the withdrawn S-E-4-b).
 *
 * THE RULE. `OutputContainer.jsx` derives `publicDossier = readOnly && !saveId && !past`; every dossier tab reads its audience from
 * `publicDossier` (S-A-4: "one source, the page's publicDossier", standing). That reading is sound only while NO mount passes
 * `playerView` where `publicDossier` is not also true: a page with `playerView` and an owning save would print the owner's
 * answers in a view the DM turns to the table. Today ONE mount passes it, `PublicDossierView.jsx` (`readOnly
 * playerView={!shareDm}`, no `saveId`): a public page.
 *
 * THE FORM (a source walker over src/): every `<OutputContainer …>` element that passes `playerView` (bare or with any value
 * other than the literal `{false}`) must also pass `readOnly` (bare or `{true}`) and pass NO `saveId`; and the container's
 * own derivation of `publicDossier` is pinned as written. Each arm is shown red on a planted element held in memory.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(__dirname, '../..');
const rel = (f) => relative(ROOT, f).split('\\').join('/');
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : /\.(m?js|jsx)$/.test(n) ? [p] : [];
});

/** Every `<OutputContainer …>` element of a source: its opening tag, attributes and all (JSX braces balanced). */
export function containerMounts(src) {
  const out = [];
  for (const m of src.matchAll(/<OutputContainer\b/g)) {
    let depth = 0; let k = m.index + m[0].length;
    for (; k < src.length; k++) {
      const c = src[k];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) break;
    }
    out.push(src.slice(m.index, k + 1));
  }
  return out;
}

/** The fault of one mount, or null: `playerView` passed where the page is not public. */
export function mountFault(tag) {
  const pv = /\bplayerView(?:\s*=\s*\{([^}]*)\})?(?=[\s/>])/.exec(tag);
  if (!pv || (pv[1] !== undefined && pv[1].trim() === 'false')) return null;
  const readOnly = /\breadOnly(?:\s*=\s*\{\s*true\s*\})?(?=[\s/>])/.test(tag) && !/\breadOnly\s*=\s*\{\s*(?!true\s*\})/.test(tag);
  if (!readOnly) return 'playerView without readOnly';
  if (/\bsaveId\s*=/.test(tag)) return 'playerView with a saveId';
  return null;
}

describe('S-E-4-c: a mount passes playerView only where the page is public', () => {
  it('every <OutputContainer> mount in src/ that passes playerView is readOnly with no saveId', () => {
    const faults = []; let withPlayerView = 0; let mounts = 0;
    for (const file of walk(join(ROOT, 'src'))) {
      for (const tag of containerMounts(readFileSync(file, 'utf8'))) {
        mounts++;
        if (/\bplayerView\b/.test(tag)) withPlayerView++;
        const f = mountFault(tag);
        if (f) faults.push(`${rel(file)}: ${f}: ${tag.replace(/\s+/g, ' ').slice(0, 120)}`);
      }
    }
    expect(mounts, 'the walker finds the mounts').toBeGreaterThan(1);
    expect(withPlayerView, 'NOT VACUOUS: today one mount passes playerView (PublicDossierView.jsx)').toBe(1);
    expect(faults).toEqual([]);
  });

  it('the container derives publicDossier from readOnly and the absence of a save, as written', () => {
    const src = readFileSync(join(ROOT, 'src/components/OutputContainer.jsx'), 'utf8');
    expect(src).toMatch(/const publicDossier = readOnly && !saveId && !past;/);
    // `past` is the one switch of a past page, and nothing but the part that draws one may stand it round a container
    expect(src).toMatch(/const past = usePastPage\(\);/);
    const providers = walk(join(ROOT, 'src')).filter((f) => /<PastPage\.Provider\b/.test(readFileSync(f, 'utf8'))).map(rel);
    expect(providers).toEqual(['src/components/dossier/PastDossier.jsx']);
    const mounts = containerMounts(readFileSync(join(ROOT, providers[0]), 'utf8'));
    expect(mounts).toHaveLength(1);
    expect(mounts[0], 'a past page is the maker\'s own: it is never given a reader\'s view').not.toMatch(/\bplayerView\b/);
  });

  it('RED ON A PLANT: playerView with a save, playerView without readOnly, and readOnly={false} are faults; the public mount is not', () => {
    expect(mountFault('<OutputContainer settlement={s} readOnly saveId={id} playerView />')).toBe('playerView with a saveId');
    expect(mountFault('<OutputContainer settlement={s} playerView={!shareDm} />')).toBe('playerView without readOnly');
    expect(mountFault('<OutputContainer settlement={s} readOnly={false} playerView />')).toBe('playerView without readOnly');
    expect(mountFault('<OutputContainer settlement={settlement} readOnly playerView={!shareDm} ownWords={ownWords} />')).toBeNull();
    expect(mountFault('<OutputContainer settlement={s} readOnly saveId={id} playerView={false} />')).toBeNull();
    expect(containerMounts('<a/><OutputContainer x={() => { return 1; }} playerView />')).toEqual(['<OutputContainer x={() => { return 1; }} playerView />']);
  });
});
