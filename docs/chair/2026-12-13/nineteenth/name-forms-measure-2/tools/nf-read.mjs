#!/usr/bin/env node
/**
 * nf-read.mjs (NAME FORMS MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/name-forms-measure/tools/nf-read.mjs <cast.jsonl from nf-cast.mjs> [--set=banked|fresh|all]
 *
 * Reads the births nf-cast.mjs wrote and prints, by tier and by culture: the words of a stored name; whole names two
 * people of one town share; last words shared; the kin the cast knows (ties of kind 'family', by the relation their
 * prose names, and whether the two share a last word today); the cards seated at noble-aligned houses (THE MARKS
 * below); and, per culture, the share of people whose second name is of each KIND (the list read by eye, this seat's
 * reading, recalled and not sourced: the report says which kinds its sources bear out), with the names that imply
 * nobility and where their bearers sit.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const [path, ...flags] = process.argv.slice(2);
const SET = (flags.find((f) => f.startsWith('--set=')) || '--set=all').split('=')[1];
const W = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const births = readFileSync(path, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((b) => SET === 'all' || b.set === SET);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];

/** THE MARKS OF A NOBLE-ALIGNED SEAT. The catalogue's: the lord's and the ruler's houses of government. The cast's: a
 * power whose category is 'noble', or a governing power whose name is a lord's or a ruler's. */
const NOBLE_HOUSES = new Set(["Lord's reeve", "Lord's steward", "Lord's appointee", 'Noble governor', 'Royal seat', 'Palace/government complex']);
const LORDLY_GOV = new Set(['Feudal Stewardship', 'Noble Governorship', 'Royal Authority', 'Ducal Governorship']);
const nobleSeat = (p, b) => {
  const noblePowers = new Set(b.factions.filter((f) => f.cat === 'noble' || LORDLY_GOV.has(f.f)).map((f) => f.f));
  if (NOBLE_HOUSES.has(p.ikey)) return 'house';
  if (p.ik === 'power' && noblePowers.has(p.ikey)) return 'power face';
  if ((p.mem || []).some((m) => noblePowers.has(m))) return 'member';
  return null;
};

