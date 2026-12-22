/**
 * data/people/nameFormPoolsArabic.js: THE ARABIC-INSPIRED ROW'S POOLS (NAME FORMS C 1, the row's first push; NAME FORMS MEASURE
 * 2's Arabic-inspired table as the nineteenth chair's N-20 points 2, 3 and 6 accepted it, N-34 point 3 amends it, and N-138 point
 * 4 (a) (ii) rules the authored names). DATA ONLY. The row `arabic` of `nameFormRows.js` reads `ARABIC_POOLS` (NAME FORMS C 2,
 * the row's second push; the maker's own branch, `nameMaker.js :: arabicName`).
 *
 * THE GIVEN NAMES are sorted from the culture's naming lists (`namingData.js :: arabic`): the entries the peoples' count marks as
 * the Arab people's own and leaves unmarked, one spelling a name (plain letters, no mark for the ayn or the hamza); with them the
 * first research lane's Arab women that stand after its second reading. HELD OUT, as the record marks them: another age's,
 * another culture's, another people's, invented, a title worn as a name, a second spelling of a name the pool holds. The naming
 * lists themselves stay the cultures' builder's.
 *
 * THE SECOND PARTS ARE AN AUTHORED, CLOSED LIST, NEVER MADE BY A RULE over the given names (N-20 point 3 (d)): the trade's
 * words, the families', the tribes' and the houses' names, the titles of reign, the court's honorifics and the nicknames. Each is
 * checked against the kinds that leave (a community of faith; a sacred lineage; a dynasty or a state, past or living; a living
 * people; one famous person's own name; a real city or land). AUTHORED (N-138 point 4 (a) (ii)): RECALL MAY PROPOSE AND ONLY
 * SEARCH ADMITS: every word the lists do not hold stands on the builder's own search in the same sitting, its ground in
 * `ARABIC_GROUNDS`, or on the record's own ruling naming it. A list short of what the measure asks is listed with its shortfall
 * and nothing fills it.
 */

/**
 * THE MEN'S GIVEN NAMES, 90: the list's 95 unmarked Arab names less five second spellings ("Daud", "Hassan", "Omar", "Zaid",
 * "Maalik": one spelling, "Dawud", "Hasan", "Umar", "Zayd", "Malik"), "Ra'id" (written with no mark it is an English word) and
 * "Dhul-Nun" (a prophet's epithet worn as a name); with "Ahmad" (the list's "Ahmed", a Turkish spelling, in the one spelling) and
 * "Zafar" (marked shared, the Arab people's). "Abdullah" stays (N-20 point 3 (f)).
 */
