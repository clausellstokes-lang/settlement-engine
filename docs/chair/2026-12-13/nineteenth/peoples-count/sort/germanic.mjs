// PEOPLES COUNT 1, unit 2: the Germanic-inspired culture sorted by people. Key in ../scripts/build-peoples.mjs.
// Peoples heard at a table: German (High and Low German together), English. Grades from the seat's own knowledge.
export const SORT = {
  settlementPrefixes: { D: 'German|S' },
  settlementSuffixes: { D: 'German|S', O: { gate: 'English|L||Northern English street word, from the Norse' } },
  maleNames: { D: 'German|S', O: {
    Aldric: 'German|L||Frankish form', Xavier: 'Spanish|S|C:latin,A|Basque, borne after the sixteenth century saint',
    Yohan: 'German|U|A', Viktor: 'German|L|A', Oskar: 'German|S|A|from the eighteenth century Ossian', Josef: 'German|L|A',
    Ignatz: 'German|S|A|after the sixteenth century saint', Isidor: 'German|L|A', Berenger: 'German|L||Frankish, borne in Occitan lands',
    Theodor: 'German|L', Stefan: 'German|L', Ivo: 'German|L', Florentin: 'German|L', Dominik: 'German|L', Peppo: 'German|L', Uto: 'German|L',
  } },
  femaleNames: { D: 'German|S', O: {
    Dagmar: 'Norse|S|C:norse', Ingrid: 'Norse|S|C:norse', Sigrid: 'Norse|S|C:norse',
    Elke: 'German|L|A', Frieda: 'German|L|A', Liesel: 'German|S|A|a pet form', Petra: 'German|L|A', Trude: 'German|L|A|a pet form',
    Wilhelmina: 'German|L|A', Irene: 'Greek|L|C:greek', Josefine: 'German|S|A', Luise: 'German|L|A', Nora: 'German|L|A',
    Therese: 'German|L|A', Franziska: 'German|L|A', Ilse: 'German|L|A|a pet form', Lena: 'German|L|A|a pet form', Renate: 'German|S|A',
    Ulrike: 'German|S|A', Elfriede: 'German|L|A|a nineteenth century revival', Christiane: 'German|L|A',
    Eadgyth: 'English|S', Rosamund: 'German|L|SH|Lombard, also English',
    Xantippa: 'Greek|S|C:greek', Yolanda: 'Spanish|L|C:latin', Zita: 'Italian|S|C:latin', Kunizza: 'Italian|L|C:latin', Devota: 'Latin|L|C:latin',
    Osterhild: 'German|U', Volkera: 'German|U|I', Udelhild: 'German|U', Waltraud: 'German|L', Theodelinde: 'German|L||Lombard',
    Peregrina: 'German|L', Petrissa: 'German|L', Vilbirg: 'German|L', Swanhild: 'German|L', Cordula: 'German|L', Sabine: 'German|L',
  } },
  surnames: { D: 'German|S', O: {
    Goldstein: 'German|L|A|an ornamental name of the eighteenth and nineteenth centuries', Rosenfeld: 'German|L|A|an ornamental name of the eighteenth and nineteenth centuries',
    Deutsch: 'German|L|A', Treue: 'German|U|I', Voll: 'German|U|I', Kauf: 'German|U|I',
    Ihle: 'German|L', Noll: 'German|L', Uhl: 'German|L', Theis: 'German|L', Licht: 'German|L', Neu: 'German|L', Held: 'German|L', Weise: 'German|L',
  } },
  titles: { D: 'German|S', O: {
    Pfarrer: 'German|S|F|a church office', Inquisitor: 'Latin|L|F|a church office', Tempelritter: 'German|S|F|a church order',
    'Kapitän': 'German|S|A', Erzmagier: 'German|S|I', Bankier: 'German|S|A', Steuereinnehmer: 'German|L|A', Schmuggler: 'German|L|A',
    Hafenmeister: 'German|L', Heiler: 'German|L', Gildenmeister: 'German|L', Alchemist: 'German|L', Hexenmeister: 'German|L',
  } },
  offices: { D: 'German|S', O: { Burgomaster: 'Dutch|S||the English form of the Low Countries word; N-41 point 8 (b)' } },
  honorifics: { D: 'German|S', O: { Burgomaster: 'Dutch|S||the English form of the Low Countries word; N-41 point 8 (b)' } },
};
