/**
 * data/people/nameForms.js: THE TABLE OF A PERSON'S NAME FORMS, BY CULTURE (NAME FORMS BUILD 1; the nineteenth chair's N-15
 * point 4, N-18 points 3 and 5, N-19 point 8, N-20; each culture's rows are NAME FORMS MEASURE 1's, as ruled). DATA ONLY: no
 * code, and no import but the two data leaves of NAMES WIRE 4 whose names it declares whole. A culture's rows join here as data and no code changes for them.
 *
 * THE PARTS THE TABLE DECLARES (this commit). A name is stored as ONE string (N-18 point 5 (g): nothing new is stored on a
 * card), and ONE reader reads its parts from that string alone (`nameParts.js`), by the closed set below:
 *   - `particles`: the words that stand between the given name and the second part, and what that part then is:
 *       'father' (a father's or a mother's name: never a later mention's word), 'place' (a home elsewhere: never a later
 *       mention's word), 'byname' (a nickname or a trade in plain English: never a later mention's word), 'house' (a noble
 *       house's seat or name: the later mention prints the house without its particle). `plain: true` marks a phrase in
 *       plain English (N-19 point 8 (i) and (j)). `after: 'father'` marks a particle read only inside a father's second part.
 *   - `marks`: a mark of a generation, after the whole name ("the Younger"); a Roman number after a mark is part of it.
 *   - `numbers`: whether a ruler's number (a Roman numeral) may follow the given name.
 *   - `compoundGiven`: given names of more than one word in that culture's lists.
 *   - `dayNames`: a day name's number words and day signs ("Six Deer"): a number word then a sign is ONE given name of two
 *     words, read whole at a later mention (N-19 point 8 (i)).
 *   - `leading`: A PART BEFORE THE GIVEN NAME, declared whole (NAME FORMS C 2; N-141 point 4 (d)): a title of reign, a court's
 *     honorific; `kunya`: the name of honour, each of its words with each son's name after it ("Abu Ali"), declared whole the
 *     same way. The reader finds the given name after a declared leading part and nowhere by shape; no leading part is a given
 *     name of any culture's list or pool ("Abu Said", a given name of today's Steppe-inspired list, is never made).
 *   - `kin`: A PART AFTER THE GIVEN NAME THAT CANNOT BE TOLD BY SHAPE, declared whole the same way (NAME FORMS C 4; the twentieth
 *     chair's T-12 point 4 (c)): each of its words with each name after it ("of the Jalayir"), read as kin is (a father's reading:
 *     never a later mention's word, the given name's possessive, N-20 point 6 (c) and (d)). A name whose part after "of the" is
 *     no declared name reads as before ("Grim of the Fjords").
 *   - `bynames`: A BYNAME THAT STANDS AFTER THE GIVEN NAME WITH NO PARTICLE, declared whole (NAMES 4; the twenty-fifth chair's
 *     ruling (ii) of 2026-12-21): "Thord skeggi". Read as a byname: never a family name, never a later mention's word.
 *   - `familyFirst`: THE FAMILY NAME BEFORE THE GIVEN NAME (NAMES WIRE 4: the East-Asian-inspired peoples, "Li Wei"), which no
 *     particle and no shape tells: each people's family names and given names, declared whole. A name of two words is read so
 *     only where both stand in one people's lists, in that order; a stored name of the older order ("Masao Deng") reads as before.
 * `shared` holds what every culture reads: the veiled card's epithets (`generators/npcDisplayNames.js`), which today
 * already follow a name.
 */

import { EAST_ASIAN_PEOPLES } from './nameFormPoolsEastAsian.js';
import { TURKIC_PEOPLE } from './nameFormPoolsTurkic.js';

/** @typedef {{ words: string, reads: 'father' | 'place' | 'byname' | 'house', plain?: boolean, after?: 'father' }} NameParticle */
/**
 * @typedef {{ particles?: ReadonlyArray<NameParticle>, marks?: ReadonlyArray<string>, numbers?: boolean, compoundGiven?: ReadonlyArray<string>,
 *   dayNames?: { numbers: ReadonlyArray<string>, signs: ReadonlyArray<string> },
 *   leading?: ReadonlyArray<string>, kunya?: { words: ReadonlyArray<string>, names: ReadonlyArray<string> }, bynames?: ReadonlyArray<string>,
 *   familyFirst?: ReadonlyArray<{ families: ReadonlyArray<string>, givens: ReadonlyArray<string> }>,
 *   kin?: { words: ReadonlyArray<string>, names: ReadonlyArray<string> } }} NameDeclarations
 */