export const ARABIC_MEN = Object.freeze(['Abbās', 'Abdullāh', 'Ādel', 'Adnān', 'Ahmad', 'Akram', 'Amīr', 'Anwar', 'Ārif', 'Asad',
  'Azīz', 'Badr', 'Bashīr', 'Bāsim', 'Bilāl', 'Dāwūd', 'Fadl', 'Farīd', 'Fāris', 'Fuād', 'Ghālib', 'Ghāzī', 'Hakīm', 'Hāmid',
  'Hārūn', 'Hasan', 'Hilāl', 'Husayn', 'Ibrāhīm', 'Idrīs', 'Imād', 'Īsā', 'Ishāq', 'Jābir', 'Jalāl', 'Jamāl', 'Jibrīl', 'Kamāl',
  'Kāmil', 'Karīm', 'Khālid', 'Laith', 'Latīf', 'Luqmān', 'Mājid', 'Mālik', 'Mansūr', 'Marwān', 'Māzin', 'Mūsā', 'Mustafā',
  'Nabīl', 'Nājī', 'Nāsir', 'Nasr', 'Obaid', 'Othmān', 'Qāsim', 'Qudāma', 'Rafīq', 'Rashīd', 'Riyād', 'Saad', 'Sābir', 'Sādiq',
  'Saīd', 'Sālim', 'Samīr', 'Saqr', 'Sharīf', 'Sulaymān', 'Tāhā', 'Tālib', 'Tamīm', 'Tāriq', 'Umar', 'Uqba', 'Usāma', 'Wadih',
  'Wahīd', 'Walīd', 'Yahyā', 'Yaqūb', 'Yūsuf', 'Zakariyā', 'Zayd', 'Zayn', 'Ziyād', 'Zubayr', 'Zafar', 'Hishām',
  // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the list's wired rows that are unmarked, one word, not the other sex's and not here already, in their order
  'Abbād', 'Asbāt', 'Hāshim', 'Muflit', 'Suktan', 'Ashhab', 'Hātim', 'Muhallab', 'Aslam', 'Haykal', 'Muhammad', 'Tāhir',
  'Atrad', 'Mujāhid', 'Talha', 'Ayyūb', 'Hunayn', 'Mujāriq', 'Imrān', 'Mulahhab', 'Bakr', 'Mundhir', 'Tayyib', 'Balj',
  'Iyād', 'Musab', 'Baqī', 'Tammām', 'Barakāt', 'Muslim', 'Mutarrif', 'Thābit', 'Battāl', 'Ismāīl', 'Tuways', 'Bulqāsim',
  'Jafar', 'Ubāda', 'Dimām', 'Nāfidh', 'Darrās', 'Jahhāf', 'Nafīs', 'Jahwar', 'Jalaf', 'Ubaydūn', 'Dulaf', 'Nizār',
  'Ulaym', 'Jalhama', 'Nudhayr', 'Faraj', 'Jālid', 'Nūh', 'Uqayl', 'Farqad', 'Jalīl', 'Urayb', 'Fath', 'Fulayh', 'Jāmi',
  'Qatan', 'Fulays', 'Jarīr', 'Qays', 'Jattāb', 'Wahb', 'Gānim', 'Jayr', 'Razīn', 'Garīb', 'Jayrūn', 'Wasīm', 'Habīb',
  'Jubayr', 'Safī', 'Wathīma', 'Hafs', 'Juda', 'Safwān', 'Wazīr', 'Hājib', 'Jumāhir', 'Sajr', 'Yaīsh', 'Hajjāj', 'Juzayy',
  'Sālih', 'Adī', 'Hakam', 'Kathīr', 'Yabqā', 'Affān', 'Kaysān', 'Sadān', 'Āidh', 'Hamdīn', 'Kulayb', 'Hamdīs', 'Mabad',
  'Yāqūt', 'Alā', 'Hamdūn', 'Man', 'Sahl', 'Yāsīn', 'Alī', 'Mahbūb', 'Salama', 'Yāsir', 'Hammād', 'Mahfūz', 'Yaskar',
  'Hamza', 'Mahmūd', 'Yazīd', 'Amr', 'Majlūf', 'Salmūn', 'Aqīl', 'Makkī', 'Saqi', 'Yūnus', 'Āsim', 'Sarur', 'Yusr',
  'Atarid', 'Hayyān', 'Shabīb', 'Hazm', 'Shabtūn', 'Zaban', 'Atīq', 'Masūd', 'Zāfir', 'Ayshūn', 'Hizām',
  'Maslama', 'Shīth', 'Ayyāsh', 'Hubāb', 'Maymūn', 'Shuayb', 'Hudayda', 'Mirdās', 'Shuba', 'Abān', 'Hurayth', 'Misbāh',
  'Shurayh', 'Aflah', 'Afnān', 'Hāni', 'Mubārak', 'Zuhayr', 'Hārith', 'Mudrik', 'Sirāj', 'Asbag', 'Mufarrij', 'Sufyān',
  'Zurar', 'Abdūs', 'Allān', 'Alqamah', 'Ammār', 'Anas', 'Arūbah', 'Atā', 'Bakkār', 'Bashshār', 'Bishr', 'Dabbah',
  'Daffāfah', 'Dahhāk', 'Damdam', 'Dirār', 'Durayd', 'Farrās', 'Fudayl', 'Ghassān', 'Hamdān', 'Harb', 'Harthamah', 'Hujr',
  'Humayd', 'Iyās', 'Jahm', 'Khalaf', 'Khalīl', 'Khattāb', 'Khuzaymah', 'Labīd', 'Maqil', 'Mishal', 'Muādh', 'Muammar',
  'Mughīrah', 'Munqidh', 'Muqātil', 'Muzāhim', 'Nāfi', 'Najdah', 'Nusayr', 'Qatādah', 'Qurrah', 'Qutaybah', 'Rāfi',
  'Ramadān', 'Rawh', 'Rubah', 'Sadaqah', 'Salm', 'Sawwār', 'Sayf', 'Shahib', 'Shaybah', 'Shihāb', 'Shuqayr', 'Sinān',
  'Sulaym', 'Surayj', 'Tawbah', 'Thalab', 'Thawābah', 'Thawr', 'Umārah', 'Unaynah', 'Urwah', 'Utbah', 'Wada', 'Wāsil',
  'Yamīn', 'Anbar', 'Ayyād', 'Farrāj', 'Firās', 'Hanīf', 'Humām', 'Jawhar', 'Jamīl', 'Masrūq', 'Muqallad', 'Murshid',
  'Nadr', 'Rādī', 'Sayyār', 'Shākir', 'Wāfid', 'Wahib', 'Yasār', 'Adham', 'Adīb', 'Afīf', 'Ākif', 'Akmal', 'Alim', 'Amjad',
  'Anīs', 'Ashraf', 'Ātif', 'Ayman', 'Azhar', 'Bahā', 'Bahīj', 'Bashar', 'Burhān', 'Fādī', 'Fahd', 'Fāiz', 'Fakhrī',
  'Farhān', 'Fathī', 'Fawzī', 'Fikrī', 'Hādī', 'Halīm', 'Hamdī', 'Hasīb', 'Hilmī', 'Īhāb', 'Ihsān', 'Isām', 'Jawād',
  'Māhir', 'Majdī', 'Muhsin', 'Mukhtār', 'Munīr', 'Nādir', 'Nāif', 'Najīb', 'Nazīh', 'Nāzim']);

