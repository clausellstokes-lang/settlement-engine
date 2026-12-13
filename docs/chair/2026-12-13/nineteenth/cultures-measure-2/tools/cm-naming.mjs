#!/usr/bin/env node
/**
 * cm-naming.mjs (CULTURES MEASURE 2; a measure, it changes nothing under src or tests). ASIAN MEASURE 1's
 * am-naming-ea.mjs made general by culture, its language blocks and defect classes read from a table below.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-naming.mjs <render-plan.json> <renderDir> --culture=<key>
 *
 * Question (2), the naming list (src/data/namingData.js, the culture's entry). THE LIST READ BY EYE: each given name,
 * surname, town prefix and town suffix is placed in a language block and, where it is one, a defect class, by the sets
 * in BLOCKS below (a name the sets do not hold is counted as unplaced and listed). Then each row of the plan whose birth
 * resolves to the culture is born again through the pipeline alone (the render's config) and its people's names read
 * from the record (`npcs[].name`, drawn by npcGenerator.js :: pickFirst as "<given> <surname>", the surname from the
 * list's first N by tier). A HYBRID is a person whose given name and surname share no language block. Each count is
 * given over the record and as printed (the person's full name found in any view of the render). Then the town names
 * (prefix and suffix, npcGenerator.js :: settlement name, prefix + suffix): the share of the list's own combinations
 * whose two halves share no block, and the births' own names. Then which of the culture's own title and office words
 * print at all, as am-naming-ea.mjs does.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const [planPath, renderDir, ...flags] = process.argv.slice(2);
const CULTURE = (flags.find((f) => f.startsWith('--culture=')) || '--culture=mesoamerican').split('=')[1];
const W = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

/** THE LIST READ BY EYE, per culture: blocks (a language or a register) and defect classes, each a set of entries. */
const BLOCKS = {
  mesoamerican: {
    blocks: {
      Nahuatl: W('Acamapichtli,Ahuitzotl,Axayacatl,Chimalli,Coatl,Cuauhtemoc,Itzcoatl,Moctezuma,Nezahualcoyotl,Tlacaelel,Tezozomoc,Xolotl,Yaotl,Zuma,Quetzal,Xipe,Acatl,Cipactli,Ehecatl,Ollin,Tochtli,Xochitl,Atl,Calli,Itzcuintli,Mazatl,Ozomatli,Quiahuitl,Tecpatl,Xochitecatl,Yohualli,Cuauhtli,Huitzil,Iztli,Metztli,Nahui,Ome,Patli,Quetzalli,Tlazolteotl,Xiuhcoatl,Atotoztli,Chimalxochitl,Coatlicue,Huitzilxochitl,Itzpapalotl,Malinalxochitl,Miyahuaxochitl,Quetzalxochitl,Teyacapan,Tlacochcalco,Xochicueitl,Xochiquetzal,Yaocihuatl,Citlali,Yaretzi,Nauat,Nacxit,Maceual,Zapote'),
      Maya: W("Bakab,Balam,Chac,Chan,Ek,Hunab,Itzam,Tepeu,Kan,Kukulcan,Muluc,Pakal,Xib,Yum,Zac,Kisin,Acna,Akna,Ixchel,Ix Chup,Kanleox,Muyal,Noh Ek,Sak,Utzil,Xaman,Yaxal,Zuhuy,Dzuna,Ixquil,Kaban,Lamat,Nicte,Oc,Pixan,Tun,Uinal,Winal,Xoc,Yax,Zipna,Ahulane,Bolontiku,Chac Chel,Dzizib,Ek Chuah,Hunahpu,Imix,Kinich,Lakin,Xibalta,Itzel,Ahau,Batab,Caan,Chel,Chi,Chuc,Coh,Cohuoh,Dzul,Hau,Itza,Ixim,Kab,Kanil,Kin,Koh,Ku,May,Moo,Nah,Ox,Pech,Puc,Tec,Tut,Tzuc,Ucan,Uc,Ul,Uoc,Xiu,Xul,Yam,Zam,Zaz,Zo,Zuyua,Acalan,Bacab,Cauac,Dzunum,Holpop,Jalach,Kakupacal,Lahun,Maceual,Paxbolon,Quej,Sacapul,Tamalte,Uman,Vukub,Yaxche,Huana"),
      Zapotec: W('Cosij,Daniyya,Dzaui,Guelagetza,Huijatoo,Pitao,Tao,Uijah,Yagul,Zaachila'),
      'English gloss': W('Jaguar,Jaguar Claw,Rain,Smoke,Storm,Wind,Flint,Maize,Reed,Snake,Moon,Star,Flower,Jade,Morning Star,Night,Owl,Rain Goddess,Sky Woman,Thunder,Underworld Queen,Venus Woman,Water Lily,Yellow Corn'),
      Spanish: W('Veloz,Ramillete'),
      Quechua: W('Puma'),
      'unplaced (Luchtan, Nakul)': W('Luchtan,Nakul'),
    },
    classes: {
      "a god's name (the game has its own gods)": W('Xolotl,Chac,Hunab,Itzam,Tepeu,Kukulcan,Bakab,Kisin,Xipe,Cosij,Dzaui,Pitao,Ehecatl,Tlazolteotl,Coatlicue,Itzpapalotl,Xochiquetzal,Ixchel,Acna,Akna,Kanleox,Ahulane,Bolontiku,Chac Chel,Ek Chuah,Hunahpu,Kinich,Malinalxochitl,Bacab'),
      "a place's, people's or festival's name": W('Guelagetza,Xochitecatl,Yagul,Zaachila,Tlacochcalco,Xibalta,Itza,Nauat,Acalan,Sacapul,Uman,Zuyua'),
      'a direction or a calendar unit': W('Xaman,Lakin,Uinal,Winal,Tun,Nahui,Ome'),
      'an office, rank or class word': W('Ahau,Batab,Holpop,Jalach,Maceual,Huijatoo,Uijah,Yum'),
      'an English epithet': W('Jaguar,Jaguar Claw,Rain,Smoke,Storm,Wind,Flint,Maize,Reed,Snake,Moon,Star,Flower,Jade,Morning Star,Night,Owl,Rain Goddess,Sky Woman,Thunder,Underworld Queen,Venus Woman,Water Lily,Yellow Corn'),
      "another world's word (Spanish, Quechua; in another culture's list)": W('Veloz,Ramillete,Puma,Tao,Nakul,Zapote'),
      'a modern given name': W('Citlali,Yaretzi,Itzel'),
      'a truncation': W('Zuma'),
    },
    wrongSex: { female: W('Xib,Ek Chuah,Hunahpu,Kinich'), male: W('Tlazolteotl') },
    prefixes: { Nahuatl: W('Teoti,Xochi,Tlal,Teno'), Maya: W('Itza,Chich,Coba,Tulum,Uxmal,Tzul,Yaxch,Chal,Kaan,Muul,Dzib,Peten,Uaym,Becan,Oxte,Kulub,Kabah,Edzna,Izam,Quirig,Copan,Tikal,Uaxac'), 'English word': W('Mayan'), Spanish: W('Palenq,Naranjo') },
    suffixes: { Nahuatl: W('titlan,chihua,calco,tlan,huacan,tepec,tzin,co,pan,coatl,xochitl,atl,oatl,huitz'), Maya: W('ucan,balam,ha,kin,ich,mal,ek,tun,che,itza,peten,coba,mul,ahau,tzal,ac') },
    suffixNotPlace: W('tzin,coatl,xochitl,balam,ahau,itza,huitz'),
    ownPrefixBlocks: W('Nahuatl,Maya'),
  },
  // The Steppe-inspired list: its given names hold two AGES, the medieval confederations' and twentieth-century
  // Mongolia's; its surnames are clans, cities, dynasties and peoples. A HYBRID here is a person of two ages: a modern
  // given name beside a medieval clan's, a city's, a dynasty's or a people's name.
  steppe: {
    blocks: {
      medieval: W("Arslankhan,Batu,Berke,Bochak,Borte,Burilgi,Chagatai,Chilaun,Chinggis,Dorbei,Elchidei,Güchlüg,Hoelun,Hulegu,Jamukha,Jelme,Jochi,Jebe,Kadan,Khubilai,Kuchug,Maghan,Menggü,Möngke,Muqali,Naiman,Naya,Ögedei,Onggur,Qubilai,Qutula,Rashid,Samarkand,Senggum,Sorqan,Sübetei,Temür,Timetei,Toquchar,Torghil,Tümer,Uchakhain,Ügedei,Wershi,Yesukhei,Yisugei,Zanabazar,Toghrul,Orda,Noyans,Mongke,Bayan,Abaqa,Arghun,Ghazan,Oljeitu,Abu Said,Timur,Shahrukh,Ulugh,Babur,Barlas,Qarabek,Toghan,Jayan,Altan,Alaqai,Börte,Checheyigen,Dokuz,Ergene,Fatima,Güyük,Höelün,Ibaka,Jalayir,Khutulun,Manduhai,Nomun,Oghul,Organa,Qutlugh,Regünjid,Sorghaghtani,Toragana,Ughul,Üljeytü,Walun,Yesüi,Yesülün,Zümür,Altan-Gua,Borchigid,Chino-Ujin,Dogshin,Erene,Günji,Khatan,Borjigin,Kiyad,Jadaran,Taichiud,Tayichi'ud,Kereit,Merkit,Ongut,Qonggirad,Suldus,Mangghud,Noyakin,Besud,Budaad,Arulad,Geniges,Ongirad,Olqunu'ud,Qatagin,Salji'ud,Dörbete,Ba'arin,Tanghud,Yorqin,Jirgin,Önggirad,Arlat,Urgench,Bukhara,Fergana,Merv,Khwarezm,Ilkhan,Kipchak,Oirat,Nogai,Kazakh,Uzbek,Kyrgyz,Uighur,Cumans,Qipchaq,Ghurid,Seljuk,Ghaznavid,Timurid,Shaybanid,Mughal,Zunghar,Dzungar,Kalmyk,Tatar,Bashkir,Kumyk,Karachay,Balkar,Karakalpak"),
      'modern (twentieth-century Mongolia)': W('Gantulga,Nergüi,Oyun,Purev,Saikhan,Zolboo,Altankhuyag,Bayasgalan,Gantögs,Khishigbayar,Luvsandorj,Naranchuluun,Otgonbayar,Rentsendorj,Sükhbaatar,Tserenpuntsag,Uranchimeg,Vandansüren,Zagdaakhüü,Bilgüün,Erdenebayar,Enkhbold,Vachir,Mönkhtsetseg,Narantuya,Otgontuya,Purevdorj,Solongo,Unurtsetseg,Vangchug,Yanzhima,Zolzaya,Altantsetseg,Burmaa,Chimgee,Dolgorsüren,Enkhjargal,Gereltsetseg,Khongorzul,Lkhagvajav,Mönkhzul,Namsrai,Oyuntuya,Purevdulam,Selmeg,Tuyaa,Urangua,Yanjmaa,Zulzaga,Ariun,Bayarmaa,Enkhtuya,Gantuyaa,Khurelbaatar,Munkhtuya,Sarnai'),
      Chinese: W('Yüan,Liqian'),
    },
    classes: {
      "a great khan's or a famous figure's name": W('Chinggis,Khubilai,Qubilai,Ögedei,Ügedei,Möngke,Mongke,Hulegu,Timur,Babur,Shahrukh,Ghazan,Oljeitu,Abaqa,Arghun,Abu Said,Ulugh,Zanabazar,Sükhbaatar,Khutulun,Manduhai,Sorghaghtani,Börte,Höelün,Borte,Hoelun,Güyük,Üljeytü,Jamukha,Sübetei,Yesukhei,Yisugei'),
      "a clan's, people's or dynasty's name as a given name": W('Naiman,Barlas,Jalayir,Borchigid,Yüan,Orda'),
      "a place's name": W('Samarkand,Urgench,Bukhara,Fergana,Merv,Khwarezm'),
      "a dynasty's name as a surname": W('Chagatai,Ilkhan,Ghurid,Seljuk,Ghaznavid,Timurid,Shaybanid,Mughal'),
      "a whole people's or a later nation's name as a surname": W('Kipchak,Qipchaq,Oirat,Nogai,Kazakh,Uzbek,Kyrgyz,Uighur,Cumans,Zunghar,Dzungar,Kalmyk,Tatar,Bashkir,Kumyk,Karachay,Balkar,Karakalpak'),
      'a title, a rank or a plural as a name': W('Noyans,Khatan,Oghul'),
      "another world's word": W('Yüan,Liqian,Organa'),
      'a modern given name': W('Gantulga,Nergüi,Oyun,Purev,Saikhan,Zolboo,Altankhuyag,Bayasgalan,Gantögs,Khishigbayar,Luvsandorj,Naranchuluun,Otgonbayar,Rentsendorj,Sükhbaatar,Tserenpuntsag,Uranchimeg,Vandansüren,Zagdaakhüü,Bilgüün,Erdenebayar,Enkhbold,Vachir,Mönkhtsetseg,Narantuya,Otgontuya,Purevdorj,Solongo,Unurtsetseg,Vangchug,Yanzhima,Zolzaya,Altantsetseg,Burmaa,Chimgee,Dolgorsüren,Enkhjargal,Gereltsetseg,Khongorzul,Lkhagvajav,Mönkhzul,Namsrai,Oyuntuya,Purevdulam,Selmeg,Tuyaa,Urangua,Yanjmaa,Zulzaga,Ariun,Bayarmaa,Enkhtuya,Gantuyaa,Khurelbaatar,Munkhtuya,Sarnai'),
      'one name in two spellings': W('Ögedei,Ügedei,Möngke,Mongke,Khubilai,Qubilai,Temür,Timur,Yesukhei,Yisugei,Qonggirad,Ongirad,Önggirad,Taichiud,Tayichi\'ud,Kipchak,Qipchaq,Zunghar,Dzungar,Borte,Börte,Hoelun,Höelün'),
    },
    wrongSex: { male: W('Borte,Hoelun,Uranchimeg'), female: W('Güyük,Üljeytü,Khurelbaatar,Oghul') },
    prefixes: { 'Mongol and Turkic': W('Khan,Temür,Altai,Bayan,Buyan,Chinggis,Darhan,Erden,Khutulun,Mönkh,Ögedei,Sübetei,Tumen,Ulaan,Yeke,Bayar,Jalal,Keshig,Nokhoi,Onon,Qara,Sarai,Tarkhan,Ulan,Vatan,Zuu'), 'modern given name': W('Gantulga,Gankhuu'), Hungarian: W('Zoltan'), 'Russian word': W('Yurt') },
    suffixes: { 'Mongol and Turkic': W('abad,balik,baliq,bash,bulag,buurt,caravansarai,davan,gol,ger,han,hiid,iin,khurel,kotan,köl,kul,kum,khand,kher,nuur,obo,ordu,örtöö,saray,serai,shari,tala,tash,üüd') },
    suffixNotPlace: W('caravansarai,ger,hiid,iin,khurel,üüd'),
    ownPrefixBlocks: W('Mongol and Turkic'),
  },
  // The Arabic-inspired list. One entry, a modern sect's label that those it names reckon a slur, is held by its index
  // alone (`#surnames:28`) and printed as its index, never by its word.
  arabic: {
    blocks: {
      Arabic: W('Ahmed,Bashir,Karim,Hakim,Jalal,Khalid,Malik,Nasir,Omar,Rashid,Salim,Tariq,Yusuf,Zayd,Farid,Hassan,Ibrahim,Jamal,Mustafa,Samir,Abdullah,Adnan,Amir,Anwar,Arif,Asad,Aziz,Daud,Dawud,Faris,Ghazi,Hamid,Husayn,Idris,Imad,Isa,Jabir,Kamil,Latif,Majid,Mansur,Marwan,Musa,Nabil,Naji,Nasser,Qasim,Ra\'id,Sabir,Sadeq,Said,Sameer,Saqr,Sharif,Sulayman,Taha,Umar,Walid,Yahya,Zafar,Zaid,Ziyad,Abbas,Bilal,Harun,Hasan,Ishaq,Jibril,Kamal,Laith,Maalik,Nasr,Obaid,Rafiq,Saad,Talib,Usama,Wadih,Yaqub,Zakariya,Akram,Badr,Dhul-Nun,Fadl,Ghalib,Hilal,Irfan,Jassim,Kasim,Luqman,Mazin,Nureddin,Othman,Qudama,Riyad,Sadiq,Tamim,Uqba,Waheed,Wissam,Zayn,Zubayr,Adel,Basim,Emad,Fuad,Aisha,Fatima,Jamila,Layla,Nadia,Rashida,Samira,Zahra,Amina,Halima,Khadija,Mariam,Safiya,Yasmin,Zainab,Asma,Bahija,Dalila,Fariha,Ghalia,Hana,Iman,Jamilah,Karima,Latifa,Maryam,Nawal,Noura,Rabab,Rania,Ruqayya,Sabah,Saida,Salma,Selma,Soha,Suhad,Suha,Widad,Wijdan,Yusra,Zubaida,Arwa,Butheina,Dina,Huda,Intisar,Lujain,Maha,Noor,Reem,Shahd,Thuraya,Umayma,Wajiha,Khulood,Lina,Maisa,Nabila,Ola,Rand,Sawsan,Taghrid,Wafa,Yara,Zena,Abir,Banan,Duha,Haneen,Ibtisam,Jana,Lubna,Mais,Nada,Oula,Razan,Saba,Tamara,Waad,Yasmeen,Zara,Alaa'),
      'South Asian or Persian': W('Akhtar,Ghulam,Tabassum,Kausar,Uzma,Vidha'),
      'French spelling': W('Chakib,Hicham,Daoud'),
    },
    classes: {
      "a South Asian or Persian given name": W('Akhtar,Ghulam,Tabassum,Kausar,Uzma,Vidha'),
      'one name in two or three spellings': W('Daud,Dawud,Daoud,Samir,Sameer,Zayd,Zaid,Omar,Umar,Hasan,Hassan,Qasim,Kasim,Imad,Emad,Malik,Maalik,Jamila,Jamilah,Mariam,Maryam,Yasmin,Yasmeen,al-Masri,al-Misri'),
      "a name of God of a living faith, worn bare as a family name": W('al-Rahman,al-Jabbar,al-Qadir,al-Aziz'),
      'half a name (an element worn alone)': W('al-Din,al-Dawla'),
      "a famous scholar's or traveller's name as a family name": W('al-Farabi,al-Ghazali,al-Kindi,al-Tabari,al-Tusi,al-Jazari,ibn Battuta,ibn Jubayr,ibn Khaldun,ibn Rushd,ibn Sina,ibn Tufayl,ibn Zuhr,ibn Arabi,ibn Hajar,ibn Hazm,ibn Qutayba,ibn Taymiyya'),
      "a dynasty's or the Prophet's tribe's name": W('al-Umayyad,al-Qurashi'),
      "a modern sect's label, reckoned a slur by those it names (namingData.js arabic.surnames index 28)": ['#surnames:28'],
    },
    wrongSex: { male: [], female: [] },
    prefixes: { Arabic: W("Al-,Bab-al-,Dar-al-,Medina,Qasr,Khan,Karak,Ribat,Ain,Bir,Deir,Hisn,Jabal,Nahr,Qal'at,Ras,Tall,Wadi,Khirbet,Burj,Madinat,Qaryat,Markaz,Sahl,Mintar,Haditha,Khān,Qaryah,Raas,Shatt") },
    suffixes: { Arabic: W('qala,ziyarat'), Persian: W('abad,istan,shahr,darya,zamin,deh,karez,tappa,saray,serai,bazaar,kala'), 'South Asian (Hindi, Urdu, Punjabi, Bengali, Pashto)': W('pur,nagar,mahal,ganj,kot,mandi,patan,qila,khel,chowk,mela,nala,para'), English: W('fort,haven,oasis') },
    suffixNotPlace: W('istan,mela,chowk,para'),
    ownPrefixBlocks: W('Arabic'),
    // every surname is a nisba or a patronym of the same language: placed in the Arabic block whole, at load.
    surnamesAll: 'Arabic',
  },
};
// An entry held by index (`#<list>:<i>`) is resolved here, and printed by its index alone.
const REDACT = new Map();
for (const [k, T0] of Object.entries(BLOCKS)) for (const [c, L0] of Object.entries(T0.classes)) T0.classes[c] = L0.map((x) => { const m = /^#(\w+):(\d+)$/.exec(x); return m ? 'REDACT' : x; });
const T = BLOCKS[CULTURE]; if (!T) { console.error(`cm-naming: no table for ${CULTURE}`); process.exit(2); }
const blockOf = (n) => Object.entries(T.blocks).filter(([, L]) => L.includes(n)).map(([b]) => b);
const classOf = (n) => Object.entries(T.classes).filter(([, L]) => L.includes(n)).map(([c]) => c);
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const { CULTURE_OFFICE_TITLES } = await import(resolve(ROOT, 'src/data/cultureOfficeTitles.js'));
const { FACE_HONORIFICS_BY_CULTURE } = await import(resolve(ROOT, 'src/data/faceHonorifics.js'));
const L = NAMING_DATA[CULTURE];
for (const [c, L0] of Object.entries(T.classes)) if (L0.includes('REDACT')) { const m = /index (\d+)/.exec(c); const w = L.surnames[Number(m[1])]; REDACT.set(w, `[surnames index ${m[1]}]`); T.classes[c] = L0.map((x) => (x === 'REDACT' ? w : x)); }
const shown = (n) => REDACT.get(n) ?? n;
if (T.surnamesAll) T.blocks[T.surnamesAll].push(...L.surnames);
console.log(`## cm-naming: ${CULTURE} (${L.description})\n`);
console.log('### the list read by eye\n');
console.log('| list | entries | by block | by defect class | unplaced |'); console.log('|---|---|---|---|---|');
for (const kind of ['maleNames', 'femaleNames', 'surnames']) {
  const xs = L[kind]; const by = {}; const cl = {}; const un = [];
  for (const n of xs) { const b = blockOf(n); if (!b.length) un.push(n); for (const x of b) by[x] = (by[x] || 0) + 1; for (const c of classOf(n)) (cl[c] ||= []).push(n); }
  const ws = T.wrongSex[kind === 'maleNames' ? 'male' : kind === 'femaleNames' ? 'female' : 'none'] || [];
  const wrong = xs.filter((n) => ws.includes(n));
  console.log(`| ${kind} | ${xs.length} (${new Set(xs).size} distinct) | ${Object.entries(by).map(([b, k]) => `${b} ${k}`).join('; ')} | ${Object.entries(cl).map(([c, ns]) => `${c} ${ns.length} (${ns.map(shown).join(', ')})`).join('; ')}${wrong.length ? `; ON THE WRONG SEX ${wrong.length} (${wrong.join(', ')})` : ''} | ${un.join(', ') || '-'} |`);
}
const pb = (n) => Object.entries(T.prefixes).filter(([, X]) => X.includes(n)).map(([b]) => b);
const sb = (n) => Object.entries(T.suffixes).filter(([, X]) => X.includes(n)).map(([b]) => b);
let combos = 0; let cross = 0; let notPlace = 0;
for (const p of L.settlementPrefixes) for (const s of L.settlementSuffixes) { combos += 1; const a = pb(p); const b = sb(s); if (!a.some((x) => b.includes(x))) cross += 1; if (T.suffixNotPlace.includes(s)) notPlace += 1; }
console.log(`\n- town prefixes ${L.settlementPrefixes.length} (${Object.entries(T.prefixes).map(([b, X]) => `${b} ${L.settlementPrefixes.filter((p) => X.includes(p)).length}`).join('; ')}; unplaced: ${L.settlementPrefixes.filter((p) => !pb(p).length).join(', ') || '-'}); suffixes ${L.settlementSuffixes.length} (${new Set(L.settlementSuffixes).size} distinct; ${Object.entries(T.suffixes).map(([b, X]) => `${b} ${L.settlementSuffixes.filter((p) => X.includes(p)).length}`).join('; ')}; unplaced: ${L.settlementSuffixes.filter((p) => !sb(p).length).join(', ') || '-'})`);
console.log(`- of the list's ${combos} prefix-and-suffix combinations, the two halves share no block in ${cross} (${(100 * cross / combos).toFixed(0)}%); a suffix that is no place-word (${T.suffixNotPlace.join(', ')}) ends ${notPlace} (${(100 * notPlace / combos).toFixed(0)}%)`);
const dup = (X) => [...new Set(X.filter((x, i) => X.indexOf(x) !== i))];
console.log(`- the list's repeated entries: prefixes ${JSON.stringify(dup(L.settlementPrefixes))}; suffixes ${JSON.stringify(dup(L.settlementSuffixes))}; surnames ${JSON.stringify(dup(L.surnames).map(shown))}; male ${JSON.stringify(dup(L.maleNames))}; female ${JSON.stringify(dup(L.femaleNames))}; in both given lists ${JSON.stringify(L.maleNames.filter((n) => L.femaleNames.includes(n)))}; a given name that is also a surname ${JSON.stringify([...new Set([...L.maleNames, ...L.femaleNames].filter((n) => L.surnames.includes(n)))])}`);
const ratio = { thorp: 0.12, hamlet: 0.2, village: 0.35, town: 0.6, city: 0.8, metropolis: 1 };
console.log(`- surnames drawn by tier (pickFirst: the list's first N): ${Object.entries(ratio).map(([t, r]) => { const n = Math.max(3, Math.round(L.surnames.length * r)); return `${t} ${n} (${L.surnames.slice(0, n).filter((x) => classOf(x).length).map(shown).join(', ') || 'none in a class'})`; }).join('; ')}`);

const { generateSettlementPipeline } = await import(resolve(ROOT, 'src/generators/generateSettlementPipeline.js'));
const { birthConfig, loadGenerationLawPayloads } = await import(resolve(ROOT, 'src/domain/density/densityCreateBoundary.js'));
const { DEFAULT_CONFIG } = await import(resolve(ROOT, 'src/store/configSlice.js'));
const { DIALS } = await import(resolve(ROOT, 'tests/components/pageCensusWalk.shared.mjs'));
const { resolveSettlementCulture } = await import(resolve(ROOT, 'src/domain/resolveCulture.js'));
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const rendered = new Map(readdirSync(join(renderDir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => [f.replace(/\.json$/, ''), join(renderDir, 'rows', f)]));
await loadGenerationLawPayloads();
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const byTier = Object.fromEntries(TIERS.map((t) => [t, { towns: 0, people: 0, hybrid: 0, townsHybridPrinted: 0 }]));
const pairs = {}; const cls = {}; let people = 0; let hybrid = 0; let printedHybrid = 0; let towns = 0; let townsHyb = 0; const ex = []; const tnames = [];
const wrongSexPrinted = []; const clsTowns = {};
for (const row of plan) {
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const s = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  if (resolveSettlementCulture(s) !== CULTURE) continue;
  towns += 1; byTier[s.tier].towns += 1; tnames.push(s.name);
  const file = rendered.get(row.seed); const text = file ? Object.values(JSON.parse(readFileSync(file, 'utf8')).views).flat().join('\n') : '';
  let th = false; const seenCls = new Set();
  for (const p of s.npcs || []) {
    const parts = String(p.name || '').split(' '); if (parts.length < 2) continue;
    // a given name may hold two words ("Jaguar Claw", "Ix Chup"): the surname is the last word.
    // a surname of two words ("ibn Rashid") is taken whole where the list holds it.
    const two = parts.length >= 3 && L.surnames.includes(parts.slice(-2).join(' '));
    const sur = two ? parts.slice(-2).join(' ') : parts[parts.length - 1]; const given = parts.slice(0, two ? -2 : -1).join(' ');
    people += 1; byTier[s.tier].people += 1; const printed = text.includes(p.name);
    const g = blockOf(given); const f = blockOf(sur); const shared = g.some((x) => f.includes(x));
    const key = `${g.join('/') || 'unplaced'} given, ${f.join('/') || 'unplaced'} surname`; pairs[key] = (pairs[key] || 0) + 1;
    if (!shared) { hybrid += 1; byTier[s.tier].hybrid += 1; if (printed) { printedHybrid += 1; th = true; if (ex.length < 10) ex.push(`${given} ${shown(sur)} (${row.seed})`); } }
    for (const [who, n] of [['given', given], ['surname', sur]]) for (const c of classOf(n)) { const e = (cls[`${who}|${c}`] ||= { people: 0, printed: 0, names: new Set() }); e.people += 1; if (printed) { e.printed += 1; e.names.add(n); seenCls.add(`${who}|${c}`); } }
    const ws = T.wrongSex[p.gender === 'female' ? 'female' : 'male'] || [];
    if (ws.includes(given)) { const e = (cls[`given|ON THE WRONG SEX (${p.gender})`] ||= { people: 0, printed: 0, names: new Set() }); e.people += 1; if (printed) { e.printed += 1; e.names.add(given); seenCls.add(`given|ON THE WRONG SEX (${p.gender})`); if (wrongSexPrinted.length < 6) wrongSexPrinted.push(`${p.name} (${p.gender}, ${row.seed})`); } }
  }
  for (const k of seenCls) clsTowns[k] = (clsTowns[k] || 0) + 1;
  if (th) { townsHyb += 1; byTier[s.tier].townsHybridPrinted += 1; }
}
console.log(`\n### over ${towns} ${CULTURE} births\n`);
console.log(`- people with a surname: ${people}; HYBRID (given name and surname of no shared block): ${hybrid} (${(100 * hybrid / Math.max(1, people)).toFixed(0)}%); hybrids whose full name prints: ${printedHybrid}; towns printing one: ${townsHyb} of ${towns}`);
console.log(`- examples as printed: ${ex.join('; ')}`);
if (wrongSexPrinted.length) console.log(`- a name on the wrong sex, as printed: ${wrongSexPrinted.join('; ')}`);
console.log('\n| tier | towns | people | hybrid | towns printing a hybrid |'); console.log('|---|---|---|---|---|');
for (const t of TIERS) console.log(`| ${t} | ${byTier[t].towns} | ${byTier[t].people} | ${byTier[t].hybrid} | ${byTier[t].townsHybridPrinted} |`);
console.log('\n| given name, surname, by block | people |'); console.log('|---|---|');
for (const [k, n] of Object.entries(pairs).sort((a, b) => b[1] - a[1]).slice(0, 14)) console.log(`| ${k} | ${n} |`);
console.log('\n| a name in a defect class | people (record) | people printed | towns printing one | the names printed |'); console.log('|---|---|---|---|---|');
for (const [k, e] of Object.entries(cls).sort((a, b) => b[1].people - a[1].people)) console.log(`| ${k.replace('|', ': ')} | ${e.people} | ${e.printed} | ${clsTowns[k] || 0} | ${[...e.names].map(shown).join(', ')} |`);
const tb = (n) => { const p = L.settlementPrefixes.filter((x) => n.startsWith(x)).sort((a, b) => b.length - a.length)[0]; const sfx = p ? n.slice(p.length).toLowerCase() : ''; return { p, sfx, cross: p ? !pb(p).some((x) => sb(sfx).includes(x)) : null, notPlace: T.suffixNotPlace.includes(sfx) }; };
const tn = tnames.map((n) => ({ n, ...tb(n) }));
console.log(`\n- the births' own town names: ${tn.length}; two halves of no shared block ${tn.filter((x) => x.cross).length} (${tn.filter((x) => x.cross).slice(0, 12).map((x) => x.n).join(', ')}); a suffix that is no place-word ${tn.filter((x) => x.notPlace).length} (${tn.filter((x) => x.notPlace).slice(0, 8).map((x) => x.n).join(', ')}); a prefix of another world (${Object.entries(T.prefixes).filter(([b]) => !T.ownPrefixBlocks.includes(b)).map(([, X]) => X.join(', ')).join('; ')}) ${tn.filter((x) => x.p && pb(x.p).some((b) => !T.ownPrefixBlocks.includes(b))).length} (${tn.filter((x) => x.p && pb(x.p).some((b) => !T.ownPrefixBlocks.includes(b))).map((x) => x.n).join(', ')}); not parsed ${tn.filter((x) => !x.p).length}`);
const all = [...rendered.values()].map((f) => JSON.parse(readFileSync(f, 'utf8'))).filter((t) => t.culture === CULTURE);
const words = { ...Object.fromEntries(Object.entries(L.titles || {}).map(([k, w]) => [`title ${k}: ${w}`, w])) };
for (const [fam, lad] of Object.entries(CULTURE_OFFICE_TITLES[CULTURE] || {})) for (const c of new Set(Object.values(lad).filter(Boolean).flatMap((x) => (typeof x === 'string' ? [x] : [x.male, x.female])))) words[`office ${fam}: ${c}`] = c;
for (const [role, forms] of Object.entries(FACE_HONORIFICS_BY_CULTURE[CULTURE] || {})) for (const c of forms.flatMap((x) => (typeof x === 'string' ? [x] : [x.male, x.female]))) words[`honorific ${role}: ${c}`] = c;
console.log(`\n| the culture's own word (over ${all.length} rendered) | towns printing it | printed lines |`); console.log('|---|---|---|');
for (const [label, w] of Object.entries(words)) { const re = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`); let tw = 0; let n = 0; for (const t of all) { let hit = false; for (const ls of Object.values(t.views)) for (const l of ls) if (re.test(l)) { hit = true; n += 1; } if (hit) tw += 1; } console.log(`| ${label} | ${tw} | ${n} |`); }