/** THE LISTS BY KIND (second names; the seat's reading by eye). A name in no set is 'unread'. */
const KINDS = {
  germanic: {
    'trade or office': W('Müller,Schmidt,Bauer,Wagner,Fischer,Weber,Meyer,Schneider,Richter,Koch,Becker,Schulz,Hoffmann,Schäfer,Schröder,Zimmermann,Krüger,Köhler,Maier,Huber,Wirth,Keller,Brauer,Pfeiffer,Schenk,Forster,Gärtner,Jäger,Vogt,Zimmerer,Meister,Schmitt,Mayer,Schubert,Lehmann,Stahl'),
    "a father's given name": W('Werner,Walter,Herrmann,Dietrich,Wenzel,Frank,Ott,Lenz,Theis,Noll,Hartmann,Uhl,Ihle'),
    'a place or dwelling': W('Gruber,Berger,Steiner,Moser,Baum,Brandt,Fischbach,Waldmann'),
    'a nickname': W('Klein,Wolf,Braun,Krause,Lange,Schwarz,Fuchs,Vogel,Jung,Haas,Fink,Adler,Groß,Roth,Weis,Weise,Held,Reich,Sauer,Licht,Neumann,Naumann,Deutsch,Pfaff,Kern,Engel,Friedmann'),
    'a rank word (count, prince, emperor, knight)': W('Graf,Prinz,Kaiser,Ritter'),
    'ornamental, of a later age': W('Goldstein,Rosenfeld,Eisenberg,Steinberg'),
    'a bare word, not a name as written': W('Kauf,Voll,Neu,Treue'),
  },
  norse: {
    "a father's name, a son's form (every entry)": null,
    "a king's or a saga's famous man's son": W('Ragnarsson,Haraldsson,Olafsson,Magnusson,Gormsson,Njálsson,Grettisson,Snorrason,Egilsson,Amlethsson,Sigurðarson,Halfdarson'),
    'a later spelling or a later name (Anders, Sven, Magnus)': W('Andersson,Svensson,Magnusson,Eriksson'),
    'a common word, not a name (ship, warrior, wolf-coats, red)': W('Knarrarsson,Drengsson,Ulfheðnarson,Raudsson,Vargsson'),
    'garbled': W('Magnrsson,Hrollasson,Lifolfsson,Nidudsson,Halfdarson'),
  },
  celtic: {
    'a great Gaelic house (kings and lords)': W("O'Brien,MacCarthy,O'Connor,O'Neill,O'Donnell,MacDonald,O'Sullivan,O'Flaherty,MacNamara,MacGregor,MacLean,MacKenzie,MacLachlan,MacPherson,MacAlister"),
    'an Anglo-Norman or Lowland house or name': W('Fitzgerald,Burke,Walsh,Power,Roche,Tobin,Sweetman,Jordan,Clifford,Thornton,Gordon,Hay,Grant,Forbes,Drummond,Erskine,Dunbar,Livingstone,Johnston,Chisholm,Colquhoun,Innes,Menzies,Beaton,Lamont'),
    "a Gaelic descent name with its O' or Mac": W("MacCormack,O'Dwyer,O'Gorman,O'Halloran,O'Leary,O'Mahony,O'Meara,O'Riordan,MacBride,MacCulloch,MacEwan,MacGillivray,MacIntyre,MacMillan,MacQuarrie,MacRae,MacSween,MacTaggart,MacTavish,MacWhirter"),
    "a Gaelic descent name with its O' or Mac dropped (the modern English form)": W('Murphy,Kelly,Sullivan,Ryan,Doyle,Quinn,Lynch,Murray,Brennan,Byrne,Doherty,Flaherty,Gallagher,Hayes,Kennedy,Larkin,Nolan,Reilly,Sheridan,Daly,Farrell,Hennessy,Kavanagh,Shaughnessy,Treacy,Whelan,Carey,Ward'),
    'Welsh': [],
  },
  slavic: {
    "an East Slavic father's-name surname (-ov, -ev, -in)": W('Ivanov,Petrov,Sidorov,Pavlov,Fedorov,Aleksandrov,Alexeyev,Andreyev,Bogdanov,Borisov,Davydov,Denisov,Dmitriev,Egorov,Frolov,Ilyin,Karpov,Klimov,Lazarev,Loginov,Makarov,Mikhailov,Nikitin,Nikolayev,Osipov,Saveliev,Semyonov,Stepanov,Tarasov,Titov,Vasilyev'),
    'an East Slavic nickname surname': W('Volkov,Sokolov,Lebedev,Kozlov,Morozov,Bykov,Golubev,Kiselev,Komarov,Krylov,Kudryavtsev,Medvedev,Orlov,Smirnov,Solovyov,Vorobev,Zaytsev,Zhukov,Novikov,Tretyakov,Gusev,Korolev'),
    "a trade or office in a father's form (smith's son, priest's son)": W('Kuznetsov,Kovalev,Kovalyov,Popov,Kovačević'),
    'a dynasty': W('Romanov'),
    'a clergy school name of a later age': W('Vinogradov'),
    'a South Slavic -ić surname (another block)': W('Babić,Cvjetković,Đorđević,Filipović,Grbić,Ilić,Jovanović,Lazić,Marković,Nikolić,Obradović,Petrović,Rakić,Simić,Todorović,Vasić,Vuković,Zdravković,Antonović,Blagojević,Čupić,Đurić,Erić,Gavrilović,Janković,Kostić,Lukić,Matić,Hadžić,Horvat'),
    "a woman's form in the common list": W('Zhukova'),
  },
  latin: {
    'a famous Roman (reads as one man)': W('Caesar,Cicero,Cato,Brutus,Nero,Scipio,Tacitus,Varro,Nerva,Geta,Lepidus,Publicola,Torquatus,Corvinus,Metellus,Piso,Dolabella,Regulus,Strabo,Fronto,Flaccus,Naso'),
    'an imperial or great gens name': W('Aurelius,Flavius,Julianus,Opimius,Pacuvius,Rutilius'),
    'a nickname cognomen': W('Maximus,Severus,Aquila,Gallus,Rufus,Silanus,Bassus,Calvus,Capito,Celer,Cordus,Crispus,Denter,Gratus,Laenas,Lateranus,Macer,Moderatus,Pansa,Paullus,Plancus,Pulvillus,Sabinus,Scaeva,Serranus,Tubertus,Ursus,Vetus,Volso,Albinus,Balbus,Caepio,Dentatus,Falco,Geminus,Laevinus,Nasica,Ravilla,Varus,Afer,Barba,Calvinus,Gurges,Hispallus,Imperiosus,Laevus,Merula'),
    'a trade': W('Figulus,Salinator'),
    'a class word': W('Eques'),
    "a god's name": W('Quirinus'),
    'a given name, not a family name (praenomen; Greek names)': W('Hostus,Mamercus,Orestes,Zoilus,Perdix'),
  },
  greek: {
    'an imperial dynasty': W('Komnenos,Comnenus,Doukas,Angelos,Laskaris,Palaiologos,Palaiolagos,Kantakouzenos,Lekapenos,Phokas,Vatatzes,Botaneiates,Rhangabe'),
    'a great Byzantine house': W('Akropolites,Argyros,Bryennios,Vryennios,Dalassenos,Gabalas,Glabas,Kontostephanos,Melissenos,Philanthropenos,Skleros,Tarchaneiotes,Tornikes,Tornikios,Raoul,Synadenos,Strategopoulos,Kamytzes,Muzalon,Nestongos,Mosele,Xiphilinos,Zaoutzes,Choniates,Attaleiates,Chomatenos,Chortasmenos,Chrysoberges,Drimys,Exazenos,Gregoraios,Hexamilites,Hyaleas,Iasites,Kataphloron,Kurtikios,Kyriadotes,Limniotes,Makrembolites,Nikerites,Oinaios,Phakrases,Triakontaphyllos,Xerokampos,Zonoras'),
    'a nickname': W('Melas'),
    "a father's-name form of a later age (-poulos)": W('Photeinopoulos,Voulgaropoulos'),
    'a given name, not a family name': W('Alexios,Niketas,Zoe,Zotikos,Kalojan'),
    'an office': W('Protostrator'),
    "a woman's form in the common list": W('Skleraina'),
  },
  arabic: {
    "a father's name (ibn)": W('ibn Ahmed,ibn Rashid,ibn Khalid,ibn Ali,ibn Abbas,ibn Musa,ibn Umar'),
    'a famous scholar or traveller (reads as one man)': W('al-Farabi,al-Ghazali,al-Jazari,al-Kindi,al-Tabari,al-Tusi,ibn Battuta,ibn Jubayr,ibn Khaldun,ibn Rushd,ibn Sina,ibn Tufayl,ibn Zuhr,ibn Arabi,ibn Hajar,ibn Hazm,ibn Qutayba,ibn Taymiyya,al-Bukhari,al-Rifai,al-Waqqas'),
    'a place of origin (nisba)': W('al-Basri,al-Dimashqi,al-Isfahani,al-Masri,al-Misri,al-Mawsili,al-Rumi,al-Suri,al-Yamani,al-Andalusi,al-Baghdadi,al-Fasi,al-Halabi,al-Iraqi,al-Libi,al-Maghribi,al-Najdi,al-Omani'),
    'a tribe or a descent (nisba)': W('al-Qurashi,al-Tamimi,al-Zubayri,al-Rashidi,al-Jabiri,al-Karimi,al-Sahli,al-Yafi,al-Hassan,al-Nuri'),
    'a dynasty': W('al-Umayyad'),
    'a name of God, bare': W('al-Rahman,al-Malik,al-Qadir,al-Aziz,al-Jabbar'),
    "a ruler's regnal epithet": W('al-Amin,al-Hakim,al-Zahir'),
    "a fragment of an honorific ('of the faith', 'of the state')": W('al-Din,al-Dawla'),
  },
  steppe: {
    'a clan or lineage': W("Borjigin,Kiyad,Jadaran,Taichiud,Tayichi'ud,Barlas,Jalayir,Suldus,Mangghud,Noyakin,Besud,Budaad,Arulad,Geniges,Olqunu'ud,Qatagin,Salji'ud,Dörbete,Ba'arin,Yorqin,Jirgin,Arlat,Qonggirad,Ongirad,Önggirad"),
    'a people or confederation': W('Kereit,Naiman,Merkit,Ongut,Tanghud,Kipchak,Qipchaq,Oirat,Nogai,Kazakh,Uzbek,Kyrgyz,Uighur,Cumans,Kalmyk,Tatar,Bashkir,Kumyk,Karachay,Balkar,Karakalpak'),
    'a city or a land': W('Urgench,Samarkand,Bukhara,Fergana,Merv,Khwarezm'),
    'a dynasty or a khanate': W('Chagatai,Ilkhan,Ghurid,Seljuk,Ghaznavid,Timurid,Shaybanid,Mughal,Zunghar,Dzungar'),
    "the imperial clan": W('Borjigin'),
  },
  east_asian: {
    'Chinese': W('Chen,Wang,Zhang,Liu,Li,Yang,Huang,Zhao,Wu,Zhou,Sun,Zhu,Ma,Guo,He,Luo,Gao,Lin,Zheng,Xiao,Xu,Tang,Cao,Hu,Liang,Deng,Xie,Wei,Song,Dong,Lu,Pan,Feng,Ouyang,Bai,Mao,Qian,Ren,Shen,Tian,Xia,Yin,Zhan'),
    'Japanese (the commonest of today, mostly of the 1870s)': W('Sato,Suzuki,Tanaka,Watanabe,Ito,Yamamoto,Nakamura,Kobayashi,Kato,Yoshida,Yamada,Sasaki,Yamaguchi,Matsumoto,Inoue,Kimura,Hayashi,Shimizu,Yamazaki'),
    'Korean': W('Kim,Lee,Park,Choi,Jung,Kang,Cho,Yoon,Lim,Han,Oh,Shin,Kwon,Jang,Im,Ryu,An,Bae,Moon,Gang'),
  },
  south_asian: {
    'a caste, community or varna name': W('Acharya,Banerjee,Bhat,Bhatt,Chatterjee,Dixit,Dubey,Goswami,Gupta,Iyer,Iyengar,Jha,Joshi,Khatri,Mishra,Mukhopadhyay,Mukherjee,Nair,Naidu,Pandey,Pillai,Reddy,Sharma,Shastri,Shrivastava,Sinha,Trivedi,Upadhyay,Varma,Verma,Yadav,Pandya,Kapoor,Kapur,Khanna,Mehta,Ahuja,Bajaj,Sahni,Seth,Mahajan,Sahu,Panda,Das,Dutta,Ghosh,Basu,Bose,Roy,Shah,Parekh,Patel,Rao,Nayak,Hazra,Lal,Prasad,Balan,Giri'),
    'an office or a title': W('Bakshi,Chaudhary,Choudhry,Desai,Deshpande,Kulkarni,Patil,Thakur,Sarkar,Chakravarti,Wali'),
    "a living faith's own word or community": W('Jain,Kaur,Singh'),
    'a given name, not a family name': W('Kumar,Anand,Rajan,Devdas,Oommen,Narayanan,Srinivasan,Subramanian'),
    'one famous family': W('Tagore'),
  },
  mesoamerican: {
    'a Maya lineage name (a patronym)': W('Balam,Caan,Chan,Chel,Chi,Chuc,Coh,Cohuoh,Dzul,Ek,Hau,Ixim,Kab,Kanil,Kin,Koh,Ku,May,Moo,Nah,Ox,Pech,Puc,Tec,Tut,Tzuc,Ucan,Uc,Ul,Uoc,Xib,Xiu,Xoc,Xul,Yam,Yax,Zam,Zaz,Zo,Cauac,Dzunum,Oc,Quej,Vukub,Yaxche,Tun,Lahun,Xaman,Tamalte,Paxbolon,Kakupacal,Nacxit'),
    'an office or a class word': W('Ahau,Batab,Holpop,Jalach,Maceual'),
    "a god's name": W('Bacab,Itzam'),
    "a place's or a people's name": W('Itza,Acalan,Sacapul,Uman,Zuyua,Nauat'),
    "another world's word (Spanish)": W('Ramillete,Zapote'),
  },
};
/** Names that IMPLY NOBILITY to a table today (this seat's reading): the sets above that name a great house, a dynasty,
 * an imperial clan or a rank. */