/**
 * THE WOMEN'S GIVEN NAMES, 72: the list's 44 unmarked Arab names less two second spellings ("Jamilah", "Mariam": one spelling,
 * "Jamila", "Maryam"), and the first research lane's 30 Arab women that stand after the second reading (Suad does not).
 */
export const ARABIC_WOMEN_LISTED = Object.freeze(['Āisha', 'Āmina', 'Arwā', 'Asmā', 'Bahīja', 'Butheina', 'Dalīla', 'Farīha',
  'Fātima', 'Ghālia', 'Halīma', 'Hanā', 'Hudā', 'Jamīla', 'Karīma', 'Khadīja', 'Latīfa', 'Laylā', 'Lubnā', 'Mahā', 'Maryam',
  'Nabīla', 'Nadā', 'Nawāl', 'Rabāb', 'Rashīda', 'Ruqayya', 'Saba', 'Sabāh', 'Safiya', 'Saīda', 'Salmā', 'Samīra', 'Suhā',
  'Thurayā', 'Umayma', 'Wafā', 'Wajīha', 'Yusrā', 'Zahra', 'Zainab', 'Zubaida', 'Abbāsa',
  // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the list's wired rows that are unmarked, one word, not the other sex's and not here already, in their order
  'Baraka', 'Ayshūna', 'Hushayma', 'Muzāhima', 'Burayha', 'Muzna', 'Salwā', 'Muzayna', 'Samrā', 'Abda', 'Dāna', 'Ishrāq',
  'Najāt', 'Āfiya', 'Itimād', 'Sawwab', 'Azīza', 'Jālida', 'Najma', 'Sayyida', 'Shams', 'Ubayda', 'Fathūna', 'Nizām',
  'Futayma', 'Hawrā', 'Nuayma', 'Utayqa', 'Fajr', 'Kanza', 'Nuwayra', 'Subh', 'Nuzha', 'Umayna', 'Faynān', 'Qusayma',
  'Gāliba', 'Radiya', 'Gamāma', 'Ganiya', 'Mahabba', 'Habab', 'Makkiya', 'Marjān', 'Ruhayma', 'Amīra', 'Rumayla', 'Hakīma',
  'Sadūna', 'Asmūna', 'Hamdūna', 'Saāda', 'Asmuniya', 'Hamīda', 'Hassāna', 'Mumina', 'Munā', 'Afrā', 'Amal', 'Badī',
  'Bahja', 'Buhayr', 'Daja', 'Dhana', 'Fawz', 'Gizlān', 'Hūr', 'Halwa', 'Hulla', 'Hunayda', 'Jawhara', 'Kulthūm', 'Malak',
  'Mulha', 'Narjis', 'Num', 'Qamar', 'Ragad', 'Tamām', 'Ward', 'Zubiya', 'Zahr', 'Zumurruda', 'Abla', 'Amimah', 'Amra',
  'Azzah', 'Bānah', 'Bushrā', 'Durra', 'Fazīla', 'Ghadīr', 'Ghaniyah', 'Ghaythah', 'Hāla', 'Hamāma', 'Husn', 'Izza',
  'Jaida', 'Jumāna', 'Khālida', 'Khayra', 'Manhalah', 'Maysūn', 'Muhayyā', 'Munisa', 'Munya', 'Nuwwār', 'Qarībah',
  'Rahmat', 'Raym', 'Rayyā', 'Raziya', 'Rusa', 'Sabīha', 'Sadūf', 'Safwah', 'Sahla', 'Salamah', 'Sanaa', 'Thanā', 'Umāmah',
  'Zebībah', 'Dayfa', 'Hanīfa', 'Hāritha', 'Lulua', 'Nadra', 'Naīma', 'Sulmā', 'Tarīfa', 'Ādila', 'Afāf', 'Afrāh',
  'Ahlām', 'Āida', 'Alanoud', 'Aliya', 'Amānī', 'Anīsa', 'Arīj', 'Ashraqat', 'Āya', 'Bandarī', 'Basma', 'Dalāl', 'Dālia',
  'Dārīn', 'Dīma', 'Dunyā', 'Fādia', 'Fadwā', 'Fahda', 'Fāiza', 'Farah', 'Farīda', 'Fāten', 'Fathia', 'Fawzia', 'Ghāda',
  'Ghazāla', 'Hadia', 'Hadīl', 'Hanān', 'Hasnā', 'Hayāt', 'Hessa', 'Hiām', 'Hiba', 'Ikrām', 'Ilhām', 'Īnās', 'Irāda',
  'Jawāhir', 'Jinān', 'Jouri', 'Khadrā', 'Lamā', 'Lamia', 'Lamīs', 'Layāl', 'Layān', 'Madīha', 'Mai', 'Malika', 'Manāl',
  'Manār', 'Marām', 'Marwa', 'Masūma', 'Maysaa', 'Nāhed', 'Nahla', 'Najlā', 'Najwā', 'Nashwa', 'Nasīma', 'Nāsira',
  'Nazīha', 'Nazīra', 'Nesma', 'Nidā', 'Nihāl', 'Nuhā', 'Rahaf', 'Rahīma', 'Ranā', 'Randa', 'Rashā', 'Rawda', 'Rehām',
  'Rīmās', 'Saadia', 'Sābrīn', 'Sahar', 'Sājida', 'Sakīna', 'Sāliha', 'Salīma', 'Sāmia', 'Samīha', 'Saniya', 'Shādia',
  'Shākira', 'Shathā', 'Sidra', 'Sihām', 'Soheir', 'Tahānī', 'Tāhira', 'Wahīda', 'Walīdah', 'Yamīna', 'Yumnā', 'Zahia',
  'Zāhida', 'Zaīma', 'Zakiya', 'Zarīfa', 'Zuhal', 'Zuhūr']); // NAMES 4: ROWS-1b's Abbasa, now the list's (Hisham joins the men): the list's every unmarked name stands in its pool
