/**
 * data/people/nameFormPoolsGreek.js: THE GREEK-INSPIRED ROW'S POOLS (NAME FORMS B 3; the nineteenth chair's N-29 point 4,
 * N-34 point 4, N-41 point 7, N-43 point 10, N-124 point 5). DATA ONLY, AND READ BY NOTHING YET: the row in
 * `nameFormRows.js` that reads it is the next commit's.
 *
 * ONE AGE, THE POLIS, WHOLE (N-29 point 4 (a); read as the archaic and the classical ages, before the kings, N-41 point 7
 * (b)). THE GIVEN NAMES ARE THE ROW'S OWN: the culture's naming lists as the lists' readers' tables stand signed (the men's
 * 72 of 89 swaps, N-41 point 7 (a) to (d); the women's 72 of 82, N-43 point 10), built in the lists already. THE SIX
 * WOMEN'S CELLS THE READER FOUND NOT FOUND AND THE CHAIR LEFT STANDING (N-43 point 10 (c)) stay in the culture's list but
 * not in the row's: no search admitted them (N-138 point 4 (ii)). The lists themselves stay the cultures' builder's;
 * nothing leaves them here.
 */

/** THE MEN'S GIVEN NAMES: the culture's list as signed, whole, in its order (89). */
const MEN = Object.freeze([
  'Kallias', 'Agamemnon', 'Aischylos', 'Alexandros', 'Hipponikos', 'Lysimachos', 'Andronikos', 'Megakles', 'Xanthippos',
  'Aristoteles', 'Kallikrates', 'Hagnon', 'Phormion', 'Demostratos', 'Pythodoros', 'Demetrios', 'Diogenes', 'Dionysios',
  'Nikostratos', 'Euthydemos', 'Kephalos', 'Polemarchos', 'Glaukon', 'Adeimantos', 'Hierotheos', 'Ariston', 'Apollodoros',
  'Pasion', 'Archestratos', 'Eukrates', 'Lysikles', 'Androkles', 'Leontios', 'Peisandros', 'Thrasyllos', 'Kallistratos',
  'Diodotos', 'Philon', 'Nikomachos', 'Thrasyboulos', 'Nikolaos', 'Nikon', 'Lykon', 'Meletos', 'Anytos', 'Epikrates',
  'Philippos', 'Kleitophon', 'Lysanias', 'Aristodemos', 'Aristokles', 'Leagros', 'Ameinias', 'Sophanes', 'Leokrates', 'Dexileos',
  'Stephanos', 'Philokles', 'Lykomedes', 'Hippokrates', 'Theodoros', 'Kallippos', 'Hegesippos', 'Aristarchos', 'Antimachos',
  'Nikodemos', 'Eryximachos', 'Xenophon', 'Akoumenos', 'Androtion', 'Lamachos', 'Laches', 'Charmides', 'Timotheos', 'Menon',
  'Hermippos', 'Hieronymos', 'Agathon', 'Gylippos', 'Hermokrates', 'Kriton', 'Chairephon', 'Kynegeiros', 'Tolmides', 'Euboulos',
  'Phaidros', 'Thrasymachos', 'Archidamos', 'Demades',
  // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the culture's list's wired rows, in their order, so the pool is the list as its test reads
  'Apollonios', 'Asklepiades', 'Herakleides', 'Diokles', 'Dionysodoros', 'Nikias', 'Theophilos', 'Diodoros', 'Sokrates',
  'Philokrates', 'Straton', 'Agathokles', 'Zopyros', 'Sostratos', 'Menandros', 'Isidoros', 'Athenodoros', 'Zoilos',
  'Kephisodoros', 'Pamphilos', 'Athenaios', 'Epigonos', 'Artemon', 'Eutychides', 'Dorotheos', 'Timokrates', 'Zenon',
  'Satyros', 'Hermeias', 'Philinos', 'Menekrates', 'Aristokrates', 'Theogenes', 'Theodotos', 'Aischines', 'Eukles',
  'Aristeides', 'Dion', 'Charias', 'Kallimachos', 'Heliodoros', 'Olympiodoros', 'Epigenes', 'Artemidoros', 'Metrodoros',
  'Philostratos', 'Agatharchos', 'Agathonikos', 'Agasias', 'Agelaos', 'Aglaophon', 'Athenagoras', 'Athenippos',
  'Athenophanes', 'Ainesidemos', 'Aisimides', 'Akousilaos', 'Alexarchos', 'Alexis', 'Alkamenes', 'Ameinokles',
  'Amphikrates', 'Anaxarchos', 'Anaxibios', 'Anaxikrates', 'Andromachos', 'Androsthenes', 'Antigenes', 'Antikles',
  'Antikrates', 'Antiphilos', 'Antipatros', 'Axiochos', 'Aratos', 'Aristainetos', 'Aristandros', 'Aristippos',
  'Aristoboulos', 'Aristogenes', 'Aristokleides', 'Aristomachos', 'Aristonoos', 'Aristoxenos', 'Aristotimos', 'Aristophon',
  'Aristonymos', 'Ariphron', 'Archedemos', 'Archedikos', 'Archetimos', 'Archias', 'Asklepiodoros', 'Bion', 'Gorgippos',
  'Damasithymos', 'Deinarchos', 'Deinokrates', 'Deinolochos', 'Deinosthenes', 'Deinostratos', 'Dexippos', 'Dexiphanes',
  'Demokleides', 'Demokleitos', 'Demokles', 'Demophanes', 'Demophilos', 'Diagoras', 'Dikaiarchos', 'Dikaios', 'Diognetos',
  'Diokleides', 'Diomedon', 'Dionysikles', 'Diopeithes', 'Diotimos', 'Diophanes', 'Diophantos', 'Diophilos', 'Diphilos',
  'Dorimachos', 'Exainetos', 'Epikles', 'Epimachos', 'Erasistratos', 'Eratokleides', 'Hermagoras', 'Hermarchos',
  'Hermogenes', 'Hermolaos', 'Eteonikos', 'Euaristos', 'Eudemos', 'Euthykles', 'Euthymenes', 'Eukleides', 'Eurybatos',
  'Eurykles', 'Eurykrates', 'Eurylochos', 'Eurymedon', 'Euryptolemos', 'Eurytimos', 'Euphemos', 'Ephippos', 'Echekrates',
  'Zeuxippos', 'Zenodoros', 'Hierokles', 'Hierophon', 'Hippokles', 'Hippomedon', 'Isagoras', 'Isarchos', 'Kallikles',
  'Kalliphon', 'Kallixenos', 'Kephisophon', 'Kleainetos', 'Kleandros', 'Klearchos', 'Kleinias', 'Kleitomachos',
  'Kleoboulos', 'Kleombrotos', 'Kleomedes', 'Kleoxenos', 'Kleopatros', 'Kleopompos', 'Kleoptolemos', 'Kleonymos', 'Krates',
  'Kratippos', 'Kritoboulos', 'Ktesippos', 'Ktesiphon', 'Lamprokles', 'Lexiphanes', 'Leukippos', 'Leogoras', 'Leon',
  'Leosthenes', 'Lysistratos', 'Melanthios', 'Melanippos', 'Menedemos', 'Menexenos', 'Menesaichmos', 'Menippos',
  'Mnesarchos', 'Nausiphanes', 'Neokles', 'Nikandros', 'Nikarchos', 'Nikeratos', 'Nikokles', 'Nikolochos', 'Nymphodoros',
  'Xanthias', 'Xenias', 'Xenokleides', 'Xenokles', 'Xenokrates', 'Pammenes', 'Pasikles', 'Polydoros', 'Poseidippos',
  'Praxagoras', 'Praxiphanes', 'Prokles', 'Proxenos', 'Proteas', 'Pythokles', 'Pythonides', 'Sophainetos', 'Sosias',
  'Sosigenes', 'Stesimbrotos', 'Strombichos', 'Sosthenes', 'Teleutias', 'Timanthes', 'Timanor', 'Timodemos', 'Timoxenos',
  'Timosthenes', 'Timophanes', 'Tisias', 'Tychon', 'Hypsikles', 'Philiskos', 'Philodemos', 'Philolaos', 'Philoxenos',
  'Phoibidas', 'Charidemos', 'Charikles', 'Chariton', 'Chromios', 'Theagenes', 'Theomnestos', 'Theopompos', 'Therikles',
  'Hierax', 'Kratinos', 'Ktesias', 'Lykos', 'Theaitetos', 'Myron', 'Nearchos', 'Daos', 'Gnathon', 'Lykophron',
  'Theokritos', 'Timon', 'Philemon', 'Neophron', 'Lichas', 'Endios', 'Orthagoras', 'Leontomenes', 'Askondas',
  'Homoloichos', 'Pythilas', 'Stasioikos', 'Aphrodisios', 'Attikos', 'Isidotos', 'Euporos', 'Onesimos', 'Epaphroditos',
  'Eukarpos', 'Paramonos', 'Epagathos', 'Eirenaios', 'Euphrosynos', 'Zosimos']);

