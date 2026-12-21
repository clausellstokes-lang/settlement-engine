/**
 * data/people/nameFormPoolsSlavic.js: THE SLAVIC-INSPIRED ROW'S POOLS (NAME FORMS B 2; NAME FORMS MEASURE 1's Slavic-inspired
 * table SL1 to SL6, the nineteenth chair's N-18 points 3 (c) and 5, N-28 point 3 (a) to (n), N-29 point 5, N-138 point 4 (b)).
 * DATA ONLY, AND READ BY NOTHING YET: the row in `nameFormRows.js` that reads it is the next commit's.
 *
 * TWO BLOCKS, ONE A TOWN (the measure's DATA line, N-28 point 3 (l)): the East block, Rus' from its principalities to the first
 * tsars (N-29 point 5), and the South block. THE GIVEN NAMES ARE THE ROW'S OWN: the culture's naming lists' entries that the
 * peoples' count (`PEOPLES.tsv`) marks as the Rus' or the South Slavs' own (no mark of another age, another culture, a faith or
 * invention; "common to the Slavs" is the people's own), with the Rus' of the second reading (`names-check/FOR-THE-BUILDER.md`,
 * 25 men and 22 women). The West Slavs' names are neither block's people and stay out. ONE SPELLING: modern English
 * transliteration, "-ia" for a woman's ending (the second reading's convention); a name of the list stands as the list spells
 * it, save the two of the convention (Kseniya, Uljana) and the one name twice (Darya, as Daria). The lists themselves stay the
 * cultures' builder's; nothing leaves them here.
 */

/** THE EAST BLOCK'S MEN: the list's Rus' (and "common to the Slavs"), then the Rus' of the second reading. */
const EAST_MEN = Object.freeze([
  'Aleksander', 'Alexei', 'Andrei', 'Anton', 'Boris', 'Denis', 'Dimitri', 'Egor', 'Evgeny', 'Fedor', 'Gavril', 'Gleb',
  'Grigori', 'Ilya', 'Iosif', 'Isidor', 'Ivan', 'Konstantin', 'Lev', 'Maxim', 'Mikhail', 'Nikolai', 'Oleg', 'Ostap',
  'Pavel', 'Rostislav', 'Sergei', 'Stepan', 'Sviatoslav', 'Taras', 'Timofei', 'Vadim', 'Valentin', 'Vasili', 'Vladimir',
  'Vsevolod', 'Yaroslav', 'Yuri', 'Zakhar', 'Bogdan', 'Borislav', 'Danilo', 'Dobroslav', 'Filip', 'Miroslav', 'Radomir',
  'Radoslav', 'Vladislav', 'Igor', 'Rurik', 'Askold', 'Dir', 'Sviatopolk', 'Iziaslav', 'Yaropolk', 'Mstislav', 'Davyd',
  'Rogvolod', 'Dobrynya', 'Putyata', 'Vyshata', 'Yan', 'Ostromir', 'Nestor', 'Tverdislav', 'Miroshka', 'Volodar',
  'Vasilko', 'Ratibor', 'Sveneld', 'Onfim', 'Zavid', 'Yakun',
]);

/** THE EAST BLOCK'S WOMEN: the list's Rus' (and "common to the Slavs"), then the Rus' of the second reading. */
const EAST_WOMEN = Object.freeze([
  'Anastasia', 'Anna', 'Daria', 'Ekaterina', 'Galina', 'Irina', 'Ksenia', 'Marina', 'Oksana', 'Olga', 'Raisa', 'Sofia',
  'Tatiana', 'Ulyana', 'Valentina', 'Varvara', 'Vera', 'Yaroslava', 'Yelena', 'Zoya', 'Eva', 'Ludmila', 'Rogneda',
  'Predslava', 'Malusha', 'Malfrida', 'Lyubava', 'Gostyata', 'Milusha', 'Marena', 'Ulita', 'Maria', 'Evdokia', 'Melania',
  'Evfimia', 'Evfrosinia', 'Evpraksia', 'Verkhuslava', 'Khristina', 'Fevronia', 'Feodosia', 'Agafia', 'Pelageia',
  'Akulina',
]);