export const ARABIC_WOMEN_RESEARCHED = Object.freeze(['Hafsa', 'Ramla', 'Hind', 'Sumayya', 'Nusayba', 'Ātika', 'Lubāba', 'Umāma',
  'Sukayna', 'Nafīsa', 'Rābia', 'Ulayya', 'Khayzurān', 'Arīb', 'Inān', 'Shuhda', 'Wallāda', 'Nazhūn', 'Hamda', 'Muhja', 'Sawda',
  'Juwayriya', 'Maymūna', 'Khawla', 'Nāila', 'Barīra', 'Fākhita', 'Habība', 'Shifā', 'Hamna']);
export const ARABIC_WOMEN = Object.freeze([...ARABIC_WOMEN_LISTED, ...ARABIC_WOMEN_RESEARCHED]);

/**
 * A2, THE OWN TRADE: the trade's word by the face's title, the culture's own (N-20 point 3 (g)); a card prints its trade beside
 * it. Only a face the world names and a word the search admits ("al-Tahhan" and "al-Warraq" stand on the chair's own rulings,
 * N-20 point 3 (a), N-19 point 10). The measure asks about 70 faces: 15 stand (named in STATE).
 */
export const ARABIC_TRADE_OF = Object.freeze({
  'the tailor': 'al-Khayyāt', 'the carpenter': 'al-Najjār', 'the master carpenter': 'al-Najjār', 'the smith': 'al-Haddād',
  'the master smith': 'al-Haddād', 'the tanner': 'al-Dabbāgh', 'the master tanner': 'al-Dabbāgh', 'the master butcher': 'al-Qassāb',
  'the master baker': 'al-Khabbāz', 'the apothecary': 'al-Attār', 'the exchange master': 'al-Sayrafī', 'the dyer': 'al-Sabbāgh',
  'the potter': 'al-Fakhkhār', 'the miller': 'al-Tahhān', 'the scribe': 'al-Warrāq',
});

