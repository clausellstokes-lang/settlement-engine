import { birth, ensureLaws } from 'TREE/scripts/audit/soak-review/corpus.mjs';
const GOV = /Temple Council|High Temple Council|Council of Notables/;
export async function run(from, to) { await ensureLaws(); const out = []; for (let i = from; i < to; i += 1) { const { seed, settlement } = birth(i); if (GOV.test(JSON.stringify(settlement.powerStructure || {}))) out.push(seed); } return out; }