/** THE WOMEN'S GIVEN NAMES: the culture's list as signed, in its order, without its six NOT FOUND cells (76). */
const WOMEN = Object.freeze([
  'Agariste', 'Koisyra', 'Lysistrate', 'Lysimache', 'Hegeso', 'Phanostrate', 'Eukoline', 'Myrto', 'Kallippe', 'Archestrate',
  'Chilonis', 'Bacchis', 'Melitta', 'Mika', 'Kallisto', 'Nikoboule', 'Eirene', 'Hipparete', 'Deinomache', 'Phainarete',
  'Periktione', 'Potone', 'Kleoboule', 'Archedike', 'Myrrhine', 'Chrysis', 'Theano', 'Archippe', 'Mnesarete', 'Ampharete',
  'Phrasikleia', 'Mnesagora', 'Kallistrate', 'Nikarete', 'Philinna', 'Habrotonon', 'Phano', 'Plangon', 'Pythias', 'Phye',
  'Herpyllis', 'Lampito', 'Timaia', 'Pheretime', 'Stratonike', 'Nikandre', 'Gongyla', 'Atthis', 'Anaktoria', 'Kleis', 'Kynane',
  'Phila', 'Nikesipolis', 'Demainete', 'Myia', 'Lastheneia', 'Pythionike', 'Theodora', 'Theodosia', 'Elpinike', 'Neaira',
  'Telesilla', 'Praxilla', 'Myrtis', 'Kyniska', 'Hipparchia', 'Thargelia', 'Axiothea', 'Kleoboulina', 'Damo', 'Glykera',
  'Aristokleia', 'Timycha', 'Timandra', 'Kleonike', 'Ladike',
  // WIRED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (ii)): the culture's list's wired rows, in their order, so the pool is the list as its test reads
  'Demetria', 'Philoumene', 'Sostrate', 'Aristomache', 'Demostrate', 'Aphrodisia', 'Dionysia', 'Nikostrate',
  'Chairestrate', 'Hedyle', 'Athenais', 'Aristonike', 'Malthake', 'Hediste', 'Theophile', 'Eukleia', 'Kallistomache',
  'Pamphile', 'Philippe', 'Apollonia', 'Hedeia', 'Aristagora', 'Nikomache', 'Kleo', 'Mnesistrate', 'Timarete', 'Choirine',
  'Hierokleia', 'Klearete', 'Phanylla', 'Iphidike', 'Mynnia', 'Phanagora', 'Aristaineta', 'Telexene', 'Nikaso', 'Nikeso',
  'Phylako', 'Choregis', 'Herseis', 'Klea', 'Pythokrate', 'Sime', 'Tito', 'Amphinoe', 'Aristodike', 'Hermaia', 'Kypria',
  'Mnesippe', 'Moschine', 'Paideusis', 'Oinanthe', 'Myrtia', 'Lykophrone', 'Demokrita', 'Philiste', 'Theoxene',
  'Chrysallis', 'Kosmia', 'Timagora', 'Theodote', 'Korallion', 'Phanion', 'Protonoe', 'Nikippe', 'Archo', 'Eutychis',
  'Agatheia', 'Protho', 'Soteris', 'Pyraichme', 'Synete', 'Rode', 'Magadis', 'Gnome', 'Pithane', 'Silenis', 'Polykratis',
  'Hiero', 'Amphikrateia', 'Amphinike', 'Kollion', 'Myttope', 'Smikythe', 'Syeris', 'Philtera', 'Pheidostrate',
  'Philistis', 'Samakion', 'Demokleia', 'Thebageneia', 'Metriche', 'Euporia', 'Erotis', 'Sardion', 'Artemidora',
  'Asklepias', 'Zosarion', 'Dorilla', 'Habrosyne', 'Philtate', 'Menestrate', 'Phanokleia', 'Kerkis', 'Hedylion', 'Killo',
  'Leontion', 'Prepousa', 'Habroia', 'Chreste', 'Epiktesis', 'Eumelia', 'Eupraxia', 'Eutychia', 'Herais', 'Leontia',
  'Lysandra', 'Menodora', 'Metrodora', 'Nymphodora', 'Pherenike', 'Polynike', 'Theokleia', 'Timo', 'Timothea', 'Trophime',
  'Xeno', 'Zenais', 'Aristophosa', 'Chairippe', 'Baukis', 'Archagora', 'Aristeis', 'Epigona', 'Agathemeris', 'Mnesimede',
  'Philia', 'Tryphera', 'Pithyllis', 'Glykylla', 'Hippostrate', 'Ameinokleia', 'Phainippe', 'Philotera', 'Diodora',
  'Demonike', 'Agathokleia', 'Mneso', 'Zopyra', 'Philostrate', 'Melisto', 'Euphylla', 'Kleno', 'Phaino', 'Phanodike',
  'Epilampsis', 'Akestion', 'Ameinonike', 'Aristo', 'Atheno', 'Dameion', 'Epainete', 'Erotion', 'Kallistarete',
  'Ktesikleia', 'Megiste', 'Mikkion', 'Niko', 'Panarista', 'Parion', 'Phileto', 'Philoxena', 'Thearis', 'Theogenis',
  'Timokrateia', 'Arianthe', 'Eukole', 'Meso', 'Okimon', 'Tachiste', 'Nikariste', 'Ariste', 'Lampris', 'Menippe',
  'Mnesithea', 'Onesime', 'Philonike', 'Krateia', 'Olympis', 'Parthenion', 'Plinna', 'Ameino', 'Diodote', 'Kleino',
  'Mynnion', 'Phanis', 'Simale', 'Euphragora', 'Horaia', 'Meneia', 'Nausikrate', 'Kteso', 'Theophane', 'Epikratia',
  'Hedytion', 'Kallisthena', 'Kallistion', 'Mammarion', 'Myllion', 'Pausimache', 'Peristeris', 'Satyra', 'Sosinike',
  'Meidion', 'Aristandra', 'Epikarpia', 'Epiphile', 'Pasinika', 'Philothea', 'Philte', 'Poa', 'Sophrone', 'Soso', 'Kallis',
  'Megallis', 'Mnesiptoleme', 'Sosibia', 'Sympherousa', 'Areskousa', 'Eupraxis', 'Gamike', 'Spendousa', 'Arkesis',
  'Isthmonike', 'Kratesion', 'Lysippe', 'Stratokleia', 'Timokrite', 'Xenokrateia', 'Penteteris', 'Timostrate', 'Aristonoe',
  'Euboule', 'Melainis', 'Mousis', 'Mysta']);

