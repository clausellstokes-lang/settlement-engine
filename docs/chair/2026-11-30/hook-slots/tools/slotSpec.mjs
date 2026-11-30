/**
 * HOOK-SLOTS DESIGN (2026-11-30): THE SLOT SPEC, as a scratch transform (outside the product). One row per authored
 * template that can carry an own-fact slot TRUTHFULLY: the template's exact text, the phrase the slot replaces, the
 * fact that fills it, and the condition under which the fact exists and is the right one. Where the condition fails the
 * row answers null and the template prints SLOTLESS, as today (never invent).
 *
 * Tiers (the owner's taste is asked on B, the chair on the reference R):
 *   A  the slot names a fact OF THE HOLDER or OF THE TOWN (the town, the holder's own good, a quarter, the governing
 *      body, the holder's own power): the hook's beat is unchanged and no other person is drawn into it.
 *   B  the slot names ANOTHER PERSON of the roster by a recorded tie (their rival): true that the person is the
 *      holder's rival, but the hook's act (an offer, a theft of hands) is then the named person's.
 *
 * ctx = { town: string, npc: holder card (harness2 rec), rec: the town's rec, byId: Map(id -> card) }
 */

/** the holder's own TANGIBLE goods: outputs of an active chain whose processing houses include the holder's house */
const SERVICE = /servic|training|hire|escort|transport|clearance|trials|disputes|lodging|stabling|treatment|surgery|quarantine|brokerage|protection|killing|income|taxes|profit|performance|music|education|relay|fencing|documents|meals|drink|hunting|lending|loans|credit|banking|insurance|worship|blessing|healing|teaching|records|storage|messag|information|entertainment|gambling|betting|security|patrol|justice|governance|administration|ferry|toll|smuggl|contraband|guild-manufactured/i;
export function ownGoods(ctx) {
  const key = ctx.npc.house?.key;
  if (!key) return [];
  const out = [];
  for (const c of ctx.rec.chains) if (c.proc.includes(key)) for (const o of c.out) {
    const g = String(o).replace(/\s*\(.*\)\s*$/, '').trim();
    if (g && !SERVICE.test(g) && !out.includes(g)) out.push(g);
  }
  return out;
}
const lc = (g) => (/^[A-Z][a-z]/.test(g) ? g[0].toLowerCase() + g.slice(1) : g);
const good = (ctx) => { const g = ownGoods(ctx); return g.length ? lc(g[0]) : null; };

/** a stable small hash (the build would key the view-time pick on the record's id: pickKey.js :: pickKeyOf) */
const h32 = (s) => { let x = 2166136261; for (const ch of String(s)) { x ^= ch.codePointAt(0); x = Math.imul(x, 16777619) >>> 0; } return x; };
const quarter = (ctx) => { const q = ctx.rec.quarters.map((x) => x.n).filter(Boolean); return q.length ? q[h32(`${ctx.npc.id}::quarter`) % q.length] : null; };

/** the holder's own power, rank 1, not veiled, of a category */
const ownPower = (ctx, cat) => {
  const cats = new Map(ctx.rec.factions.map((f) => [f.f, f.c]));
  const m = ctx.npc.mem.find((x) => !x.v && x.r === 1 && (!cat || cats.get(x.p) === cat));
  return m ? m.p : null;
};
/** the governing BODY (a government power whose name names a body, not an office) */
const BODY = /\b(Council|Assembly|Senate|Moot|Board|Chamber|Bench|Magistrates|Elders|Parliament|Diet|Synod|Court)\b/;
const govBody = (ctx) => { const f = ctx.rec.factions.find((x) => x.c === 'government' && BODY.test(x.f)); return f ? f.f : null; };

/** the holder's rival by a recorded tie (type rival), the partner card; `trade`: the pair share a trade (same category) */
const rival = (ctx, trade) => {
  const id = ctx.npc.id;
  for (const t of ctx.rec.ties) {
    if (t.ty !== 'rival') continue;
    const other = t.f === id ? t.t : t.t === id ? t.f : null;
    if (!other) continue;
    const o = ctx.byId.get(other);
    if (!o?.name) continue;
    // the product's own reader, `npcData.js :: pairSharesTrade`: one house family, or one category other than 'other'
    const a = ctx.npc; const sameHouse = a.house?.kind === 'house' && o.house?.kind === 'house' && a.house.family && a.house.family === o.house.family;
    if (trade && !(sameHouse || (a.cat !== 'other' && a.cat === o.cat))) continue;
    return o.name;
  }
  return null;
};

