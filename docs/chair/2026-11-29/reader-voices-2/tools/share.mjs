// node share.mjs <share bundle> : on C and V (my saved owner's records):
//  1. the plan of the SERVED record (player share, DM share; unmarked, and marked with the default veil) for five reader audiences;
//  2. the Government houses a veil may hide whole (isHideable on each);
//  3. where a table version prints for the owner: what the seat card would read and print if the served record were planned as
//     an owner (no surface does), as served, and with its Government houses removed (what a hide would serve).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE] = process.argv.slice(2);
const E = await import(BUNDLE);
const AT = new Set(['Round the table, we talk it through until all agree.', 'Agreeing takes a long evening, but it saves a quarrel later.', "We don't always agree, but we never say so outside.", 'We argue, then we decide.', 'Too many meetings, not enough sleep.']);
const AUD = ['reader', 'player', 'public', undefined, ''];
const seatOf = (plan) => plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state));
console.log('groupings a veil may hide:', Object.keys(E.GROUPING_REMOVERS).join(', '));
for (const corpus of ['C', 'V']) {
  const seeds = JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
  const res = { towns: 0, servedPlans: 0, servedQuotes: 0, govHouses: 0, govHideable: 0, ownerTable: 0 };
  for (const seed of seeds) {
    const town = JSON.parse(gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8'));
    res.towns += 1;
    const marked = { [E.VEIL_OVERRIDE_KEY]: { deltas: [] } };
    const served = {
      'player share, unmarked': E.projectShareVeil(E.toPublicSafe(town, { full: false, memberOverrides: null }), null),
      'DM share, unmarked': E.projectShareVeil(E.toPublicSafe(town, { full: true, memberOverrides: null }), null),
      'player share, default veil': E.projectShareVeil(E.toPublicSafe(town, { full: false, memberOverrides: marked }), marked),
      'DM share, default veil': E.projectShareVeil(E.toPublicSafe(town, { full: true, memberOverrides: marked }), marked),
    };
    for (const pub of Object.values(served)) for (const a of AUD) { res.servedPlans += 1; res.servedQuotes += E.voicePlanOf(pub, { audience: a }).quotes.size; }
    const govs = (town.institutions || []).filter((i) => i && i.category === 'Government');
    res.govHouses += govs.length;
    for (const g of govs) if (E.isHideable(`card:institution:${E.CARD_KINDS.institution.idOf(g)}`, town)) res.govHideable += 1;
    const own = E.voicePlanOf(town, { audience: 'owner' }); const seat = seatOf(own); const q = seat && own.quotes.get(`power:${seat.id}`);
    if (!q || !AT.has(q.text)) continue;
    res.ownerTable += 1;
    console.log(`${corpus} ${seed} ${town.name}: THE OWNER's page: governments ${JSON.stringify(seat.governments)}: "${q.text}" — ${q.speaker.name}`);
    for (const [name, pub] of Object.entries(served)) {
      const p = E.voicePlanOf(pub, { audience: 'owner' }); const st = seatOf(p); const pq = st && p.quotes.get(`power:${st.id}`);
      const houses = (pub.institutions || []).filter((i) => i && i.category === 'Government').map((i) => i.name);
      console.log(`     IF PLANNED AS AN OWNER on the ${name}: Government houses served ${JSON.stringify(houses)}; governments ${JSON.stringify(st?.governments)}; seat quote ${pq ? `"${pq.text}"` : '(none)'}; plan quotes ${p.quotes.size}`);
    }
    const stripped = { ...served['player share, unmarked'], institutions: (served['player share, unmarked'].institutions || []).filter((i) => !(i && i.category === 'Government')) };
    const p = E.voicePlanOf(stripped, { audience: 'owner' }); const st = seatOf(p); const pq = st && p.quotes.get(`power:${st.id}`);
    console.log(`     IF PLANNED AS AN OWNER on the served record WITHOUT its Government houses: governments ${JSON.stringify(st?.governments)}; seat quote ${pq ? `"${pq.text}"` : '(none)'}`);
  }
  console.log(corpus, JSON.stringify(res));
}
process.exit(0);
