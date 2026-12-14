// PEOPLES COUNT 1, unit 2: the Mesoamerican-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// Peoples heard at a table: Nahua (the Aztecs' people), Maya (Yucatec and K'iche' together), Zapotec, Mixtec.
// "plain" is an English word that claims no people.
const each = (names, v) => Object.fromEntries(names.split('|').map((n) => [n, v]));
const EN = 'plain|S|I|an English word', GOD = (p, what) => `${p}|S|F|${what}`, CUT = 'Maya|L|I|a real city\'s name cut short', CITY = 'Maya|L||a real city\'s name';
export const SORT = {
  settlementPrefixes: { D: 'Maya|L', O: {
    Teoti: 'Nahua|L|I|a real city\'s name cut short', Xochi: 'Nahua|S', Tlal: 'Nahua|S', Teno: 'Nahua|L|I|a real city\'s name cut short',
    Itza: 'Maya|S', Kaan: 'Maya|S', Peten: 'Maya|S', Mayan: 'plain|S|I|the English word', Naranjo: 'Spanish|S|C:latin,A|the Spanish name of a Maya city',
    ...each('Chich|Palenq|Yaxch|Quirig|Uaxac|Izam', CUT), ...each('Coba|Tulum|Uxmal|Becan|Kabah|Edzna|Copan|Tikal', CITY),
    Chal: 'Maya|U', Uaym: 'Maya|U', Kulub: 'Maya|U',
  } },
  settlementSuffixes: { D: 'Nahua|S', O: {
    chihua: 'Nahua|L', tzin: 'Nahua|S|I|an honorific ending, not a place\'s', coatl: 'Nahua|L||the word snake', xochitl: 'Nahua|L||the word flower',
    huitz: 'Nahua|L', atl: 'Nahua|L', oatl: 'Nahua|U',
    ...each('ac|ucan|ich|mal|tun|coba', 'Maya|L'), ...each('ha|che|itza|peten|mul', 'Maya|S'), balam: 'Maya|L||the word jaguar',
    kin: 'Maya|L||the word sun', ek: 'Maya|L||the word star', ahau: 'Maya|L||the word lord', tzal: 'Maya|U',
  } },
  maleNames: { D: 'Nahua|S', O: {
    Zuma: 'Nahua|L|I|a name cut short', Xolotl: GOD('Nahua', 'a god'), Ehecatl: GOD('Nahua', 'a god, also a day'), Xipe: GOD('Nahua', 'a god'),
    Tlazolteotl: 'Nahua|S|F,I|a goddess, in the men\'s list', Metztli: 'Nahua|L||the moon', Nahui: 'Nahua|L|I|the word four', Ome: 'Nahua|L|I|the word two',
    Patli: 'Nahua|L|I|the word medicine', Xochitecatl: 'Nahua|L|I|a place\'s name', Yohualli: 'Nahua|L||night', Xiuhcoatl: 'Nahua|L||the fire serpent',
    Quetzal: 'Nahua|L||the Spanish form of quetzalli', Xochitl: 'Nahua|L||a day sign, borne chiefly by women',
    Bakab: GOD('Maya', 'gods of the four corners'), Balam: 'Maya|S', Chac: GOD('Maya', 'the rain god'), Chan: 'Maya|S', Ek: 'Maya|L', Hunab: GOD('Maya', 'a god'),
    Itzam: GOD('Maya', 'a god'), Tepeu: GOD('Maya', 'a creator of the K\'iche\' book'), Kan: 'Maya|L', Kukulcan: GOD('Maya', 'a god'), Muluc: 'Maya|L||a day',
    Pakal: 'Maya|S', Xib: 'Maya|L||the word man', Yum: 'Maya|L||the word lord', Zac: 'Maya|L', Kisin: GOD('Maya', 'a god of death'),
    Cosij: GOD('Zapotec', 'the rain god'), Pitao: GOD('Zapotec', 'a god'), Guelagetza: 'Zapotec|S|A,I|a festival of the modern age', Zaachila: 'Zapotec|S',
    Yagul: 'Zapotec|L|I|a place\'s name', Huijatoo: 'Zapotec|L|I|a high priest\'s title', Dzaui: GOD('Mixtec', 'the rain god'),
    ...each('Jaguar|Jaguar Claw|Rain|Smoke|Storm|Wind|Flint|Maize|Reed|Snake', EN), Puma: 'plain|S|I|a word of the Andes',
    Veloz: 'Spanish|S|C:latin,A|the Spanish word fast', Tao: 'plain|U|I|reads as the Chinese word', Nakul: 'Maya|U||reads as the Hindi Nakul',
    Luchtan: 'Maya|U', Uijah: 'Maya|U', Daniyya: 'Zapotec|U',
  } },
  femaleNames: { D: 'Maya|L', O: {
    ...each('Atotoztli|Chimalxochitl|Huitzilxochitl|Malinalxochitl|Miyahuaxochitl|Quetzalxochitl|Teyacapan', 'Nahua|S'),
    Chimalli: 'Nahua|L|I|the word shield, a man\'s name', Coatlicue: GOD('Nahua', 'a goddess'), Itzpapalotl: GOD('Nahua', 'a goddess'),
    Xochiquetzal: GOD('Nahua', 'a goddess'), Tlacochcalco: 'Nahua|S|I|a place and an office, the house of darts', Xochicueitl: 'Nahua|L', Yaocihuatl: 'Nahua|L',
    Metztli: GOD('Nahua', 'the moon goddess'), Citlali: 'Nahua|L|A|a modern given name', Yaretzi: 'Nahua|S|A,I|a modern coinage',
    Acna: GOD('Maya', 'a goddess'), Akna: GOD('Maya', 'a goddess'), Ixchel: GOD('Maya', 'a goddess'), Kanleox: GOD('Maya', 'a goddess'),
    'Noh Ek': 'Maya|L|I|the planet Venus', Xib: 'Maya|L|I|the word man', Pixan: 'Maya|L|I|the word soul', Tun: 'Maya|L|I|the word year',
    Uinal: 'Maya|S|I|a calendar\'s month', Winal: 'Maya|S|I|a calendar\'s month', Ahulane: GOD('Maya', 'a god'), Bolontiku: GOD('Maya', 'the nine lords'),
    'Chac Chel': GOD('Maya', 'a goddess'), 'Ek Chuah': GOD('Maya', 'a god of merchants'), Hunahpu: 'Maya|S|F,I|a hero twin of the K\'iche\' book, a man',
    Kinich: GOD('Maya', 'the sun god'), Xibalta: 'Maya|L|I|the underworld, misspelled', Itzel: 'Maya|L|A|a modern given name', Nicte: 'Maya|S',
    'Ix Chup': 'Maya|S', Dzuna: 'Maya|U', Huana: 'Maya|U',
    ...each('Moon|Rain|Star|Flower|Jade|Morning Star|Night|Owl|Rain Goddess|Sky Woman|Thunder|Underworld Queen|Venus Woman|Water Lily|Yellow Corn', EN),
    Quetzal: 'Nahua|L||the Spanish form of quetzalli',
  } },
  surnames: { D: 'Maya|S', O: {
    Ahau: 'Maya|S|I|a title, lord', Batab: 'Maya|S|I|a title, a town\'s head', Holpop: 'Maya|S|I|a title', Jalach: 'Maya|L|I|a title cut short',
    Maceual: 'Nahua|S|I|the word commoner', Nauat: 'Nahua|L|I|the language\'s own name, cut', Nacxit: 'Nahua|L||a Toltec lord\'s name',
    Acalan: 'Maya|S|I|a province\'s name', Zuyua: 'Maya|L|I|a land of the tales', Sacapul: 'Maya|L|I|a K\'iche\' town\'s name cut',
    Quej: 'Maya|L||K\'iche\', deer', Vukub: 'Maya|L|I|K\'iche\', seven', Ramillete: 'Spanish|S|C:latin,A|the Spanish word bouquet', Tamalte: 'Maya|U',
    Uman: 'Maya|L|I|a town\'s name', Zapote: 'Spanish|S|C:latin,A|the Spanish word of a fruit', Yaxche: 'Maya|L|I|the ceiba tree',
    Ixim: 'Maya|L|I|the word maize', Lahun: 'Maya|L|I|the word ten', Bacab: GOD('Maya', 'gods of the four corners'), Itzam: GOD('Maya', 'a god'),
    ...each('Cauac|Xaman|Xib|Oc|Zam|Zaz|Ul|Yax|Kab|Kanil|Koh|Tec|Ox|Caan|Ucan|Dzunum', 'Maya|L'), ...each('Zo|Uoc|Hau', 'Maya|U'),
  } },
  titles: { D: 'Nahua|S', O: {
    Tlamacazqui: 'Nahua|S|F|a priest of the old faith', Toltec: 'Nahua|S|I|a people\'s name', Teohuatzin: 'Nahua|S|F|a priest\'s title',
    Acaltequihua: 'Nahua|U|I', Calpisqui: 'Nahua|L', Tlapaltepoztli: 'Nahua|U|I', 'Huey Pochtecatl': 'Nahua|L', Tecpan: 'Nahua|S|I|the word palace, not a person',
    Xolotl: 'Nahua|S|F,I|a god, not a person', Tlatocan: 'Nahua|S|I|the council itself, not a person', Texoxqui: 'Nahua|L',
  } },
  offices: { D: 'Nahua|S' },
  honorifics: { D: 'Nahua|S', O: { Tlamacazqui: 'Nahua|S|F|a priest of the old faith' } },
};
