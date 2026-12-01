// READER 127 (second seat): THE DUAL-HAT CENSUS. Every card that holds an office (`cardOfficeOf`) in every born town of a
// births dir, with the seat phrase (`cardHatsOf`), its twin (the governance account's text), the Connection row
// (`seatKeeperDisplay.js :: connectionOf`), on the owner's record and on the players' card (`toPublicSafe`).
// Bundled per tree by bundle.mjs (TREE/ resolves to that tree), run by `node dualhat-run.mjs <bundle> <birthsDir> <out>`.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { cardHatsOf, cardOfficeOf, governingNameOf } from 'TREE/src/domain/people/cardPowers.js';
import { connectionOf } from 'TREE/src/domain/people/seatKeeperDisplay.js';
import { governanceAccountOf } from 'TREE/src/domain/display/governanceAccount.js';
import { rulingChainOf } from 'TREE/src/domain/dossier/powerStrata.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import * as HTF from 'TREE/src/data/holderTitleForms.js';

const safe = (f) => { try { return f(); } catch (e) { return `ERR ${String(e?.message || e).slice(0, 120)}`; } };
export async function run(dir, out) {
  await loadGenerationLawPayloads();
  const rows = [];
  let towns = 0; let cards = 0;
  for (const c of ['C', 'V']) for (const f of readdirSync(`${dir}/${c}`).filter((x) => x.endsWith('.json.gz')).sort()) {
    const key = `${c}/${f.replace(/\.json\.gz$/, '')}`;
    const rec = JSON.parse(gunzipSync(readFileSync(`${dir}/${c}/${f}`)).toString('utf8'));
    towns += 1;
    const pub = safe(() => toPublicSafe(rec));
    const pubById = new Map(((pub && pub.npcs) || []).map((n) => [n.id, n]));
    let gov = null; let govPub = null; let chain = null; let chainPub = null;
    for (const card of rec.npcs || []) {
      cards += 1;
      const office = safe(() => cardOfficeOf(card));
      if (!office) continue;
      gov ??= String(safe(() => governanceAccountOf(rec)?.text) || '');
      govPub ??= String(safe(() => governanceAccountOf(pub)?.text) || '');
      chain ??= safe(() => rulingChainOf(rec)?.npc) || null;
      chainPub ??= safe(() => rulingChainOf(pub)?.npc) || null;
      const pc = pubById.get(card.id) || null;
      const conn = safe(() => connectionOf(card, rec, true));
      const connPub = pc ? safe(() => connectionOf(pc, pub, true)) : null;
      rows.push({
        town: key, culture: rec.culturalIdentity?.key ?? rec.config?.culture ?? null, size: rec.config?.settType ?? rec.size ?? null,
        government: safe(() => governingNameOf(rec)), name: card.name, gender: card.gender ?? null,
        face: card.institution?.title ?? null, title: card.title ?? null, office,
        officeForm: typeof HTF.officeFormOf === 'function' ? safe(() => HTF.officeFormOf(office, card)) : null,
        hats: safe(() => cardHatsOf(card)), hatsPub: pc ? safe(() => cardHatsOf(pc)) : null,
        conn: conn && typeof conn === 'object' ? `${conn.name}${conn.tail}` : conn,
        connPub: connPub && typeof connPub === 'object' ? `${connPub.name}${connPub.tail}` : connPub,
        seatNpc: chain && chain.name === card.name ? chain.role : null,
        seatNpcPub: chainPub && chainPub.name === card.name ? chainPub.role : null,
        govLine: (gov.split(/(?<=[.!?])\s+/).filter((s) => s.includes(card.name)).join(' ') || null),
        govLinePub: (govPub.split(/(?<=[.!?])\s+/).filter((s) => s.includes(card.name)).join(' ') || null),
      });
    }
  }
  writeFileSync(out, JSON.stringify({ towns, cards, rows }));
  return { towns, cards, dual: rows.length };
}
