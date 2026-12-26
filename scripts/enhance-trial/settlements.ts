// deno-lint-ignore-file no-explicit-any
/**
 * The settlements of the trial: forged by the engine as the server carries it, and the three samples. `orcs` is the village again, with a field that
 * asks for something new; `veiled` is the town with somebody held back from its readers; `later` is the town a while after, with three things changed.
 */
import { birthConfig, generateSettlementPipeline, loadGenerationLawPayloads } from '../../supabase/functions/_shared/engineBundle.js';

const FORGED: Record<string, string> = { thorp: 'trial-thorp-1', hamlet: 'trial-hamlet-1', village: 'trial-village-1', town: 'trial-town-1', city: 'trial-city-1', metropolis: 'trial-metropolis-1' };
const SAMPLES = ['cnocby', 'mossgate', 'black-crag'];
export const NAMES = [...Object.keys(FORGED), ...SAMPLES];
/** The same settlement under another name: what is asked of it is what differs. */
const AGAIN: Record<string, string> = { orcs: 'village', veiled: 'town' };

/** What the DM wrote for three of them: lore, a wish for the tone, and a thing to stress. The others are sent without a word. */
export const FIELD: Record<string, string> = {
  town: 'My players love intrigue, so stress who owes whom. Keep it dry and a little funny. A travelling company of players, the Lantern Company, has been in town for a week and nobody will say who is paying for their beds.',
  metropolis: 'Grim and cold in tone. It is the third winter of bad harvests in my world. Bring in the Ash Choir, wandering penitents whom ordinary people feed out of fear.',
  orcs: 'An orc warband camps to the north.',
  'black-crag': 'Write it plainly, as an old soldier would tell it. Stress the walls and who guards them.',
};

export async function settlement(name: string): Promise<any> {
  if (name === 'later') return (await later()).now;
  if (AGAIN[name]) return settlement(AGAIN[name]);
  if (SAMPLES.includes(name)) return JSON.parse(await Deno.readTextFile(new URL(`../../src/data/samples/${name}.record.json`, import.meta.url)));
  await loadGenerationLawPayloads();
  return JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: name }), null, { seed: FORGED[name], customContent: {} })));
}

/** Who is held back in `veiled`: the first person of the record, whose card its maker has closed. */
export async function heldIn(name: string): Promise<{ cards: Array<{ card: string; name: string }>; texts: string[] }> {
  if (name !== 'veiled') return { cards: [], texts: [] };
  const [first] = (await settlement('town')).npcs;
  return { cards: [{ card: `npc:${first.id}`, name: first.name }], texts: [] };
}

/** The town a while after its enhancement: another power in the seat, a ware it can no longer get, a new tie between two people; and the log of it. */
export async function later(): Promise<{ then: any; now: any; changes: any[]; told: { seat: [string, string]; ware: string; tie: [string, string] } }> {
  const then = await settlement('town');
  const now = structuredClone(then);
  const nameOf = (f: any) => f.faction ?? f.name;
  const powers = now.powerStructure.factions;
  const was = powers.find((f: any) => f.isGoverning);
  const next = powers.find((f: any) => f !== was && !f.hidden);
  was.isGoverning = false; next.isGoverning = true;
  [was.power, next.power] = [Math.min(was.power, next.power), Math.max(was.power, next.power)];
  const swap = (o: any) => { for (const k of Object.keys(o ?? {})) if (o[k] === nameOf(was) && /govern|ruling|seat/i.test(k)) o[k] = nameOf(next); };
  swap(now.powerStructure); swap(now);
  const wares = now.economicState.primaryImports;
  const [gone] = wares.splice(0, 1);
  const ware = typeof gone === 'string' ? gone : gone.name ?? gone.good;
  const [a, b] = [now.npcs[0], now.npcs.at(-1)];
  now.relationships = [...(now.relationships ?? []), { npc1Id: a.id, npc2Id: b.id, npc1Name: a.name, npc2Name: b.name, type: 'rival', typeName: 'Rivals', description: `${a.name} and ${b.name} have stopped speaking.`, tension: 'Each waits for the other to leave.' }];
  const at = (d: string) => `2026-12-${d}T10:00:00Z`;
  const changes = [
    { at: at('20'), acts: [{ act: 'choose', of: 'ruler', name: nameOf(next), was: nameOf(was) }] },
    { at: at('21'), acts: [{ act: 'remove', of: 'good', name: ware, was: 'brought in' }] },
    { at: at('22'), acts: [{ act: 'add', of: 'tie', name: a.name, other: b.name }] },
  ];
  return { then, now, changes, told: { seat: [nameOf(was), nameOf(next)], ware, tie: [a.name, b.name] } };
}
