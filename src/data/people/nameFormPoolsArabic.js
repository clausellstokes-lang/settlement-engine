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
export const ARABIC_MEN = Object.freeze(['Abbas', 'Abdullah', 'Adel', 'Adnan', 'Ahmad', 'Akram', 'Amir', 'Anwar', 'Arif', 'Asad',
  'Aziz', 'Badr', 'Bashir', 'Basim', 'Bilal', 'Dawud', 'Fadl', 'Farid', 'Faris', 'Fuad', 'Ghalib', 'Ghazi', 'Hakim', 'Hamid',
  'Harun', 'Hasan', 'Hilal', 'Husayn', 'Ibrahim', 'Idris', 'Imad', 'Isa', 'Ishaq', 'Jabir', 'Jalal', 'Jamal', 'Jibril', 'Kamal',
  'Kamil', 'Karim', 'Khalid', 'Laith', 'Latif', 'Luqman', 'Majid', 'Malik', 'Mansur', 'Marwan', 'Mazin', 'Musa', 'Mustafa',
  'Nabil', 'Naji', 'Nasir', 'Nasr', 'Obaid', 'Othman', 'Qasim', 'Qudama', 'Rafiq', 'Rashid', 'Riyad', 'Saad', 'Sabir', 'Sadiq',
  'Said', 'Salim', 'Samir', 'Saqr', 'Sharif', 'Sulayman', 'Taha', 'Talib', 'Tamim', 'Tariq', 'Umar', 'Uqba', 'Usama', 'Wadih',
  'Waheed', 'Walid', 'Yahya', 'Yaqub', 'Yusuf', 'Zakariya', 'Zayd', 'Zayn', 'Ziyad', 'Zubayr', 'Zafar', 'Hisham',
  // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the list's wired rows that are unmarked, one word, not the other sex's and not here already, in their order
  'Abbad', 'Asbat', 'Hashim', 'Muflit', 'Suktan', 'Ashhab', 'Hatim', 'Muhallab', 'Aslam', 'Haykal', 'Muhammad', 'Tahir',
  'Atrad', 'Mujahid', 'Talha', 'Ayyub', 'Hunayn', 'Mujariq', 'Imran', 'Mulahhab', 'Bakr', 'Mundhir', 'Tayyib', 'Balj',
  'Iyad', 'Musab', 'Baqi', 'Tammam', 'Barakat', 'Muslim', 'Mutarrif', 'Thabit', 'Battal', 'Ismail', 'Tuways', 'Bulqasim',
  'Jafar', 'Ubada', 'Dimam', 'Nafidh', 'Darras', 'Jahhaf', 'Nafis', 'Jahwar', 'Jalaf', 'Ubaydun', 'Dulaf', 'Nizar',
  'Ulaym', 'Jalhama', 'Nudhayr', 'Faraj', 'Jalid', 'Nuh', 'Uqayl', 'Farqad', 'Jalil', 'Urayb', 'Fath', 'Fulayh', 'Jami',
  'Qatan', 'Fulays', 'Jarir', 'Qays', 'Jattab', 'Wahb', 'Ganim', 'Jayr', 'Razin', 'Garib', 'Jayrun', 'Wasim', 'Habib',
  'Jubayr', 'Safi', 'Wathima', 'Hafs', 'Juda', 'Safwan', 'Wazir', 'Hajib', 'Jumahir', 'Sajr', 'Yaish', 'Hajjaj', 'Juzayy',
  'Salih', 'Adi', 'Hakam', 'Kathir', 'Yabqa', 'Affan', 'Kaysan', 'Sadan', 'Aidh', 'Hamdin', 'Kulayb', 'Hamdis', 'Mabad',
  'Yaqut', 'Ala', 'Hamdun', 'Man', 'Sahl', 'Yasin', 'Ali', 'Mahbub', 'Salama', 'Yasir', 'Hammad', 'Mahfuz', 'Yaskar',
  'Hamza', 'Mahmud', 'Yazid', 'Amr', 'Majluf', 'Salmun', 'Aqil', 'Makki', 'Saqi', 'Yunus', 'Asim', 'Sarur', 'Yusr',
  'Atarid', 'Hayyan', 'Shabib', 'Atiyya', 'Hazm', 'Shabtun', 'Zaban', 'Atiq', 'Masud', 'Zafir', 'Ayshun', 'Hizam',
  'Maslama', 'Shith', 'Ayyash', 'Hubab', 'Maymun', 'Shuayb', 'Hudayda', 'Mirdas', 'Shuba', 'Aban', 'Hurayth', 'Misbah',
  'Shurayh', 'Aflah', 'Afnan', 'Hani', 'Mubarak', 'Zuhayr', 'Harith', 'Mudrik', 'Siraj', 'Asbag', 'Mufarrij', 'Sufyan',
  'Zurar', 'Abdus', 'Allan', 'Alqamah', 'Ammar', 'Anas', 'Arubah', 'Ata', 'Bakkar', 'Bashshar', 'Bishr', 'Dabbah',
  'Daffafah', 'Dahhak', 'Damdam', 'Dirar', 'Durayd', 'Farras', 'Fudayl', 'Ghassan', 'Hamdan', 'Harb', 'Harthamah', 'Hujr',
  'Humayd', 'Iyas', 'Jahm', 'Khalaf', 'Khalil', 'Khattab', 'Khuzaymah', 'Labid', 'Maqil', 'Mishal', 'Muadh', 'Muammar',
  'Mughirah', 'Munqidh', 'Muqatil', 'Muzahim', 'Nafi', 'Najdah', 'Nusayr', 'Qatadah', 'Qurrah', 'Qutaybah', 'Rafi',
  'Ramadan', 'Rawh', 'Rubah', 'Sadaqah', 'Salm', 'Sawwar', 'Sayf', 'Shahib', 'Shaybah', 'Shihab', 'Shuqayr', 'Sinan',
  'Sulaym', 'Surayj', 'Tawbah', 'Thalab', 'Thawabah', 'Thawr', 'Umarah', 'Unaynah', 'Urwah', 'Utbah', 'Wada', 'Wasil',
  'Yamin', 'Anbar', 'Ayyad', 'Farraj', 'Firas', 'Hanif', 'Humam', 'Jawhar', 'Jamil', 'Masruq', 'Muqallad', 'Murshid',
  'Nadr', 'Radi', 'Sayyar', 'Shakir', 'Wafid', 'Wahib', 'Yasar', 'Adham', 'Adib', 'Afif', 'Akif', 'Akmal', 'Alim', 'Amjad',
  'Anis', 'Ashraf', 'Atif', 'Ayman', 'Azhar', 'Baha', 'Bahij', 'Bashar', 'Burhan', 'Fadi', 'Fahd', 'Faiz', 'Fakhri',
  'Farhan', 'Fathi', 'Fawzi', 'Fikri', 'Hadi', 'Halim', 'Hamdi', 'Hasib', 'Hilmi', 'Ihab', 'Ihsan', 'Isam', 'Jawad',
  'Mahir', 'Majdi', 'Muhsin', 'Mukhtar', 'Munir', 'Nadir', 'Naif', 'Najib', 'Nazih', 'Nazim']);