/**
 * THE GUARD'S ROWS (N-35 point 1 (b), N-41 point 7 (e), N-43 point 10 (d), N-124 point 5 (b)): a given name borne by one
 * famous person alone, NEVER DRAWN ALONE: a card that bears it always bears the father's name or its city after it. The
 * men's 27 (the 20 swaps so marked, and seven names that stand and are one famous man's whole name); the women's 22 (the
 * 19 swaps so marked and the three spares).
 */
export const GREEK_NEVER_ALONE = Object.freeze({
  male: Object.freeze([
    'Agamemnon', 'Aischylos', 'Alexandros', 'Aristoteles', 'Diogenes', 'Philippos', 'Xenophon',
    'Hippokrates', 'Lamachos', 'Laches', 'Charmides', 'Timotheos', 'Menon', 'Hermippos', 'Agathon', 'Gylippos', 'Hermokrates',
    'Kriton', 'Chairephon', 'Kynegeiros', 'Tolmides', 'Euboulos', 'Phaidros', 'Thrasymachos', 'Demades', 'Thrasyboulos',
    'Archidamos',
  ]),
  female: Object.freeze([
    'Myia', 'Lastheneia', 'Pythionike', 'Elpinike', 'Neaira', 'Telesilla', 'Praxilla', 'Myrtis', 'Kyniska', 'Hipparchia',
    'Axiothea', 'Kleoboulina', 'Damo', 'Glykera', 'Aristokleia', 'Timycha', 'Timandra', 'Kleonike', 'Ladike',
    'Phye', 'Pheretime', 'Thargelia',
  ]),
});