const NOBLE_KINDS = {
  germanic: ['a rank word (count, prince, emperor, knight)'], celtic: ['a great Gaelic house (kings and lords)'],
  slavic: ['a dynasty'], latin: ['a famous Roman (reads as one man)', 'an imperial or great gens name'],
  greek: ['an imperial dynasty', 'a great Byzantine house'], arabic: ['a dynasty'], steppe: ['the imperial clan', 'a dynasty or a khanate'],
  south_asian: ['an office or a title'], mesoamerican: ['an office or a class word'], norse: ["a king's or a saga's famous man's son"], east_asian: [],
};
/** the name as drawn: the collision qualifier (npcDisplayNames.js :: disambiguateNPCDisplayNames) set aside */
const base = (n) => String(n).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+the (Eldest|Elder|Younger)( [IVXL]+)?$/, '').trim();
const qualified = (n) => base(n) !== String(n).trim();
const lastWord = (n) => base(n).split(/\s+/).pop();
const second = (n, culture) => { // the drawn second name: the longest list entry the name ends with
  const list = NAMING_DATA[culture]?.surnames || [];
  let best = null; for (const s of list) if (base(n).endsWith(' ' + s) && (!best || s.length > best.length)) best = s; return best;
};
const pct = (a, b) => (b ? `${Math.round((1000 * a) / b) / 10}%` : '-');
const row = (...c) => console.log(`| ${c.join(' | ')} |`);