/**
 * THE WOMEN'S GIVEN NAMES, 72: the list's 44 unmarked Arab names less two second spellings ("Jamilah", "Mariam": one spelling,
 * "Jamila", "Maryam"), and the first research lane's 30 Arab women that stand after the second reading (Suad does not).
 */
export const ARABIC_WOMEN_LISTED = Object.freeze(['Aisha', 'Amina', 'Arwa', 'Asma', 'Bahija', 'Butheina', 'Dalila', 'Fariha',
  'Fatima', 'Ghalia', 'Halima', 'Hana', 'Huda', 'Jamila', 'Karima', 'Khadija', 'Latifa', 'Layla', 'Lubna', 'Maha', 'Maryam',
  'Nabila', 'Nada', 'Nawal', 'Rabab', 'Rashida', 'Ruqayya', 'Saba', 'Sabah', 'Safiya', 'Saida', 'Salma', 'Samira', 'Suha',
  'Thuraya', 'Umayma', 'Wafa', 'Wajiha', 'Yusra', 'Zahra', 'Zainab', 'Zubaida', 'Abbasa',
  // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the list's wired rows that are unmarked, one word, not the other sex's and not here already, in their order
  'Baraka', 'Ayshuna', 'Hushayma', 'Muzahima', 'Burayha', 'Muzna', 'Salwa', 'Muzayna', 'Samra', 'Abda', 'Dana', 'Ishraq',
  'Najat', 'Afiya', 'Itimad', 'Sawwab', 'Aziza', 'Jalida', 'Najma', 'Sayyida', 'Shams', 'Ubayda', 'Fathuna', 'Nizam',
  'Futayma', 'Hawra', 'Nuayma', 'Utayqa', 'Fajr', 'Kanza', 'Nuwayra', 'Subh', 'Nuzha', 'Umayna', 'Faynan', 'Qusayma',
  'Galiba', 'Radiya', 'Gamama', 'Ganiya', 'Mahabba', 'Habab', 'Makkiya', 'Marjan', 'Ruhayma', 'Amira', 'Rumayla', 'Hakima',
  'Saduna', 'Asmuna', 'Hamduna', 'Saada', 'Asmuniya', 'Hamida', 'Hassana', 'Mumina', 'Muna', 'Afra', 'Amal', 'Badi',
  'Bahja', 'Buhayr', 'Daja', 'Dhana', 'Fawz', 'Gizlan', 'Hur', 'Halwa', 'Hulla', 'Hunayda', 'Jawhara', 'Kulthum', 'Malak',
  'Mulha', 'Narjis', 'Num', 'Qamar', 'Ragad', 'Tamam', 'Ward', 'Zubiya', 'Zahr', 'Zumurruda', 'Abla', 'Amimah', 'Amra',
  'Azzah', 'Banah', 'Bushra', 'Durra', 'Fazila', 'Ghadir', 'Ghaniyah', 'Ghaythah', 'Hala', 'Hamama', 'Husn', 'Izza',
  'Jaida', 'Jumana', 'Khalida', 'Khayra', 'Manhalah', 'Maysun', 'Muhayya', 'Munisa', 'Munya', 'Nuwwar', 'Qaribah',
  'Rahmat', 'Raym', 'Rayya', 'Raziya', 'Rusa', 'Sabiha', 'Saduf', 'Safwah', 'Sahla', 'Salamah', 'Sanaa', 'Thana', 'Umamah',
  'Zebeebah', 'Dayfa', 'Hanifa', 'Haritha', 'Lulua', 'Nadra', 'Naima', 'Sulma', 'Tarifa', 'Adila', 'Afaf', 'Afrah',
  'Ahlam', 'Aida', 'Alanoud', 'Aliya', 'Amani', 'Anisa', 'Areej', 'Ashraqat', 'Aya', 'Bandari', 'Basma', 'Dalal', 'Dalia',
  'Dareen', 'Dima', 'Dunya', 'Fadia', 'Fadwa', 'Fahda', 'Faiza', 'Farah', 'Farida', 'Faten', 'Fathia', 'Fawzia', 'Ghada',
  'Ghazala', 'Hadia', 'Hadil', 'Hanan', 'Hasna', 'Hayat', 'Hessa', 'Hiam', 'Hiba', 'Ikram', 'Ilham', 'Inas', 'Irada',
  'Jawahir', 'Jinan', 'Jouri', 'Khadra', 'Lama', 'Lamia', 'Lamis', 'Layal', 'Layan', 'Madiha', 'Mai', 'Malika', 'Manal',
  'Manar', 'Maram', 'Marwa', 'Masuma', 'Maysaa', 'Nahed', 'Nahla', 'Najla', 'Najwa', 'Nashwa', 'Nasima', 'Nasira',
  'Naziha', 'Nazira', 'Nesma', 'Nida', 'Nihal', 'Nuha', 'Rahaf', 'Rahima', 'Rana', 'Randa', 'Rasha', 'Rawda', 'Reham',
  'Rimas', 'Saadia', 'Sabrin', 'Sahar', 'Sajida', 'Sakina', 'Saliha', 'Salima', 'Samia', 'Samiha', 'Saniya', 'Shadia',
  'Shakira', 'Shatha', 'Sidra', 'Siham', 'Soheir', 'Tahani', 'Tahira', 'Wahida', 'Walidah', 'Yamina', 'Yumna', 'Zahia',
  'Zahida', 'Zaima', 'Zakiya', 'Zarifa', 'Zuhal', 'Zuhur']); // NAMES 4: ROWS-1b's Abbasa, now the list's (Hisham joins the men): the list's every unmarked name stands in its pool