const R = (tier, kind, pool, text, from, to, cond) => ({ tier, kind, pool, text, from, to, cond });
const T = (ctx) => ctx.town;
export const SPEC = [
  // ── TIER A · TOWN: the template already says "the settlement", "the place", "here"; the town's own name fills it. Always true.
  R('A', 'town', 'loyalty:other', 'Someone keeps paying off their small debts around the place before they can, and has left no name.', 'around the place', (c) => `around ${T(c)}`, 'always (the holder lives in the town)'),
  R('A', 'town', 'loyalty:other', 'A traveller passed through asking which nights their door is left unbarred, and was gone by morning.', 'passed through asking', (c) => `passed through ${T(c)} asking`, 'always (the row already excludes a siege or quarantine)'),
  R('A', 'town', 'loyalty:government', "They've been meeting privately with someone from outside the settlement whose identity they won't disclose.", 'outside the settlement', (c) => `outside ${T(c)}`, 'always'),
  R('A', 'town', 'loyalty:magic', 'Something in the settlement is absorbing ambient magical energy. The readings are increasing.', 'in the settlement', (c) => `in ${T(c)}`, 'always (the row already needs magic)'),
  R('A', 'town', 'loyalty:small_settlement', 'Everyone in the settlement is behaving slightly differently toward a visitor from outside. Not unfriendly, careful.', 'in the settlement', (c) => `in ${T(c)}`, 'always'),
  R('A', 'town', 'loyalty:small_settlement', 'A child has been asking questions about a person no one has heard of, insisting this person lived here recently.', 'lived here recently', (c) => `lived in ${T(c)} recently`, 'always'),
  R('A', 'town', 'loyalty:small_settlement', 'The person who settled every quarrel here has died, and two neighbours both expect to take their place.', 'every quarrel here', (c) => `every quarrel in ${T(c)}`, 'always (the row already needs a succession crisis)'),
  R('A', 'town', 'loyalty:small_settlement', 'A letter came for a neighbour who has been dead for years, and the seal on it is one nobody here knows.', 'nobody here knows', (c) => `nobody in ${T(c)} knows`, 'always'),
  R('A', 'town', 'title:the postmaster', 'A letter has arrived for someone who died here ten years ago, in a hand the family recognises.', 'died here', (c) => `died in ${T(c)}`, 'always'),
  R('A', 'town', 'title:the innkeeper', 'A guest left without paying, and left behind a list of names of people in this place.', 'in this place', (c) => `in ${T(c)}`, 'always'),
  R('A', 'town', 'title:the master furrier', 'Pelts are coming to market with marks of a trap nobody here sets.', 'nobody here sets', (c) => `nobody in ${T(c)} sets`, 'always'),
  R('A', 'town', 'title:the bath-keeper', 'Two men meet in the steam room every week and speak in a language nobody here knows.', 'nobody here knows', (c) => `nobody in ${T(c)} knows`, 'always'),
  R('A', 'town', 'title:the grove elder', 'Someone has been leaving offerings in the grove that nobody here makes.', 'nobody here makes', (c) => `nobody in ${T(c)} makes`, 'always'),
  // ── TIER A · GOOD: the holder's own tangible good (an output of an active chain the holder's house processes)
  R('A', 'good', 'loyalty:economy', 'They have promised the same order to two buyers, and both are due to collect on the same morning.', 'the same order', (c) => { const g = good(c); return g && `the same order of ${g}`; }, "the holder's house processes an active chain with a tangible output; the first such output, in the chain's authored order"),
  R('A', 'good', 'loyalty:economy', 'They sold a batch they knew was bad, and the customer it sickened is now asking who supplied it.', 'a batch they knew', (c) => { const g = good(c); return g && `a batch of ${g} they knew`; }, 'as above'),
  R('A', 'good', 'loyalty:economy', 'A buyer has paid them in advance for a whole season of goods, far above the price, and will not say what the goods are for.', 'a whole season of goods', (c) => { const g = good(c); return g && `a whole season of ${g}`; }, 'as above'),
  R('A', 'good', 'loyalty:economy', 'Someone has been selling cheaper and worse goods under their mark, and customers are blaming them.', 'cheaper and worse goods', (c) => { const g = good(c); return g && `cheaper and worse ${g}`; }, 'as above'),
  R('A', 'good', 'loyalty:economy', "A young trader has been undercutting them in ways that shouldn't be possible on their claimed capital.", 'A young trader has been undercutting them', (c) => { const g = good(c); return g && `A young trader in ${g} has been undercutting them`; }, 'as above'),
  R('A', 'good', 'loyalty:economy', 'They have evidence of price-fixing across the whole market. Publishing it helps their competition as much as their customers.', 'price-fixing across', (c) => { const g = good(c); return g && `price-fixing in ${g} across`; }, 'as above (the row already needs a market)'),
  // ── TIER A · QUARTER: "a district" names one of the town's own quarters (a view-time pick keyed on the holder's id)
  R('A', 'quarter', 'loyalty:government', "They've been quietly buying up property in a district that hasn't been announced as a development site. Yet.", 'in a district that', (c) => { const q = quarter(c); return q && `in the ${q}, which`; }, 'the town holds a quarter (the row already needs a middling population)'),
  R('A', 'quarter', 'loyalty:military', 'Three guards have gone missing in the same district on night patrol. The report filed says they deserted.', 'in the same district', (c) => { const q = quarter(c); return q && `in the ${q}`; }, 'the town holds a quarter'),
  // ── TIER A · GOVERNING BODY / OWN POWER
  R('A', 'body', 'loyalty:criminal', "Someone in the government takes their money and someone else's, and they do not know which side will be sold first.", 'Someone in the government', (c) => { const b = govBody(c); return b && `Someone on the ${b}`; }, 'the town has a government power whose name names a body (a council, an assembly), not an office'),
  R('A', 'power', 'loyalty:religious', "A donation was made to the institution under conditions the donor didn't disclose publicly. The conditions are becoming relevant.", 'to the institution', (c) => { const p = ownPower(c, 'religious'); return p && `to the ${p}`; }, "the holder sits FIRST in an unveiled religious power"),
  // ── TIER B · RIVAL: a recorded rival tie (`relationships`, type rival); a trade's beat needs the pair to share a trade
  R('B', 'rival', 'loyalty:other', 'Their apprentice has been talking to a rival, and came back with an offer to buy them out.', 'talking to a rival,', (c) => { const n = rival(c, true); return n && `talking to ${n}, their rival,`; }, 'a rival tie whose partner shares the holder\'s trade'),
  R('B', 'rival', 'loyalty:economy', "A business rival has offered them a partnership with terms so good it must be a trap. They can't find the trap.", 'A business rival has', (c) => { const n = rival(c, true); return n && `${n}, their rival, has`; }, 'as above'),
  R('B', 'rival', 'loyalty:economy', 'A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.', null, (c) => { const n = rival(c, true); return n && `Their rival ${n} has hired away their two best hands in one week, on wages ${n} cannot afford for long.`; }, 'as above'),
  R('B', 'rival', 'loyalty:economy', "Their master craftsman is talking to a rival. They haven't confronted them. They're not sure what they'd do.", 'talking to a rival.', (c) => { const n = rival(c, true); return n && `talking to their rival ${n}.`; }, 'as above (the row already needs a village or more)'),
  R('B', 'rival', 'loyalty:economy', 'Their apprentice has been offered a partnership by a rival, on condition that the apprentice brings the recipes.', 'by a rival,', (c) => { const n = rival(c, true); return n && `by their rival ${n},`; }, 'as above'),
  R('B', 'rival', 'loyalty:economy', "They have been slowly acquiring a controlling interest in a competitor through intermediaries. The competitor hasn't noticed yet.", null, (c) => { const n = rival(c, true); return n && `They have been slowly acquiring a controlling interest in their rival ${n}'s business through intermediaries. ${n} hasn't noticed yet.`; }, 'as above'),
  R('B', 'rival', 'loyalty:government', "A clerk in their office has been copying letters at night, and the copies have turned up in a rival's hands.", "in a rival's hands", (c) => { const n = rival(c, false); return n && `in their rival ${n}'s hands`; }, 'a rival tie (any trade)'),
];