/** THE SOUTH BLOCK'S MEN AND WOMEN: the list's South Slavs (and "common to the Slavs"). */
const SOUTH_MEN = Object.freeze([
  'Bozhidar', 'Branko', 'Dragomir', 'Evtim', 'Gancho', 'Goran', 'Hristo', 'Josip', 'Kaloyan', 'Lyuben', 'Milko', 'Nedko',
  'Panayot', 'Predrag', 'Slavko', 'Slobodan', 'Stoycho', 'Todor', 'Tomislav', 'Uglješa', 'Uroš', 'Velko', 'Yordan',
  'Zdravko', 'Zoran',
]);
const SOUTH_WOMEN = Object.freeze([
  'Cveta', 'Dubravka', 'Elica', 'Hristina', 'Jelena', 'Lidija', 'Ljubica', 'Nataša', 'Nikoleta', 'Olivera', 'Olivija',
  'Predojka', 'Radmila', 'Rumena', 'Teodora', 'Ivana', 'Jagoda', 'Milena', 'Petra',
]);

/**
 * THE ENDINGS, A RULE WITH A TABLE BESIDE IT (N-28 point 3 (f)): for every man's given name of the East block, its father's
 * name's short form ("-ov", "-ev", "-in"), its full form ("-ovich", "-evich", "-ich") and the woman's of each ("-ova", "-eva",
 * "-ina"; "-ovna", "-evna", "-ichna"). THE RULE: a name in a consonant takes "-ov" and "-ovich"; in "-i", "-y" or "-ei", "-ev"
 * and "-evich" after a "y" (Vasili, "Vasilyev"); in "-a" or "-ya", "-in" and "-ich" (Ilya, "Ilyin", "Ilyich"); in "-o", "-ov"
 * (Danilo, "Danilov"). THE TABLE'S OWN READINGS beside the rule: Lev and Pavel drop their "e" ("Lvov", "Pavlov"); Igor and
 * Volodar take the soft "-ev" ("Igorevich", "Volodarevich"); Dimitri and Aleksander read as the list's own family names do
 * ("Dmitriev", "Aleksandrov"); Nikolai "Nikolayev"; Ilya's woman's full form "Ilyinichna"; Miroshka "Miroshkinich".
 * Each row: [given, short, full, woman's short, woman's full].
 */
