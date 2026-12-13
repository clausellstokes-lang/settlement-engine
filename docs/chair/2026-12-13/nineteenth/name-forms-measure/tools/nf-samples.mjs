#!/usr/bin/env node
/**
 * nf-samples.mjs (NAME FORMS MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/name-forms-measure/tools/nf-samples.mjs <cast.jsonl from nf-cast.mjs> --culture=<key> [--n=<people>]
 *
 * THE SAMPLES the owner sees before anything is built: for one culture, four real births of nf-cast.mjs's fresh set
 * (the thorp with the most cards of `nf-<culture>-thorp-0..4`, then `-village-0`, `-town-0`, and the city or
 * metropolis of the fresh set with the most noble cards, its noble, servant and high cards shown first), each card with
 * its house, its trade (its title), its standing as REPORT (3) reads it, TODAY'S NAME (the stored string) and THE NEW
 * NAME made by the culture's row of FORMS below, which is this seat's proposed table in miniature. Every pick is
 * deterministic (an FNV-1a hash of the birth's seed, the card's id and a label), so a rerun prints the same names. The
 * small pools here (trade names by face, place halves) are SAMPLE DATA to show the forms; they author no list.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const [path, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=germanic').split('=')[1];
const N = Number((flags.find((f) => f.startsWith('--n=')) || '--n=30').split('=')[1]);
const W = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const births = readFileSync(path, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((b) => b.set === 'fresh' && b.asked === CULTURE);

const fnv = (s) => { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h; };
const roll = (key) => fnv(key) / 2 ** 32; // [0, 1)
const pickOf = (arr, key) => arr[fnv(key) % arr.length];
const weighted = (table, key) => { const r = roll(key) * Object.values(table).reduce((a, x) => a + x, 0); let acc = 0; for (const [k, w] of Object.entries(table)) { acc += w; if (r < acc) return k; } return Object.keys(table)[0]; };
const base = (n) => String(n).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+the (Eldest|Elder|Younger)( [IVXL]+)?$/, '').trim();
const givenOf = (n) => base(n).split(/\s+/)[0];

const NOBLE_HOUSES = new Set(["Lord's reeve", "Lord's steward", "Lord's appointee", 'Noble governor', 'Royal seat', 'Palace/government complex']);
const SOVEREIGN = new Set(['Royal seat', 'Palace/government complex']);
const LORDLY_GOV = new Set(['Feudal Stewardship', 'Noble Governorship', 'Royal Authority', 'Ducal Governorship']);
const HIGH = /bishop|abbot|abbess|chief priest|high priest|castellan|garrison commander|governor|chancellor|marshal/i;
const COUNTRY = /shepherd|peat|collier|woodcut|sawyer|dairy|beekeep|wildfowl|thatch|quarry|miner|mine captain|fisher|ferry|boat-headman|camp|household|eldest|headman|reeve|herd|hunter|trapper|farmer|alewife|brewster|miller|smith/i;
/** THE STANDING (REPORT (3)): 'noble' at a noble-aligned house or as a noble power's face; 'high' a high cleric or
 * commander (the "mostly" share may reach them); 'servant' the lord's reeve or steward, a servant of a noble-aligned
 * house and not of its blood; 'country' a labourer's or countryman's face in a thorp, hamlet or
 * village; else 'middling'. */
const SERVANT_HOUSES = new Set(["Lord's reeve", "Lord's steward"]);
const standingOf = (p, b) => {
  const noblePowers = new Set(b.factions.filter((f) => f.cat === 'noble' || LORDLY_GOV.has(f.f)).map((f) => f.f));
  if (SERVANT_HOUSES.has(p.ikey)) return 'servant';
  if (NOBLE_HOUSES.has(p.ikey) || (p.ik === 'power' && noblePowers.has(p.ikey))) return 'noble';
  if (HIGH.test(`${p.role} ${p.title}`)) return 'high';
  if (['thorp', 'hamlet', 'village'].includes(b.tier) && COUNTRY.test(String(p.title))) return 'country';
  return 'middling';
};