export const ARABIC_WOMEN_RESEARCHED = Object.freeze(['Hafsa', 'Ramla', 'Hind', 'Sumayya', 'Nusayba', 'Atika', 'Lubaba', 'Umama',
  'Sukayna', 'Nafisa', 'Rabia', 'Ulayya', 'Khayzuran', 'Arib', 'Inan', 'Shuhda', 'Wallada', 'Nazhun', 'Hamda', 'Muhja', 'Sawda',
  'Juwayriya', 'Maymuna', 'Khawla', 'Naila', 'Barira', 'Fakhita', 'Habiba', 'Shifa', 'Hamna']);
export const ARABIC_WOMEN = Object.freeze([...ARABIC_WOMEN_LISTED, ...ARABIC_WOMEN_RESEARCHED]);

/**
 * A2, THE OWN TRADE: the trade's word by the face's title, the culture's own (N-20 point 3 (g)); a card prints its trade beside
 * it. Only a face the world names and a word the search admits ("al-Tahhan" and "al-Warraq" stand on the chair's own rulings,
 * N-20 point 3 (a), N-19 point 10). The measure asks about 70 faces: 15 stand (named in STATE).
 */
export const ARABIC_TRADE_OF = Object.freeze({
  'the tailor': 'al-Khayyat', 'the carpenter': 'al-Najjar', 'the master carpenter': 'al-Najjar', 'the smith': 'al-Haddad',
  'the master smith': 'al-Haddad', 'the tanner': 'al-Dabbagh', 'the master tanner': 'al-Dabbagh', 'the master butcher': 'al-Qassab',
  'the master baker': 'al-Khabbaz', 'the apothecary': 'al-Attar', 'the exchange master': 'al-Sayrafi', 'the dyer': 'al-Sabbagh',
  'the potter': 'al-Fakhkhar', 'the miller': 'al-Tahhan', 'the scribe': 'al-Warraq',
});