/**
 * A3, THE PARENT'S TRADE ("Ibn al-Haddad", the smith's son: the owner's Smithson in this world): the trade's words a father's
 * trade may be, each a word the search admits. The measure asks about 20: 14 stand ("al-Hallaj" struck by the chair, 13:21
 * UTC on 2026-12-14: in a reader's ear one famous person's own).
 */
export const ARABIC_TRADES = Object.freeze(['al-Khayyāt', 'al-Najjār', 'al-Haddād', 'al-Dabbāgh', 'al-Qassāb', 'al-Khabbāz',
  'al-Attār', 'al-Sayrafī', 'al-Sabbāgh', 'al-Fakhkhār', 'al-Tahhān', 'al-Warrāq', 'al-Bazzāz', 'al-Baqqāl',
  'al-Ashshāb', 'al-Assāl', 'al-Bannā', 'al-Baytār', 'al-Burnusī', 'al-Dahhān', 'al-Dallāl', 'al-Dhari', 'al-Habbāk',
  'al-Habbāl', 'al-Haffār', 'al-Harīrī', 'al-Hassār', 'al-Jallāb', 'al-Jannān', 'al-Jarrār', 'al-Jawharī', 'al-Julūdī',
  'al-Kammād', 'al-Karābīsī', 'al-Kattānī', 'al-Muallim', 'al-Muwaththiq', 'al-Nahhās', 'al-Nahwī', 'al-Qalānisī', 'al-Qammāh',
  'al-Qassār', 'al-Qattān', 'al-Rāī', 'al-Rammāh', 'al-Rashshāsh', 'al-Sāigh', 'al-Sakkāk', 'al-Sarrāj', 'al-Shammā',
  'al-Shurūtī', 'al-Tammār', 'al-Wazzān', 'al-Zajjāj', 'al-Zaqqāq', 'al-Zayyāt']);

/**
 * A4, A HOME ELSEWHERE: the game's own device, so that no real city is named (N-34 point 3 (c)): a place-word of the culture's
 * own town halves made a name of belonging by rule ("Jabal", a mountain, "al-Jabali"). Not made: a half that is a real city
 * ("Karak", "Medina", "Haditha"), a faith's house ("Deir"), a title ("Khan"), a half that is a dynasty's name made so ("Burj").
 */
export const ARABIC_PLACE_WORDS = Object.freeze({
  Jabal: 'al-Jabalī', Nahr: 'al-Nahrī', Sahl: 'al-Sahlī', Tall: 'al-Tallī', Shatt: 'al-Shattī', Qasr: 'al-Qasrī',
  Hisn: 'al-Hisnī', Ribāt: 'al-Ribātī',
});

/**
 * A5, A NOTABLE FAMILY: an ancestor's name made a name of belonging; NOT noble (N-20 point 3 (d); the measure's A-S5). The lists'
 * three that serve; "al-Rashidi" is held out (the name of a dynasty and of the first caliphs in another shape). The measure gives
 * no count.
 */
export const ARABIC_FAMILIES = Object.freeze(['al-Jābirī', 'al-Karīmī', 'al-Nūrī',
  'al-Abdūsī', 'al-Ammārī', 'al-Āsimī', 'al-Awfī', 'al-Humaydī', 'al-Labīdī', 'al-Shabībī', 'al-Tarīfī', 'al-Walīdī']);