export const SLAVIC_ENDINGS = Object.freeze(/** @type {ReadonlyArray<readonly [string, string, string, string, string]>} */ ([
  ['Aleksander', 'Aleksandrov', 'Aleksandrovich', 'Aleksandrova', 'Aleksandrovna'],
  ['Alexei', 'Alexeyev', 'Alexeyevich', 'Alexeyeva', 'Alexeyevna'],
  ['Andrei', 'Andreyev', 'Andreyevich', 'Andreyeva', 'Andreyevna'],
  ['Anton', 'Antonov', 'Antonovich', 'Antonova', 'Antonovna'],
  ['Boris', 'Borisov', 'Borisovich', 'Borisova', 'Borisovna'],
  ['Denis', 'Denisov', 'Denisovich', 'Denisova', 'Denisovna'],
  ['Dimitri', 'Dmitriev', 'Dmitrievich', 'Dmitrieva', 'Dmitrievna'],
  ['Egor', 'Egorov', 'Egorovich', 'Egorova', 'Egorovna'],
  ['Evgeny', 'Evgenyev', 'Evgenyevich', 'Evgenyeva', 'Evgenyevna'],
  ['Fedor', 'Fedorov', 'Fedorovich', 'Fedorova', 'Fedorovna'],
  ['Gavril', 'Gavrilov', 'Gavrilovich', 'Gavrilova', 'Gavrilovna'],
  ['Gleb', 'Glebov', 'Glebovich', 'Glebova', 'Glebovna'],
  ['Grigori', 'Grigoryev', 'Grigoryevich', 'Grigoryeva', 'Grigoryevna'],
  ['Ilya', 'Ilyin', 'Ilyich', 'Ilyina', 'Ilyinichna'],
  ['Iosif', 'Iosifov', 'Iosifovich', 'Iosifova', 'Iosifovna'],
  ['Isidor', 'Isidorov', 'Isidorovich', 'Isidorova', 'Isidorovna'],
  ['Ivan', 'Ivanov', 'Ivanovich', 'Ivanova', 'Ivanovna'],
  ['Konstantin', 'Konstantinov', 'Konstantinovich', 'Konstantinova', 'Konstantinovna'],
  ['Lev', 'Lvov', 'Lvovich', 'Lvova', 'Lvovna'],
  ['Maxim', 'Maximov', 'Maximovich', 'Maximova', 'Maximovna'],
  ['Mikhail', 'Mikhailov', 'Mikhailovich', 'Mikhailova', 'Mikhailovna'],
  ['Nikolai', 'Nikolayev', 'Nikolayevich', 'Nikolayeva', 'Nikolayevna'],
  ['Oleg', 'Olegov', 'Olegovich', 'Olegova', 'Olegovna'],
  ['Ostap', 'Ostapov', 'Ostapovich', 'Ostapova', 'Ostapovna'],
  ['Pavel', 'Pavlov', 'Pavlovich', 'Pavlova', 'Pavlovna'],
  ['Rostislav', 'Rostislavov', 'Rostislavovich', 'Rostislavova', 'Rostislavovna'],
  ['Sergei', 'Sergeyev', 'Sergeyevich', 'Sergeyeva', 'Sergeyevna'],
  ['Stepan', 'Stepanov', 'Stepanovich', 'Stepanova', 'Stepanovna'],
  ['Sviatoslav', 'Sviatoslavov', 'Sviatoslavovich', 'Sviatoslavova', 'Sviatoslavovna'],
  ['Taras', 'Tarasov', 'Tarasovich', 'Tarasova', 'Tarasovna'],
  ['Timofei', 'Timofeyev', 'Timofeyevich', 'Timofeyeva', 'Timofeyevna'],
  ['Vadim', 'Vadimov', 'Vadimovich', 'Vadimova', 'Vadimovna'],
  ['Valentin', 'Valentinov', 'Valentinovich', 'Valentinova', 'Valentinovna'],
  ['Vasili', 'Vasilyev', 'Vasilyevich', 'Vasilyeva', 'Vasilyevna'],
  ['Vladimir', 'Vladimirov', 'Vladimirovich', 'Vladimirova', 'Vladimirovna'],
  ['Vsevolod', 'Vsevolodov', 'Vsevolodovich', 'Vsevolodova', 'Vsevolodovna'],
  ['Yaroslav', 'Yaroslavov', 'Yaroslavovich', 'Yaroslavova', 'Yaroslavovna'],
  ['Yuri', 'Yuryev', 'Yuryevich', 'Yuryeva', 'Yuryevna'],
  ['Zakhar', 'Zakharov', 'Zakharovich', 'Zakharova', 'Zakharovna'],
  ['Bogdan', 'Bogdanov', 'Bogdanovich', 'Bogdanova', 'Bogdanovna'],
  ['Borislav', 'Borislavov', 'Borislavovich', 'Borislavova', 'Borislavovna'],
  ['Danilo', 'Danilov', 'Danilovich', 'Danilova', 'Danilovna'],
  ['Dobroslav', 'Dobroslavov', 'Dobroslavovich', 'Dobroslavova', 'Dobroslavovna'],
  ['Filip', 'Filipov', 'Filipovich', 'Filipova', 'Filipovna'],
  ['Miroslav', 'Miroslavov', 'Miroslavovich', 'Miroslavova', 'Miroslavovna'],
  ['Radomir', 'Radomirov', 'Radomirovich', 'Radomirova', 'Radomirovna'],
  ['Radoslav', 'Radoslavov', 'Radoslavovich', 'Radoslavova', 'Radoslavovna'],
  ['Vladislav', 'Vladislavov', 'Vladislavovich', 'Vladislavova', 'Vladislavovna'],
  ['Igor', 'Igorev', 'Igorevich', 'Igoreva', 'Igorevna'],
  ['Rurik', 'Rurikov', 'Rurikovich', 'Rurikova', 'Rurikovna'],
  ['Askold', 'Askoldov', 'Askoldovich', 'Askoldova', 'Askoldovna'],
  ['Dir', 'Dirov', 'Dirovich', 'Dirova', 'Dirovna'],
  ['Sviatopolk', 'Sviatopolkov', 'Sviatopolkovich', 'Sviatopolkova', 'Sviatopolkovna'],
  ['Iziaslav', 'Iziaslavov', 'Iziaslavovich', 'Iziaslavova', 'Iziaslavovna'],
  ['Yaropolk', 'Yaropolkov', 'Yaropolkovich', 'Yaropolkova', 'Yaropolkovna'],
  ['Mstislav', 'Mstislavov', 'Mstislavovich', 'Mstislavova', 'Mstislavovna'],
  ['Davyd', 'Davydov', 'Davydovich', 'Davydova', 'Davydovna'],
  ['Rogvolod', 'Rogvolodov', 'Rogvolodovich', 'Rogvolodova', 'Rogvolodovna'],
  ['Dobrynya', 'Dobrynin', 'Dobrynich', 'Dobrynina', 'Dobrynichna'],
  ['Putyata', 'Putyatin', 'Putyatich', 'Putyatina', 'Putyatichna'],
  ['Vyshata', 'Vyshatin', 'Vyshatich', 'Vyshatina', 'Vyshatichna'],
  ['Yan', 'Yanov', 'Yanovich', 'Yanova', 'Yanovna'],
  ['Ostromir', 'Ostromirov', 'Ostromirovich', 'Ostromirova', 'Ostromirovna'],
  ['Nestor', 'Nestorov', 'Nestorovich', 'Nestorova', 'Nestorovna'],
  ['Tverdislav', 'Tverdislavov', 'Tverdislavovich', 'Tverdislavova', 'Tverdislavovna'],
  ['Miroshka', 'Miroshkin', 'Miroshkinich', 'Miroshkina', 'Miroshkinichna'],
  ['Volodar', 'Volodarev', 'Volodarevich', 'Volodareva', 'Volodarevna'],
  ['Vasilko', 'Vasilkov', 'Vasilkovich', 'Vasilkova', 'Vasilkovna'],
  ['Ratibor', 'Ratiborov', 'Ratiborovich', 'Ratiborova', 'Ratiborovna'],
  ['Sveneld', 'Sveneldov', 'Sveneldovich', 'Sveneldova', 'Sveneldovna'],
  ['Onfim', 'Onfimov', 'Onfimovich', 'Onfimova', 'Onfimovna'],
  ['Zavid', 'Zavidov', 'Zavidovich', 'Zavidova', 'Zavidovna'],
  ['Yakun', 'Yakunov', 'Yakunovich', 'Yakunova', 'Yakunovna'],
]));

