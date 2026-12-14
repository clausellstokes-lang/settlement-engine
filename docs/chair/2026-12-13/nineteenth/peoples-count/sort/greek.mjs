// PEOPLES COUNT 1, unit 2: the Greek-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// One people: Greek. The culture is ruled one age, the polis (N-29 point 4 (a)); an entry of the later empire is marked
// ANOTHER AGE and is the candidate of that age's people (N-76 point 1 (e)).
const each = (names, v) => Object.fromEntries(names.split(' ').map((n) => [n, v]));
const LATER = 'Greek|S|A|of the later empire, not the polis', POLIS = 'Greek|S', FAM = 'Greek|S|A,I|a family name of the later empire';
export const SORT = {
  settlementPrefixes: { D: 'Greek|L', O: {
    Nea: POLIS, Mega: POLIS, Palaio: POLIS, Agios: 'Greek|S|A,F|a saint, of the Christian age', Agii: 'Greek|S|A,F|saints, of the Christian age',
    Hagio: 'Greek|S|A,F|holy, of the Christian age', Kato: 'Greek|L|A|modern', Ano: 'Greek|L|A|modern', Mikro: 'Greek|L|A|modern', Makro: 'Greek|L|A|modern',
    Athena: 'Greek|S|F|a goddess', Evange: 'Greek|L|A|of the Gospel, Christian', Ioanno: 'Greek|L|A|of John, Christian',
  } },
  settlementSuffixes: { D: 'Greek|L', O: {
    polis: POLIS, opolis: POLIS, petra: POLIS, akra: POLIS, pyrgos: POLIS, ousa: POLIS, burg: 'German|S|C:germanic', castron: 'Greek|S|A|Byzantine, from the Latin',
    kastro: 'Greek|S|A|modern', chorion: 'Greek|S|A|Byzantine and modern', vrysi: 'Greek|S|A|modern, a spring', limani: 'Greek|S|A|modern, from the Turkish',
    rema: 'Greek|L|A|modern', chori: 'Greek|S|A|modern', chorio: 'Greek|S|A|modern', ambelos: 'Greek|L|A|modern, a vine', skala: 'Greek|S|A|modern, a landing',
    agio: 'Greek|L|A,F', anthi: 'Greek|L|A', lathra: 'Greek|U|I|the word secretly', topia: 'Greek|L|I', rion: 'Greek|U',
  } },
  maleNames: { D: LATER, O: {
    ...each('Aischylos Alexandros Aristoteles Diogenes Dionysios Nikon Philippos Xenophon Stephanos Theodoros Demetrios', POLIS),
    Kallinikos: 'Greek|L', Sofokles: 'Greek|L||a later spelling of Sophokles', Nikolaos: 'Greek|L', Leontios: 'Greek|L|A', Tryphon: 'Greek|L||Hellenistic',
    Filippos: 'Greek|L|A|a modern spelling', Heracles: 'Greek|S|I|a hero, not found as a man\'s name', Agamemnon: 'Greek|S|I|a hero, not found as a man\'s name',
    Achilles: 'Greek|L|I|a hero', Kyr: 'Greek|S|A,I|a title, sir', Xristos: 'Greek|S|A,F|a modern given name and a faith\'s own title',
    Christos: 'Greek|S|A,F|a modern given name and a faith\'s own title', 'Alexios II': 'Greek|S|A,I|an emperor\'s number', 'Andronikos I': 'Greek|S|A,I|an emperor\'s number',
    'Georgios II': 'Greek|S|A,I|an emperor\'s number', ...each('Laskaris Melissenos Phokas Sarantenos Tornikes Vranas Zournaras Apokaukos Argyros Katakalon', FAM),
    Raoul: 'Greek|S|A,I|a Norman family name of the empire', Michail: 'Greek|S|A|a modern spelling', Pavlos: 'Greek|S|A|a modern spelling',
  } },
  femaleNames: { D: LATER, O: {
    ...each('Charis Eirene', POLIS), Ariadne: 'Greek|L|I|of the myths', Elektra: 'Greek|L|I|of the myths', Hypatia: 'Greek|L||found for one woman of the fifth century',
    Kalliope: 'Greek|L|F|a Muse', Kassandra: 'Greek|L|I|of the myths', Penelope: 'Greek|L|I|of the myths', Roxane: 'Persian|L|C:arabic|Bactrian',
    Thaleia: 'Greek|L|F|a Muse', Tyche: 'Greek|S|F|a goddess', Xenia: 'Greek|L', Zoe: 'Greek|L|SH|of both ages', Sophia: 'Greek|L|SH|of both ages',
    Theodora: 'Greek|L|SH|of both ages', Theodosia: 'Greek|L|SH|of both ages', Glykeria: 'Greek|L', Kallistrate: 'Greek|L', Melane: 'Greek|U', Drosida: 'Greek|U',
    Eire: 'Greek|U', Despoina: 'Greek|L|A,I|a title, lady', Basilissa: 'Greek|S|A,I|a title, empress', Trifena: 'Greek|L||Hellenistic',
    Matrona: 'Roman|L|C:latin', Juliana: 'Roman|L|C:latin,A', Loudovika: 'Greek|L|A,I|a Frankish name', Platytera: 'Greek|S|A,F|a title of the Virgin',
    ...each('Komnenissa Palaiologissa Makedonissa Nikomedissa Panteleimonissa Symeonissa Chrysostomissa Podromissa Komnenou Laskarina Christodoulaki Chrysoberge', 'Greek|S|A,I|a family\'s or a place\'s name made a woman\'s'),
    Eirenaion: 'Greek|U|I', Akakisa: 'Greek|U', Eirenika: 'Greek|U', Irene: 'Greek|L|SH', Irini: 'Greek|S|A|a modern spelling', Helene: 'Greek|L|SH',
    Eudoxia: 'Greek|L|SH', Euphrosyne: 'Greek|L|SH', Maroula: 'Greek|S|A|a pet form', Pulcheria: 'Roman|L|C:latin,A', Zosime: 'Greek|L', Melanthi: 'Greek|L|A',
  } },
  surnames: { D: FAM, O: {
    Kalojan: 'South Slavs|S|C:slavic,A|a Bulgarian tsar\'s name', Comnenus: 'Greek|S|A,I|the Latin spelling of Komnenos', Alexios: 'Greek|S|A,I|a given name',
    Niketas: 'Greek|S|A,I|a given name', Zoe: 'Greek|S|A,I|a woman\'s given name', Protostrator: 'Greek|S|A,I|a rank', Skleraina: 'Greek|S|A,I|the woman\'s form',
    Palaiolagos: 'Greek|S|A,I|a misspelled Palaiologos', Melas: 'Greek|L|A',
  } },
  titles: { D: 'Greek|S', O: {
    Exarchos: 'Greek|L|A', Protosynephoros: 'Greek|U|I', Hieromonachos: 'Greek|S|A,F|a monk who is a priest', Despotes: 'Greek|L|A', Despoina: 'Greek|L|A',
    Magos: 'Persian|L|SH|from the Persian magus', Protospatharos: 'Greek|S|A|a court rank', Archamagos: 'Greek|U|I', Akrites: 'Greek|S|A|a frontier soldier of the empire',
    Limenarchos: 'Greek|L', Notarios: 'Greek|S|A|from the Latin', Protokometes: 'Greek|U|I', Koiaistor: 'Greek|S|A|the Latin quaestor',
    Lathremporikos: 'Greek|U|I', Symvoulios: 'Greek|L|A|modern', Alchemikos: 'Greek|U|A',
  } },
  offices: { D: 'Greek|S' },
  honorifics: { D: 'Greek|S', O: { Hierophant: 'Greek|S|F|the mysteries\' priest' } },
};
