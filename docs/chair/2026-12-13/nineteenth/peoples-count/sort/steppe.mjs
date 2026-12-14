// PEOPLES COUNT 1, unit 2: the Steppe-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// Peoples heard at a table: Mongols and Turks (the Turkic peoples of the steppe). Persian and Arab strays are the
// Arabic-inspired culture's. "plain" is an English word that claims no people.
const each = (names, v) => Object.fromEntries(names.split(' ').map((n) => [n, v]));
const MODM = 'Mongols|S|A|a modern given name', TIB = 'Mongols|L|A|from the Tibetan, of the age after the sixteenth century';
export const SORT = {
  settlementPrefixes: { D: 'Mongols|S', O: {
    Khan: 'Turks|S|SH|Mongol and Turkic', 'Temür': 'Turks|S|SH', Altai: 'Mongols|S|SH', Bayan: 'Mongols|S|SH', Buyan: 'Mongols|L',
    Chinggis: 'Mongols|S|I|a conqueror\'s name', Erden: 'Mongols|L', Gantulga: MODM, Khutulun: 'Mongols|S|I|a princess\'s name', 'Mönkh': 'Mongols|L',
    'Ögedei': 'Mongols|S|I|a khan\'s name', 'Sübetei': 'Mongols|S|I|a general\'s name', Tumen: 'Mongols|S|SH', Zoltan: 'Hungarian|S|A|a Hungarian given name',
    Bayar: 'Mongols|L', Gankhuu: MODM, Jalal: 'Arab|S|C:arabic', Keshig: 'Mongols|L', Nokhoi: 'Mongols|S||the word dog', Qara: 'Turks|S|SH',
    Sarai: 'Turks|L|SH|the Horde\'s city, from the Persian', Tarkhan: 'Turks|S|SH', Ulan: 'Mongols|L', Vatan: 'Turks|L|A|the word homeland',
    Yurt: 'Turks|L||the Turkic word for a people\'s land', Zuu: 'Mongols|L',
  } },
  settlementSuffixes: { D: 'Mongols|S', O: {
    abad: 'Persian|S|C:arabic', ...each('balik baliq bash köl kul kum tash', 'Turks|S'), caravansarai: 'Persian|S|C:arabic|the whole word',
    ger: 'Mongols|S||the word tent', han: 'Turks|L|SH', hiid: 'Mongols|S|F|a monastery', iin: 'Mongols|U|I|a grammatical ending', khurel: 'Mongols|L',
    kotan: 'Turks|L', khand: 'Mongols|U', kher: 'Mongols|U', obo: 'Mongols|S|F|a cairn of worship', ordu: 'Turks|S|SH', saray: 'Turks|S|SH|from the Persian',
    serai: 'Persian|S|C:arabic', shari: 'Mongols|U', tala: 'Mongols|L', 'üüd': 'Mongols|L',
  } },
  maleNames: { D: 'Mongols|S', O: {
    Arslankhan: 'Turks|L', Berke: 'Mongols|S|SH|a khan of the Horde', Timur: 'Turks|S', 'Temür': 'Turks|S|SH', Shahrukh: 'Persian|S|C:arabic|borne by the Timurids',
    Ulugh: 'Turks|S|I|an epithet, great', Babur: 'Turks|S', Barlas: 'Turks|S|I|a tribe\'s name', Qarabek: 'Turks|L', Toghan: 'Turks|L|SH',
    'Abu Said': 'Arab|S|C:arabic|borne by an Ilkhan', Rashid: 'Arab|S|C:arabic', 'Güchlüg': 'Turks|L|SH|a Naiman prince', Kuchug: 'Turks|L|SH',
    Toghrul: 'Turks|S|SH', Jayan: 'Mongols|U', 'Yüan': 'Chinese|S|C:east_asian,I|a dynasty\'s name', Samarkand: 'Persian|S|C:arabic,I|a city\'s name',
    Naiman: 'Mongols|S|I|a tribe\'s name', Noyans: 'Mongols|S|I|the plural of a rank', Borte: 'Mongols|S|I|a woman\'s name, in the men\'s list',
    Hoelun: 'Mongols|S|I|a woman\'s name, in the men\'s list', Uranchimeg: 'Mongols|S|A,I|a modern woman\'s name, in the men\'s list',
    ...each('Nergüi Oyun Purev Saikhan Zolboo Altankhuyag Bayasgalan Gantögs Khishigbayar Naranchuluun Otgonbayar Zagdaakhüü Bilgüün Erdenebayar Enkhbold Gantulga', MODM),
    'Sükhbaatar': 'Mongols|S|A|a twentieth century revolutionary\'s name', ...each('Luvsandorj Rentsendorj Tserenpuntsag Vandansüren Vachir', TIB),
    Zanabazar: 'Mongols|S|A,F|a seventeenth century Buddhist leader\'s name', Altan: 'Mongols|L', Wershi: 'Mongols|U', Burilgi: 'Mongols|L',
    Bochak: 'Mongols|L', Maghan: 'Mongols|U', 'Menggü': 'Mongols|L', Timetei: 'Mongols|U', Torghil: 'Mongols|L', 'Tümer': 'Mongols|L', Uchakhain: 'Mongols|U',
  } },
  femaleNames: { D: 'Mongols|S', O: {
    Dokuz: 'Turks|S||Doquz Khatun', Fatima: 'Arab|S|C:arabic|borne at the Mongol court', 'Güyük': 'Mongols|S|I|a khan\'s name, a man\'s',
    Jalayir: 'Mongols|S|I|a tribe\'s name', Liqian: 'Chinese|S|C:east_asian', Nomun: 'Mongols|L', Oghul: 'Turks|S|I|the word son',
    Organa: 'Mongols|L||Orghana the regent', Qutlugh: 'Turks|S|SH', Toragana: 'Mongols|L', Ughul: 'Turks|L|I|the word son',
    'Üljeytü': 'Mongols|S|I|an Ilkhan\'s name, a man\'s', Vachir: 'Mongols|L|A,I|from the Tibetan, a man\'s', Walun: 'Mongols|U', 'Zümür': 'Mongols|U',
    Borchigid: 'Mongols|S|I|a clan\'s name', 'Chino-Ujin': 'Mongols|U', Dogshin: 'Mongols|L|I|the word fierce', 'Günji': 'Mongols|L',
    Khatan: 'Mongols|S|I|a title, queen', Purevdorj: 'Mongols|S|A,I|a modern man\'s name', Tserenpuntsag: TIB, Vangchug: TIB, Yanzhima: TIB,
    Khurelbaatar: 'Mongols|S|A,I|a modern man\'s name', 'Altan-Gua': 'Mongols|L', Erene: 'Mongols|U', 'Regünjid': 'Mongols|L',
    ...each('Mönkhtsetseg Narantuya Otgontuya Solongo Unurtsetseg Zolzaya Altantsetseg Burmaa Chimgee Dolgorsüren Enkhjargal Gereltsetseg Khongorzul Lkhagvajav Mönkhzul Namsrai Oyuntuya Purevdulam Selmeg Tuyaa Urangua Yanjmaa Zulzaga Ariun Bayarmaa Enkhtuya Gantuyaa Munkhtuya Sarnai', MODM),
  } },
  surnames: { D: 'Mongols|S||a clan\'s name', O: {
    ...each('Urgench Samarkand Bukhara Fergana Merv Khwarezm', 'Persian|L|C:arabic,I|a Central Asian city\'s or land\'s name'),
    Ghurid: 'Persian|S|C:arabic,I|a dynasty\'s name', ...each('Seljuk Ghaznavid Timurid Shaybanid', 'Turks|S|I|a dynasty\'s name'),
    Mughal: 'Turks|S|A,I|a dynasty of India, of a later age', Chagatai: 'Mongols|S|I|a khanate\'s name', Ilkhan: 'Mongols|S|I|a title',
    ...each('Kipchak Qipchaq Cumans Nogai Uighur Tatar Bashkir', 'Turks|S|I|a people\'s name, not a family\'s'),
    ...each('Kazakh Uzbek Kyrgyz Kumyk Karachay Balkar Karakalpak', 'Turks|S|A,I|a people\'s name of a later age, not a family\'s'),
    ...each('Oirat Kalmyk', 'Mongols|S|I|a people\'s name, not a family\'s'), ...each('Zunghar Dzungar', 'Mongols|S|A,I|a seventeenth century khanate\'s name'),
    Barlas: 'Turks|S||Timur\'s own tribe', Tanghud: 'Mongols|L|I|the Tangut people, in the Mongol form', Ongut: 'Turks|L|SH',
    Kereit: 'Mongols|S|SH|Turkic or Mongol', Naiman: 'Mongols|S|SH|Turkic or Mongol',
  } },
  titles: { D: 'Mongols|S', O: {
    Baskak: 'Turks|S||a tax overseer of the Horde', Shaman: 'plain|S|F|the faith\'s office, a word of the Evenki', Khan: 'Mongols|S|SH', Khatun: 'Mongols|S|SH',
    Ortaq: 'Turks|S', Bakhshi: 'Mongols|L|F|a Buddhist teacher, later a scribe', 'Böge': 'Mongols|S|F|a shaman', 'Ongon Böge': 'Mongols|L|F,I',
    'Süin Darugachi': 'Mongols|U|I', Bitikchi: 'Turks|S', Baliqchi: 'Turks|L|I|reads as fisherman', 'Ortaq Bashi': 'Turks|L|I',
    Qubchuri: 'Mongols|S|I|the tax itself, not a person', Dulat: 'Turks|L|I|a tribe\'s name', 'Qara Bazar': 'Turks|L|I|black market, not a person',
    Kurultai: 'Mongols|S|I|the assembly itself, not a person', Kimiya: 'Arab|L|C:arabic,I|the word alchemy', 'Boo Mörgöl': 'Mongols|L|F,I|shamanism, not a person',
  } },
  offices: { D: 'Mongols|S', O: {
    Khan: 'Mongols|S|SH', Khatun: 'Mongols|S|SH', Beg: 'Turks|S', Begim: 'Turks|S', Biy: 'Turks|S||Kazakh and Nogai',
  } },
  honorifics: { D: 'Mongols|S', O: { Khan: 'Mongols|S|SH', Khatun: 'Mongols|S|SH', Shaman: 'plain|S|F|the faith\'s office, a word of the Evenki' } },
};
