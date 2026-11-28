// K3-2 PROOF: on each birth (the smallest sizes), the DM's rename of the GOVERNING power by the writer the store's action calls
// (`applyFactionRenameToSettlement(..., { storeKind: true })`, as `renameFactionImpl` passes it), then a second rename, a rename
// back, and a coup on the renamed town. Every classifier's verdict, the owner's page and the shared page, each against the born.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement } from 'TREE/src/domain/factionRename.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { rulerKindOf } from 'TREE/src/domain/facts/rulerKind.js';
import { rulingBodyOf } from 'TREE/src/domain/facts/rulingBody.js';
import { factionArchetype } from 'TREE/src/domain/factionArchetypes.js';
import { guardLineUnderTheLaw } from 'TREE/src/domain/display/guardLineUnderTheLaw.js';
import { stressPowerRowOf } from 'TREE/src/domain/people/stressPowerFaces.js';
import { settlementHookFacts } from 'TREE/src/domain/coherence/hookTruth.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const NEW = 'The Ashen Compact'; const AGAIN = 'The Quiet Hand';
const FAMILIES_LINE = 'There is no watch. The old families keep the peace, and anyone who breaks it answers to all the neighbours at once; when the families fall out among themselves, nobody keeps it.';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const served = (t) => projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null);
const verdicts = (s) => { const g = governingFactionOf(s); let hook = null; try { hook = settlementHookFacts(s)?.ruledByCouncil ?? null; } catch { hook = 'ERR'; }
  return { ruler: rulerKindOf(s), body: rulingBodyOf(s) ?? null, hook, archetype: g ? factionArchetype(g) : null, families: guardLineUnderTheLaw(FAMILIES_LINE, s) === FAMILIES_LINE,
    faces: (s.powerStructure?.factions || []).map((f) => stressPowerRowOf(s, f)?.stress ?? null), archetypes: (s.powerStructure?.factions || []).map((f) => factionArchetype(f)) }; };
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
const rename = (rec, from, to) => { const r = clone(rec); const res = applyFactionRenameToSettlement(r, from, to, { storeKind: true }); return { rec: r, changed: !!res?.changed }; };
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const g = governingFactionOf(born); const old = g ? nameOf(g) : null;
      line = { seed: row.seed, size: row.size, bornSha: sha(born), bornKinds: (born.powerStructure?.factions || []).filter((f) => f && 'kind' in f).length, old,
        government: born.powerStructure?.government ?? null };
      if (!old) { line.skip = 'no governing power'; } else {
        const vB = verdicts(born); const vSB = verdicts(served(born));
        const B = await ownerPage(stamp(born)); const SB = await sharePage(stamp(born));
        const F = rename(born, old, NEW);
        const vF = verdicts(F.rec); const vSF = verdicts(served(F.rec)); const kind = governingFactionOf(F.rec)?.kind ?? null; const kindServed = governingFactionOf(served(F.rec))?.kind ?? null;
        // the label alone moved (the fault the cure keeps off): the born record with only its government label renamed
        const vLabel = verdicts({ ...clone(born), powerStructure: { ...born.powerStructure, government: NEW } });
        const O = await ownerPage(stamp(F.rec)); const SO = await sharePage(stamp(F.rec));
        const F2 = rename(F.rec, NEW, AGAIN); const kind2 = governingFactionOf(F2.rec)?.kind ?? null;
        const K = rename(F2.rec, AGAIN, old); const kindBack = governingFactionOf(K.rec)?.kind ?? null;
        const BK = await ownerPage(stamp(K.rec));
        const { kind: _k, ...gBack } = governingFactionOf(K.rec) || {};
        const backRecord = sha({ ...K.rec, powerStructure: { ...K.rec.powerStructure, factions: K.rec.powerStructure.factions.map((f) => (f === governingFactionOf(K.rec) ? gBack : f)) } }) === sha(born);
        // a coup on the renamed town: a rival of another archetype seizes the seat
        let coup = null; const rival = (F.rec.powerStructure.factions || []).find((f) => f && f !== governingFactionOf(F.rec) && !f.hidden && factionArchetype(f) !== factionArchetype(governingFactionOf(F.rec)));
        if (rival) { const co = transferRulingPower(clone(F.rec), nameOf(rival), { cause: 'coup' }); if (!co.error) { const seat = governingFactionOf(co.settlement);
          coup = { seatHasKind: !!seat && 'kind' in seat, ruler: rulerKindOf(co.settlement), rulerByLabel: rulerKindOf({ powerStructure: { government: co.settlement.powerStructure.government } }), government: co.settlement.powerStructure.government,
            demotedKinds: (co.settlement.powerStructure.factions || []).filter((f) => f && f !== seat && 'kind' in f).length }; } else coup = { error: String(co.error) }; }
        line = { ...line, changed: F.changed, vB, vSB, vF, vSF, vF2: verdicts(F2.rec), vBack: verdicts(K.rec), vLabel, kind, kindServed, kind2, kindBack,
          kindHoldsOld: JSON.stringify(kind ?? '').includes(old), servedHoldsOld: JSON.stringify(served(F.rec)).includes(old),
          owner: diffViews(B.views, O.views), share: diffViews(SB.views, SO.views), back: diffViews(B.views, BK.views), backRecord, coup, bornViews: B.views, bornShare: SB.views };
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
