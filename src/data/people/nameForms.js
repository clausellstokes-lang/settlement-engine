/**
 * data/people/nameForms.js: THE TABLE OF A PERSON'S NAME FORMS, BY CULTURE (NAME FORMS BUILD 1; the nineteenth chair's N-15
 * point 4, N-18 points 3 and 5, N-19 point 8, N-20; each culture's rows are NAME FORMS MEASURE 1's, as ruled). DATA ONLY: no
 * imports, no code. A culture's rows join here as data and no code changes for them.
 *
 * THE PARTS THE TABLE DECLARES (this commit). A name is stored as ONE string (N-18 point 5 (g): nothing new is stored on a
 * card), and ONE reader reads its parts from that string alone (`nameParts.js`), by the closed set below:
 *   - `particles`: the words that stand between the given name and the second part, and what that part then is:
 *       'father' (a father's or a mother's name: never a later mention's word), 'place' (a home elsewhere: never a later
 *       mention's word), 'byname' (a nickname or a trade in plain English: never a later mention's word), 'house' (a noble
 *       house's seat or name: the later mention prints the house without its particle). `plain: true` marks a phrase in
 *       plain English (N-19 point 8 (i) and (j)).
 *   - `marks`: a mark of a generation, after the whole name ("the Younger"); a Roman number after a mark is part of it.
 *   - `numbers`: whether a ruler's number (a Roman numeral) may follow the given name.
 *   - `compoundGiven`: given names of more than one word in that culture's lists.
 *   - `leading`: A PART BEFORE THE GIVEN NAME, declared whole (NAME FORMS C 2; N-141 point 4 (d)): a title of reign, a court's
 *     honorific; `kunya`: the name of honour, each of its words with each son's name after it ("Abu Ali"), declared whole the
 *     same way. The reader finds the given name after a declared leading part and nowhere by shape; no leading part is a given
 *     name of any culture's list or pool ("Abu Said", a given name of today's Steppe-inspired list, is never made).
 *   - `kin`: A PART AFTER THE GIVEN NAME THAT CANNOT BE TOLD BY SHAPE, declared whole the same way (NAME FORMS C 4; the twentieth
 *     chair's T-12 point 4 (c)): each of its words with each name after it ("of the Jalayir"), read as kin is (a father's reading:
 *     never a later mention's word, the given name's possessive, N-20 point 6 (c) and (d)). A name whose part after "of the" is
 *     no declared name reads as before ("Grim of the Fjords").
 * `shared` holds what every culture reads: the veiled card's epithets (`generators/npcDisplayNames.js`), which today
 * already follow a name.
 */

/** @typedef {{ words: string, reads: 'father' | 'place' | 'byname' | 'house', plain?: boolean }} NameParticle */
/**
 * @typedef {{ particles?: ReadonlyArray<NameParticle>, marks?: ReadonlyArray<string>, numbers?: boolean, compoundGiven?: ReadonlyArray<string>,
 *   leading?: ReadonlyArray<string>, kunya?: { words: ReadonlyArray<string>, names: ReadonlyArray<string> },
 *   kin?: { words: ReadonlyArray<string>, names: ReadonlyArray<string> } }} NameDeclarations
 */

/** @type {Readonly<Record<string, NameDeclarations>>} */
export const NAME_PART_DECLARATIONS = Object.freeze({
  shared: Object.freeze({ marks: Object.freeze(['the Eldest', 'the Elder', 'the Younger']), numbers: true }),
  germanic: Object.freeze({
    particles: Object.freeze([Object.freeze({ words: 'von', reads: 'house' }), Object.freeze({ words: 'zu', reads: 'house' })]),
    marks: Object.freeze(['the Younger', 'the Elder']),
    numbers: true,
  }),
  norse: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    marks: Object.freeze(['the Young', 'the Old']),
  }),
  celtic: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'mac', reads: 'father' }),
      Object.freeze({ words: 'ingen', reads: 'father' }),
      Object.freeze({ words: 'ap', reads: 'father' }),
      Object.freeze({ words: 'ferch', reads: 'father' }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    marks: Object.freeze(['the Younger']),
    compoundGiven: Object.freeze(['Bé Bhinn']),
  }),
  slavic: Object.freeze({ marks: Object.freeze(['the Younger']) }),
  latin: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
    ]),
    marks: Object.freeze(['the Younger']),
  }),
  greek: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    marks: Object.freeze(['the Younger']),
  }),
  arabic: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'ibn', reads: 'father' }),
      Object.freeze({ words: 'bint', reads: 'father' }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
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
        'Wadih', 'Waheed', 'Walid', 'Yahya', 'Yaqub', 'Yusuf', 'Zakariya', 'Zayd', 'Zayn', 'Ziyad', 'Zubayr', 'Zafar']),
    }),
  }),
  steppe: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'of', reads: 'place', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    kin: Object.freeze({
      words: Object.freeze(['of the']),
      names: Object.freeze(['Kiyad', 'Jadaran', 'Taichiud', 'Merkit', 'Qonggirad', 'Jalayir', 'Suldus', 'Mangghud', 'Noyakin', 'Besud',
        'Budaad', 'Arulad', 'Geniges', "Olqunu'ud", 'Qatagin', "Salji'ud", "Ba'arin", 'Yorqin', 'Jirgin', 'Barlas', 'Golden Kin']),
    }),
  }),
});