console.log(`births ${births.length} (set ${SET})`);
// 1. words of a stored name, by culture
const words = {};
for (const b of births) for (const p of b.people) { const k = b.culture; const w = base(p.n).split(/\s+/).length; (words[k] ||= {})[w] = (words[k][w] || 0) + 1; }
console.log('\n## words in a stored name, by culture'); row('culture', 'people', '1', '2', '3', '4+');
for (const [k, v] of Object.entries(words)) { const t = Object.values(v).reduce((a, x) => a + x, 0); row(k, t, v[1] || 0, v[2] || 0, v[3] || 0, Object.entries(v).filter(([w]) => w >= 4).reduce((a, [, x]) => a + x, 0)); }
// 2-5. by tier
console.log('\n## by tier: cast, whole names shared, last words shared, kin, noble-aligned seats');
row('tier', 'births', 'cards (mean)', 'towns where two drew one whole name (before the qualifier)', 'people so drawn; of them printed with a qualifier', 'people sharing a last word', 'family ties (mean)', 'ties whose ends share a last word', 'cards at noble-aligned seats (mean; towns with any)');
for (const t of TIERS) {
  const bs = births.filter((b) => b.tier === t); if (!bs.length) continue;
  let cards = 0, twinTowns = 0, twinPeople = 0, lastShared = 0, ties = 0, tieSame = 0, noble = 0, nobleTowns = 0;
  for (const b of bs) {
    cards += b.people.length;
    const byName = {}; for (const p of b.people) byName[base(p.n)] = (byName[base(p.n)] || 0) + 1;
    const tw = Object.values(byName).filter((c) => c > 1); if (tw.length) twinTowns++; twinPeople += tw.reduce((a, c) => a + c, 0);
    const byLast = {}; for (const p of b.people) byLast[lastWord(p.n)] = (byLast[lastWord(p.n)] || 0) + 1;
    lastShared += Object.values(byLast).filter((c) => c > 1).reduce((a, c) => a + c, 0);
    ties += b.ties.length; for (const x of b.ties) if (lastWord(x.a) === lastWord(x.b)) tieSame++;
    const nb = b.people.filter((p) => nobleSeat(p, b)).length; noble += nb; if (nb) nobleTowns++;
  }
  const qn = bs.reduce((a, b) => a + b.people.filter((p) => qualified(p.n)).length, 0);
  row(t, bs.length, (cards / bs.length).toFixed(1), `${twinTowns} (${pct(twinTowns, bs.length)})`, `${twinPeople}; ${qn}`, `${lastShared} of ${cards} (${pct(lastShared, cards)})`, (ties / bs.length).toFixed(2), `${tieSame} of ${ties}`, `${(noble / bs.length).toFixed(2)}; ${nobleTowns} (${pct(nobleTowns, bs.length)})`);
}
// kin by the relation the prose names
const rel = {}; for (const b of births) for (const x of b.ties) {
  const d = x.d || ''; const k = /married into/.test(d) ? 'married into the other\'s family' : /in-laws/.test(d) ? 'in-laws' : /half-sibling/.test(d) ? 'half-siblings raised in one house' : /cousins/.test(d) ? 'cousins' : /godparent/.test(d) ? 'godparent to the other\'s child' : 'family, the relation unnamed';
  rel[k] = (rel[k] || 0) + 1; }
