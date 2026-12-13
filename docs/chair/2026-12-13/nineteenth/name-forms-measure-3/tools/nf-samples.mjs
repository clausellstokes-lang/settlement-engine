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
  // NAME FORMS MEASURE 3: its three cultures' rows (REPORT (3), each culture's section). Family name first where that
  // world put it first. Small sample pools only; they author no list.
  east_asian: (() => {
    const d = NAMING_DATA.east_asian;
    // THE BLOCKS: the list's own runs, by index (as nf3-shared.mjs reads them).
    const run = (arr, cuts) => { const out = { Chinese: [], Japanese: [], Korean: [] }; let i = 0; for (const [bk, n] of cuts) { out[bk].push(...arr.slice(i, i + n)); i += n; } for (const bk of Object.keys(out)) out[bk] = [...new Set(out[bk])]; return out; };
    const MALE = run(d.maleNames, [['Chinese', 44], ['Japanese', 15], ['Korean', 21], ['Chinese', 22], ['Japanese', 8]]);
    const FEMALE = run(d.femaleNames, [['Chinese', 23], ['Japanese', 19], ['Korean', 13], ['Chinese', 19], ['Japanese', 10]]);
    const SUR = run(d.surnames, [['Chinese', 32], ['Japanese', 19], ['Korean', 21], ['Chinese', 12]]);
    SUR.Korean = SUR.Korean.filter((s) => !['Lim', 'Gang', 'Song'].includes(s)); // one spelling a name (Im, Kang); Song is the Chinese block's
    const blockOf = (b) => { const r = roll(`${b.seed}::block`); return r < 0.5 ? 'Chinese' : r < 0.75 ? 'Japanese' : 'Korean'; };
    const NUM_M = W('Dalang,Erlang,Sanlang,Silang,Wulang,Liulang,Qilang,Balang'); const NUM_F = W('Daniang,Erniang,Sanniang,Siniang,Wuniang');
    const COURT = W('Fujiwara,Minamoto,Taira,Tachibana,Sugawara,Ōe,Kiyohara,Ariwara,Ki,Ono');
    const REGISTER = W('Hata,Ōtomo,Mononobe,Kamo,Haji,Urabe,Kusakabe,Hasebe,Yamabe,Abe,Inbe,Kasuga,Wake,Ōkura,Takahashi,Kudara');
    const WARRIOR = SUR.Japanese; // today's Japanese list, read as the warrior houses' names of their holdings
    const CALLING = W('Tarō,Jirō,Saburō,Shirō,Gorō,Rokurō,Shichirō,Hachirō,Kurō,Jūrō');
    const ME = W('Hirome,Toyome,Masame,Kimime,Tomome,Harume,Akime,Yasume,Nagame,Otome');
    const KO = W('Akiko,Sadako,Takako,Nobuko,Yoshiko,Kanshiko,Masako,Tokiko');
    const SEAT = W('Gyeongju,Gimhae,Andong,Incheon,Haeju,Gwangsan,Pyeongsan,Cheongju,Jinju,Paju');
    const CLOISTER = { Chinese: W('Faming,Huiguang,Zhiyuan,Daoxin,Jingkong,Mingjue,Huijing,Fayun'), Japanese: W('Ryōkai,Shōken,Kakuen,Ninkai,Jōshin,Gyōson,Shōshin,Ryōzen'), Korean: W('Jigwang,Hyejin,Wono,Sunji,Uicheon,Gyeongmyeong,Tanyeon,Haerin') };
    const CLOISTERED = /abbot|abbess|monk|\bnun\b|prior/i;
    const f = (p, b, st, k) => {
      const blk = blockOf(b); const woman = p.g === 'female';
      const today = givenOf(p.n); const pool = (woman ? FEMALE : MALE)[blk];
      const given = pool.includes(today) ? today : pickOf(pool, k + 'g');
      const gl = pool.includes(today) ? '' : '; a given name of the block';
      const houseKey = b.seed + '::' + (p.ik === 'power' ? p.ikey : k);
      if (CLOISTERED.test(String(p.title))) return { form: 'the cloistered: one religious name, the family name left' + gl, name: pickOf(CLOISTER[blk], k + 'cl') };
      if (blk === 'Chinese') {
        if (st === 'noble') { const own = pickOf(SUR.Chinese, houseKey + 's'); const wife = woman && roll(k + 'w') < 0.5; return { form: `noble: surname, given name; nothing in it marks rank${woman ? (wife ? " (the lord's wife: her own surname kept)" : ' (a daughter of the house: its surname)') : ''}` + gl, name: `${wife ? pickOf(SUR.Chinese, k + 'ws') : own} ${given}` }; }
        const num = (st === 'country' && roll(k + 'nm') < 0.5) || (st === 'middling' && roll(k + 'nm') < 0.15);
        if (num) return { form: 'surname and a number-name (the order of birth among the cousins)', name: `${pickOf(SUR.Chinese, k + 's')} ${pickOf(woman ? NUM_F : NUM_M, k + 'n')}` };
        return { form: 'surname, given name' + gl, name: `${pickOf(SUR.Chinese, k + 's')} ${given}` };
      }
      if (blk === 'Japanese') {
        const younger = st === 'high' && roll(k + 'hi') < 0.25;
        if (st === 'noble' && (SOVEREIGN.has(p.ikey) || /monarch/.test(String(p.title)))) return { form: 'the sovereign: one name alone (the ruling house bears no clan name)' + gl, name: given };
        if (st === 'high' && !younger && !/castellan|garrison|commander|marshal|captain/i.test(String(p.title))) return { form: 'an old clan name of the registers, given name (no particle)' + (woman ? ' ("-me")' : gl), name: `${pickOf(REGISTER, k + 'r')} ${woman ? pickOf(ME, k + 'me') : given}` };
        if (st === 'noble' || younger) return { form: (younger ? "a court house's younger child (the \"mostly\" share)" : 'court noble') + ': clan name, "no", given name' + (woman ? ' (in "-ko")' : ''), name: `${pickOf(COURT, (st === 'noble' ? houseKey : k) + 'u')} no ${woman ? pickOf(KO, k + 'ko') : given}` };
        if (st === 'servant' || st === 'high') return { form: "warrior: the house's name and a calling name by order of birth" + (woman ? ' (a woman: her given name in "-me")' : ''), name: `${pickOf(WARRIOR, k + 'h')} ${woman ? pickOf(ME, k + 'me') : pickOf(CALLING, k + 'c')}` };
        const one = (st === 'country' && roll(k + 'one') < 0.8) || (st === 'middling' && roll(k + 'one') < 0.2);
        if (one) return { form: woman ? 'one name alone ("-me")' : 'one name alone (a calling name by order of birth)', name: woman ? pickOf(ME, k + 'me') : pickOf(CALLING, k + 'c') };
        return { form: "an old clan name of the registers, given name (no particle)" + (woman ? ' ("-me")' : gl), name: `${pickOf(REGISTER, k + 'r')} ${woman ? pickOf(ME, k + 'me') : given}` };
      }
      // Korean
      if (st === 'noble') { const own = pickOf(SUR.Korean, houseKey + 's'); const wife = woman && roll(k + 'w') < 0.5; return { form: `noble: surname, given name; the house's clan seat ${pickOf(SEAT, houseKey + 'seat')} stored with the house, not printed${woman ? (wife ? " (the lord's wife: her own surname kept)" : ' (a daughter of the house)') : ''}` + gl, name: `${wife ? pickOf(SUR.Korean, k + 'ws') : own} ${given}` }; }
      const one = (st === 'country' && roll(k + 'one') < 0.5) || (st === 'middling' && roll(k + 'one') < 0.1);
      if (one) return { form: 'one name alone (no surname)' + gl, name: given };
      return { form: 'surname, given name' + gl, name: `${pickOf(SUR.Korean, k + 's')} ${given}` };
    };
    f.blockOf = blockOf;
    return f;
  })(),
  south_asian: (() => {
    const d = NAMING_DATA.south_asian;
    // Words of a living faith or a god's bare name are not a person's label (N-8 point 4 (e)): kept out of these sample pools.
    const SACRED = /^(Ganesh|Krishna|Shiv|Shiva|Vishnu|Murugan|Om|Omkara|Ram|Hari|Balarama|Lakshmana|Laxman|Parshuram|Chitragupta|Jagannath|Ishwar|Mahesh|Durga|Lakshmi|Parvati|Saraswati|Radha|Sita|Ganga|Yamuna|Gayatri|Annapurna|Devaki|Kaikeyyi|Mandodari)$/;
    const FATHERS = d.maleNames.filter((n) => !SACRED.test(n));
    const HUSBANDS = FATHERS;
    const PRE = d.settlementPrefixes.filter((x) => !/^(Vishnu|Shiva|Brahma|Indra|Radha|Uma|Veda|Dharma|Soma|Deva|Kashi|Ganga|Shri)$/.test(x));
    const SUF = d.settlementSuffixes.filter((x) => x !== 'grad');
    const place = (k, town) => { for (let i = 0; i < 9; i++) { const pr = pickOf(PRE, `${k}p${i}`); const s = `${pr}${pickOf(SUF.filter((x) => !pr.toLowerCase().endsWith(x[0])), `${k}s${i}`)}`; if (s !== town) return s; } return 'Navapura'; };
    const TRADE = /smith|weaver|potter|baker|tanner|dyer|carpenter|mason|miller|brewer|fishmonger|butcher|jeweller|merchant|trader|vintner|cooper|chandler|ropemaker|tailor|cobbler|glassmaker|bowyer|apothecary|scribe|innkeeper|tavern keeper|perfumer|oil|garland|spice|cloth|silk|shipwright|boatwright|carver|ferryman|toll|barber|herbalist|healer|midwife/i;
    const tradeOf = (t) => String(t).replace(/^the\s+/, '').replace(/^(master|senior|chief|head)\s+/, '');
    const CLOISTER = W('Vimalabhadra,Shantiprabha,Jnanaraksita,Ratnamati,Dharmabhadra,Shilaprabha,Gunaraksita,Sumati');
    const CLOISTERED = /abbot|abbess|monk|\bnun\b|prior/i;
    return (p, b, st, k) => {
      const given = givenOf(p.n); const woman = p.g === 'female';
      const kin = woman ? 'daughter' : 'son';
      if (CLOISTERED.test(String(p.title))) return { form: 'the cloistered: one religious name, the family left', name: pickOf(CLOISTER, k + 'cl') };
      const seat = (key) => place(key, b.town);
      if (st === 'noble') {
        const s = seat(b.seed + '::' + (p.ik === 'power' ? p.ikey : k));
        if (woman) return { form: 'noble: given name in "-devi", of the house\'s seat (one seat a noble power, shared by its kin)', name: `${/devi$/i.test(given) ? given : `${given}devi`} of ${s}` };
        return { form: "noble: given name, of the house's seat (one seat a noble power, shared by its kin)", name: `${given} of ${s}` };
      }
      if (st === 'high' && roll(k + 'hi') < 0.25) return { form: 'a noble house\'s younger child, of its seat (the "mostly" share)', name: `${woman ? `${given}devi` : given} of ${seat(k)}` };
      const table = st === 'country' ? { father: 40, from: 10, one: 50 } : st === 'servant' ? { father: 70, from: 30 } : st === 'high' ? { father: 65, from: 35 } : { father: 50, trade: 25, from: 25 };
      let form = weighted(table, k + 'form');
      if (form === 'trade' && !TRADE.test(String(p.title))) form = 'father';
      if (form === 'one') return { form: 'one name alone', name: given };
      if (form === 'from') return { form: 'given name, from a village (where the family came from)', name: `${given} from ${place(k + 'v', b.town)}` };
      if (form === 'trade') return { form: 'given name and the trade, in plain English, as the donors\' inscriptions name them', name: `${given} the ${tradeOf(p.title)}` };
      if (woman && st !== 'country' && roll(k + 'wife') < 0.4) return { form: "given name, wife of her husband", name: `${given} wife of ${pickOf(HUSBANDS, k + 'h')}` };
      return { form: `given name, ${kin} of the father`, name: `${given} ${kin} of ${pickOf(FATHERS, k + 'f')}` };
    };
  })(),
  mesoamerican: (() => {
    const d = NAMING_DATA.mesoamerican;
    // The language blocks and the defect classes are CULTURES MEASURE 2's (cm-naming.mjs on this seat's base), read from its text.
    const cm = readFileSync(resolve(ROOT, 'docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-naming.mjs'), 'utf8');
    const grab = (label) => { const m = cm.match(new RegExp(`${label}: W\\((['"])(.*?)\\1\\)`)); return m ? W(m[2]) : []; };
    const NAHUATL = new Set(grab('Nahuatl')); const MAYA = new Set(grab('Maya'));
    const DEFECT = new Set([...grab('"a god\'s name \\(the game has its own gods\\)"'), ...grab('"a place\'s, people\'s or festival\'s name"'), ...grab("'a direction or a calendar unit'"), ...grab("'an office, rank or class word'"), ...grab("'an English epithet'"), ...grab('"another world\'s word \\(Spanish, Quechua; in another culture\'s list\\)"'), ...grab("'a modern given name'"), ...grab("'a truncation'"), 'Xib', 'Ek Chuah', 'Hunahpu', 'Kinich', 'Tlazolteotl', 'Moctezuma', 'Cuauhtemoc', 'Nezahualcoyotl', 'Tlacaelel', 'Acamapichtli', 'Ahuitzotl', 'Axayacatl', 'Itzcoatl', 'Tezozomoc', 'Pakal']);
    const ok = (arr, set) => arr.filter((n) => set.has(n) && !DEFECT.has(n));
    const N_MEN = ok(d.maleNames, NAHUATL); const N_WOMEN = ok(d.femaleNames, NAHUATL);
    const M_MEN = ok(d.maleNames, MAYA); const M_WOMEN = ok(d.femaleNames, MAYA); const PATRONYM = ok(d.surnames, MAYA);
    const ORDER = W('Tiacapan,Teicuh,Tlaco,Xoco'); // a woman's birth-order names (sample data; McCaa's census reading)
    const NUM = W('One,Two,Three,Four,Five,Six,Seven,Eight,Nine,Ten,Eleven,Twelve,Thirteen');
    const SIGN = W('Crocodile,Wind,House,Lizard,Serpent,Death,Deer,Rabbit,Water,Dog,Monkey,Grass,Reed,Jaguar,Eagle,Vulture,Movement,Flint,Rain,Flower');
    const day = (k) => `${pickOf(NUM, k + 'dn')} ${pickOf(SIGN, k + 'ds')}`;
    const tzin = (n) => `${n.replace(/(tli|tl|li)$/, '')}tzin`;
    const blockOf = (b) => { const r = roll(`${b.seed}::block`); return r < 0.4 ? 'Nahua' : r < 0.8 ? 'Maya' : 'Zapotec'; };
    const USED = new Map(); // no whole name twice in a town: a deterministic re-pick by the card's key, as NF-4 proposes
    const f = (p, b, st, k) => {
      const used = USED.get(b.seed) || new Set(); USED.set(b.seed, used);
      for (let i = 0; i < 40; i++) {
        const r = inner(p, b, st, i ? `${k}#${i}` : k, i > 0, k);
        if (!used.has(r.name)) { used.add(r.name); return i ? { ...r, form: `${r.form}; re-picked (no whole name twice)` } : r; }
      }
      return inner(p, b, st, k, false, k);
    };
    const inner = (p, b, st, k, repick, k0) => {
      const blk = blockOf(b); const woman = p.g === 'female'; const today = repick ? '' : givenOf(p.n);
      const houseKey = b.seed + '::' + (p.ik === 'power' ? p.ikey : k0);
      const lordly = st === 'noble' || (st === 'high' && roll(k0 + 'hi') < 0.25);
      const share = st === 'noble' ? 'lord' : 'a lord\'s younger kin (the "mostly" share)';
      if (blk === 'Zapotec') return { form: `${lordly ? `${share}: ` : ''}a calendar name, the day of birth, in plain English (the rank in the title alone)`, name: day(k) };
      if (blk === 'Nahua') {
        const pool = woman ? N_WOMEN : N_MEN;
        let base; let how;
        if (woman && roll(k + 'ord') < 0.7) { base = pickOf(ORDER, k + 'o'); how = "a woman's birth-order name"; }
        else if (!woman && !lordly && roll(k + 'cal') < 0.3) { base = day(k); how = 'a calendar name, the day of birth, in plain English'; }
        else { base = pool.includes(today) ? today : pickOf(pool, k + 'g'); how = 'one personal name' + (pool.includes(today) ? '' : ' (a Nahuatl name of the block)'); }
        const isDay = /^(One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen) /.test(base);
        if (lordly && !isDay) return { form: `${share}: one name with the reverential "-tzin"`, name: tzin(base) };
        const younger = !woman && roll(k + 'yg') < (['noble', 'high'].includes(st) ? 0.1 : 0.025);
        return { form: (lordly ? `${share}: ` : '') + how + (younger ? '; the Younger (a forebear\'s name)' : ''), name: base + (younger ? ' the Younger' : '') };
      }
      // Maya
      const pool = woman ? M_WOMEN : M_MEN;
      const given = pool.includes(today) ? today : pickOf(pool, k + 'g');
      const gl = pool.includes(today) ? '' : '; a Maya given name of the block';
      const father = st === 'noble' ? pickOf(PATRONYM, houseKey + 'pat') : pickOf(PATRONYM, k + 'pat');
      const married = st === 'noble' || roll(k + 'm') < (st === 'country' ? 0.3 : 0.5);
      if (!married) return { form: "given name and the father's lineage name" + gl, name: `${given} ${father}` };
      const mother = pickOf(PATRONYM.filter((x) => x !== father), k + 'mat');
      return { form: `${st === 'noble' ? "noble (the house's lineage last, shared by its kin): " : 'married: '}given name, the mother's lineage, the father's lineage` + gl, name: `${given} ${mother} ${father}` };
    };
    f.blockOf = blockOf; f.blocks = ['Nahua', 'Maya', 'Zapotec'];
    return f;
  })(),
};