/** the event hooks (history events; the town is the only fact): printed bare or after "What survives from that time says: " */
export const EVENT_SPEC = [
  R('A', 'town', 'event:external_threat', 'The threat has an agent already inside the settlement', 'inside the settlement', (c) => `inside ${T(c)}`, 'always'),
  R('A', 'town', 'event:external_threat', 'Someone has been testing how quickly the place answers an alarm, and nobody ordered a drill', 'how quickly the place answers', (c) => `how quickly ${T(c)} answers`, 'always'),
  R('A', 'town', 'event:trade_collapse', 'An old contract still obliges a distant partner to trade here, if anyone can enforce it', 'to trade here', (c) => `to trade in ${T(c)}`, 'always'),
  R('A', 'town', 'event:great_fire', 'Rebuilding uncovered something in the ashes that predates the settlement', 'predates the settlement', (c) => `predates ${T(c)}`, 'always'),
  R('A', 'town', 'event:demographic_pressure', 'The newcomers fled something, and that something has followed them here', 'followed them here', (c) => `followed them to ${T(c)}`, 'always'),
  R('A', 'town', 'event:trade_dispute', 'The partner settlement is applying pressure through a debt no one here wants to acknowledge', 'no one here wants', (c) => `no one in ${T(c)} wants`, 'always'),
];