/**
 * A3, THE PARENT'S TRADE ("Ibn al-Haddad", the smith's son: the owner's Smithson in this world): the trade's words a father's
 * trade may be, each a word the search admits. The measure asks about 20: 14 stand ("al-Hallaj" struck by the chair, 13:21
 * UTC on 2026-12-14: in a reader's ear one famous person's own).
 */
export const ARABIC_TRADES = Object.freeze(['al-Khayyat', 'al-Najjar', 'al-Haddad', 'al-Dabbagh', 'al-Qassab', 'al-Khabbaz',
  'al-Attar', 'al-Sayrafi', 'al-Sabbagh', 'al-Fakhkhar', 'al-Tahhan', 'al-Warraq', 'al-Bazzaz', 'al-Baqqal',
  'al-Ashshab', 'al-Assal', 'al-Banna', 'al-Baytar', 'al-Burnusi', 'al-Dahhan', 'al-Dallal', 'al-Dhari', 'al-Habbak',
  'al-Habbal', 'al-Haffar', 'al-Hariri', 'al-Hassar', 'al-Jallab', 'al-Jannan', 'al-Jarrar', 'al-Jawhari', 'al-Juludi',
  'al-Kammad', 'al-Karabisi', 'al-Kattani', 'al-Muallim', 'al-Muwaththiq', 'al-Nahhas', 'al-Nahwi', 'al-Qalanisi', 'al-Qammah',
  'al-Qassar', 'al-Qattan', 'al-Rai', 'al-Rammah', 'al-Rashshash', 'al-Saigh', 'al-Sakkak', 'al-Sarraj', 'al-Shamma',
  'al-Shuruti', 'al-Tammar', 'al-Wazzan', 'al-Zajjaj', 'al-Zaqqaq', 'al-Zayyat']);