/** THE FORMS, by culture: this seat's proposed table in miniature (REPORT (3), the culture's section). */
const FORMS = {
  germanic: (() => {
    const d = NAMING_DATA.germanic;
    const TRADE = { // face -> the trade's name (sample data, after the list's own trade entries and Duden-type trade names)
      'the miller': 'Müller', 'the smith': 'Schmidt', 'the master smith': 'Schmidt', 'the master metalworker': 'Schmidt', 'the master baker': 'Becker',
      'the brewer': 'Brauer', 'the brewster': 'Brauer', 'the maltster': 'Mälzer', 'the master weaver': 'Weber', 'the tailor': 'Schneider',
      'the cobbler': 'Schuster', 'the potter': 'Hafner', 'the cooper': 'Böttcher', 'the master carpenter': 'Zimmermann', 'the carpenter': 'Zimmermann',
      'the master butcher': 'Metzger', 'the master tanner': 'Gerber', 'the tanner': 'Gerber', 'the dyer': 'Färber', 'the fuller': 'Walker',
      'the ropemaker': 'Seiler', 'the chandler': 'Kerzner', 'the master furrier': 'Kürschner', 'the glassmaker': 'Glaser', 'the bowyer': 'Bogner',
      'the innkeeper': 'Wirth', 'the tavern keeper': 'Wirth', 'the coaching-inn keeper': 'Wirth', 'the head shepherd': 'Schäfer', 'the collier': 'Köhler',
      'the sawyer': 'Säger', 'the master fishmonger': 'Fischer', 'the fishmonger': 'Fischer', 'the vintner': 'Winzer', 'the beekeeper': 'Zeidler',
      'the thatcher': 'Decker', 'the woodcarver': 'Schnitzer', 'the brickmaker': 'Ziegler', 'the master shipwright': 'Schiffbauer', 'the boatwright': 'Schiffer',
      'the ferryman': 'Fehr', 'the ferry keeper': 'Fehr', 'the stable master': 'Marstaller', 'the stable keeper': 'Stallknecht', 'the crier': 'Rufer',
      'the toll-keeper': 'Zöllner', 'the customs collector': 'Zöllner', 'the mint master': 'Münzer', 'the scribe': 'Schreiber', 'the scroll scribe': 'Schreiber',
      'the chief magistrate': 'Richter', 'the magistrate': 'Richter', 'the steward': 'Meyer', 'the headman': 'Schulz', 'the dairy farmer': 'Bauer',
      'the salt master': 'Salzer', 'the jeweller': 'Goldschmidt', 'the bath-keeper': 'Bader', 'the apothecary': 'Apotheker', 'the musician': 'Pfeiffer',
      'the quarry master': 'Steinbrecher', 'the smelt master': 'Schmelzer', 'the granary keeper': 'Kastner', 'the master of granaries': 'Kastner',
      'the wildfowler': 'Vogler', 'the midwife': 'Hebamme', 'the alewife': 'Wirth', 'the printer': 'Drucker', 'the auctioneer': 'Ausrufer',
    };
    const HEREDITARY_TRADES = W('Müller,Schmidt,Bauer,Wagner,Fischer,Weber,Meyer,Schneider,Richter,Koch,Becker,Schulz,Hoffmann,Schäfer,Schröder,Zimmermann,Krüger,Köhler,Huber,Wirth,Keller,Brauer,Pfeiffer,Forster,Gärtner,Jäger,Vogt,Meister,Schubert,Lehmann');
    const NICK = W('Klein,Wolf,Braun,Krause,Lange,Schwarz,Fuchs,Vogel,Jung,Haas,Fink,Adler,Groß,Roth,Weiß,Held,Reich,Sauer,Neumann,Engel,Kurz,Kühn');
    const DWELL = W('Gruber,Berger,Steiner,Moser,Baumann,Brandt,Bachmann,Brunner,Lindner,Hofer,Zumbach,Amberg');
    const seat = (k) => { const pre = pickOf(d.settlementPrefixes, k + 'p'); const ends = ['burg', 'stein', 'berg', 'eck', 'fels', 'hausen', 'au', 'hof'].filter((e) => !pre.toLowerCase().includes(e)); return `${pre}${pickOf(ends, k + 's')}`; };
    const origin = (k) => { const s = `${pickOf(d.settlementPrefixes, k + 'op')}${pickOf(W('heim,dorf,hausen,feld,bach,furt,hof,stadt'), k + 'os')}`; return /er$/.test(s) ? s : `${s}er`.replace(/eer$/, 'er'); };
    const patro = (k) => { const f = pickOf(d.maleNames.filter((n) => !/^(Xavier|Yohan|Isidor|Oskar|Manfred|Herbert|Norbert|Viktor|Florentin)$/.test(n)), k + 'f'); return roll(k + 'gen') < 0.4 ? (/[sxz]$/.test(f) ? f : `${f}s`) : f; };
    const feminine = (s) => (/(er)$/.test(s) ? `${s}in` : /e$/.test(s) ? `${s}n` : `${s}in`);
    return (p, b, st, k) => {
      const given = givenOf(p.n); const woman = p.g === 'female';
      if (st === 'noble') {
        if (SOVEREIGN.has(p.ikey) || /monarch/.test(p.title)) return { form: 'sovereign: given, number, house', name: `${given} ${pickOf(['II', 'III', 'IV'], k + 'n')} von ${seat(b.seed)}` };
        return { form: "noble: given von seat (one seat per noble power: its lord and lady share it)", name: `${given} von ${seat(b.seed + '::' + (p.ik === 'power' ? p.ikey : k))}` };
      }
      if (st === 'servant') {
        const office = /steward/.test(p.title) ? 'Meyer' : 'Schulz';
        if (roll(k + 'sv') < 0.25) return { form: "the lord's servant of knightly rank (a ministerial)", name: `${given} von ${seat(k)}` };
        return { form: "the lord's servant: his office's name", name: `${given} ${woman && ['thorp', 'hamlet', 'village'].includes(b.tier) ? feminine(office) : office}` };
      }
      if (st === 'high' && roll(k + 'hi') < 0.25) return { form: 'a noble house\'s younger child (the "mostly" share)', name: `${given} von ${seat(k)}` };
      const table = st === 'country' ? { owntrade: 30, patro: 30, dwell: 20, nick: 20 } : { owntrade: 15, trade: 30, patro: 15, origin: 15, dwell: 10, nick: 15 };
      let form = weighted(table, k + 'form'); let second;
      if (form === 'owntrade' && !TRADE[p.title]) form = st === 'country' ? 'patro' : 'trade';
      if (form === 'owntrade') second = TRADE[p.title];
      if (form === 'trade') second = pickOf(HEREDITARY_TRADES, k + 't');
      if (form === 'patro') second = patro(k);
      if (form === 'origin') second = origin(k);
      if (form === 'dwell') second = pickOf(DWELL, k + 'd');
      if (form === 'nick') second = pickOf(NICK, k + 'k');
      if (woman && ['owntrade', 'trade', 'nick'].includes(form) && ['thorp', 'hamlet', 'village'].includes(b.tier) && roll(k + 'fem') < 0.5) { second = feminine(second); form += ', her -in form'; }
      const younger = !woman && st !== 'country' && roll(k + 'yg') < 0.06;
      const label = { owntrade: 'own trade', trade: 'a hereditary trade name', patro: "father's name", origin: 'origin (-er)', dwell: 'dwelling', nick: 'nickname' };
      return { form: form.split(',').map((x, i) => (i ? x : label[x] || x)).join(',') + (younger ? '; the Younger' : ''), name: `${given} ${second}${younger ? ' the Younger' : ''}` };
    };
  })(),
};