/** A6, A TRIBE: a tribe's name of belonging (kin, as the Steppe-inspired clans are, N-20 point 4 (e)). The measure asks about 10: 7. */
export const ARABIC_TRIBES = Object.freeze(['al-Tamīmī', 'al-Azdī', 'al-Asadī', 'al-Sulamī', 'al-Thaqafī', 'al-Hudhalī',
  'al-Juhanī',
  'al-Absī', 'al-Asbahī', 'al-Ansī', 'al-Bāhilī', 'al-Dabbī', 'al-Judhāmī', 'al-Jufī', 'al-Kalāī', 'al-Khathamī', 'al-Kilābī',
  'al-Kinānī', 'al-Laythī', 'al-Maāfirī', 'al-Madhhijī', 'al-Muhāribī', 'al-Nakhaī', 'al-Qaysī', 'al-Ruaynī', 'al-Sadūsī',
  'al-Taghlibī', 'al-Zubaydī']);

/**
 * A9 AND A12, THE NOBLE HOUSE AND ITS CLIENTS: a house's name of belonging, one house a noble power of a town (N-20 point 6 (b)),
 * borne by its kin and by six in ten of its servants (N-20 point 3 (b)). Each the name of a patrician house of the age, none a
 * dynasty's. Disjoint from the families: a family's name never marks a house.
 */
export const ARABIC_HOUSES = Object.freeze(['al-Bahīrī', 'al-Balawī', 'al-Nāsihī', 'al-Mahmī', 'al-Harashī',
  'al-Māsarjisī', 'al-Sulūkī', 'al-Sābūnī', 'al-Furātī', 'al-Qushayrī', 'al-Fūrakī', 'al-Shahhāmī', 'al-Sāidī', 'al-Haskānī']);

/**
 * A10, THE SOVEREIGN'S TITLE OF REIGN, before the given name ("al-Mansur Yusuf"); none a name of God (so not "al-Zahir",
 * "al-Muizz", "al-Nasir", "al-Adil"). A woman who rules bears "al-Malika" (N-34 point 3 (b)). The measure asks about 7: 5
 * ("al-Mujahid" struck by the chair: a modern reader takes it as a fighter for a faith, N-8 point 4 (e)).
 */
export const ARABIC_REGNAL = Object.freeze(['al-Mansūr', 'al-Muzaffar', 'al-Ashraf', 'al-Muayyad', 'al-Kāmil']);
export const ARABIC_REGNAL_WOMAN = 'al-Malika';

/** A11, THE COURT'S GRANTED HONORIFIC, before the given name ("Amin al-Dawla Yusuf"): the "al-Dawla" kind alone (N-20 point 6). */
export const ARABIC_HONORIFICS = Object.freeze(['Amīn al-Dawla', 'Amīd al-Dawla', 'Makīn al-Dawla', 'Alam al-Dawla',
  'Afīf al-Dawla', 'Mamūn al-Dawla', 'Wajīh al-Dawla', 'Humām al-Dawla']);

/**
 * A7, A NICKNAME (N-20 point 3 (h)): no colour word; each read for a modern derogatory sense ("the Hunchback" is not made). The
 * measure asks 10 to 15: 3. IN ARABIC, IN ENGLISH LETTERS (NAMES 4; the owner's order of 18:39 UTC on 2026-12-20; ROWS-1 (iii),
 * as the owner saw it: "Salim al-Araj", "Dalila al-Awra"): the Lame, the Tall, the One-Eyed, a woman's in the woman's form; each
 * declared whole to the reader as a byname (`nameForms.js`), so none reads as a name of belonging.
 */
export const ARABIC_NICKNAMES = Object.freeze(['al-Araj', 'al-Tawīl', 'al-Awar',
  'al-Darīr', 'al-Saghīr', 'al-Kabīr', 'al-Tayyib', 'al-Jamīl', 'al-Ashab', 'al-Musaffir', 'al-Thaghrī', 'al-Sanna']);
export const ARABIC_NICKNAMES_WOMEN = Object.freeze(['al-Arjā', 'al-Tawīla', 'al-Awrā']);

