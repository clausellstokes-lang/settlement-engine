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
 *       plain English (N-19 point 8 (i) and (j)). `after: 'father'` marks a particle read only inside a father's second part.
 *   - `marks`: a mark of a generation, after the whole name ("the Younger"); a Roman number after a mark is part of it.
 *   - `numbers`: whether a ruler's number (a Roman numeral) may follow the given name.
 *   - `compoundGiven`: given names of more than one word in that culture's lists.
 *   - `dayNames`: a day name's number words and day signs ("Six Deer"): a number word then a sign is ONE given name of two
 *     words, read whole at a later mention (N-19 point 8 (i)).
 * `shared` holds what every culture reads: the veiled card's epithets (`generators/npcDisplayNames.js`), which today
 * already follow a name.
 */

/** @typedef {{ words: string, reads: 'father' | 'place' | 'byname' | 'house', plain?: boolean, after?: 'father' }} NameParticle */
/** @typedef {{ particles?: ReadonlyArray<NameParticle>, marks?: ReadonlyArray<string>, numbers?: boolean, compoundGiven?: ReadonlyArray<string>,
 *   dayNames?: { numbers: ReadonlyArray<string>, signs: ReadonlyArray<string> } }} NameDeclarations */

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
    // NAME FORMS B 1: the Celtic-inspired row's own given names of two words, in its one convention
    compoundGiven: Object.freeze(['Bé Bhinn', 'Bé Binn', 'Bé Fáil', 'Dub Choblaig', 'Máel Coluim', 'Máel Sechnaill', 'Máel Muire', 'Gilla Críst', 'Mac Bethad']),
  }),
  // NAME FORMS B 2: the Slavic-inspired South block's woman of no house ("daughter of", N-28 point 3 (g)) and the card's own trade
  // as a byname ("the Smith", N-28 point 3 (b))
  slavic: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
      Object.freeze({ words: 'the', reads: 'byname', plain: true }),
    ]),
    marks: Object.freeze(['the Younger']),
  }),
  latin: Object.freeze({
    particles: Object.freeze([
      Object.freeze({ words: 'son of', reads: 'father', plain: true }),
      Object.freeze({ words: 'daughter of', reads: 'father', plain: true }),
    ]),
    marks: Object.freeze(['the Younger']),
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
    marks: Object.freeze(['the Younger']),
    dayNames: Object.freeze({
      numbers: Object.freeze(['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
        'Thirteen']),
      signs: Object.freeze(['Crocodile', 'Wind', 'House', 'Lizard', 'Serpent', 'Death', 'Deer', 'Rabbit', 'Water', 'Dog', 'Monkey',
        'Grass', 'Reed', 'Jaguar', 'Eagle', 'Vulture', 'Movement', 'Flint', 'Rain', 'Flower']),
    }),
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
});