/**
 * SL2, THE NICKNAME'S SON (N-28 point 3 (i)): the list's family names made of a nickname, by this seat's reading of each word;
 * a woman's form in "-a" by rule. Romanov (a dynasty), Vinogradov (a later age's clergy name) and Kovalyov (Kovalev's other
 * spelling) leave; Zhukova folds into Zhukov.
 */
export const SLAVIC_NICKNAMES = Object.freeze([
  'Volkov', 'Sokolov', 'Lebedev', 'Kozlov', 'Novikov', 'Morozov', 'Bykov', 'Golubev', 'Gusev', 'Kiselev', 'Komarov',
  'Korolev', 'Krylov', 'Kudryavtsev', 'Medvedev', 'Orlov', 'Smirnov', 'Solovyov', 'Vorobev', 'Zaytsev', 'Zhukov',
  'Tretyakov',
  'Sobolev', 'Bobrov', 'Baranov', 'Kotov', 'Koshkin', 'Sobakin', 'Sorokin', 'Zhuravlev', 'Petukhov', 'Drozdov', 'Utkin',
  'Shishov', 'Galkin', 'Grachev', 'Voronin', 'Skvortsov', 'Chizhov', 'Kurov', 'Klushin', 'Kuritsyn', 'Kurochkin', 'Baklanov',
  'Seleznev', 'Krekshin', 'Shcheglov', 'Shchurov', 'Teterin', 'Iastrebov', 'Lunev', 'Korshunov', 'Korostelev', 'Zhavoronkov',
  'Chechetkin', 'Strizhev', 'Sychev', 'Zuev', 'Perepelkin', 'Voronov', 'Chaikin', 'Kulikov', 'Kasatkin', 'Chirkov', 'Remezov',
  'Sinitsin', 'Diatlov', 'Turov', 'Barsukov', 'Kabanov', 'Losev', 'Krotov', 'Belkin', 'Ovechkin', 'Biriukov', 'Okunev', 'Rybkin',
  'Somov', 'Ptitsyn', 'Glukharev', 'Gusakov', 'Strizhkov', 'Golubtsov', 'Zverev', 'Korovin', 'Gornostaev', 'Kunitsyn',
  'Shchukin'

]);