/**
 * A4, A HOME ELSEWHERE: the game's own device, so that no real city is named (N-34 point 3 (c)): a place-word of the culture's
 * own town halves made a name of belonging by rule ("Jabal", a mountain, "al-Jabali"). Not made: a half that is a real city
 * ("Karak", "Medina", "Haditha"), a faith's house ("Deir"), a title ("Khan"), a half that is a dynasty's name made so ("Burj").
 */
export const ARABIC_PLACE_WORDS = Object.freeze({
  Jabal: 'al-Jabali', Nahr: 'al-Nahri', Sahl: 'al-Sahli', Tall: 'al-Talli', Shatt: 'al-Shatti', Qasr: 'al-Qasri',
  Hisn: 'al-Hisni', Ribat: 'al-Ribati',
});

/**
 * A5, A NOTABLE FAMILY: an ancestor's name made a name of belonging; NOT noble (N-20 point 3 (d); the measure's A-S5). The lists'
 * three that serve; "al-Rashidi" is held out (the name of a dynasty and of the first caliphs in another shape). The measure gives
 * no count.
 */
export const ARABIC_FAMILIES = Object.freeze(['al-Jabiri', 'al-Karimi', 'al-Nuri',
  'al-Abdusi', 'al-Ammari', 'al-Asimi', 'al-Awfi', 'al-Humaydi', 'al-Labidi', 'al-Shabibi', 'al-Tarifi', 'al-Walidi']);

/** A6, A TRIBE: a tribe's name of belonging (kin, as the Steppe-inspired clans are, N-20 point 4 (e)). The measure asks about 10: 7. */
export const ARABIC_TRIBES = Object.freeze(['al-Tamimi', 'al-Azdi', 'al-Asadi', 'al-Sulami', 'al-Thaqafi', 'al-Hudhali',
  'al-Juhani',
  'al-Absi', 'al-Asbahi', 'al-Ansi', 'al-Bahili', 'al-Dabbi', 'al-Judhami', 'al-Jufi', 'al-Kalai', 'al-Khathami', 'al-Kilabi',
  'al-Kinani', 'al-Laythi', 'al-Maafiri', 'al-Madhhiji', 'al-Muharibi', 'al-Nakhai', 'al-Qaysi', 'al-Ruayni', 'al-Sadusi',
  'al-Taghlibi', 'al-Zubaydi']);

/**
 * A9 AND A12, THE NOBLE HOUSE AND ITS CLIENTS: a house's name of belonging, one house a noble power of a town (N-20 point 6 (b)),
 * borne by its kin and by six in ten of its servants (N-20 point 3 (b)). Each the name of a patrician house of the age, none a
 * dynasty's. Disjoint from the families: a family's name never marks a house.
 */
export const ARABIC_HOUSES = Object.freeze(['al-Bahiri', 'al-Balawi', 'al-Nasihi', 'al-Mahmi', 'al-Harashi',
  'al-Masarjisi', 'al-Suluki', 'al-Sabuni', 'al-Furati', 'al-Qushayri', 'al-Furaki', 'al-Shahhami', 'al-Saidi', 'al-Haskani']);

/**
 * A10, THE SOVEREIGN'S TITLE OF REIGN, before the given name ("al-Mansur Yusuf"); none a name of God (so not "al-Zahir",
 * "al-Muizz", "al-Nasir", "al-Adil"). A woman who rules bears "al-Malika" (N-34 point 3 (b)). The measure asks about 7: 5
 * ("al-Mujahid" struck by the chair: a modern reader takes it as a fighter for a faith, N-8 point 4 (e)).
 */
export const ARABIC_REGNAL = Object.freeze(['al-Mansur', 'al-Muzaffar', 'al-Ashraf', 'al-Muayyad', 'al-Kamil']);
export const ARABIC_REGNAL_WOMAN = 'al-Malika';

/** A11, THE COURT'S GRANTED HONORIFIC, before the given name ("Amin al-Dawla Yusuf"): the "al-Dawla" kind alone (N-20 point 6). */
export const ARABIC_HONORIFICS = Object.freeze(['Amin al-Dawla', 'Amid al-Dawla', 'Makin al-Dawla', 'Alam al-Dawla',
  'Afif al-Dawla', 'Mamun al-Dawla', 'Wajih al-Dawla', 'Humam al-Dawla']);