/**
 * THE GREAT KINDRED'S NAME (N-29 point 4 (c), built from NAME FORMS CHECK 2's table GR-K2 at `0fba2221f8d3`, accepted by
 * N-34 point 4): twenty founders, each a name a man of the polis's age is recorded bearing, none a god's, none a real
 * kindred's, dynasty's or people's founder; beside each its kindred's name in the Greek plural "-idai", in English letters
 * (NAMES 4, the owner's order of 18:39 UTC on 2026-12-20; ROWS-1 (iii): "of the Sostratidai"; was the histories' English form, "Sostratids"). THE FOUNDER'S
 * NAME NEVER PRINTS: the card prints "of the" and the kindred's name after the father's, for the houses of the noble
 * standing alone. Each row: [founder, the kindred as printed after "of the"].
 */
export const GREEK_KINDREDS = Object.freeze(/** @type {ReadonlyArray<readonly [string, string]>} */ (/** @type {unknown} */ ([
  ['Sostratos', 'Sostratidai'], ['Nikostratos', 'Nikostratidai'], ['Phormion', 'Phormionidai'], ['Hipponikos', 'Hipponikidai'],
  ['Thrasyboulos', 'Thrasyboulidai'], ['Lysikles', 'Lysiklidai'], ['Archestratos', 'Archestratidai'], ['Xenokles', 'Xenoklidai'],
  ['Mnesikles', 'Mnesiklidai'], ['Antiphon', 'Antiphontidai'], ['Damon', 'Damonidai'], ['Philon', 'Philonidai'],
  ['Euktemon', 'Euktemonidai'], ['Lykon', 'Lykonidai'], ['Kleon', 'Kleonidai'], ['Nikias', 'Nikiadai'], ['Pasion', 'Pasionidai'],
  ['Charinos', 'Charinidai'], ['Aristokles', 'Aristoklidai'], ['Lampon', 'Lamponidai'],
  // WIRED 2026-12-21 (the chair's ruling of 22:15 UTC): 59 of the 60 wired founders (Euthydemos's is a real kindred's), each kindred written in the pool's own Greek form
  ['Philokrates', 'Philokratidai'], ['Timokrates', 'Timokratidai'], ['Menekrates', 'Menekratidai'],
  ['Aristokrates', 'Aristokratidai'], ['Charias', 'Chariadai'], ['Epigenes', 'Epigenidai'],
  ['Ameinokles', 'Ameinoklidai'], ['Anaxikrates', 'Anaxikratidai'], ['Androsthenes', 'Androsthenidai'],
  ['Antigenes', 'Antigenidai'], ['Antikles', 'Antiklidai'], ['Antikrates', 'Antikratidai'],
  ['Antiphilos', 'Antiphilidai'], ['Aristonymos', 'Aristonymidai'], ['Aristophon', 'Aristophontidai'],
  ['Archedemos', 'Archedemidai'], ['Deinokrates', 'Deinokratidai'], ['Deinostratos', 'Deinostratidai'],
  ['Demokles', 'Demoklidai'], ['Demophilos', 'Demophilidai'], ['Epikles', 'Epiklidai'], ['Euthykles', 'Euthyklidai'],
  ['Hippokles', 'Hippoklidai'], ['Kallikles', 'Kalliklidai'], ['Kalliphon', 'Kalliphontidai'],
  ['Kallixenos', 'Kallixenidai'], ['Kleainetos', 'Kleainetidai'], ['Kleandros', 'Kleandridai'],
  ['Kleinias', 'Kleiniadai'], ['Kleonymos', 'Kleonymidai'], ['Ktesippos', 'Ktesippidai'],
  ['Lysistratos', 'Lysistratidai'], ['Menexenos', 'Menexenidai'], ['Mnesarchos', 'Mnesarchidai'],
  ['Neokles', 'Neoklidai'], ['Nikarchos', 'Nikarchidai'], ['Nikeratos', 'Nikeratidai'], ['Pasikles', 'Pasiklidai'],
  ['Thrasyllos', 'Thrasyllidai'], ['Sosias', 'Sosiadai'], ['Sosigenes', 'Sosigenidai'], ['Timodemos', 'Timodemidai'],
  ['Timoxenos', 'Timoxenidai'], ['Timosthenes', 'Timosthenidai'], ['Philoxenos', 'Philoxenidai'],
  ['Charidemos', 'Charidemidai'], ['Charikles', 'Chariklidai'], ['Demostratos', 'Demostratidai'],
  ['Kallistratos', 'Kallistratidai'], ['Nikomachos', 'Nikomachidai'],
  ['Epikrates', 'Epikratidai'], ['Lysanias', 'Lysaniadai'], ['Ameinias', 'Ameiniadai'], ['Philokles', 'Philoklidai'],
  ['Kallippos', 'Kallippidai'], ['Antimachos', 'Antimachidai'], ['Eudemos', 'Eudemidai'],
  ['Kallikrates', 'Kallikratidai'], ['Glaukon', 'Glaukonidai'],
].map((row) => Object.freeze(row)))));

