// OC1-form re-record, THE MEASURE (one corpus build; the libraries' own functions; the voice library's drift throw disabled
// in an untracked scratch copy only, scripts/lib/zz-news-voice-contract.mjs, deleted after). node oc1-measure.mjs <tree> <out.json>
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'; import { join } from 'node:path';
const [TREE, OUT] = process.argv.slice(2);
const L = join(TREE, 'scripts/lib');
const voiceSrc = readFileSync(join(L, 'news-voice-contract.mjs'), 'utf8');
const patched = voiceSrc.replace("if (result[key] !== expected) throw new Error(`Wizard News ${key} drifted: expected ${expected}, got ${result[key]}`);", 'void expected; // OC1 scratch: the drift throw disabled');
if (patched === voiceSrc) throw new Error('the drift throw was not found');
const ZZ = join(L, 'zz-news-voice-contract.mjs'); writeFileSync(ZZ, patched);
try {
  const { buildObservedCorpus, OBSERVED_SCALAR_FIELDS } = await import(join(L, 'observed-shape-corpus.mjs'));
  const V = await import(ZZ);
  const H = await import(join(L, 'news-headline-contract.mjs'));
  const P = await import(join(L, 'prose-family-contract.mjs'));
  const corpus = await buildObservedCorpus({ scalarFields: OBSERVED_SCALAR_FIELDS });
  const rows = corpus.scalarObservations;
  const rec = V.reconstructWizardNewsIntroductions(rows);
  const addressRows = H.deriveNewsAddressRows(rec.entries);
  const raw = H.selectPersistedHeadlineRows(rows);
  const fam = P.deriveProseFamilyContract(rows, corpus.scalarMeta);
  writeFileSync(OUT, JSON.stringify({
    voice: { corpus: { pulseRoots: rec.pulseRoots, introductions: rec.introductions, retirements: rec.retirements, finalEntries: rec.finalEntries, homes: rec.homes }, debt: V.measureNewsVoiceDebt(rec.entries),
      homesOfIntroductions: rec.entries.map((e) => `${e.fields.kind}|${e.fields.impactKind}`) },
    headline: { rows: addressRows, rowsSha256: H.addressRowsSha256(addressRows), rawLiveness: H.rawHeadlineLivenessOf(raw) },
    family: { corpus: fam.corpus, familyTotals: fam.familyTotals, totals: fam.totals, keys: Object.keys(fam), rowsSha256: P.proseFamilyRowsSha256(fam.rows) },
    scalarMeta: corpus.scalarMeta,
  }, null, 1));
  console.log('measured');
} finally { unlinkSync(ZZ); }