/**
 * NO FAMOUS PERSON'S WHOLE NAME (N-34 point 3 (d)): a title of reign with a given name that a sultan of history bore, recalled,
 * as a guard of exclusion only (no word enters a pool by it).
 */
export const ARABIC_PAIRS_OF_HISTORY = Object.freeze(['al-Ashraf Mūsā', 'al-Mansūr Ibrāhīm', 'al-Muzaffar Umar', 'al-Mansūr Alī',
  'al-Kāmil Muhammad', 'al-Ashraf Khalīl', 'al-Mansūr Qalawun', 'al-Muzaffar Qutuz', 'al-Muayyad Shaykh',
  'al-Mansūr Muhammad', 'al-Muzaffar Mahmūd', 'al-Mansūr Uthman', 'al-Ashraf Barsbay', 'al-Mansūr Lajin', 'al-Kāmil Shaban',
  'al-Muzaffar Hajji', 'al-Mansūr Abd al-Azīz', 'al-Mansūr Abū Bakr', 'al-Muzaffar Baybars']);

/**
 * THE GROUNDS of every authored word that needed a search (N-138 point 4 (a) (ii)): the word, and what the search found in this
 * sitting (web content read as data). The given names: what the record gives for each.
 */
export const ARABIC_GROUNDS = Object.freeze({
  Ahmad: 'the list\'s "Ahmed" in the one spelling (the peoples\' count: a Turkish spelling of Ahmad)',
  'al-Khayyāt': 'the tailor (a naming guide\'s period list; a Lebanese explainer)',
  'al-Najjār': 'the carpenter (the same explainer)',
  'al-Haddād': 'the blacksmith (the same explainer)',
  'al-Dabbāgh': 'the tanner (a list of the nisbas of al-Andalus)',
  'al-Qassāb': 'the butcher (a glossary of the crafts)',
  'al-Khabbāz': 'the baker (a piece on the craft words of Arabic)',
  'al-Attār': 'the perfumer, the spice dealer (a list of the nisbas of al-Andalus; the Cairo Geniza)',
  'al-Sayrafī': 'the money changer (a narrators\' database)',
  'al-Sabbāgh': 'the dyer (a list of names of a trade)',
  'al-Fakhkhār': 'the potter (a list of the nisbas of al-Andalus, "al-Fajjar", in the one spelling)',
  'al-Bazzāz': 'the seller of cloth (the dictionaries, by a history of the markets; a narrators\' database)',
  'al-Baqqāl': 'the grocer (a list of the nisbas of al-Andalus)',
  'al-Tahhān': 'the miller (the chair\'s ruling, N-20 point 3 (a) and (g))',
  'al-Azdī': 'the Azd, a tribe of South Arabia (an encyclopaedia)',
  'al-Asadī': 'the Banu Asad, a tribe; its nisba al-Asadī (an encyclopaedia)',
  'al-Sulamī': 'the Sulaym, a tribe of Najd (an encyclopaedia)',
  'al-Thaqafī': 'the Thaqif of Taif; its nisba al-Thaqafī (an encyclopaedia)',
  'al-Hudhalī': 'the Hudhayl of the Hejaz; its nisba al-Hudhalī (an encyclopaedia)',
  'al-Juhanī': 'the Juhayna of the Hejaz; its nisba al-Juhanī (an encyclopaedia)',
  'al-Bahīrī': 'a patrician family of Nishapur from an ancestor Bahir (Bulliet, by Encyclopaedia Iranica)',
  'al-Balawī': 'a patrician family of Nishapur from an ancestor Baluya (the same)',
  'al-Nāsihī': 'a patrician family of Nishapur (Bulliet\'s chapters, by a catalogue)',
  'al-Mahmī': 'the same',
  'al-Harashī': 'the same',
  'al-Mansūr': 'a sultan\'s title of reign, Ayyubid and Mamluk (the lists of those sultans)',
  'al-Muzaffar': 'the same',
  'al-Ashraf': 'the same',
  'al-Muayyad': 'the same',
  'al-Kāmil': 'the same (the Ayyubids)',
  'al-Malika': 'the queen, the title of the woman who ruled in 1250 (the chair\'s ruling, N-34 point 3 (b))',
  'Amīn al-Dawla': 'granted to a court physician of Baghdad in the twelfth century (an encyclopaedia)',
  'Amīd al-Dawla': 'among the "al-Dawla" honorifics (an encyclopaedia)',
  'Makīn al-Dawla': 'a bearer in the Cairo Geniza (the Princeton Geniza Project)',
  'Alam al-Dawla': 'the same',
  'Afīf al-Dawla': 'the same',
  'Mamūn al-Dawla': 'the same',
  'Wajīh al-Dawla': 'an official in a fiscal document of the Cairo Geniza (the same)',
  'Humām al-Dawla': 'in a list of the honorifics of officials in the Cairo Geniza (the same)',
  'al-Araj': 'the Lame, a descriptive byname (a list of the bynames of al-Andalus; N-20 point 3 (a)); a transmitter of Medina bore it (ROWS-1 (iii))',
  'al-Tawīl': 'the Tall, a descriptive byname (the same); a transmitter of Basra bore it (ROWS-1 (iii))',
  'al-Awar': 'the One-Eyed, borne by two companions and a commander of the seventh century (a dictionary of names)',
  // GROUNDED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (iii)): a wired row's ground is its row in the name pools' wire file, shown to the owner
  'al-Ashshāb': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Assāl': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Bannā': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Baytār': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Burnusī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Dahhān': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Dallāl': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Dhari': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Habbāk': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Habbāl': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Haffār': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Harīrī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Hassār': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jallāb': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jannān': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jarrār': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jawharī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Julūdī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Kammād': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Karābīsī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Kattānī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Muallim': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Muwaththiq': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Nahhās': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Nahwī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qalānisī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qammāh': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qassār': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qattān': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Rāī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Rammāh': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Rashshāsh': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Sāigh': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Sakkāk': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Sarrāj': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Shammā': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Shurūtī': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Tammār': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Wazzān': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Zajjāj': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Zaqqāq': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Zayyāt': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Abdūsī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Ammārī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Āsimī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Awfī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Humaydī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Labīdī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Shabībī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Tarīfī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Walīdī': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Absī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Asbahī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Ansī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Bāhilī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Dabbī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Judhāmī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Jufī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Kalāī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Khathamī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Kilābī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Kinānī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Laythī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Maāfirī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Madhhijī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Muhāribī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Nakhaī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Qaysī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Ruaynī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Sadūsī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Taghlibī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Zubaydī': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Māsarjisī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Sulūkī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Sābūnī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Furātī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Qushayrī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Fūrakī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Shahhāmī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Sāidī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Haskānī': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Darīr': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Saghīr': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Kabīr': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Tayyib': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Jamīl': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Ashab': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Musaffir': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Thaghrī': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Sanna': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
});