/** @type {Readonly<Record<string, NameDeclarations>>} */
export const NAME_PART_DECLARATIONS = Object.freeze({
  shared: Object.freeze({ marks: Object.freeze(['the Eldest', 'the Elder', 'the Younger']), numbers: true }),
  germanic: Object.freeze({
    particles: Object.freeze([Object.freeze({ words: 'von', reads: 'house' }), Object.freeze({ words: 'zu', reads: 'house' })]),
    // NAMES 2: the marks in German; the English ones stay read, as a stored name may hold them
    marks: Object.freeze(['der Junge', 'die Junge', 'der Alte', 'die Alte', 'the Younger', 'the Elder']),
    numbers: true,
  }),
  norse: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
      // NAMES 4: the Old Norse byname's own particle, a man's and a woman's ("Asmund inn kati", "Groa in sudroena")
      Object.freeze({ words: 'inn', reads: 'byname' }),
      Object.freeze({ words: 'in', reads: 'byname' }),
    ]),
    marks: Object.freeze(['inn ungi', 'the Young', 'the Old']), // NAMES 4: the mark in Old Norse; the English ones stay read for a stored name
    bynames: Object.freeze(['skeggi', 'skáld']), // NAMES 4: the bynames that stand after the given name with no particle
  }),
  celtic: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'mac', reads: 'father' }),
      Object.freeze({ words: 'ingen', reads: 'father' }),
      Object.freeze({ words: 'ap', reads: 'father' }),
      Object.freeze({ words: 'ferch', reads: 'father' }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    marks: Object.freeze(['Og', 'Fychan', 'the Younger']), // NAMES 4: the mark in Irish and in Welsh; the English one stays read for a stored name
    // NAME FORMS B 1: the Celtic-inspired row's own given names of two words, in its one convention (NAMES 4: in English letters,
    // with the accents of the lists; every declared word is also read in its plain letters, as a stored name may hold it)
    compoundGiven: Object.freeze(['Bé Bhinn', 'Bé Binn', 'Bé Fail', 'Dub Choblaig', 'Mael Coluim', 'Mael Sechnaill', 'Mael Muire', 'Gilla Crist', 'Mac Bethad',
      'Bé Fáil', 'Máel Coluim', 'Máel Sechnaill', 'Máel Muire', 'Gilla Críst']),
    // NAMES 4: the epithets, which stand after the given name with no particle: the Gaels' (a man's and a woman's form), the Welsh
    bynames: Object.freeze(['Ruadh', 'Dubh', 'Dhubh', 'Fionn', 'Fhionn', 'Beag', 'Bheag', 'Fada', 'Fhada', 'Liath', 'Donn', 'Dhonn', 'Farranta', 'Fharranta', 'Tostach',
      'Thostach', 'Luath', 'Fial', 'Fhial', 'Eagnaidh', 'Goch', 'Ddu', 'Gwyn', 'Wen', 'Bach', 'Fach', 'Hir', 'Llwyd', 'Hael', 'Doeth', 'Ddoeth',
      // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the pool's wired rows, so the reader reads them
      'Maol', 'Ciotach', 'Cam', 'Mór', 'Caoch', 'Garbh', 'Ballach', 'Crosach', 'Riabhach', 'Reamhar', 'Bearnach',
      'Cernach', 'Gruamdha', 'Greannach', 'Sucach', 'Sotal', 'an Einigh', 'Cráibhdheach', 'Álainn', 'na Tuaighe',
      'an Chobhlaigh', 'an Iarrainn', 'na nAmus', 'an Dúnaidh', 'an Mhachaire', 'Clannach', 'Moel', 'Chwith', 'Mawr', 'Cryg', 'Hen', 'Cethin', 'Bongam', 'Cwtta', 'Melyn', 'Pengrych', 'Pen']),
  }),
  // NAME FORMS B 2: the Slavic-inspired South block's woman of no house ("daughter of", N-28 point 3 (g)) and the card's own trade
  // as a byname ("the Smith", N-28 point 3 (b))
  slavic: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    marks: Object.freeze(['Molodoy', 'the Younger']), // NAMES 3: the East block's mark in its own language; the English one stays read for a stored name
  }),
  latin: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
    ]),
    marks: Object.freeze(['Minor', 'the Younger']), // NAMES 2: the mark in Latin; the English one stays read for a stored name
  }),
  south_asian: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'from', reads: 'place', plain: true }),
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
  }),
  mesoamerican: Object.freeze({
    marks: Object.freeze(['the Younger']), // NAMES 5: the row draws none; it stays read for a stored name
    // NAMES 5: the day names in Nahuatl, a number of one word or more then a sign ("Matlactli Once Calli"); the English ones stay
    // read for a stored name ("Six Deer")
    dayNames: Object.freeze({
      numbers: Object.freeze(['Ce', 'Ome', 'Yei', 'Nahui', 'Macuilli', 'Chicuace', 'Chicome', 'Chicuei', 'Chiconahui', 'Matlactli',
        'Matlactli Once', 'Matlactli Omome', 'Matlactli Omei',
        'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen']),
      signs: Object.freeze(['Cipactli', 'Ehecatl', 'Calli', 'Cuetzpalin', 'Coatl', 'Miquiztli', 'Mazatl', 'Tochtli', 'Atl', 'Itzcuintli',
        'Ozomatli', 'Malinalli', 'Acatl', 'Ocelotl', 'Cuauhtli', 'Cozcacuauhtli', 'Ollin', 'Tecpatl', 'Quiahuitl', 'Xochitl',
        'Crocodile', 'Wind', 'House', 'Lizard', 'Serpent', 'Death', 'Deer', 'Rabbit', 'Water', 'Dog', 'Monkey',
        'Grass', 'Reed', 'Jaguar', 'Eagle', 'Vulture', 'Movement', 'Flint', 'Rain', 'Flower']),
    }),
    // NAMES 5: the Maya-inspired block's birth names, each of two words ("Ah Kom", "Ix Kukil"), the lineage name after them
    compoundGiven: Object.freeze(['Ah Balam', 'Ah Ceh', 'Ah Itzam', 'Ah Cuy', 'Ah Op', 'Ah Chacah', 'Ah Dzulub', 'Ah Kukum', 'Ah Tok',
      'Ah Uitz', 'Ah Dzun', 'Ah Ziyah', 'Ah Mochan', 'Ah Macan', 'Ah Kom', 'Ah Tunal', 'Ah Naum', 'Ah Culub', 'Ah Batun', 'Ah Tzab', 'Ah Paal',
      'Ah Sulim', 'Ah Chuen', 'Ah Uitzil', 'Ah Tzam', 'Ah Kauil', 'Ah Xupan', 'Ah Uooh', 'Ah Cun', 'Ah Cot', 'Ah Col', 'Ah Pitz', 'Ah Kukil',
      'Ah Tuz', 'Ah Ek', 'Ah Chauil', 'Ah Dza', 'Ixkil Itzam', 'Ix Chan', 'Ix Cahum', 'Ix Can', 'Ix Cakuk', 'Ix Kauil', 'Ix Kukul',
      'Ix Nahau', 'Ix Kukil', 'Ix Kaual', 'Ix Copocab', 'Ix Chable', 'Ix Zacbeliz']),
  }),
  greek: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
      // NAME FORMS B 4: the kindred, read only after the father's form ("son of Hipponikos of the Sostratids", N-29 point 4 (c))
      Object.freeze({ words: 'of the', reads: 'house', plain: true, after: 'father' }),
    ]),
    marks: Object.freeze(['the Younger']),
  }),
  arabic: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'ibn', reads: 'father' }),
      Object.freeze({ words: 'bint', reads: 'father' }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    bynames: Object.freeze(['al-Araj', 'al-Tawil', 'al-Awar', 'al-Arja', 'al-Tawila', 'al-Awra',
      // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the pool's wired rows, so the reader reads them
      'al-Darir', 'al-Saghir', 'al-Kabir', 'al-Tayyib', 'al-Jamil', 'al-Ashab', 'al-Musaffir', 'al-Thaghri', 'al-Sanna']), // NAMES 4: the nicknames, a man's and a woman's form, which stand with no particle
    leading: Object.freeze(['al-Mansur', 'al-Muzaffar', 'al-Ashraf', 'al-Muayyad', 'al-Kamil', 'al-Malika', 'Amin al-Dawla',
      'Amid al-Dawla', 'Makin al-Dawla', 'Alam al-Dawla', 'Afif al-Dawla', 'Mamun al-Dawla', 'Wajih al-Dawla', 'Humam al-Dawla']),
    kunya: Object.freeze({
      words: Object.freeze(['Abu', 'Umm']),
      names: Object.freeze(['Abbas', 'Abdullah', 'Adel', 'Adnan', 'Ahmad', 'Akram', 'Amir', 'Anwar', 'Arif', 'Asad', 'Aziz',
        'Badr', 'Bashir', 'Basim', 'Bilal', 'Dawud', 'Fadl', 'Farid', 'Faris', 'Fuad', 'Ghalib', 'Ghazi', 'Hakim', 'Hamid', 'Harun',
        'Hasan', 'Hilal', 'Husayn', 'Ibrahim', 'Idris', 'Imad', 'Isa', 'Ishaq', 'Jabir', 'Jalal', 'Jamal', 'Jibril', 'Kamal',
        'Kamil', 'Karim', 'Khalid', 'Laith', 'Latif', 'Luqman', 'Majid', 'Malik', 'Mansur', 'Marwan', 'Mazin', 'Musa', 'Mustafa',
        'Nabil', 'Naji', 'Nasir', 'Nasr', 'Obaid', 'Othman', 'Qasim', 'Qudama', 'Rafiq', 'Rashid', 'Riyad', 'Saad', 'Sabir',
        'Sadiq', 'Salim', 'Samir', 'Saqr', 'Sharif', 'Sulayman', 'Taha', 'Talib', 'Tamim', 'Tariq', 'Umar', 'Uqba', 'Usama',
        'Wadih', 'Waheed', 'Walid', 'Yahya', 'Yaqub', 'Yusuf', 'Zakariya', 'Zayd', 'Zayn', 'Ziyad', 'Zubayr', 'Zafar', 'Hisham',
        // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the men's pool's wired rows, as ARABIC_POOLS.kunyaSons
        'Abbad', 'Asbat', 'Hashim', 'Muflit', 'Suktan', 'Ashhab', 'Hatim', 'Muhallab', 'Aslam', 'Haykal', 'Muhammad',
        'Tahir', 'Atrad', 'Mujahid', 'Talha', 'Ayyub', 'Hunayn', 'Mujariq', 'Imran', 'Mulahhab', 'Bakr', 'Mundhir',
        'Tayyib', 'Balj', 'Iyad', 'Musab', 'Baqi', 'Tammam', 'Barakat', 'Muslim', 'Mutarrif', 'Thabit', 'Battal', 'Ismail',
        'Tuways', 'Bulqasim', 'Jafar', 'Ubada', 'Dimam', 'Nafidh', 'Darras', 'Jahhaf', 'Nafis', 'Jahwar', 'Jalaf',
        'Ubaydun', 'Dulaf', 'Nizar', 'Ulaym', 'Jalhama', 'Nudhayr', 'Faraj', 'Jalid', 'Nuh', 'Uqayl', 'Farqad', 'Jalil',
        'Urayb', 'Fath', 'Fulayh', 'Jami', 'Qatan', 'Fulays', 'Jarir', 'Qays', 'Jattab', 'Wahb', 'Ganim', 'Jayr', 'Razin',
        'Garib', 'Jayrun', 'Wasim', 'Habib', 'Jubayr', 'Safi', 'Wathima', 'Hafs', 'Juda', 'Safwan', 'Wazir', 'Hajib',
        'Jumahir', 'Sajr', 'Yaish', 'Hajjaj', 'Juzayy', 'Salih', 'Adi', 'Hakam', 'Kathir', 'Yabqa', 'Affan', 'Kaysan',
        'Sadan', 'Aidh', 'Hamdin', 'Kulayb', 'Hamdis', 'Mabad', 'Yaqut', 'Ala', 'Hamdun', 'Man', 'Sahl', 'Yasin', 'Ali',
        'Mahbub', 'Salama', 'Yasir', 'Hammad', 'Mahfuz', 'Yaskar', 'Hamza', 'Mahmud', 'Yazid', 'Amr', 'Majluf', 'Salmun',
        'Aqil', 'Makki', 'Saqi', 'Yunus', 'Asim', 'Sarur', 'Yusr', 'Atarid', 'Hayyan', 'Shabib', 'Hazm',
        'Shabtun', 'Zaban', 'Atiq', 'Masud', 'Zafir', 'Ayshun', 'Hizam', 'Maslama', 'Shith', 'Ayyash', 'Hubab', 'Maymun',
        'Shuayb', 'Hudayda', 'Mirdas', 'Shuba', 'Aban', 'Hurayth', 'Misbah', 'Shurayh', 'Aflah', 'Afnan', 'Hani',
        'Mubarak', 'Zuhayr', 'Harith', 'Mudrik', 'Siraj', 'Asbag', 'Mufarrij', 'Sufyan', 'Zurar', 'Abdus', 'Allan',
        'Alqamah', 'Ammar', 'Anas', 'Arubah', 'Ata', 'Bakkar', 'Bashshar', 'Bishr', 'Dabbah', 'Daffafah', 'Dahhak',
        'Damdam', 'Dirar', 'Durayd', 'Farras', 'Fudayl', 'Ghassan', 'Hamdan', 'Harb', 'Harthamah', 'Hujr', 'Humayd',
        'Iyas', 'Jahm', 'Khalaf', 'Khalil', 'Khattab', 'Khuzaymah', 'Labid', 'Maqil', 'Mishal', 'Muadh', 'Muammar',
        'Mughirah', 'Munqidh', 'Muqatil', 'Muzahim', 'Nafi', 'Najdah', 'Nusayr', 'Qatadah', 'Qurrah', 'Qutaybah', 'Rafi',
        'Ramadan', 'Rawh', 'Rubah', 'Sadaqah', 'Salm', 'Sawwar', 'Sayf', 'Shahib', 'Shaybah', 'Shihab', 'Shuqayr', 'Sinan',
        'Sulaym', 'Surayj', 'Tawbah', 'Thalab', 'Thawabah', 'Thawr', 'Umarah', 'Unaynah', 'Urwah', 'Utbah', 'Wada',
        'Wasil', 'Yamin', 'Anbar', 'Ayyad', 'Farraj', 'Firas', 'Hanif', 'Humam', 'Jawhar', 'Jamil', 'Masruq', 'Muqallad',
        'Murshid', 'Nadr', 'Radi', 'Sayyar', 'Shakir', 'Wafid', 'Wahib', 'Yasar', 'Adham', 'Adib', 'Afif', 'Akif', 'Akmal',
        'Alim', 'Amjad', 'Anis', 'Ashraf', 'Atif', 'Ayman', 'Azhar', 'Baha', 'Bahij', 'Bashar', 'Burhan', 'Fadi', 'Fahd',
        'Faiz', 'Fakhri', 'Farhan', 'Fathi', 'Fawzi', 'Fikri', 'Hadi', 'Halim', 'Hamdi', 'Hasib', 'Hilmi', 'Ihab', 'Ihsan',
        'Isam', 'Jawad', 'Mahir', 'Majdi', 'Muhsin', 'Mukhtar', 'Munir', 'Nadir', 'Naif', 'Najib', 'Nazih', 'Nazim']),
    }),
  }),
  steppe: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    bynames: Object.freeze(['Sechen', 'Mergen', 'Boke', 'Bayan',
      // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the pool's wired rows, so the reader reads them
      'Soqor', 'Mungqaq', 'Ebugen', 'Yeke', 'Uchugen', 'Kuluk', 'Sem', 'Girte', 'Otchigin', 'Doqshin']), // NAMES 4: the traits, which stand after the given name with no particle
    kin: Object.freeze({
      words: Object.freeze(['of the']),
      names: Object.freeze(['Kiyad', 'Jadaran', 'Taichiud', 'Merkit', 'Qonggirad', 'Jalayir', 'Suldus', 'Mangghud', 'Noyakin', 'Besud',
        'Budaad', 'Arulad', 'Geniges', "Olqunu'ud", 'Qatagin', "Salji'ud", "Ba'arin", 'Yorqin', 'Jirgin', 'Barlas',
        // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the clans' wired rows, as STEPPE_CLANS
        'Belgunud', 'Bugunud', "Je'ured", 'Adargin', "Uru'ud", 'Oronar', 'Qongqotan', 'Qabturqas', 'Jurkin', 'Qorilar',
        'Ikires', 'Saqayid', 'Qorulas', "Toqura'ud", 'Tarqud', 'Uduyid', "U'as", "Qa'ad", "Duta'ud", 'Alchi', 'Aruqai',
        "Ayiri'ud", "Buiru'ud", 'Dongqayid', 'Tubegen', 'Chinos', 'Sukeken', 'Nichugud', 'Guchugud', "Qarta'ad",
        'Kingqiyadai', "Jarchi'ud", 'Mangqol', 'Jait', "Qongqa'ud", 'Kirkin', 'Turi',
        "Kumsa'ud", 'Nilqan', 'Sungqud', 'Kuyin', "Nira'ud", 'Mudan', 'Tudaqlin', 'Albad', "Toba'ud", "Changshi'ud",
        'Harigan', "Sanchi'ud", "Suqai'ud", "Budu'ud", 'Kilungqud', 'Qirjin', 'Ildurgin', 'Qaranud', "Ja'uriyad",
        "Qongli'ud", 'Golden Kin', ...TURKIC_PEOPLE.tribes]), // the Turkic people's tribes (NAMES WIRE 4)
    }),
  }),
  // NAMES WIRE 4: the East-Asian-inspired peoples, the family name first; a later mention prints the whole name again
  east_asian: Object.freeze({
    familyFirst: Object.freeze(Object.values(EAST_ASIAN_PEOPLES).map((p) => Object.freeze({ families: p.families, givens: Object.freeze([...p.male, ...p.female]) }))),
  }),
  // CULTURES WIRE 1: the West-African-inspired peoples (the Hausa, the Yoruba): the father's in plain English; each people's title
  // before the name (ROWS west, Titles); the Yoruba praise names (oriki), which stand after the given name with no particle
  west_african: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
    ]),
    leading: Object.freeze(['Sarki', 'Oba', 'Baale', 'Bashorun', 'Ajele']),
    bynames: Object.freeze(['Akanni', 'Adigun', 'Ajadi', 'Ariyo', 'Ajani', 'Ajala', 'Adio', 'Ajoke', 'Adunni', 'Abebi', 'Abeke', 'Ajike',
      'Asake', 'Abike', 'Arike', 'Akanke', 'Ayoka', 'Atunke', 'Alake', 'Apeke', 'Amoke', 'Agbeke', 'Anike']),
  }),
  // CULTURES WIRE 1: the East-African-inspired highland people: the father's in plain English; the ruler's and the
  // commander's titles before the name; the given names of two words, read as one (ROWS east, 1)
  east_african: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
    ]),
    leading: Object.freeze(['Negusa Nagast', 'Negus', 'Azmach']),
    compoundGiven: Object.freeze(['Gabra Iyasus', 'Gabra Masqal', 'Habta Maryam', 'Takla Hawaryat', 'Tasfa Seyon', 'Tsaga Zaab', 'Gabra Krestos', 'Gabra Amlak', 'Gabra Masih', 'Gabra Selus', 'Gabra Heywat', 'Gabra Maryam', 'Takla Iyasus', 'Takla Maryam', 'Takla Giyorgis', 'Tasfa Hawaryat', 'Walda Gaber', 'Walda Gabreel', 'Walda Giyorgis', 'Walda Maryam', 'Zara Seyon', 'Zara Buruk', 'Bakuera Seyon', 'Tansea Krestos', 'Tawalda Madhen', 'Samra Krestos', 'Amda Mikael', 'Za Amanuel', 'Egzi Kebra', 'Masqal Kebra', 'Bilen Saba', 'Lazab Warqa', 'Berhan Zamada', 'Madhin Zamada', 'Seble Maryam', 'Del Debaba', 'Del Samra', 'Rom Ganayala', 'Amata Giyorgis', 'Ehta Krestos', 'Walatta Giyorgis', 'Walatta Dengel', 'Walatta Maryam']),
  }),
});