const make = FORMS[CULTURE];
if (!make) { console.log(`nf-samples: no FORMS row for ${CULTURE}`); process.exit(1); }
const thorps = births.filter((b) => b.size === 'thorp').sort((a, b) => b.people.length - a.people.length);
const nobleCount = (b) => b.people.filter((p) => standingOf(p, b) === 'noble').length;
const big = births.filter((b) => b.size === 'city' || b.size === 'metropolis').sort((a, b) => nobleCount(b) - nobleCount(a) || a.seed.localeCompare(b.seed));
const pick = [thorps[0], ...['village', 'town'].map((s) => births.find((b) => b.size === s && b.seed.endsWith('-0'))), big[0]].filter(Boolean);
// NAME FORMS MEASURE 3: a culture ruled by blocks shows every block. A missing block takes the place of a slot (the
// village, then the town, then the thorp) whose block stands twice among the four, by the first fresh birth of that
// slot's tier in the missing block.
if (make.blockOf) for (const blk of (make.blocks || ['Chinese', 'Japanese', 'Korean'])) {
  if (pick.some((b) => make.blockOf(b) === blk)) continue;
  for (const i of [1, 2, 0]) {
    const mine = make.blockOf(pick[i]);
    if (pick.filter((b) => make.blockOf(b) === mine).length < 2) continue;
    const alt = births.filter((b) => b.size === pick[i].size && make.blockOf(b) === blk).sort((a, b) => b.people.length - a.people.length)[0];
    if (alt) { pick[i] = alt; break; }
  }
}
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
    console.log(`| ${b.tier} ${b.town}${make.blockOf ? ` (${make.blockOf(b)} block)` : ''} | ${p.ikey ?? '-'} | ${p.title} | ${st} | ${p.n} | ${r.name} | ${r.form} |`);
    shown++;
  }
});