/**
 * A7, A NICKNAME (N-20 point 3 (h)): no colour word; each read for a modern derogatory sense ("the Hunchback" is not made). The
 * measure asks 10 to 15: 3. IN ARABIC, IN ENGLISH LETTERS (NAMES 4; the owner's order of 18:39 UTC on 2026-12-20; ROWS-1 (iii),
 * as the owner saw it: "Salim al-Araj", "Dalila al-Awra"): the Lame, the Tall, the One-Eyed, a woman's in the woman's form; each
 * declared whole to the reader as a byname (`nameForms.js`), so none reads as a name of belonging.
 */
export const ARABIC_NICKNAMES = Object.freeze(['al-Araj', 'al-Tawil', 'al-Awar',
  'al-Darir', 'al-Saghir', 'al-Kabir', 'al-Tayyib', 'al-Jamil', 'al-Ashab', 'al-Musaffir', 'al-Thaghri', 'al-Sanna']);
export const ARABIC_NICKNAMES_WOMEN = Object.freeze(['al-Arja', 'al-Tawila', 'al-Awra']);

/**
 * NO FAMOUS PERSON'S WHOLE NAME (N-34 point 3 (d)): a title of reign with a given name that a sultan of history bore, recalled,
 * as a guard of exclusion only (no word enters a pool by it).
 */
export const ARABIC_PAIRS_OF_HISTORY = Object.freeze(['al-Ashraf Musa', 'al-Mansur Ibrahim', 'al-Muzaffar Umar', 'al-Mansur Ali',
  'al-Kamil Muhammad', 'al-Ashraf Khalil', 'al-Mansur Qalawun', 'al-Muzaffar Qutuz', 'al-Muayyad Shaykh',
  'al-Mansur Muhammad', 'al-Muzaffar Mahmud', 'al-Mansur Uthman', 'al-Ashraf Barsbay', 'al-Mansur Lajin', 'al-Kamil Shaban',
  'al-Muzaffar Hajji', 'al-Mansur Abd al-Aziz', 'al-Mansur Abu Bakr', 'al-Muzaffar Baybars']);

/**
 * THE GROUNDS of every authored word that needed a search (N-138 point 4 (a) (ii)): the word, and what the search found in this
 * sitting (web content read as data). The given names: what the record gives for each.
 */
