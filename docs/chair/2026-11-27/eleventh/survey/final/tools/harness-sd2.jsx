/**
 * S-D census harness (plain node under jsdom, bundled per tree). Per plan row: the born record's hash, and the text each S-D
 * unit touches, read through the tree's own functions and components:
 *   F1  the Economics tab's food sentence (EconomicsTab rendered, the "more than it eats" sentence)
 *   F2  the Daily Life fare (deriveDailyLife, owner)            Y2c  the Daily Life recent-changes line
 *   Y2  the Defense tab (owner), whether DS-DEF-3 Safe#4 / Very Safe#5 print   Y1  the safety line, owner and reader
 * Run on the pre-S-D tree and the S-D tip; the census is their per-unit diff.
 */
import { cleanup, fireEvent, render } from '@testing-library/react';
import { createElement } from 'react';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { deriveDailyLife } from 'TREE/src/domain/dailyLife.js';
import { deriveSafetyLine } from 'TREE/src/domain/display/defenseDisplay.js';
import { EconomicsTab } from 'TREE/src/components/new/tabs/EconomicsTab.jsx';
import { DefenseTab } from 'TREE/src/components/new/tabs/DefenseTab.jsx';

const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const SAFE4 = 'and it is plain that somebody keeps it that way';
const VERY5 = 'there is little crime to write down, and neighbours settle what there is between themselves';

function textOf(el, open) {
  const { container, unmount } = render(el);
  if (open && !open.some((o) => o && container.textContent.includes(o))) {
    const heads = [...container.querySelectorAll('button, [role="button"], summary, div, span')].filter((e) => /^Criminal Architecture & Public Order/.test(e.textContent || '') && (e.textContent || '').length < 60);
    if (heads.length) fireEvent.click(heads[heads.length - 1]);
  }
  const t = container.textContent || '';
  unmount(); cleanup();
  return t;
}

export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const recordHash = sha(born);
      const s = withPublicProse(born, composePublicProse(born));
      const econ = textOf(createElement(EconomicsTab, { economicState: s.economicState, settlement: s, narrativeNote: null }));
      const food = (econ.match(/[^.]*grows [^.]*more than it eats[^.]*\./) || [null])[0];
      const dl = deriveDailyLife(s, { audience: 'owner' }).slots;
      const owned = deriveSafetyLine(s, { audience: 'owner' });
      const def = textOf(createElement(DefenseTab, { settlement: s, narrativeNote: null, publicDossier: false, playerView: false }), [owned && owned.slice(0, 40), 'Visitors feel safe', 'record of crimes']);
      const served = projectShareVeil(toPublicSafe(s), writeShareVeil(null, []));
      line = {
        seed: row.seed, recordHash, food,
        fare: dl.food_culture?.text ?? null, recent: dl.recent_changes?.text ?? null,
        safe4: def.includes(SAFE4), very5: def.includes(VERY5),
        safetyOwner: deriveSafetyLine(s, { audience: 'owner' }), safetyReader: deriveSafetyLine(served, { audience: 'reader' }),
      };
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