/**
 * SL4, THE NOBLE HOUSE OF THE OTHER KIND (N-28 point 3 (c)): a founder's nickname in "-ov" or "-in", from the nicknames above,
 * never a real house's: Morozov and Orlov leave, each a house of Muscovy or of the empire after it.
 */
export const SLAVIC_FOUNDER_HOUSES = Object.freeze(SLAVIC_NICKNAMES.filter((n) => n !== 'Morozov' && n !== 'Orlov'));

/**
 * SL3, THE TRADE'S SON, THE CRAFTSMAN'S CHILD'S (N-28 point 3 (b)): never the card's own trade. The list's (Kuznetsov, the smith's;
 * Popov, the priest's; Kovalev, the smith's) and the measure's authored names that this seat's search admits in this sitting
 * (Melnikov, Plotnikov, Goncharov, Rybakov, Bondarev); Kozhevnikov and Tkachev were not found by it and stay out.
 */
export const SLAVIC_TRADE_SONS = Object.freeze(['Kuznetsov', 'Popov', 'Kovalev', 'Melnikov', 'Plotnikov', 'Goncharov', 'Rybakov', 'Bondarev',
  'Kozhevnikov', 'Sapozhnikov', 'Bocharov', 'Pastukhov', 'Shvetsov', 'Degtiarev', 'Zolotarev', 'Pivovarov', 'Skorniakov',
  'Krasilnikov', 'Mednikov', 'Serebrennikov', 'Khlebnikov', 'Tokarev', 'Reshetnikov', 'Kozhemiakin', 'Sadovnikov', 'Bronnikov',
  'Luchnikov', 'Sannikov', 'Remennikov', 'Kosarev', 'Povarov', 'Pisarev']);

/**
 * THE CARD'S OWN TRADE AS A BYNAME IN PLAIN ENGLISH (N-28 point 3 (b): "Ivan the Smith"), by the face's title; each word read by
 * this seat's own eye for a modern derogatory sense (N-128 point 2 (d)): the Celtic-inspired row's words, "the Butcher" out.
 */
export const SLAVIC_TRADE_OF = Object.freeze({
  'the miller': 'the Miller', 'the smith': 'the Smith', 'the master smith': 'the Smith', 'the master baker': 'the Baker',
  'the carpenter': 'the Carpenter', 'the master carpenter': 'the Carpenter', 'the tanner': 'the Tanner', 'the master tanner': 'the Tanner',
  'the master weaver': 'the Weaver', 'the brewer': 'the Brewer', 'the cobbler': 'the Cobbler', 'the cooper': 'the Cooper',
  'the dyer': 'the Dyer', 'the potter': 'the Potter', 'the tailor': 'the Tailor', 'the thatcher': 'the Thatcher',
  'the head shepherd': 'the Shepherd', 'the beekeeper': 'the Beekeeper', 'the collier': 'the Collier', 'the ferryman': 'the Ferryman',
  'the fishmonger': 'the Fisher', 'the master fishmonger': 'the Fisher',
});

/**
 * SL4, THE PRINCELY HOUSE (N-28 point 3 (c)): "-sky" from the culture's place halves, the East block's own: the list's prefixes
 * the count marks the Rus' own that end in "-o", with the Rus' place words "gorod", "mir" and "dvor" ("Novodvorsky"; a woman
 * "-skaya", N-28 point 3 (d)). "grad" is the South Slavs' form and leaves; "pol" is another culture's; "Miro" leaves, since
 * "mir" would stand in it twice.
 */
