/**
 * round1People.js: WHAT A PERSON'S CARD SAYS BESIDE WHAT ELSE THE SETTLEMENT HOLDS OF THEM (round 1, the list of people): a secret beside
 * the post and the temper, years beside a late coming, an origin beside a name or a seat, a title beside the size of the place, a hook
 * beside the work, a power's sentence beside its members. By lists of its own, so that nothing here leans on the code it watches.
 */
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { cardHonorificOf } from '../../src/domain/people/cardDoor.js';
import { hookNamesOf } from '../../src/domain/dossier/hookNames.js';
import { townPrinted } from '../../src/domain/display/townPrinted.js';
import { rootsLineOf } from '../../src/domain/voices/roots.js';

const UPRIGHT = new Set(['incorruptible', 'principled', 'fair-minded', 'equitable', 'conscientious', 'dependable']);
const WRONG_DONE = /false weights|under weight|at full price|watered the milk|Waters the ale|Sells word of|Sold the details of|feeding secrets to outsiders|hand over authority|Opens letters for people|pensions of veterans|food meant for the inmates|the fee is the hall's|as seasoned|as costly|feeds the children less/;
const YEARS_IN_PLACE = /false weights in the shop for years|done so for years|every spring so no one|sold it for years|for years past the indenture|watered the milk for years|bay of their own stock last winter|from every flock each year|^For years their bookkeeper|performed for years|every day for years|paid for years to keep quiet|oldest customers|old master's heir|ruined last year/;
const COMMAND = /garrison commander|watch commander|watch captain|watch sergeant|castellan|militia captain|company captain|blade captain|warden/;
const GREAT = new Set(['Jarl', 'Rājā', 'Rānī', 'Emir', 'Emira', 'Tlatoani', 'Daimyō']);
const titleOf = (c) => String(c?.institution?.title || c?.title || '');

const OPEN_RIVAL = /new trader keeps undercutting|business rival has offered|rival has matched their prices|rival has hired away|family they put out of business|prices are fixed across the whole market|competitor has not noticed|rival they ruined/;
const TAKEN = /baker|butcher|fish|brew|alewife|maltster|vintner|inn|tavern|waystation|apothecary|healer|dairy|miller|grain|salt|beekeeper/;
/** Round 2, met again: who holds what a crisis made scarce, a bad batch, and the ways into a place. @param {Record<string, any>} record @returns {Array<{ slip: string, of: string }>} */
export function round2PeopleSlips(record) {
  const s = printRecordOf(record, { audience: 'owner' });
  /** @type {Array<{ slip: string, of: string }>} */ const out = [];
  /** @type {string[]} */ const ways = [];
  for (const c of s.npcs) {
    const title = titleOf(c); const hook = String((c.plotHooks || [])[0] || '');
    if (OPEN_RIVAL.test(hook) && (title === 'the grain factor' || (c.memberships || []).some((m) => m.rank === 1 && /Grain Holders|Quarantine|Occupiers/.test(m.power)))) out.push({ slip: 'an open rival of one who holds what is scarce', of: `${c.name}, ${title}: ${hook}` });
    if (/fell sick from a batch/.test(hook) && !TAKEN.test(title)) out.push({ slip: 'a bad batch of one who sells none', of: `${c.name}, ${title}: ${hook}` });
    ways.push(...((rootsLineOf(s, c) || '').match(/by (?:road|sea|the river)/g) || []));
  }
  const road = ['road', 'crossroads', 'mountain_pass'].includes(s.config?.tradeRouteAccess);
  if (road && ways.length > 11 && !ways.includes('by road')) out.push({ slip: 'nobody came by the road, where roads meet', of: `${s.config.tradeRouteAccess}, ${s.config.terrainType}: ${ways.length} cards ${ways[0]}` });
  if (!road && ways.includes('by road') && (/^(?:riverside|coastal)$/.test(String(s.config?.terrainType)) || ['port', 'river'].includes(s.config?.tradeRouteAccess))) out.push({ slip: 'one who came by a road that is not there', of: `${s.config.tradeRouteAccess}, ${s.config.terrainType}` });
  return out;
}

