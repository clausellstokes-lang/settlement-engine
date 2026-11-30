#!/usr/bin/env node
// SAMENESS-MEASURE 2's table writer (follow-ups 5, 6, 7): node render2.mjs <C.json> <V.json> <C-records.json> <V-records.json>
import { readFileSync } from 'node:fs';
const [C, V, CR, VR] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
const p = (x) => `${(100 * x).toFixed(1)}%`;
const cut = (s, n = 150) => { const t = String(s).replace(/\|/g, '/'); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const L = []; const row = (...xs) => L.push(`| ${xs.join(' | ')} |`);

L.push('## T6. (5) Reads the same: the window count UNMASKED, S only (the same 1,000 windows, seed 20261130)', '');
L.push('A repeat is an S sentence printed WORD FOR WORD (names and numbers included) by two or more of the window\'s towns.', '');
row('count', 'corpus', '0', '1', '2', '3+', 'mean', 'p10', 'median', 'p90', 'max');
row('---', '---', '---:', '---:', '---:', '---:', '---:', '---:', '---:', '---:', '---:');
for (const [sub, sl] of [['repeated', 'verbatim S sentences in 2+ towns'], ['inThreePlusTowns', '... in 3+ towns']]) for (const [X, nm] of [[C, 'C'], [V, 'V']]) { const d = X.verbatim[sub]; row(sl, nm, p(d.buckets.zero), p(d.buckets.one), p(d.buckets.two), p(d.buckets.threePlus), d.mean, d.p10, d.median, d.p90, d.max); }
L.push('', `Distinct verbatim sentences that repeat in some window: C ${C.verbatim.distinctRepeatedSentences}, V ${V.verbatim.distinctRepeatedSentences}.`, '');
L.push('By family (the share of all verbatim window repeats):', '');
row('family', 'C', 'V'); row('---', '---:', '---:');
for (const f of [...new Set([...Object.keys(C.verbatim.byFamily), ...Object.keys(V.verbatim.byFamily)])]) row(f, p(C.verbatim.byFamily[f] ?? 0), p(V.verbatim.byFamily[f] ?? 0));
L.push('', '### The 20 most frequent verbatim S sentences (windows where it repeats; towns printing it)', '');
row('#', 'C: windows', 'C: towns', 'C: family', 'C: sentence', 'V: windows', 'V: towns', 'V: family', 'V: sentence');
row('---:', '---:', '---:', '---', '---', '---:', '---:', '---', '---');
for (let i = 0; i < 20; i++) { const a = C.verbatim.top20[i]; const b = V.verbatim.top20[i]; row(i + 1, p(a.windowShare), p(a.townShare), a.fams, cut(a.sent, 110), p(b.windowShare), p(b.townShare), b.fams, cut(b.sent, 110)); }
L.push('');

L.push('## T7. (6) Within a town: where the S repeats come from', '');
L.push('### (a) On the page (the T1 reading: S only, the Overview\'s echoes set aside)', '');
L.push(`Towns with a repeat: C ${C.withinFamilies.townsWithRepeat} (${p(C.withinFamilies.share)}), V ${V.withinFamilies.townsWithRepeat} (${p(V.withinFamilies.share)}). Of these, word for word: C ${p(C.withinFamilies.exactSameWords.share)}, V ${p(V.withinFamilies.exactSameWords.share)} of all towns, every one from the overview-desc family.`, '');
row('family', 'C: towns (of all)', 'C: of repeating towns', 'C: of repeats', 'V: towns (of all)', 'V: of repeating towns', 'V: of repeats');
row('---', '---:', '---:', '---:', '---:', '---:', '---:');
for (const f of [...new Set([...Object.keys(C.withinFamilies.byFamilyTowns), ...Object.keys(V.withinFamilies.byFamilyTowns)])]) {
  const a = C.withinFamilies.byFamilyTowns[f]; const b = V.withinFamilies.byFamilyTowns[f];
  row(f, a ? p(a.ofAllTowns) : '0', a ? p(a.ofRepeatingTowns) : '0', p(C.withinFamilies.byFamilyInstances[f] ?? 0), b ? p(b.ofAllTowns) : '0', b ? p(b.ofRepeatingTowns) : '0', p(V.withinFamilies.byFamilyInstances[f] ?? 0));
}
L.push('', '### (b) On the record (record-harness.jsx: two people of one town holding the same line; the page walk cannot see a line two cards print on one tab)', '');
row('field', 'C: word for word', 'C: masked', 'C: city / metro word for word', 'C: city / metro masked', 'V: word for word', 'V: masked', 'V: city / metro word for word', 'V: city / metro masked');
row('---', '---:', '---:', '---:', '---:', '---:', '---:', '---:', '---:');
for (const f of ['hook', 'secret', 'goal', 'dealing']) { const a = CR.fields[f]; const b = VR.fields[f]; row(f, p(a.verbatimShare), p(a.maskedShare), `${p(a.bySize.city.verbatim)} / ${p(a.bySize.metropolis.verbatim)}`, `${p(a.bySize.city.masked)} / ${p(a.bySize.metropolis.masked)}`, p(b.verbatimShare), p(b.maskedShare), `${p(b.bySize.city.verbatim)} / ${p(b.bySize.metropolis.verbatim)}`, `${p(b.bySize.city.masked)} / ${p(b.bySize.metropolis.masked)}`); }
L.push('', 'The commonest repeats on the record:', '');
for (const [X, nm] of [[CR, 'C'], [VR, 'V']]) {
  L.push(`- ${nm} goal (masked): ${X.fields.goal.topMasked.slice(0, 3).map((x) => `"${x.tpl}" (${x.towns} towns)`).join('; ')}`);
  L.push(`- ${nm} dealing (word for word): ${X.fields.dealing.topVerbatim.slice(0, 3).map((x) => `"${x.text}" (${x.towns} towns)`).join('; ')}`);
}
L.push('');

L.push('## T8. (7) Slotless signature templates (S templates with no ⟨T⟩ ⟨N⟩ ⟨I⟩ ⟨P⟩ ⟨G⟩ slot)', '');
row('measure', 'C', 'V'); row('---', '---:', '---:');
row('S templates (distinct, corpus)', C.slotless.sTemplates, V.slotless.sTemplates);
row('... slotless', `${C.slotless.slotlessTemplates} (${p(C.slotless.slotlessTemplateShare)})`, `${V.slotless.slotlessTemplates} (${p(V.slotless.slotlessTemplateShare)})`);
row('S printings (every S sentence of every town)', C.slotless.sPrintings, V.slotless.sPrintings);
row('... by slotless templates', `${C.slotless.slotlessPrintings} (**${p(C.slotless.slotlessPrintingShare)}**)`, `${V.slotless.slotlessPrintings} (**${p(V.slotless.slotlessPrintingShare)}**)`);
row('verbatim window repeats (T6)', C.slotless.verbatimRepeats, V.slotless.verbatimRepeats);
row('... by slotless templates', `${C.slotless.verbatimRepeatsSlotless} (**${p(C.slotless.slotlessShareOfVerbatimRepeats)}**)`, `${V.slotless.verbatimRepeatsSlotless} (**${p(V.slotless.slotlessShareOfVerbatimRepeats)}**)`);
L.push('', 'Slotless printings by family:', '');
row('family', 'C', 'V'); row('---', '---:', '---:');
for (const f of [...new Set([...Object.keys(C.slotless.slotlessPrintingsByFamily), ...Object.keys(V.slotless.slotlessPrintingsByFamily)])]) row(f, p(C.slotless.slotlessPrintingsByFamily[f] ?? 0), p(V.slotless.slotlessPrintingsByFamily[f] ?? 0));
L.push('');
console.log(L.join('\n'));