export const SLAVIC_SEAT_PREFIXES = Object.freeze(['Novo', 'Staro', 'Belo', 'Vysoko', 'Zlato', 'Cherno', 'Dobro', 'Krasno', 'Malo',
  'Sveto', 'Tiho', 'Zeleno', 'Divo', 'Lipo', 'Milo',
  'Pusto', 'Kholmo', 'Bogo', 'Dedo', 'Voloko', 'Dorogo', 'Rado', 'Verkho']);
export const SLAVIC_SEAT_ENDINGS = Object.freeze(['gorodsky', 'mirsky', 'dvorsky',
  'ozersky', 'gorsky', 'dubsky', 'slavsky', 'selsky', 'slobodsky', 'borsky', 'ostrozhsky', 'gorodetsky']);

/**
 * SL6, THE SOUTH BLOCK'S "-ić" (N-28 point 3 (g)): the father's name, new each generation, each of the list's a father's name
 * already made; a great house keeps its founder's. Horvat (a people's name) and Hadžić (a faith's word) leave.
 */
export const SLAVIC_SOUTH_FATHERS = Object.freeze([
  'Babić', 'Cvjetković', 'Đorđević', 'Filipović', 'Grbić', 'Ilić', 'Jovanović', 'Kovačević', 'Lazić', 'Marković',
  'Nikolić', 'Obradović', 'Petrović', 'Rakić', 'Simić', 'Todorović', 'Vasić', 'Vuković', 'Zdravković', 'Antonović',
  'Blagojević', 'Čupić', 'Đurić', 'Erić', 'Gavrilović', 'Janković', 'Kostić', 'Lukić', 'Matić',
]);

/** The pools of the Slavic-inspired row (`NameFormRow.pools`), by block. */
/**
 * A TOWN'S NAME FROM ITS OWN BLOCK (NAMES 5; ROWS-1 (v)'s tags, ROWS-1b's for NAMES 3's new halves): each half of the culture's
 * lists that is one block's alone; a half of both blocks, or of no block known, is named by neither and stands in both.
 */
export const SLAVIC_TOWN_HALF_BLOCKS = Object.freeze({
  Veliko: 'south', Tiho: 'south', Veli: 'south', Breg: 'south', Plavi: 'south', Crna: 'south', ovo: 'south', gora: 'south', brod: 'south',
  sad: 'south',
  Vysoko: 'east', Cherno: 'east', Krasno: 'east', gorod: 'east', sk: 'east', ets: 'east', ichi: 'east', ino: 'east', tsy: 'east', ev: 'east',
  in: 'east', ozero: 'east', luki: 'east', pole: 'east',
});

export const SLAVIC_POOLS = Object.freeze({
  blocks: Object.freeze({
    east: Object.freeze({ givens: Object.freeze({ male: EAST_MEN, female: EAST_WOMEN }) }),
    south: Object.freeze({ givens: Object.freeze({ male: SOUTH_MEN, female: SOUTH_WOMEN }) }),
  }),
  givens: Object.freeze({ male: Object.freeze([...EAST_MEN, ...SOUTH_MEN]), female: Object.freeze([...EAST_WOMEN, ...SOUTH_WOMEN]) }),
  endings: SLAVIC_ENDINGS,
  southFathers: SLAVIC_SOUTH_FATHERS,
  tradeOf: SLAVIC_TRADE_OF,
  trades: SLAVIC_TRADE_SONS,
  nicknames: SLAVIC_NICKNAMES,
  founderHouses: SLAVIC_FOUNDER_HOUSES,
  officeOf: Object.freeze({}),
  originPrefixes: Object.freeze([]),
  originEndings: Object.freeze([]),
  dwellings: Object.freeze([]),
  houseParticle: '',
  seatPrefixes: SLAVIC_SEAT_PREFIXES,
  seatEndings: SLAVIC_SEAT_ENDINGS,
  townHalves: SLAVIC_TOWN_HALF_BLOCKS,
});