/**
 * THE WEIGHTS, TABLED (N-29 point 4 (g)): the measure's table (GR1 to GR4) once the trade's form (d) and the house's
 * name (a) have left, the trade's weight gone to the father's. GR1 THE FATHER, "X son of Y", "X daughter of Y" (b); GR2 A
 * HOME ELSEWHERE, "X of <city>", the city by rule from the culture's own town halves (b); THE KINDRED, the father's form
 * and then "of the" and a kindred's name, the noble standing's alone and the sovereign's (c). ONE NAME ALONE by the shares
 * of N-18 point 3 (c), the countryfolk alone (e); the row's other weights scale down beside it. NO MARK OF A GENERATION
 * (f). Read by nothing yet.
 */
export const GREEK_WEIGHTS = Object.freeze({
  standings: Object.freeze({
    sovereign: Object.freeze({ kindred: 1 }),
    noble: Object.freeze({ kindred: 1 }),
    servant: Object.freeze({ father: 80, origin: 20 }),
    high: Object.freeze({ father: 80, origin: 20 }),
    bishop: Object.freeze({ father: 80, origin: 20 }),
    middling: Object.freeze({ father: 80, origin: 20 }),
    country: Object.freeze({ father: 90, origin: 10 }),
  }),
  alone: Object.freeze({ thorp: 1 / 2, hamlet: 1 / 2, village: 1 / 3, town: 1 / 5, city: 1 / 10, metropolis: 1 / 10 }),
});

/** The pools of the Greek-inspired row (`NameFormRow.pools`). */
export const GREEK_POOLS = Object.freeze({
  givens: Object.freeze({ male: MEN, female: WOMEN }),
  neverAlone: GREEK_NEVER_ALONE,
  kindreds: GREEK_KINDREDS,
});
