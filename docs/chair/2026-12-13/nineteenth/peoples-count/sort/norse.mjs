// PEOPLES COUNT 1, unit 2: the Norse-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// One people heard at a table: Norse (the Old Norse of Norway, Iceland, Denmark and Sweden together). English, Irish
// and German strays. "plain" is an English word that claims no people.
const G = (what) => `Norse|S|F|${what}`;
export const SORT = {
  settlementPrefixes: { D: 'Norse|S', O: {
    Nord: 'Norse|L|A|a modern Scandinavian form', Eis: 'German|L|C:germanic', Frost: 'plain|L|SH|also English', Storm: 'plain|L|SH|also English',
    Berg: 'Norse|S|SH', Raven: 'English|S|C:germanic|the English word', Skald: 'Norse|S|I|a poet, not a place word', Bjorn: 'Norse|L',
    'Ás': G('the gods\' word'), Tyr: G('a god'), 'Jóms': 'Norse|L||of Jomsborg', Mork: 'Norse|L', Nagl: 'Norse|U', 'Ráð': 'Norse|L',
    'Skál': 'Norse|L', Eld: 'Norse|L',
  } },
  settlementSuffixes: { D: 'Norse|S', O: {
    thorpe: 'Norse|L|SH|also English', garde: 'Norse|L|A|a modern Danish spelling', havn: 'Norse|L|A|a modern Danish spelling',
    'bø': 'Norse|L|A|a modern spelling', oy: 'Norse|L|A|a modern spelling', 'ås': 'Norse|L|A|a modern spelling', hammer: 'Norse|L',
    mo: 'Norse|L', voll: 'Norse|L', aker: 'Norse|L', kvam: 'Norse|L', li: 'Norse|L',
  } },
  maleNames: { D: 'Norse|S', O: {
    Sven: 'Norse|L|A|a later spelling', Knut: 'Norse|L', Asger: 'Norse|L|A|a later Danish form', Arne: 'Norse|L|A', Inge: 'Norse|L',
    Ulfric: 'English|L|C:germanic|an English form', Varg: 'Norse|L|A|a modern given name', Jarl: 'Norse|S|I|a rank, not a name',
    Mimir: G('a god of the poems'), Nori: 'Norse|L||a dwarf of the poems', 'Záleif': 'Norse|U|I', Conan: 'Irish|S|C:celtic',
    Domaldr: 'Norse|L||a king of the legends', Idunn: 'Norse|S|F,I|a goddess, in the men\'s list', Jorvik: 'English|S|I|the city York, not a name',
    Knud: 'Norse|L|A|a later Danish form', Magnr: 'Norse|U|I', Nidud: 'Norse|L||a king of the legends', Oswald: 'English|S|C:germanic',
    Pall: 'Norse|L', Skallag: 'Norse|U|I|a name cut short', Wiglaf: 'English|S|C:germanic', Amleth: 'Norse|L||of the Danish legend',
    Cormac: 'Irish|L|C:celtic,SH|borne by a Norse poet', Drengr: 'Norse|S|I|the word warrior, not a name', Lifolf: 'Norse|U|I',
    Myrkjartan: 'Norse|S|SH|the Irish Muirchertach in Norse mouths', Palnatoke: 'Norse|L||of the Danish legend', Rorik: 'Norse|L',
    Folki: 'Norse|L', Eindride: 'Norse|L', Heidrek: 'Norse|L', Jormundr: 'Norse|L', Leidolf: 'Norse|L', Randver: 'Norse|L', Styrkar: 'Norse|L',
    Asgaut: 'Norse|L', Bodvar: 'Norse|L', Lodmund: 'Norse|L', Ubbi: 'Norse|L', Birkir: 'Norse|L', Frodi: 'Norse|L', 'Ulfhéðinn': 'Norse|L',
    Vifil: 'Norse|L', Yngvi: 'Norse|L',
  } },
  femaleNames: { D: 'Norse|S', O: {
    Freya: G('a goddess'), Liv: 'Norse|L|A|a modern given name', Bodil: 'Norse|L', Estrid: 'Norse|L', Solveig: 'Norse|L|A', Tofa: 'Norse|L',
    Frigg: G('a goddess'), Lofn: G('a goddess'), Nanna: G('a goddess'), Sif: G('a goddess'), Nerthus: 'German|S|F|a goddess named by Tacitus',
    Skuld: G('a norn'), Idun: G('a goddess'), 'Iðunn': G('a goddess'), Eir: G('a goddess'), Sigyn: G('a goddess'), Skadi: G('a goddess'),
    Gefjon: G('a goddess'), Verdandi: G('a norn'), Rind: G('a goddess'), Nott: G('night, a goddess'), Walpurga: 'German|S|C:germanic',
    Eilif: 'Norse|L|I|a man\'s name in the women\'s list', 'Víðr': 'Norse|L|F,I|a god\'s name, a man\'s', 'Röðla': 'Norse|U|I|a name of the sun in the poems',
    'Lofthæna': 'Norse|U|I', 'Jörunnaek': 'Norse|U|I', Kjara: 'Norse|U', 'Mörnir': 'Norse|L|I|giantesses of the poems', 'Göndul': 'Norse|L||a valkyrie',
    Mist: 'Norse|L||a valkyrie', Hildr: 'Norse|L||a valkyrie', Menja: 'Norse|L||a giantess', 'Járnsaxa': 'Norse|L||a giantess', Drifa: 'Norse|L',
    'Kráka': 'Norse|L', Hervor: 'Norse|L', 'Böðvildr': 'Norse|L', Olof: 'Norse|L', Dyrfinna: 'Norse|L', Eivor: 'Norse|L|A|a modern Faroese form',
    Grima: 'Norse|L', Borgny: 'Norse|L', 'Ísgerðr': 'Norse|L', 'Geirþrúðr': 'Norse|L', 'Þrúðr': 'Norse|L', 'Álfdís': 'Norse|L', 'Hlíf': 'Norse|L',
    Valdis: 'Norse|L', Ragna: 'Norse|L', Jora: 'Norse|L', Geira: 'Norse|L', Edda: 'Norse|L|I|the books\' name',
  } },
  surnames: { D: 'Norse|S', O: {
    Andersson: 'Norse|S|A|a later Swedish surname', Svensson: 'Norse|S|A|a later Swedish surname', Knarrarsson: 'Norse|U|I|from the word for a ship',
    Magnrsson: 'Norse|U|I', Halfdarson: 'Norse|L|I|a garbled Halfdanarson', Drengsson: 'Norse|U|I|from the word warrior', Cormacsson: 'Norse|L|SH',
    Amlethsson: 'Norse|L', Lifolfsson: 'Norse|U|I', Nidudsson: 'Norse|L', Vargsson: 'Norse|L|A', Finsson: 'Norse|L', Hrollasson: 'Norse|U',
    Ljotsson: 'Norse|L', Flokason: 'Norse|L', 'Froðason': 'Norse|L', Karason: 'Norse|L', Illugason: 'Norse|L', Ubbason: 'Norse|L', Raudsson: 'Norse|L',
  } },
  titles: { D: 'Norse|L', O: {
    Jarl: 'Norse|S', Guildmeister: 'plain|U|I|English and German together', Godi: G('the old faith\'s priest'), Huskarl: 'Norse|S', Konungr: 'Norse|S',
    Drottning: 'Norse|S', Skald: 'Norse|S', 'Völva': G('a seeress of the old faith'), 'Griðmaðr': 'Norse|U|I', 'Seiðmaðr': G('a worker of the old faith\'s magic'),
    'Hirdmaðr': 'Norse|S', 'Hafnarmaðr': 'Norse|U|I', 'Lögmaðr': 'Norse|S', 'Lækni': 'Norse|L|A|a later Icelandic word', 'Milliliðr': 'Norse|U|I',
    Smyglarl: 'Norse|U|I', 'Ráðgjafi': 'Norse|L|A', 'Gullgerðarmaðr': 'Norse|U|I',
  } },
  offices: { D: 'Norse|S', O: {
    King: 'plain|S', Queen: 'plain|S', 'High King': 'plain|S', 'High Queen': 'plain|S', Lawspeaker: 'plain|S||the English of the Norse word',
  } },
  honorifics: { D: 'Norse|S', O: { Godi: G('the old faith\'s priest'), Gydja: G('the old faith\'s priestess') } },
};