console.log('\n## the family ties by the relation their prose names'); for (const [k, v] of Object.entries(rel)) row(k, v);
// noble-aligned seats by mark
const marks = {}; for (const b of births) for (const p of b.people) { const m = nobleSeat(p, b); if (m) marks[m] = (marks[m] || 0) + 1; }
console.log('\n## noble-aligned seats by mark'); for (const [k, v] of Object.entries(marks)) row(k, v);
// 6-7. per culture, kinds
console.log('\n## per culture: the second name by kind (people), and the names that imply nobility');
for (const k of Object.keys(KINDS)) {
  const bs = births.filter((b) => b.culture === k); if (!bs.length) continue;
  const people = bs.flatMap((b) => b.people.map((p) => ({ ...p, b })));
  const counts = {}; const unreadIdx = new Set(); let unread = 0, nobleNamed = 0, nobleNamedAtSeat = 0, women = 0, womenMale = 0;
  for (const p of people) {
    const s = second(p.n, k); let hit = false;
    for (const [kind, set] of Object.entries(KINDS[k])) if (set && set.includes(s)) { counts[kind] = (counts[kind] || 0) + 1; hit = true; }
    if (!hit && !Object.values(KINDS[k]).some((v) => v === null)) { unread++; unreadIdx.add(NAMING_DATA[k].surnames.indexOf(s)); }
    if ((NOBLE_KINDS[k] || []).some((kind) => (KINDS[k][kind] || []).includes(s))) { nobleNamed++; if (nobleSeat(p, p.b)) nobleNamedAtSeat++; }
    if (p.g === 'female' && ['norse', 'celtic', 'slavic', 'arabic'].includes(k)) { women++; if (/(son|sson)$/.test(s || '') || /^(ibn |Mac|O')/.test(s || '') || (/(ov|ev|in)$/.test(s || '') && k === 'slavic')) womenMale++; }
  }
  console.log(`\n### ${k}: ${bs.length} births, ${people.length} people; list ${NAMING_DATA[k].surnames.length} second names; a thorp draws ${Math.max(3, Math.round(NAMING_DATA[k].surnames.length * 0.12))}`);
  for (const [kind, v] of Object.entries(counts)) row(kind, `${v} (${pct(v, people.length)})`, `${(KINDS[k][kind] || []).length} entries`);
  if (unread) row('unread by this table (list index; the entry is not repeated here)', unread, [...unreadIdx].join(','));
  row('a name that implies nobility (by NOBLE_KINDS)', `${nobleNamed} (${pct(nobleNamed, people.length)})`, `of them at a noble-aligned seat: ${nobleNamedAtSeat}`);
  if (women) row("women bearing a man's form (son, ibn, Mac, O', -ov/-ev/-in)", `${womenMale} of ${women}`, '');
  const thorp = NAMING_DATA[k].surnames.slice(0, Math.max(3, Math.round(NAMING_DATA[k].surnames.length * 0.12)));
  console.log(`thorp's draw: ${thorp.map((s) => s + ' [' + (Object.entries(KINDS[k]).filter(([, v]) => v && v.includes(s)).map(([kind]) => kind.split(' ').slice(0, 3).join(' ')).join('; ') || '?') + ']').join(', ')}`);
}
// blended towns
const mixed = births.filter((b) => b.culture === 'mixed');
if (mixed.length) { let two = 0, ppl = 0; for (const b of mixed) for (const p of b.people) { ppl++; const ks = Object.keys(KINDS).filter((k) => second(p.n, k)); const given = String(p.n).split(/\s+/)[0]; const gk = Object.keys(NAMING_DATA).filter((k) => (NAMING_DATA[k].maleNames || []).concat(NAMING_DATA[k].femaleNames || []).includes(given)); if (ks.length && gk.length && !ks.some((k) => gk.includes(k))) two++; }
  console.log(`\n## blended ('mixed') towns: ${mixed.length} births, ${ppl} people; given name and second name of no common culture: ${two} (${pct(two, ppl)})`); }