export const ARABIC_GROUNDS = Object.freeze({
  Ahmad: 'the list\'s "Ahmed" in the one spelling (the peoples\' count: a Turkish spelling of Ahmad)',
  'al-Khayyat': 'the tailor (a naming guide\'s period list; a Lebanese explainer)',
  'al-Najjar': 'the carpenter (the same explainer)',
  'al-Haddad': 'the blacksmith (the same explainer)',
  'al-Dabbagh': 'the tanner (a list of the nisbas of al-Andalus)',
  'al-Qassab': 'the butcher (a glossary of the crafts)',
  'al-Khabbaz': 'the baker (a piece on the craft words of Arabic)',
  'al-Attar': 'the perfumer, the spice dealer (a list of the nisbas of al-Andalus; the Cairo Geniza)',
  'al-Sayrafi': 'the money changer (a narrators\' database)',
  'al-Sabbagh': 'the dyer (a list of names of a trade)',
  'al-Fakhkhar': 'the potter (a list of the nisbas of al-Andalus, "al-Fajjar", in the one spelling)',
  'al-Bazzaz': 'the seller of cloth (the dictionaries, by a history of the markets; a narrators\' database)',
  'al-Baqqal': 'the grocer (a list of the nisbas of al-Andalus)',
  'al-Tahhan': 'the miller (the chair\'s ruling, N-20 point 3 (a) and (g))',
  'al-Azdi': 'the Azd, a tribe of South Arabia (an encyclopaedia)',
  'al-Asadi': 'the Banu Asad, a tribe; its nisba al-Asadi (an encyclopaedia)',
  'al-Sulami': 'the Sulaym, a tribe of Najd (an encyclopaedia)',
  'al-Thaqafi': 'the Thaqif of Taif; its nisba al-Thaqafi (an encyclopaedia)',
  'al-Hudhali': 'the Hudhayl of the Hejaz; its nisba al-Hudhali (an encyclopaedia)',
  'al-Juhani': 'the Juhayna of the Hejaz; its nisba al-Juhani (an encyclopaedia)',
  'al-Bahiri': 'a patrician family of Nishapur from an ancestor Bahir (Bulliet, by Encyclopaedia Iranica)',
  'al-Balawi': 'a patrician family of Nishapur from an ancestor Baluya (the same)',
  'al-Nasihi': 'a patrician family of Nishapur (Bulliet\'s chapters, by a catalogue)',
  'al-Mahmi': 'the same',
  'al-Harashi': 'the same',
  'al-Mansur': 'a sultan\'s title of reign, Ayyubid and Mamluk (the lists of those sultans)',
  'al-Muzaffar': 'the same',
  'al-Ashraf': 'the same',
  'al-Muayyad': 'the same',
  'al-Kamil': 'the same (the Ayyubids)',
  'al-Malika': 'the queen, the title of the woman who ruled in 1250 (the chair\'s ruling, N-34 point 3 (b))',
  'Amin al-Dawla': 'granted to a court physician of Baghdad in the twelfth century (an encyclopaedia)',
  'Amid al-Dawla': 'among the "al-Dawla" honorifics (an encyclopaedia)',
  'Makin al-Dawla': 'a bearer in the Cairo Geniza (the Princeton Geniza Project)',
  'Alam al-Dawla': 'the same',
  'Afif al-Dawla': 'the same',
  'Mamun al-Dawla': 'the same',
  'Wajih al-Dawla': 'an official in a fiscal document of the Cairo Geniza (the same)',
  'Humam al-Dawla': 'in a list of the honorifics of officials in the Cairo Geniza (the same)',
  'al-Araj': 'the Lame, a descriptive byname (a list of the bynames of al-Andalus; N-20 point 3 (a)); a transmitter of Medina bore it (ROWS-1 (iii))',
  'al-Tawil': 'the Tall, a descriptive byname (the same); a transmitter of Basra bore it (ROWS-1 (iii))',
  'al-Awar': 'the One-Eyed, borne by two companions and a commander of the seventh century (a dictionary of names)',
  // GROUNDED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (iii)): a wired row's ground is its row in the name pools' wire file, shown to the owner
  'al-Ashshab': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Assal': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Banna': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Baytar': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Burnusi': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Dahhan': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Dallal': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Dhari': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Habbak': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Habbal': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Haffar': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Hariri': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Hassar': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jallab': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jannan': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jarrar': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Jawhari': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Juludi': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Kammad': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Karabisi': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Kattani': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Muallim': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Muwaththiq': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Nahhas': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Nahwi': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qalanisi': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qammah': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qassar': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Qattan': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Rai': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Rammah': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Rashshash': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Saigh': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Sakkak': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Sarraj': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Shamma': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Shuruti': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Tammar': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Wazzan': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Zajjaj': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Zaqqaq': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Zayyat': 'its row in the name pools\' wire file ARABIC_TRADES',
  'al-Abdusi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Ammari': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Asimi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Awfi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Humaydi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Labidi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Shabibi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Tarifi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Walidi': 'its row in the name pools\' wire file ARABIC_FAMILIES',
  'al-Absi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Asbahi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Ansi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Bahili': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Dabbi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Judhami': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Jufi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Kalai': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Khathami': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Kilabi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Kinani': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Laythi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Maafiri': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Madhhiji': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Muharibi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Nakhai': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Qaysi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Ruayni': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Sadusi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Taghlibi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Zubaydi': 'its row in the name pools\' wire file ARABIC_TRIBES',
  'al-Masarjisi': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Suluki': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Sabuni': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Furati': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Qushayri': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Furaki': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Shahhami': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Saidi': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Haskani': 'its row in the name pools\' wire file ARABIC_HOUSES',
  'al-Darir': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Saghir': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Kabir': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Tayyib': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Jamil': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Ashab': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Musaffir': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
  'al-Thaghri': 'its row in the name pools\' wire file ARABIC_NICKNAMES',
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
  kunyaSons: Object.freeze(ARABIC_MEN.filter((n) => n !== 'Said')), pairsOfHistory: ARABIC_PAIRS_OF_HISTORY,
});
