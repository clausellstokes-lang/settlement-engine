// PEOPLES COUNT 1, unit 2: the Slavic-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// Peoples heard at a table: Rus' (the East Slavs, the culture as N-29 point 5 rules it), South Slavs, West Slavs.
// "plain" is an English word that claims no people.
const R = "Rus'";
const each = (names, v) => Object.fromEntries(names.split(' ').map((n) => [n, v]));
const SOUTH = 'South Slavs|S', WEST = 'West Slavs|S', MODS = 'South Slavs|L|A|a modern given name';
export const SORT = {
  settlementPrefixes: { D: `${R}|L|SH|common to the Slavs`, O: {
    Krasno: `${R}|S`, Veliko: 'South Slavs|L|SH', Veli: 'South Slavs|L', Breg: SOUTH, Plavi: SOUTH, Kali: 'South Slavs|U', Celo: 'South Slavs|U',
    Hvali: 'South Slavs|U', Stred: 'West Slavs|L', Lysso: `${R}|U`, Grud: `${R}|U`, Raven: 'English|S|C:germanic|the English word',
  } },
  settlementSuffixes: { D: `${R}|L`, O: {
    grad: `${R}|S|SH|the South Slavs' form; the Rus' said gorod`, gorod: `${R}|S`, sk: `${R}|S`, ovo: `${R}|L|SH`, pol: 'Greek|L|C:greek|from polis',
    mir: `${R}|L|SH`, dvor: `${R}|S|SH`, vich: `${R}|L|I|a father's name's ending, not a place's`, burg: 'German|S|C:germanic', ichi: `${R}|L|SH`,
    ino: `${R}|S`, nitsa: `${R}|S|SH`, tsy: `${R}|S`, nick: 'English|U|I|an English spelling of -nik',
  } },
  maleNames: { D: `${R}|S`, O: {
    Sergei: `${R}|L`, Anatoly: `${R}|L|A`, Artem: `${R}|L|A|a modern short form`, Denis: `${R}|L`, Egor: `${R}|L`, Evgeny: `${R}|L`, Vadim: `${R}|L`,
    Vitali: `${R}|L|A`, Ruslan: `${R}|L|A|from Pushkin`, Timur: 'Turks|S|C:steppe', Zakhar: `${R}|L`, Lev: `${R}|L`, Maxim: `${R}|L`, Valentin: `${R}|L`,
    Viktor: `${R}|L|A`, Jevgeni: `${R}|L|A|an Estonian spelling`, Bogdan: `${R}|L|SH`, Danilo: `${R}|L|SH`, Filip: `${R}|L|SH`, Isidor: `${R}|L`,
    ...each('Bohdan Dmytro Mykola Petro Vasyl', `${R}|L|A|the modern Ukrainian form`), Ostap: `${R}|L`, Taras: `${R}|L`,
    ...each('Branko Dragomir Goran Josip Slavko Zoran Bozhidar Evtim Gancho Hristo Kaloyan Lyuben Milko Nedko Panayot Stoycho Todor Uroš Velko Yordan Zdravko Predrag Slobodan Tomislav Uglješa', SOUTH),
    Damir: 'South Slavs|L|A', Orlin: MODS, Christo: 'South Slavs|L|A|a later spelling', Emil: 'South Slavs|L|A',
    ...each('Radomir Miroslav Radoslav Dobroslav Borislav Vladislav', `${R}|L|SH|common to the Slavs`), Stanislav: 'West Slavs|L|SH',
    Jordanka: 'South Slavs|S|I|a woman\'s name in the men\'s list',
    ...each('Kazimir Lubomír Marek Wojciech Zdenek Boleslav Ctirad Frantisek Havel Jiri Vaclav', WEST), Dalibor: 'West Slavs|S|SH',
    Lukas: 'West Slavs|L', Wenceslas: 'West Slavs|S|A|the English form of Vaclav', Ivo: 'West Slavs|L|SH', Kamil: 'West Slavs|L|A',
    Guido: 'Italian|S|C:latin', Ezechiel: 'plain|U', Xeno: 'Greek|L|C:greek',
  } },
  femaleNames: { D: `${R}|S`, O: {
    Natasha: `${R}|S|A|a pet form`, Svetlana: `${R}|S|A|a nineteenth century literary coinage`, Galina: `${R}|L`, Ludmila: `${R}|L|SH`,
    Marina: `${R}|L`, Vera: `${R}|L`, Zoya: `${R}|L`, Daria: `${R}|L`, Darya: `${R}|L`, Alyona: `${R}|L|A|a pet form`, Angela: 'plain|L|A',
    Eva: `${R}|L|SH`, Inna: `${R}|L|A`, Kseniya: `${R}|L`, Larisa: `${R}|L|A`, Lesya: `${R}|L|A|a Ukrainian pet form`, Liliya: `${R}|L|A`,
    Luba: `${R}|L|A|a pet form`, Nataliya: `${R}|L|A`, Oksana: `${R}|L`, Olena: `${R}|L|A|the modern Ukrainian form`, Olia: `${R}|L|A|a pet form`,
    Polina: `${R}|L|A`, Raisa: `${R}|L`, Sofia: `${R}|L`, Sonya: `${R}|L|A|a pet form`, Tanya: `${R}|S|A|a pet form`, Uljana: `${R}|L`,
    Valentina: `${R}|L`, Viktoriya: `${R}|L|A`, Vira: `${R}|L|A|the modern Ukrainian form`, Yaroslava: `${R}|L`,
    Zhanna: `${R}|L|A|from the French Jeanne, modern`, Zina: `${R}|L|A|a pet form`, Zorya: `${R}|L|F|a goddess of the dawn`,
    Kateryna: `${R}|L|A|the modern Ukrainian form`, Lyudmyla: `${R}|L|A|the modern Ukrainian form`,
    ...each('Bozhena Jana', WEST), Emilia: 'West Slavs|L|A', Karolina: 'West Slavs|L|A', Marta: 'West Slavs|L|SH', Agata: 'West Slavs|L',
    Filomena: 'West Slavs|L', Klara: 'West Slavs|L', Veronika: 'West Slavs|L|SH',
    ...each('Cveta Hristina Ljubica Nataša Olivera Radmila Jelena Lidija Nikoleta Olivija Teodora', SOUTH),
    ...each('Gordana Gordanka Tijana Biljana Snežana Slavica Vesna Iskra Mirjana Zorica Zorana Dragana Bojana Koviljka Danica Aneta', MODS),
    Elica: 'South Slavs|L', Rumena: 'South Slavs|L', Predojka: 'South Slavs|U', Dubravka: 'South Slavs|L', Jagoda: 'South Slavs|L|SH',
    Milena: 'South Slavs|L|SH', Ivana: 'South Slavs|L|SH', Petra: 'South Slavs|L|SH',
  } },
  surnames: { D: `${R}|L||a later fixed family name, read in Muscovy's age as a father's or a founder's name`, O: {
    Romanov: `${R}|S||a ruling house's name`, Zhukova: `${R}|S|I|a woman's form among the family names`,
    ...each('Babić Cvjetković Đorđević Filipović Grbić Ilić Jovanović Kovačević Lazić Marković Nikolić Obradović Petrović Rakić Simić Todorović Vasić Vuković Zdravković Antonović Blagojević Čupić Đurić Erić Gavrilović Janković Kostić Lukić Matić', 'South Slavs|S|A|a family name fixed in a later age'),
    Horvat: 'South Slavs|S|A|the word Croat, a later family name', 'Hadžić': 'South Slavs|S|A|from the pilgrim\'s title, a later family name',
  } },
  titles: { D: `${R}|L`, O: {
    Boyar: `${R}|S`, Starosta: `${R}|S|SH`, Patriarch: 'plain|S|F|a church office', Voivode: `${R}|S|SH`, Knyaz: `${R}|S`, Knyaginya: `${R}|S`,
    Kupets: `${R}|S`, Vedmak: `${R}|L|A|Ukrainian, of the tales`, Sledovatel: `${R}|S|A|a modern word`, Master: 'plain|S', Kapitan: `${R}|S|A|a later word`,
    Arkhimag: `${R}|U|I`, Paladin: 'plain|S|C:latin|the French romance\'s word', Nachalnik_Porta: `${R}|S|A,I|a modern phrase, with an underscore`,
    Upravlyayushchiy: `${R}|S|A|a modern word`, "Sud'ya": `${R}|S`, Pisatel: `${R}|S|A|a modern word, a writer`, Gildsmaster: 'plain|U|I',
    Barygha: `${R}|L|A|modern slang`, Kontrabandist: `${R}|S|A`, Voevoda: `${R}|S`, Alkhimik: `${R}|L|A`, Koldun: `${R}|S`,
  } },
  offices: { D: `${R}|S`, O: {
    'Grand Knyaz': `${R}|S||half in English`, 'Grand Knyaginya': `${R}|S||half in English`, Starosta: `${R}|S|SH`, Golova: `${R}|L|A|a later word`,
    Voivode: `${R}|S|SH`,
  } },
  honorifics: { D: `${R}|S`, O: { Starosta: `${R}|S|SH`, Voivode: `${R}|S|SH` } },
};
