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
    bynames: Object.freeze(['al-Araj', 'al-Tawīl', 'al-Awar', 'al-Arjā', 'al-Tawīla', 'al-Awrā',
      // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the pool's wired rows, so the reader reads them
      'al-Darīr', 'al-Saghīr', 'al-Kabīr', 'al-Tayyib', 'al-Jamīl', 'al-Ashab', 'al-Musaffir', 'al-Thaghrī', 'al-Sanna']), // NAMES 4: the nicknames, a man's and a woman's form, which stand with no particle
    leading: Object.freeze(['al-Mansūr', 'al-Muzaffar', 'al-Ashraf', 'al-Muayyad', 'al-Kāmil', 'al-Malika', 'Amīn al-Dawla',
      'Amīd al-Dawla', 'Makīn al-Dawla', 'Alam al-Dawla', 'Afīf al-Dawla', 'Mamūn al-Dawla', 'Wajīh al-Dawla', 'Humām al-Dawla']),
    kunya: Object.freeze({
      words: Object.freeze(['Abū', 'Umm']),
      names: Object.freeze(['Abbās', 'Abdullāh', 'Ādel', 'Adnān', 'Ahmad', 'Akram', 'Amīr', 'Anwar', 'Ārif', 'Asad', 'Azīz',
        'Badr', 'Bashīr', 'Bāsim', 'Bilāl', 'Dāwūd', 'Fadl', 'Farīd', 'Fāris', 'Fuād', 'Ghālib', 'Ghāzī', 'Hakīm', 'Hāmid', 'Hārūn',
        'Hasan', 'Hilāl', 'Husayn', 'Ibrāhīm', 'Idrīs', 'Imād', 'Īsā', 'Ishāq', 'Jābir', 'Jalāl', 'Jamāl', 'Jibrīl', 'Kamāl',
        'Kāmil', 'Karīm', 'Khālid', 'Laith', 'Latīf', 'Luqmān', 'Mājid', 'Mālik', 'Mansūr', 'Marwān', 'Māzin', 'Mūsā', 'Mustafā',
        'Nabīl', 'Nājī', 'Nāsir', 'Nasr', 'Obaid', 'Othmān', 'Qāsim', 'Qudāma', 'Rafīq', 'Rashīd', 'Riyād', 'Saad', 'Sābir',
        'Sādiq', 'Sālim', 'Samīr', 'Saqr', 'Sharīf', 'Sulaymān', 'Tāhā', 'Tālib', 'Tamīm', 'Tāriq', 'Umar', 'Uqba', 'Usāma',
        'Wadih', 'Wahīd', 'Walīd', 'Yahyā', 'Yaqūb', 'Yūsuf', 'Zakariyā', 'Zayd', 'Zayn', 'Ziyād', 'Zubayr', 'Zafar', 'Hishām',
        // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the men's pool's wired rows, as ARABIC_POOLS.kunyaSons
        'Abbād', 'Asbāt', 'Hāshim', 'Muflit', 'Suktan', 'Ashhab', 'Hātim', 'Muhallab', 'Aslam', 'Haykal', 'Muhammad',
        'Tāhir', 'Atrad', 'Mujāhid', 'Talha', 'Ayyūb', 'Hunayn', 'Mujāriq', 'Imrān', 'Mulahhab', 'Bakr', 'Mundhir',
        'Tayyib', 'Balj', 'Iyād', 'Musab', 'Baqī', 'Tammām', 'Barakāt', 'Muslim', 'Mutarrif', 'Thābit', 'Battāl', 'Ismāīl',
        'Tuways', 'Bulqāsim', 'Jafar', 'Ubāda', 'Dimām', 'Nāfidh', 'Darrās', 'Jahhāf', 'Nafīs', 'Jahwar', 'Jalaf',
        'Ubaydūn', 'Dulaf', 'Nizār', 'Ulaym', 'Jalhama', 'Nudhayr', 'Faraj', 'Jālid', 'Nūh', 'Uqayl', 'Farqad', 'Jalīl',
        'Urayb', 'Fath', 'Fulayh', 'Jāmi', 'Qatan', 'Fulays', 'Jarīr', 'Qays', 'Jattāb', 'Wahb', 'Gānim', 'Jayr', 'Razīn',
        'Garīb', 'Jayrūn', 'Wasīm', 'Habīb', 'Jubayr', 'Safī', 'Wathīma', 'Hafs', 'Juda', 'Safwān', 'Wazīr', 'Hājib',
        'Jumāhir', 'Sajr', 'Yaīsh', 'Hajjāj', 'Juzayy', 'Sālih', 'Adī', 'Hakam', 'Kathīr', 'Yabqā', 'Affān', 'Kaysān',
        'Sadān', 'Āidh', 'Hamdīn', 'Kulayb', 'Hamdīs', 'Mabad', 'Yāqūt', 'Alā', 'Hamdūn', 'Man', 'Sahl', 'Yāsīn', 'Alī',
        'Mahbūb', 'Salama', 'Yāsir', 'Hammād', 'Mahfūz', 'Yaskar', 'Hamza', 'Mahmūd', 'Yazīd', 'Amr', 'Majlūf', 'Salmūn',
        'Aqīl', 'Makkī', 'Saqi', 'Yūnus', 'Āsim', 'Sarur', 'Yusr', 'Atarid', 'Hayyān', 'Shabīb', 'Hazm',
        'Shabtūn', 'Zaban', 'Atīq', 'Masūd', 'Zāfir', 'Ayshūn', 'Hizām', 'Maslama', 'Shīth', 'Ayyāsh', 'Hubāb', 'Maymūn',
        'Shuayb', 'Hudayda', 'Mirdās', 'Shuba', 'Abān', 'Hurayth', 'Misbāh', 'Shurayh', 'Aflah', 'Afnān', 'Hāni',
        'Mubārak', 'Zuhayr', 'Hārith', 'Mudrik', 'Sirāj', 'Asbag', 'Mufarrij', 'Sufyān', 'Zurar', 'Abdūs', 'Allān',
        'Alqamah', 'Ammār', 'Anas', 'Arūbah', 'Atā', 'Bakkār', 'Bashshār', 'Bishr', 'Dabbah', 'Daffāfah', 'Dahhāk',
        'Damdam', 'Dirār', 'Durayd', 'Farrās', 'Fudayl', 'Ghassān', 'Hamdān', 'Harb', 'Harthamah', 'Hujr', 'Humayd',
        'Iyās', 'Jahm', 'Khalaf', 'Khalīl', 'Khattāb', 'Khuzaymah', 'Labīd', 'Maqil', 'Mishal', 'Muādh', 'Muammar',
        'Mughīrah', 'Munqidh', 'Muqātil', 'Muzāhim', 'Nāfi', 'Najdah', 'Nusayr', 'Qatādah', 'Qurrah', 'Qutaybah', 'Rāfi',
        'Ramadān', 'Rawh', 'Rubah', 'Sadaqah', 'Salm', 'Sawwār', 'Sayf', 'Shahib', 'Shaybah', 'Shihāb', 'Shuqayr', 'Sinān',
        'Sulaym', 'Surayj', 'Tawbah', 'Thalab', 'Thawābah', 'Thawr', 'Umārah', 'Unaynah', 'Urwah', 'Utbah', 'Wada',
        'Wāsil', 'Yamīn', 'Anbar', 'Ayyād', 'Farrāj', 'Firās', 'Hanīf', 'Humām', 'Jawhar', 'Jamīl', 'Masrūq', 'Muqallad',
        'Murshid', 'Nadr', 'Rādī', 'Sayyār', 'Shākir', 'Wāfid', 'Wahib', 'Yasār', 'Adham', 'Adīb', 'Afīf', 'Ākif', 'Akmal',
        'Alim', 'Amjad', 'Anīs', 'Ashraf', 'Ātif', 'Ayman', 'Azhar', 'Bahā', 'Bahīj', 'Bashar', 'Burhān', 'Fādī', 'Fahd',
        'Fāiz', 'Fakhrī', 'Farhān', 'Fathī', 'Fawzī', 'Fikrī', 'Hādī', 'Halīm', 'Hamdī', 'Hasīb', 'Hilmī', 'Īhāb', 'Ihsān',
        'Isām', 'Jawād', 'Māhir', 'Majdī', 'Muhsin', 'Mukhtār', 'Munīr', 'Nādir', 'Nāif', 'Najīb', 'Nazīh', 'Nāzim']),
    }),
  }),
  steppe: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    bynames: Object.freeze(['Sechen', 'Mergen', 'Böke', 'Bayan',
      // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the pool's wired rows, so the reader reads them
      'Soqor', 'Mungqaq', 'Ebügen', 'Yeke', 'Üchügen', 'Külük', 'Sem', 'Girte', 'Otchigin', 'Doqshin']), // NAMES 4: the traits, which stand after the given name with no particle
    kin: Object.freeze({
      words: Object.freeze(['of the']),
      names: Object.freeze(['Kiyad', 'Jadaran', 'Taichiud', 'Merkit', 'Qonggirad', 'Jalayir', 'Suldus', 'Mangghud', 'Noyakin', 'Besüd',
        'Budaad', 'Arulad', 'Geniges', "Olqunu'ud", 'Qatagin', "Salji'ud", "Ba'arin", 'Yorqin', 'Jirgin', 'Barlas',
        // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the clans' wired rows, as STEPPE_CLANS
        'Belgünüd', 'Bügünüd', "Je'üred", 'Adargin', "Uru'ud", 'Oronar', 'Qongqotan', 'Qabturqas', 'Jürkin', 'Qorilar',
        'Ikires', 'Saqayid', 'Qorulas', "Toqura'ud", 'Tarqud', 'Uduyid', "U'as", "Qa'ad", "Duta'ud", 'Alchi', 'Aruqai',
        "Ayiri'ud", "Buiru'ud", 'Dongqayid', 'Tübegen', 'Chinos', 'Sükeken', 'Nichügüd', 'Güchügüd', "Qarta'ad",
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
    leading: Object.freeze(['Sarki', 'Ọba', 'Baalẹ', 'Bashọrun', 'Ajẹlẹ']),
    bynames: Object.freeze(['Akanni', 'Adigun', 'Ajadi', 'Ariyọ', 'Ajani', 'Ajala', 'Adio', 'Ajọkẹ', 'Adunni', 'Abẹbi', 'Abẹkẹ', 'Ajikẹ',
      'Ashakẹ', 'Abikẹ', 'Arikẹ', 'Akankẹ', 'Ayọka', 'Atunkẹ', 'Alakẹ', 'Apekẹ', 'Amọkẹ', 'Agbekẹ', 'Anikẹ',
      'Asake']), // R92: 'Asake' stays read for a name stored before the accents (now 'Ashakẹ')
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