/** apply one row; null when the fact is absent (the slotless form stands) */
export function fill(row, text, ctx) {
  const to = row.to(ctx);
  if (!to) return null;
  if (row.from === null) return to;
  const i = text.indexOf(row.from);
  if (i < 0) return null;
  return text.slice(0, i) + to + text.slice(i + row.from.length);
}

/** THE SECRETS (printed "Secret: <text>" on the owner's card; a secret is itself the hidden thing, so tier B names a
 * person only inside the holder's own secret, never on a page that shows secrets to a reader) */
export const SECRET_SPEC = [
  R('A', 'town', 'crimSecrets.any.political', "Knows the settlement's most important legal document was fraudulently created", "the settlement's", (c) => `${T(c)}'s`, 'always'),
  R('A', 'town', 'crimSecrets.any.historical', 'Knows the actual truth behind a founding event that the settlement reveres', 'that the settlement reveres', (c) => `that ${T(c)} reveres`, 'always'),
  R('A', 'town', 'crimSecrets.any.identity', 'Lives a second life under a different name in another part of the settlement or a nearby town', 'another part of the settlement', (c) => `another part of ${T(c)}`, 'always'),
  R('A', 'town', 'crimSecrets.military.military', 'Has been selling patrol routes and schedules to someone outside the settlement', 'outside the settlement', (c) => `outside ${T(c)}`, 'always'),
  R('A', 'town', 'titleSecret:the outlaw host', 'Has been selling the names of the outlaws who shelter here to the people hunting them', 'who shelter here', (c) => `who shelter in ${T(c)}`, 'always'),
  R('B', 'rival', 'titleSecret:the master weaver', "Copied a rival's pattern stitch for stitch and sold it for years as their own design", "a rival's pattern", (c) => { const n = rival(c, true); return n && `their rival ${n}'s pattern`; }, 'a rival tie sharing the trade'),
  R('B', 'rival', 'titleSecret:the chandler', "Lit the fire that burned out a rival's shop three years ago, and told everyone it was an accident with a lamp", "a rival's shop", (c) => { const n = rival(c, true); return n && `their rival ${n}'s shop`; }, 'as above'),
  R('B', 'rival', 'titleSecret:the harbour master', "Closed the harbour to a rival's ships for a week on a false report of sickness, for a fee", "a rival's ships", (c) => { const n = rival(c, false); return n && `their rival ${n}'s ships`; }, 'a rival tie'),
  R('B', 'rival', 'titleSecret:the master shipwright', 'Sells the timber meant for one ship to the yard of a rival, and delays the first ship for a season', 'the yard of a rival', (c) => { const n = rival(c, true); return n && `the yard of their rival ${n}`; }, 'a rival tie sharing the trade'),
  R('B', 'rival', 'crimSecrets.any.personal', 'Has been slowly poisoning a rival with something that looks like natural illness', 'poisoning a rival', (c) => { const n = rival(c, false); return n && `poisoning their rival ${n}`; }, 'a rival tie'),
];