/** @param {Record<string, any>} record a birth, or a stored settlement @returns {Array<{ slip: string, of: string }>} */
export function round1PeopleSlips(record) {
  const s = printRecordOf(record, { audience: 'owner' });
  /** @type {Array<{ slip: string, of: string }>} */ const out = [];
  const find = (slip, of) => out.push({ slip, of });
  const powers = s.powerStructure?.factions || [];
  const category = new Map(powers.map((f) => [f.faction, f.category]));
  const small = ['thorp', 'hamlet', 'village'].includes(s.tier);
  const named = hookNamesOf(s);
  const byName = new Map(s.npcs.map((c) => [String(c.name), c]));
  for (const c of s.npcs) {
    const title = titleOf(c); const roots = rootsLineOf(s, c) || ''; const secret = String(c.secret?.what || ''); const hook = String((c.plotHooks || [])[0] || '');
    const came = /\b(?:came|come|Arrived|Moved|Left|Followed|posted|Sent|brought them|Had trouble|Brought)\b/i.test(roots) && !/founding|founded/.test(roots);
    const lately = /not long ago/.test(roots);
    const stands = (of, most) => (c.memberships || []).some((m) => of(m.power) && Number.isInteger(m.rank) && m.rank <= most);
    const of = (x) => `${c.name}, ${title}: ${x}`;
    if (came && (stands((p) => category.get(p) === 'noble', 3) || (small && stands((p) => p === 'Elders', 1)))) find('one born to their place who came', of(roots));
    if (lately && small && (c.memberships || []).some((m) => m.power === 'Elders')) find('one of the old households who came not long ago', of(roots));
    if (/newcomers/i.test(title) && roots && !lately) find('one of the newcomers who did not come not long ago', of(roots));
    if (/ (?:of|from) [A-Z]\S+$/.test(c.name) && !/(?:son|daughter) of /.test(c.name) && roots && !came && !stands((p) => category.get(p) === 'noble', 3) && !stands((p) => p === 'Elders', 1) && !/^the (?:lord|lady|monarch)$/.test(title) && !/old family/.test(c.structuralPosition || '')) find('from here, and named for another place', of(roots));
    if (/gift for magic that they have always hidden|^Studies forbidden magic|^Uses magic to change/.test(secret) && c.category === 'magic') find('a secret that the post shows openly', of(secret));
    if (/front for moving contraband|payroll of the thieves|^Runs a trade in stolen goods/.test(secret) && c.category === 'criminal') find('a secret that the post shows openly', of(secret));
    if (lately && (YEARS_IN_PLACE.test(secret) || YEARS_IN_PLACE.test(hook))) find('years here, and came not long ago', of(`${roots} ${secret} | ${hook}`));
    if (UPRIGHT.has(String(c.personality?.dominant)) && WRONG_DONE.test(secret)) find('a temper beside a secret that is its opposite', of(`${c.personality.dominant}: ${secret}`));
    if (small && title === 'the lord' && GREAT.has(cardHonorificOf(c, s))) find("a great lord's word for the lord of a small place", of(cardHonorificOf(c, s)));
    if (/under their command|their post twice|duty rosters|in their custody|the armoury/.test(hook) && !COMMAND.test(title)) find('a hook that asks a command', of(hook));
    if (/ward on their vaults/.test(hook) && !/tower|academy|college|mages|guild|archmage|chancellor/i.test(`${title} ${c.institution?.key || ''}`)) find('a hook that asks a strongroom', of(hook));
    if (/^A buyer has paid them in advance|the note on their shop|one of their fronts/.test(hook) && c.institution?.kind === 'power') find('a hook that asks a shop', of(hook));
    const shown = named(c.id, hook);
    if (shown) {
      const who = [...byName].find(([name]) => shown.includes(name) && name !== c.name)?.[1];
      if (who && /note on their shop/.test(shown) && !/banker|pawnbroker|creditor|merchant|exchange|factor|guild master/.test(titleOf(who))) find('a part in a hook that its person does not play', of(`${shown} (${titleOf(who)})`));
      if (who && /paid them in advance for a whole season|whom they spoke against|always haggled/.test(shown) && who.category !== 'economy') find('a part in a hook that its person does not play', of(`${shown} (${titleOf(who)})`));
    }
    if (/^Cannot step in to keep order/.test(townPrinted(String(c.activeConstraint || '')))) find('a captain who may not step in, and does', of(c.activeConstraint));
  }
  for (const f of powers) {
    const said = townPrinted(String(f.desc || ''));
    if (f.category === 'noble' && /(?:N|n)oble families with|Gentry families with|Minor landed families|Landed families who/.test(said) && !/live by their favour/.test(said) && s.npcs.some((c) => (c.memberships || []).some((m) => m.power === f.faction) && !/^the (?:lord|lady|head of)/.test(titleOf(c)))) find('counted among noble families for the house one keeps', `${f.faction}: ${said.slice(0, 120)}`);
  }
  if (/oldest heads of the place/.test(townPrinted(String(s.powerStructure?.seat?.desc || '')))) find('a council of the oldest, with members who are not', String(s.powerStructure.seat.desc));
  return out;
}
