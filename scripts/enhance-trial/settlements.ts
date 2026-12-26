// deno-lint-ignore-file no-explicit-any
/** The eight settlements of the trial: five forged by the engine as the server carries it, and the three samples. */
import { birthConfig, generateSettlementPipeline, loadGenerationLawPayloads } from '../../supabase/functions/_shared/engineBundle.js';

const FORGED: Record<string, string> = { thorp: 'trial-thorp-1', village: 'trial-village-1', town: 'trial-town-1', city: 'trial-city-1', metropolis: 'trial-metropolis-1' };
const SAMPLES = ['cnocby', 'mossgate', 'black-crag'];
export const NAMES = [...Object.keys(FORGED), ...SAMPLES];

/** What the DM wrote for three of them: lore, a wish for the tone, and a thing to stress. The others are sent without a word. */
export const FIELD: Record<string, string> = {
  town: 'My players love intrigue, so stress who owes whom. Keep it dry and a little funny. A travelling company of players, the Lantern Company, has been in town for a week and nobody will say who is paying for their beds.',
  metropolis: 'Grim and cold in tone. It is the third winter of bad harvests in my world. Bring in the Ash Choir, wandering penitents whom ordinary people feed out of fear.',
  'black-crag': 'Write it plainly, as an old soldier would tell it. Stress the walls and who guards them.',
};

export async function settlement(name: string): Promise<any> {
  if (SAMPLES.includes(name)) return JSON.parse(await Deno.readTextFile(new URL(`../../src/data/samples/${name}.record.json`, import.meta.url)));
  await loadGenerationLawPayloads();
  return JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: name }), null, { seed: FORGED[name], customContent: {} })));
}