const make = FORMS[CULTURE];
if (!make) { console.log(`nf-samples: no FORMS row for ${CULTURE}`); process.exit(1); }
const thorps = births.filter((b) => b.size === 'thorp').sort((a, b) => b.people.length - a.people.length);
const nobleCount = (b) => b.people.filter((p) => standingOf(p, b) === 'noble').length;
const big = births.filter((b) => b.size === 'city' || b.size === 'metropolis').sort((a, b) => nobleCount(b) - nobleCount(a) || a.seed.localeCompare(b.seed));
const pick = [thorps[0], ...['village', 'town'].map((s) => births.find((b) => b.size === s && b.seed.endsWith('-0'))), big[0]].filter(Boolean);
const quota = [3, 9, 9, 9];
console.log(`| birth | house | trade (title) | standing | today | new | the form |`);
console.log('|---|---|---|---|---|---|---|');
let shown = 0;
pick.forEach((b, bi) => {
  const rank = { noble: 0, servant: 1, high: 2, country: 3, middling: 4 };
  const shownPeople = bi === 3 ? [...b.people].sort((x, y) => rank[standingOf(x, b)] - rank[standingOf(y, b)]).slice(0, quota[bi]) : b.people.slice(0, quota[bi]);
  for (const p of shownPeople) {
    if (shown >= N) break;
    const st = standingOf(p, b); const k = `${b.seed}::${p.id}`;
    const r = make(p, b, st, k);
    console.log(`| ${b.tier} ${b.town} | ${p.ikey ?? '-'} | ${p.title} | ${st} | ${p.n} | ${r.name} | ${r.form} |`);
    shown++;
  }
});