/**
 * THE POOLS AS THE ROW READS THEM (NAME FORMS C 2). The houses are the seats of the town's noble powers (one house a power, by the
 * maker's one rule of seats); no home elsewhere is formed of two halves (the town's name never yields to one). The name of honour's
 * sons are the men's names but "Said": "Abu Said" is a given name of today's Steppe-inspired list, so it is never made (the
 * declared leading parts, `nameForms.js :: arabic`, hold the same names).
 */
export const ARABIC_POOLS = Object.freeze({
  arabic: true,
  givens: Object.freeze({ male: ARABIC_MEN, female: ARABIC_WOMEN }),
  tradeOf: ARABIC_TRADE_OF, trades: ARABIC_TRADES, places: ARABIC_PLACE_WORDS, families: ARABIC_FAMILIES, tribes: ARABIC_TRIBES,
  houses: ARABIC_HOUSES, seatPrefixes: ARABIC_HOUSES, seatEndings: Object.freeze(['']), originPrefixes: Object.freeze([]), originEndings: Object.freeze([]),
  regnal: ARABIC_REGNAL, regnalWoman: ARABIC_REGNAL_WOMAN, honorifics: ARABIC_HONORIFICS, nicknames: ARABIC_NICKNAMES, nicknamesWomen: ARABIC_NICKNAMES_WOMEN,
  kunyaSons: Object.freeze(ARABIC_MEN.filter((n) => n !== 'Saīd')), pairsOfHistory: ARABIC_PAIRS_OF_HISTORY,
});
