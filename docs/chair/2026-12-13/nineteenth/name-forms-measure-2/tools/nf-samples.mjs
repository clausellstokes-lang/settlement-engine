#!/usr/bin/env node
/**
 * nf-samples.mjs (NAME FORMS MEASURE 1's tool, copied by NAME FORMS MEASURE 2, which adds its cultures' rows of FORMS
 * and a guard that no sample prints a slur; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/name-forms-measure-2/tools/nf-samples.mjs <cast.jsonl from nf-cast.mjs> --culture=<key> [--n=<people>]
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
  norse: (() => {
    const d = NAMING_DATA.norse;
    const FATHERS = d.maleNames.filter((n) => !/^(Jarl|Mimir|Jormundr|Palnatoke|Záleif|Ulfric|Heidrek|Nori)$/.test(n));
    const MOTHERS = d.femaleNames.filter((n) => !/^(Freya|Frigg|Lofn|Sif|Edda|Nanna)$/.test(n));
    // the genitive, simplified: a weak -i takes -a (Snorri, Snorrason); -ir takes -is (Thorir, Thorisson); a consonant's
    // nominative -r falls (Refr, Refsson); a double n is one (Ulfhedinn, Ulfhedinsson); else -s (Bjorn, Bjornsson)
    const stem = (n) => (/i$/.test(n) ? n.replace(/i$/, 'a') : /ir$/.test(n) ? n.replace(/ir$/, 'is') : /a$/.test(n) ? n : /s$/.test(n) ? n : /[^aeiouyáéíóúö]r$/.test(n) ? `${n.slice(0, -1)}s` : /nn$/.test(n) ? `${n.slice(0, -1)}s` : `${n}s`);
    const son = (n) => `${stem(n)}son`;
    const dottir = (n) => `${stem(n)}dottir`;
    const NICK = W('the Red,the Black,the White,the Tall,the Short,the Stout,the Quiet,the Strong,the Wise,the Fair,Flatnose,Crow-beard,the Lame,the Ready,Broad-shoulders,the Peaceful,the Unruly,Wry-neck,the Swift,the Grey');
    const TRADE = W('the Smith,the Skald,the Shipwright,the Trader,the Steersman');
    const ORIGIN = W('the Easterner,the Islander,the Westman,of the Fjords,the Dane,the Gotlander');
    const RULE_NICK = W('the Mighty,the Good,the Generous,the Peacemaker,the Stern,the Great');
    return (p, b, st, k) => {
      const given = givenOf(p.n); const woman = p.g === 'female';
      const patro = () => (woman ? dottir(pickOf(FATHERS, k + 'f')) : son(pickOf(FATHERS, k + 'f')));
      if (st === 'noble' && (SOVEREIGN.has(p.ikey) || /monarch/.test(p.title))) return { form: "the ruler: given and a ruler's byname, no number", name: `${given} ${pickOf(RULE_NICK, k + 'r')}` };
      const table = st === 'noble' ? { patro: 50, nick: 50 } : st === 'country' ? { patro: 78, nick: 12, trade: 5, matro: 2, origin: 3 } : { patro: 72, nick: 13, trade: 5, matro: 3, origin: 7 };
      const form = weighted(table, k + 'form'); let name;
      if (form === 'patro') name = `${given} ${patro()}`;
      if (form === 'nick') name = `${given} ${pickOf(NICK, k + 'k')}`;
      if (form === 'trade') name = `${given} ${pickOf(TRADE, k + 't')}`;
      if (form === 'matro') name = `${given} ${woman ? dottir(pickOf(MOTHERS, k + 'm')) : son(pickOf(MOTHERS, k + 'm'))}`;
      if (form === 'origin') name = `${given} ${pickOf(ORIGIN, k + 'o')}`;
      const young = form === 'patro' && st !== 'country' && roll(k + 'yg') < 0.02;
      const label = { patro: "father's name (son, dottir)", nick: 'byname in plain English', trade: 'a trade byname', matro: "mother's name", origin: 'origin byname' };
      return { form: label[form] + (young ? '; the Young' : ''), name: name + (young ? ' the Young' : '') };
    };
  })(),
  celtic: (() => {
    const d = NAMING_DATA.celtic;
    const GAELIC_FATHERS = d.maleNames.filter((n) => !/^(Gareth|Gawain|Hugh|Ian|Ivor|Liam|Yves|Wulfric|Vortigen|Proinsias|Seosamh|Emmet|Patrick|Padraig|Uilliam|Uilleam|Hamish|Ultan|Nuada)$/.test(n));
    const WELSH_FATHERS = W('Owain,Rhys,Dafydd,Gruffudd,Hywel,Madog,Llywelyn,Cadwgan,Iorwerth,Maredudd');
    const KINDRED = W("O'Dwyer,O'Gorman,O'Halloran,O'Leary,O'Mahony,O'Meara,O'Riordan,MacBride,MacCulloch,MacEwan,MacGillivray,MacMillan,MacQuarrie,MacRae,MacSween,MacTavish,O'Kelly,O'Quinn,O'Byrne,O'Reilly,O'Daly,O'Farrell,O'Hennessy,O'Lynch");
    const GREAT = W("O'Brien,MacCarthy,O'Connor,O'Neill,O'Donnell,MacDonald,O'Sullivan,O'Flaherty,MacNamara,MacLean,MacKenzie,MacLachlan");
    const TRADE = { 'the smith': 'MacGowan', 'the master smith': 'MacGowan', 'the master carpenter': 'MacIntyre', 'the carpenter': 'MacIntyre', 'the priest': 'MacTaggart', 'the senior priest': 'MacTaggart', 'the senior abbot': 'MacNab', 'the abbot': 'MacNab', 'the college master': 'MacWard', 'the musician': 'MacWard' };
    const HEREDITARY_TRADE = W('MacGowan,MacIntyre,MacWard,MacTaggart,MacPherson,MacNab,MacClery');
    const EPI = W('the Red,the Dark,the Fair,the Tall,the Little,the Grey,the Big,the Swift,the Generous,the Quiet,the Stammerer,the Bald');
    const houseOf = (b) => { const n = b.factions.filter((f) => f.cat === 'noble' || LORDLY_GOV.has(f.f)).map((f) => f.f)[0]; return n ? pickOf(GREAT, b.seed + '::' + n) : null; };
    return (p, b, st, k) => {
      const given = givenOf(p.n); const woman = p.g === 'female';
      const father = () => { if (/^(Gareth|Owen|Ivor|Gawain|Rhiannon|Bronwyn|Gwen|Cerys|Dafydd|Rhys|Owain)$/.test(given)) return `${woman ? 'ferch' : 'ap'} ${pickOf(WELSH_FATHERS, k + 'wf')}`; return `${woman ? 'ní' : 'mac'} ${pickOf(GAELIC_FATHERS, k + 'f')}`; };
      if (st === 'noble') return { form: "noble: given + the great kindred's name (one per noble power, shared by its kin)", name: `${given} ${pickOf(GREAT, b.seed + '::' + (p.ik === 'power' ? p.ikey : 'seat'))}` };
      const lordHouse = houseOf(b);
      const table = st === 'country' ? { father: 45, kindred: 20, lordkin: lordHouse ? 10 : 0, epi: 15, trade: 10 } : { father: 35, kindred: 35, lordkin: lordHouse ? 8 : 0, epi: 12, trade: 10 };
      if (st === 'high') table.great = 25;
      let form = weighted(table, k + 'form'); let second;
      if (form === 'trade' && TRADE[p.title]) { second = TRADE[p.title]; form = 'owntrade'; } else if (form === 'trade') second = pickOf(HEREDITARY_TRADE, k + 't');
      if (form === 'father') second = father();
      if (form === 'kindred') second = pickOf(KINDRED, k + 'kin');
      if (form === 'lordkin') second = lordHouse;
      if (form === 'great') second = pickOf(GREAT, k + 'g');
      if (form === 'epi') second = pickOf(EPI, k + 'e');
      const younger = !woman && form !== 'epi' && roll(k + 'yg') < 0.04;
      const label = { father: "father's name (mac, ní; Welsh ap, ferch)", kindred: "a kindred's name (O', Mac)", lordkin: "the town's lord's kindred (his poorer kin)", great: "a great kindred's younger child", epi: 'epithet in plain English', trade: 'a trade kindred (son of the smith)', owntrade: 'a trade kindred, his own trade' };
      return { form: label[form] + (younger ? '; the Younger' : ''), name: `${given} ${second}${younger ? ' the Younger' : ''}` };
    };
  })(),
  slavic: (() => {
    const d = NAMING_DATA.slavic;
    const FATHERS = W('Ivan,Pavel,Boris,Gleb,Oleg,Bogdan,Maxim,Stepan,Fedor,Gavril,Zakhar,Vladimir,Vsevolod,Danilo,Egor,Konstantin,Mikhail,Andrei,Sergei,Grigori,Nikolai,Vasili,Yuri,Timofei,Ilya,Lev,Yaroslav,Rostislav');
    const ov = (f) => (/a$/.test(f) ? `${f.slice(0, -1)}in`.replace('Ilyin', 'Ilyin') : /[iy]$/.test(f) ? `${f.replace(/i$/, 'y')}ev`.replace('Dimitryev', 'Dmitriev') : /o$/.test(f) ? `${f.slice(0, -1)}ov` : f === 'Pavel' ? 'Pavlov' : f === 'Lev' ? 'Lvov' : `${f}ov`);
    const ovich = (f, woman) => { const st = /[iy]$/.test(f) ? `${f.replace(/i$/, 'y')}ev` : f === 'Pavel' ? 'Pavlov' : /o$/.test(f) ? `${f.slice(0, -1)}ov` : `${f}ov`; return woman ? `${st}na` : `${st}ich`; };
    const fem = (s) => (/(ov|ev|in)$/.test(s) ? `${s}a` : s);
    const NICK = W('Volkov,Sokolov,Lebedev,Kozlov,Morozov,Bykov,Golubev,Komarov,Krylov,Medvedev,Smirnov,Solovyov,Vorobev,Zaytsev,Zhukov,Novikov,Tretyakov,Gusev');
    const TRADE = { 'the miller': 'Melnikov', 'the smith': 'Kuznetsov', 'the master smith': 'Kuznetsov', 'the master carpenter': 'Plotnikov', 'the carpenter': 'Plotnikov', 'the potter': 'Goncharov', 'the master tanner': 'Kozhevnikov', 'the tanner': 'Kozhevnikov', 'the cooper': 'Bondarev', 'the master fishmonger': 'Rybakov', 'the fishmonger': 'Rybakov', 'the master weaver': 'Tkachev', 'the priest': 'Popov', 'the senior priest': 'Popov', 'the cobbler': 'Sapozhnikov', 'the brewer': 'Pivovarov', 'the master baker': 'Kalashnikov' };
    const HEREDITARY_TRADE = W('Kuznetsov,Kovalyov,Popov,Melnikov,Plotnikov,Goncharov,Rybakov,Bondarev');
    const SOUTH = W('Babić,Filipović,Ilić,Jovanović,Lazić,Marković,Nikolić,Petrović,Simić,Todorović,Vasić,Vuković,Antonović,Đurić,Janković,Kostić,Lukić,Matić,Kovačević');
    const house = (k) => `${pickOf(W('Belo,Zlato,Cherno,Dobro,Krasno,Miro,Sveto,Lipo,Milo,Tiho,Zeleno,Kamen'), k + 'p')}${pickOf(W('gor,pol,dvor,mir,grad,zer,rech'), k + 's')}sky`;
    return (p, b, st, k) => {
      const given = givenOf(p.n); const woman = p.g === 'female'; const south = roll(b.seed + 'south') < 0.25;
      const g = (s) => (woman ? (/sky$/.test(s) ? s.replace(/sky$/, 'skaya') : fem(s)) : s);
      if (st === 'noble' && (SOVEREIGN.has(p.ikey) || /monarch/.test(p.title))) return { form: "the ruler: given + his father's full name (-ovich), no number", name: `${given} ${ovich(pickOf(FATHERS.filter((f) => !/a$/.test(f)), k + 'rf'), woman)}` };
      if (st === 'noble') return { form: 'noble: given + the house in -sky (an estate\'s name; one per noble power)', name: `${given} ${g(house(b.seed + '::' + (p.ik === 'power' ? p.ikey : 'seat')))}` };
      if (st === 'high' && roll(k + 'hi') < 0.25) return { form: "a noble house's younger child (-sky)", name: `${given} ${g(house(k))}` };
      const table = st === 'country' ? { father: 55, nick: 30, trade: 15 } : { father: 50, nick: 30, trade: 20 };
      const form = weighted(table, k + 'form'); let second; let label;
      if (south && form !== 'trade') { second = pickOf(SOUTH, k + 'so'); label = "father's name, South Slavic block (-ić, the same for a woman)"; return { form: label, name: `${given} ${second}` }; }
      if (form === 'father') { second = g(ov(pickOf(FATHERS, k + 'f'))); label = "father's name (-ov, -ev, -in; a woman's -a)"; }
      if (form === 'nick') { second = g(pickOf(NICK, k + 'n')); label = "a nickname's son (Volkov, 'Wolf's'; a woman's -a)"; }
      if (form === 'trade') { const own = TRADE[p.title]; second = g(own || pickOf(HEREDITARY_TRADE, k + 't')); label = own ? "his own trade's son's form (the miller's: Melnikov)" : "an inherited trade's son's form (Kuznetsov, the smith's)"; }
      const younger = !woman && roll(k + 'yg') < 0.02;
      return { form: label + (younger ? '; the Younger' : ''), name: `${given} ${second}${younger ? ' the Younger' : ''}` };
    };
  })(),
  latin: (() => {
    const PRAENOMINA = W('Gaius,Lucius,Marcus,Quintus,Titus,Decimus,Gnaeus,Publius,Sextus,Aulus,Servius,Tiberius');
    const GREAT = W('Cornelius,Claudius,Fabius,Valerius,Aemilius,Julius,Junius,Licinius,Sempronius,Servilius,Sulpicius,Postumius');
    const COMMON = W('Cassius,Livius,Antonius,Domitius,Octavius,Clodius,Fulvius,Hortensius,Lucretius,Minucius,Munatius,Nonius,Pompeius,Terentius,Titius,Vibius,Trebius,Egnatius,Vergilius');
    const IMPERIAL = W('Aurelius,Flavius');
    const COG = W('Rufus,Calvus,Crispus,Bassus,Capito,Celer,Macer,Pansa,Paullus,Sabinus,Ursus,Vetus,Albinus,Balbus,Falco,Geminus,Varus,Barba,Merula,Severus,Gallus,Aquila');
    const TRADE_COG = { 'the smith': 'Faber', 'the master smith': 'Faber', 'the potter': 'Figulus', 'the salt master': 'Salinator', 'the master carpenter': 'Faber', 'the cobbler': 'Sutor' };
    const HUMBLE = W('Felix,Faustus,Primus,Secundus,Zosimus,Eros,Eutychus,Hilarus,Fortunatus,Successus,Onesimus,Philetus');
    const HUMBLE_F = W('Felicitas,Prima,Secunda,Tertia,Fortunata,Hilara,Chreste,Irene');
    const fem = (x) => x.replace(/us$/, 'a');
    const COG_F = W('Rufa,Calva,Crispa,Bassa,Sabina,Ursa,Albina,Gemina,Severa,Galla,Paulla,Pansa,Barba,Merula,Aquila,Marcella,Secunda,Tertia,Prisca,Maxima');
    return (p, b, st, k) => {
      const woman = p.g === 'female'; const given = givenOf(p.n);
      const prae = pickOf(PRAENOMINA, k + 'pr');
      if (st === 'noble') {
        const gens = pickOf(GREAT, b.seed + '::' + (p.ik === 'power' ? p.ikey : 'seat')); const cog = pickOf(COG, b.seed + '::cog::' + (p.ik === 'power' ? p.ikey : 'seat'));
        return woman ? { form: 'noble: the great gens, feminine, and a cognomen (a woman has no praenomen)', name: `${fem(gens)} ${pickOf(COG_F, b.seed + '::cogf::' + p.id)}` } : { form: 'noble: praenomen, a great gens, the branch (three names: the noble mark)', name: `${prae} ${gens} ${cog}` };
      }
      const table = st === 'country' ? { humble: 35, imperial: 30, common: 35 } : { common: 55, imperial: 25, trade: 5, humble: 5, cogn: 10 };
      if (st === 'high') table.great = 25;
      let form = weighted(table, k + 'form');
      if (form === 'trade' && (!TRADE_COG[p.title] || woman)) form = 'common';
      const label = { common: 'citizen: praenomen and family name (nomen)', imperial: "citizen by the emperor's grant: the imperial nomen, borne by anyone", trade: 'citizen: family name and a trade cognomen (Faber, the smith)', humble: "one name and the father's, in plain English (the unfree and the humble)", cogn: 'citizen: family name and cognomen (the everyday two)', great: "a great gens's younger child (three names)" };
      let name;
      if (form === 'humble') name = woman ? `${pickOf(HUMBLE_F, k + 'h')} daughter of ${pickOf(HUMBLE, k + 'hf')}` : `${pickOf(HUMBLE, k + 'h')} son of ${pickOf(HUMBLE, k + 'hf')}`;
      if (form === 'common') name = woman ? `${fem(pickOf(COMMON, k + 'n'))} ${pickOf(COG_F, k + 'c')}` : `${prae} ${pickOf(COMMON, k + 'n')}`;
      if (form === 'imperial') name = woman ? `${fem(pickOf(IMPERIAL, k + 'i'))} ${pickOf(COG_F, k + 'c')}` : `${pickOf(IMPERIAL, k + 'i')} ${pickOf(COG, k + 'c')}`;
      if (form === 'trade') name = `${woman ? fem(pickOf(COMMON, k + 'n')) : pickOf(COMMON, k + 'n')} ${TRADE_COG[p.title]}`;
      if (form === 'cogn') name = woman ? `${fem(pickOf(COMMON, k + 'n'))} ${pickOf(COG_F, k + 'c')}` : `${pickOf(COMMON, k + 'n')} ${pickOf(COG, k + 'c')}`;
      if (form === 'great') name = woman ? `${fem(pickOf(GREAT, k + 'g'))} ${pickOf(COG_F, k + 'c')}` : `${prae} ${pickOf(GREAT, k + 'g')} ${pickOf(COG, k + 'c')}`;
      const younger = form !== 'humble' && roll(k + 'yg') < 0.04;
      return { form: label[form] + (younger ? '; the Younger' : ''), name: `${name}${younger ? ' the Younger' : ''}`, given };
    };
  })(),
  greek: (() => {
    const d = NAMING_DATA.greek;
    const FATHERS = d.maleNames.filter((n) => !/(II|III)$/.test(n));
    const HOUSES = W('Akropolites,Argyros,Bryennios,Dalassenos,Gabalas,Glabas,Kontostephanos,Melissenos,Philanthropenos,Skleros,Tarchaneiotes,Tornikes,Raoul,Synadenos,Kamytzes,Muzalon,Nestongos,Xiphilinos,Choniates,Attaleiates,Chrysoberges,Makrembolites,Limniotes,Xerokampos');
    const femH = (h) => (/enos$/.test(h) ? h.replace(/enos$/, 'ene') : /es$/.test(h) ? h.replace(/es$/, 'issa') : /as$/.test(h) ? h.replace(/as$/, 'aina') : /ros$/.test(h) ? h.replace(/ros$/, 'raina') : /os$/.test(h) ? h.replace(/os$/, 'ina') : h);
    const TRADE = { 'the potter': 'the Potter', 'the smith': 'the Smith', 'the master smith': 'the Smith', 'the master carpenter': 'the Carpenter', 'the master weaver': 'the Weaver', 'the tanner': 'the Tanner', 'the master tanner': 'the Tanner', 'the cobbler': 'the Cobbler', 'the miller': 'the Miller', 'the master baker': 'the Baker', 'the master fishmonger': 'the Fishmonger', 'the vintner': 'the Vintner', 'the dyer': 'the Dyer' };
    const city = (k) => `${pickOf(d.settlementPrefixes, k + 'cp')}${pickOf(d.settlementSuffixes, k + 'cs')}`;
    return (p, b, st, k) => {
      const given = givenOf(p.n); const woman = p.g === 'female';
      const house = (key) => (woman ? femH(pickOf(HOUSES, key)) : pickOf(HOUSES, key));
      if (st === 'noble') return { form: "noble: given + the house's name (Byzantine-style; one per noble power; a woman's feminine form)", name: `${given} ${house(b.seed + '::' + (p.ik === 'power' ? p.ikey : 'seat'))}` };
      if (st === 'high' && roll(k + 'hi') < 0.25) return { form: "a great house's younger child", name: `${given} ${house(k)}` };
      const table = st === 'country' ? { father: 80, trade: 10, origin: 10 } : { father: 65, origin: 20, trade: 15 };
      let form = weighted(table, k + 'form'); if (form === 'trade' && !TRADE[p.title]) form = 'father';
      const label = { father: "father's name in plain English (son of, daughter of)", origin: 'of a city: a foreign resident', trade: 'a trade byname (his own trade)' };
      let name;
      if (form === 'father') name = `${given} ${woman ? 'daughter' : 'son'} of ${pickOf(FATHERS, k + 'f')}`;
      if (form === 'origin') name = `${given} of ${city(k)}`;
      if (form === 'trade') name = `${given} ${TRADE[p.title]}`;
      const younger = !woman && form !== 'father' && roll(k + 'yg') < 0.05;
      return { form: label[form] + (younger ? '; the Younger' : ''), name: name + (younger ? ' the Younger' : '') };
    };
  })(),
  arabic: (() => {
    // NAME FORMS MEASURE 2's row (REPORT, ARABIC-INSPIRED): ism (the given name, today's), then ONE further part by the
    // person's standing; a woman's nisba takes "-iyya" and her nasab "bint". Sample pools only; no list is authored here.
    const d = NAMING_DATA.arabic;
    // fathers: the men's list less a theophoric name, another world's, a sacred figure's, a doubled or a modern spelling (a sample choice; the given names' cures are N-12 point 5 (h)'s)
    const FATHERS = d.maleNames.filter((n) => !/^(Abdullah|Ghulam|Akhtar|Jibril|Dhul-Nun|Taha|Chakib|Hicham|Daoud|Daud|Sameer|Zaid|Maalik|Kasim|Nasser|Waheed|Wissam|Irfan|Emad|Adel|Basim|Fuad|Jassim|Nureddin|Zafar|Anwar|Sadeq)$/.test(n));
    const TRADE = { // face -> the trade's word (Cohen's classes of trade nisbas; the card's own trade)
      'the miller': 'al-Tahhan', 'the master baker': 'al-Khabbaz', 'the master butcher': 'al-Jazzar', 'the tailor': 'al-Khayyat', 'the master weaver': 'al-Hayik',
      'the bowyer': 'al-Qawwas', 'the master smith': 'al-Haddad', 'the smith': 'al-Haddad', 'the master metalworker': 'al-Saffar', 'the master carpenter': 'al-Najjar',
      'the carpenter': 'al-Najjar', 'the master fishmonger': 'al-Sammak', 'the cobbler': 'al-Iskafi', 'the potter': 'al-Fakhkhari', 'the dyer': 'al-Sabbagh',
      'the fuller': 'al-Qassar', 'the master tanner': 'al-Dabbagh', 'the tanner': 'al-Dabbagh', 'the chandler': 'al-Shamma', 'the glassmaker': 'al-Zajjaj',
      'the ropemaker': 'al-Habbal', 'the bath-keeper': 'al-Hammami', 'the apothecary': 'al-Attar', 'the banker': 'al-Sayrafi', 'the auctioneer': 'al-Dallal',
      'the scroll scribe': 'al-Warraq', 'the master furrier': 'al-Farra', 'the woodcarver': 'al-Kharrat', 'the sawyer': 'al-Nashshar', 'the collier': 'al-Fahham',
      'the quarry master': 'al-Hajjar', 'the luxury merchant': 'al-Bazzaz', 'the stable master': 'al-Baytar', 'the crier': 'al-Munadi', 'the master of granaries': 'al-Kayyal',
      'the granary keeper': 'al-Kayyal', 'the dairy farmer': 'al-Labban', 'the head shepherd': 'al-Rai', 'the boat-headman': 'al-Mallah', 'the ferryman': 'al-Mallah',
      'the librarian': 'al-Khazin', 'the jeweller': 'al-Jawhari', 'the saddler': 'al-Sarraj', 'the midwife': 'al-Qabila',
    };
    const WOMAN_TRADE = { 'the midwife': 'al-Qabila', 'the scroll scribe': 'al-Katiba' }; // a woman's own trade word (A-S23's al-Katiba)
    const INHERITED = W('al-Haddad,al-Khayyat,al-Najjar,al-Sabbagh,al-Attar,al-Zayyat,al-Khabbaz,al-Qattan,al-Bazzaz,al-Sarraj,al-Saffar,al-Warraq,al-Jawhari,al-Hariri,al-Banna,al-Kayyal,al-Dabbagh,al-Tahhan,al-Fahham,al-Hallaj');
    const NICK = W('the Tall,the Short,the Lame,the One-Eyed,the Bald,the Red,the Fair,the Dark,the Stout,the Grey');
    const PLACE = W('al-Jabali,al-Sahli,al-Hisni,al-Ribati,al-Nahri,al-Burji,al-Qasri,al-Ayni,al-Talli,al-Gharbi,al-Sharqi,al-Sahili'); // of the culture's own place-words, never a real city
    const TRIBE = W('al-Tamimi,al-Kalbi,al-Azdi,al-Taghlibi,al-Hilali,al-Sulami,al-Lakhmi,al-Bakri,al-Juhani,al-Kilabi');
    const EPONYM = W('Khalid,Mansur,Hamid,Sulayman,Ghalib,Rashid,Jabir,Karim,Salim,Mazin,Uqba,Qudama,Fadl'); // a house's or a family's ancestor
    const REGNAL = W('al-Mansur,al-Muzaffar,al-Ashraf,al-Kamil,al-Salih,al-Afdal,al-Sa\'id'); // regnal laqabs that are no name of God
    const GRANT = W('Amin al-Dawla,Izz al-Dawla,Mu\'in al-Dawla,Fakhr al-Dawla,Thiqat al-Dawla,Sharaf al-Dawla,Zayn al-Dawla');
    const fem = (n) => (/i$/.test(n) ? `${n}yya` : n);
    const nisbaOf = (e) => `al-${e.replace(/a$/, '')}i`; // Qudama: al-Qudami
    const houseOf = (b, key) => nisbaOf(pickOf(EPONYM, `${b.seed}::house::${key}`));
    const townHouse = (b) => { const n = b.factions.filter((f) => f.cat === 'noble' || LORDLY_GOV.has(f.f)).map((f) => f.f)[0]; return n ? houseOf(b, n) : null; };
    return (p, b, st, k) => {
      const given = givenOf(p.n); const woman = p.g === 'female';
      const father = (key) => pickOf(FATHERS, key);
      const nasab = (key, sameAsFather) => `${woman ? 'bint' : 'ibn'} ${sameAsFather ? given : father(key)}`;
      if (st === 'noble' && (SOVEREIGN.has(p.ikey) || /monarch/.test(p.title))) {
        return woman ? { form: 'the sovereign: "Sitt al-Mulk" (lady of the realm) before her name', name: `Sitt al-Mulk ${given}` } : { form: 'the sovereign: a regnal laqab before his name (as al-Mansur Qalawun)', name: `${pickOf(REGNAL, k + 'rg')} ${given}` };
      }
      if (st === 'noble') {
        const house = houseOf(b, p.ik === 'power' ? p.ikey : 'seat');
        return { form: "noble: ism, nasab and the house's nisba (one house per noble power, its kin share it)", name: `${given} ${nasab(k + 'f')} ${woman ? fem(house) : house}` };
      }
      if (st === 'servant') {
        const house = townHouse(b) || houseOf(b, 'seat');
        if (roll(k + 'cl') < 0.6) return { form: "the lord's servant: the house served's nisba (a client's, as a mamluk took his patron's)", name: `${given} ${woman ? fem(house) : house}` };
      }
      if (st === 'high') {
        const r = roll(k + 'hi');
        if (r < 0.2) { const house = houseOf(b, `other::${k}`); return { form: 'a great house\'s younger kin (the "mostly" share)', name: `${given} ${nasab(k + 'f')} ${woman ? fem(house) : house}` }; }
        if (r < 0.4 && !woman) return { form: "a court's granted honorific (the al-Dawla kind) before the name", name: `${pickOf(GRANT, k + 'gr')} ${given}` };
      }
      const elder = /eldest|elder|headman/.test(String(p.title));
      const table = st === 'country' || st === 'servant'
        ? { father: 45, own: 15, tribe: 15, nick: 15, kunya: elder ? 40 : 10 }
        : { father: 30, own: 20, parent: 10, origin: 12, family: 8, nick: 10, kunya: 5, tribe: 5 };
      let form = weighted(table, k + 'form');
      if (form === 'own' && !(woman ? WOMAN_TRADE[p.title] : TRADE[p.title])) form = st === 'middling' ? 'parent' : 'father';
      const house = townHouse(b);
      let second; const label = {
        father: 'nasab: ibn or bint and the father\'s name', own: 'nisba of his own trade', parent: "the parent's trade: ibn or bint and the trade (as Ibn al-Zayyat)",
        origin: "nisba of origin (the culture's own place-words)", family: "a family's nisba, after its ancestor (not noble)", nick: 'a nickname, in plain English',
        kunya: 'kunya before the name: Abu or Umm and a son\'s name', tribe: "a tribe's nisba",
      };
      const sameAsFather = form === 'father' && !woman && st !== 'country' && roll(k + 'yg') < 0.05;
      if (form === 'father') second = nasab(k + 'f', sameAsFather);
      if (form === 'own') second = woman ? WOMAN_TRADE[p.title] : TRADE[p.title];
      if (form === 'parent') second = `${woman ? 'bint' : 'ibn'} ${pickOf(INHERITED, k + 't')}`;
      if (form === 'origin') { const o = pickOf(PLACE, k + 'o'); second = woman ? fem(o) : o; }
      if (form === 'family') { let e = nisbaOf(pickOf(EPONYM, k + 'fa')); if (e === house) e = nisbaOf(pickOf(EPONYM, k + 'fb')); second = woman ? fem(e) : e; }
      if (form === 'nick') second = pickOf(NICK, k + 'n');
      if (form === 'tribe') { const t = pickOf(TRIBE, k + 'tr'); second = woman ? fem(t) : t; }
      if (form === 'kunya') return { form: label.kunya, name: `${woman ? 'Umm' : 'Abu'} ${father(k + 'son')} ${given}` };
      return { form: label[form] + (sameAsFather ? '; named for his father' : ''), name: `${given} ${second}` };
    };
  })(),
  steppe: (() => {
    // NAME FORMS MEASURE 2's row (REPORT, STEPPE-INSPIRED): ONE personal name, today's, and at most one tag after it,
    // in plain English: the clan ("of the Jalayir", the Secret History's genitive), the father, an epithet, the town, an
    // office. A woman keeps her birth clan. Titles are the honorifics' and not the name's. Sample pools only.
    const FATHERS = W('Berke,Bochak,Burilgi,Chilaun,Dorbei,Elchidei,Kadan,Kuchug,Maghan,Menggü,Naya,Onggur,Qutula,Senggum,Sorqan,Temür,Timetei,Toquchar,Torghil,Tümer,Toghrul,Bayan,Toghan,Qarabek,Altan');
    const CLANS = W("Kiyad,Jadaran,Taichiud,Kereit,Naiman,Merkit,Ongut,Qonggirad,Barlas,Jalayir,Suldus,Mangghud,Noyakin,Besud,Budaad,Arulad,Geniges,Olqunu'ud,Qatagin,Salji'ud,Dörbete,Ba'arin,Tanghud,Yorqin,Jirgin,Arlat,Kipchak,Oirat,Uighur,Tatar");
    const GREAT = W("Kiyad,Taichiud,Jalayir,Barlas,Suldus,Mangghud,Arulad,Ba'arin,Jadaran,Qatagin");
    const CONSORT = W("Qonggirad,Olqunu'ud,Kereit,Naiman,Merkit,Ongut");
    const EPI_M = W('the Wise,the Marksman,the Hero,the Black,the White,the Blind');
    const EPI_F = W('the Fair,the Wise,the Black,the White');
    const OFFICE = { 'the overseer': 'the Steward', 'the steward': 'the Steward', 'the scroll scribe': 'the Scribe', 'the scribe': 'the Scribe', 'the chief magistrate': 'the Judge',
      'the magistrate': 'the Judge', 'the postmaster': 'the Post-Keeper', 'the customs collector': 'the Tax-Gatherer', 'the toll-keeper': 'the Tax-Gatherer', 'the crier': 'the Herald',
      'the stable master': 'the Horse-Master', 'the master of the hunt': 'the Huntsman' };
    const TOWN_PRE = W('Altai,Bayan,Buyan,Erden,Tumen,Ulaan,Yeke,Qara,Onon,Sarai,Ulan'); // the culture's own halves, less a person's name or another world's word
    const TOWN_SUF = W('balik,bulag,gol,köl,kum,nuur,tash,davan,tala,obo,ordu');
    const town = (k) => `${pickOf(TOWN_PRE, k + 'tp')}${pickOf(TOWN_SUF, k + 'ts')}`;
    const clanOfPower = (b, key) => pickOf(GREAT, `${b.seed}::clan::${key}`);
    const lordClan = (b) => { const n = b.factions.filter((f) => f.cat === 'noble' || LORDLY_GOV.has(f.f)).map((f) => f.f)[0]; return n ? clanOfPower(b, n) : null; };
    return (p, b, st, k) => {
      const given = base(p.n).split(/\s+/).slice(0, -1).join(' '); const woman = p.g === 'female'; // today's second name is one word: a two-word given name (Abu Said) stays whole
      if (st === 'noble' && (SOVEREIGN.has(p.ikey) || /monarch/.test(p.title))) return { form: 'the sovereign: one name, of the Golden Kin (the ruling lineage)', name: `${given} of the Golden Kin` };
      if (st === 'noble') {
        const house = clanOfPower(b, p.ik === 'power' ? p.ikey : 'seat');
        if (woman && roll(k + 'wife') < 0.5) return { form: 'noble: a wife, of her own birth clan (a consort clan; she keeps it)', name: `${given} of the ${pickOf(CONSORT.filter((c) => c !== house), k + 'cs')}` };
        return { form: "noble: one name, of the house's great clan (one per noble power, its kin share it)", name: `${given} of the ${house}` };
      }
      if (st === 'servant' && roll(k + 'sv') < 0.6) return { form: "the lord's servant: his office, in plain English", name: `${given} ${OFFICE[p.title] || 'the Steward'}` };
      if (st === 'high' && roll(k + 'hi') < 0.25) return { form: 'a great clan\'s younger kin (the "mostly" share)', name: `${given} of the ${pickOf(GREAT, k + 'g')}` };
      const lc = lordClan(b);
      const table = st === 'country' || st === 'servant'
        ? { one: 30, clan: 35, lordclan: lc ? 10 : 0, father: 20, epi: 15 }
        : { clan: 30, lordclan: lc ? 8 : 0, father: 20, epi: 20, town: 20, office: 10 };
      let form = weighted(table, k + 'form');
      if (form === 'office' && !OFFICE[p.title]) form = 'clan';
      const label = { one: 'one name alone', clan: 'his or her clan: "of the X"', lordclan: "the town's lord's clan (a poorer clansman)", father: 'son of, daughter of, in plain English',
        epi: 'an epithet, in plain English', town: 'of a town (the culture\'s own place-words)', office: 'an office, in plain English' };
      let name;
      if (form === 'one') name = given;
      if (form === 'clan') name = `${given} of the ${pickOf(CLANS, k + 'c')}`;
      if (form === 'lordclan') name = `${given} of the ${lc}`;
      if (form === 'father') name = `${given} ${woman ? 'daughter' : 'son'} of ${pickOf(FATHERS, k + 'f')}`;
      if (form === 'epi') name = `${given} ${pickOf(woman ? EPI_F : EPI_M, k + 'e')}`;
      if (form === 'town') name = `${given} of ${town(k)}`;
      if (form === 'office') name = `${given} ${OFFICE[p.title]}`;
      return { form: label[form], name };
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
const SLUR = CULTURE === 'arabic' ? NAMING_DATA.arabic.surnames[28] : null; // the slot N-12 point 5 (h) and N-17 point 9 (b) rule out; never printed
let skipped = 0;
pick.forEach((b, bi) => {
  const rank = { noble: 0, servant: 1, high: 2, country: 3, middling: 4 };
  const ok = b.people.filter((p) => !(SLUR && String(p.n).includes(SLUR))); skipped += b.people.length - ok.length;
  const shownPeople = bi === 3 ? [...ok].sort((x, y) => rank[standingOf(x, b)] - rank[standingOf(y, b)]).slice(0, quota[bi]) : ok.slice(0, quota[bi]);
  for (const p of shownPeople) {
    if (shown >= N) break;
    const st = standingOf(p, b); const k = `${b.seed}::${p.id}`;
    const r = make(p, b, st, k);
    console.log(`| ${b.tier} ${b.town} | ${p.ikey ?? '-'} | ${p.title} | ${st} | ${p.n} | ${r.name} | ${r.form} |`);
    shown++;
  }
});
if (skipped) console.log(`\n(${skipped} person${skipped > 1 ? 's' : ''} of these four births not shown: today's name carries the list's slur slot; the next person stands in its place.)`);
