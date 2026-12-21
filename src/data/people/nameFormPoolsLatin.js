/**
 * data/people/nameFormPoolsLatin.js: THE LATIN-INSPIRED ROW'S POOLS (NAME FORMS BUILD 10, the row's first push; NAME FORMS
 * MEASURE 1's Latin-inspired table as the nineteenth chair's N-18 point 5 accepted it and N-23 point 4 amends it, one Rome of
 * the Empire's first two centuries; N-138 point 4 (a) rules the unfree and the authored names). DATA ONLY: NOTHING READS THIS
 * FILE YET. The row that will read it joins `nameFormRows.js` in the row's second push.
 *
 * THE POOLS ARE SORTED FROM THE CULTURE'S NAMING LISTS (`namingData.js :: latin`), each entry to its own kind: the men's list
 * mixed forenames, family names and third names; the women's list holds family names made feminine and feminine third names;
 * the second-name list holds third names. HELD OUT, as the record marks them: the measure's 22 famous men (a third name that
 * reads as one man), the peoples' count's marks (another culture's, another age, invented, a god, a rank), the two second
 * spellings ("Iulius", "Iulia": one spelling, "J"), the English forms and the emperor's horse. The naming lists themselves stay
 * the cultures' builder's.
 *
 * AUTHORED (N-138 point 4 (a) (ii)): A NAME IN ITS OTHER GENDER IS NOT AN INVENTED NAME, so a family name made masculine from
 * the women's list and a feminine third name made from a third name of the "-us" kind stand without a search; every other
 * authored name stands only on the builder's own search in the same sitting, its ground in `LATIN_GROUNDS`.
 */

/**
 * THE FORENAMES (praenomina), 16: what the age held, about eighteen (N-138 point 4 (a) (iii): the people's own small pool, and
 * no shortfall). The list's seven and nine searched. "Hostus" and "Mamercus" are not forenames, and "Vibius" is a family name
 * only (N-23 point 4 (i)). A woman bears no forename.
 */
export const LATIN_FORENAMES = Object.freeze(['Gaius', 'Lucius', 'Marcus', 'Quintus', 'Titus', 'Decimus', 'Gnaeus', 'Aulus',
  'Appius', 'Manius', 'Numerius', 'Publius', 'Servius', 'Sextus', 'Spurius', 'Tiberius',
  'Caeso']);

/**
 * THE FAMILY NAMES (nomina), 59, every one in "-ius": the men's list's 23 and the women's list's 36 more made masculine. A
 * woman bears the feminine, "-ius" to "-ia" ("Cornelius", "Cornelia"). "Aurelius" and "Flavius" are plain family names
 * and nothing marks them (N-23 point 4 (e)). A family name alone marks no one great (N-23 point 4 (c)).
 */
export const LATIN_FAMILY_NAMES = Object.freeze(['Aurelius', 'Cassius', 'Octavius', 'Antonius', 'Claudius', 'Fabius',
  'Horatius', 'Aelius', 'Decius', 'Egnatius', 'Plinius', 'Pompeius', 'Terentius', 'Trebius', 'Vergilius', 'Vibius', 'Vipsanius',
  'Aemilius', 'Eburius', 'Opimius', 'Pacuvius', 'Rutilius', 'Flavius',
  'Livius', 'Julius', 'Cornelius', 'Domitius', 'Junius', 'Valerius', 'Clodius', 'Fulvius', 'Galerius', 'Hortensius', 'Licinius',
  'Lucretius', 'Maesius', 'Minucius', 'Munatius', 'Nonius', 'Postumius', 'Sempronius', 'Servilius', 'Sulpicius', 'Titius',
  'Tullius', 'Accius', 'Baebius', 'Caecilius', 'Decimius', 'Florius', 'Helvius', 'Laelius', 'Manlius', 'Nasidius', 'Oppius',
  'Rabirius', 'Gratidius', 'Hostidius', 'Laberius',
  'Acilius', 'Afinius', 'Afranius', 'Albius', 'Alfius', 'Ancharius', 'Anicius', 'Antistius', 'Apronius', 'Aquillius', 'Arrius',
  'Arruntius', 'Ateius', 'Atilius', 'Attius', 'Aufidius', 'Avidius', 'Axius', 'Blossius', 'Bruttius', 'Caedicius', 'Caelius',
  'Caesius', 'Calidius', 'Calvisius', 'Canidius', 'Canuleius', 'Carvilius', 'Castricius', 'Catius', 'Ceionius', 'Cestius',
  'Cincius', 'Cluvius', 'Cominius', 'Considius', 'Coponius', 'Cornificius', 'Cosconius', 'Cossutius', 'Curtius', 'Didius',
  'Dellius', 'Egilius', 'Ennius', 'Epidius', 'Equitius', 'Fadius', 'Fannius', 'Flaminius', 'Fonteius', 'Fufius', 'Fundanius',
  'Furius', 'Furnius', 'Gabinius', 'Gavius', 'Gellius', 'Genucius', 'Granius', 'Haterius', 'Herennius', 'Herminius', 'Hirrius',
  'Insteius', 'Juventius', 'Lollius', 'Lucceius', 'Lucilius', 'Lusius', 'Maecius', 'Maelius', 'Maenius', 'Maevius', 'Magius',
  'Mamilius', 'Manilius', 'Matius', 'Memmius', 'Menenius', 'Mescinius', 'Messius', 'Mestrius', 'Metilius', 'Minicius', 'Mucius',
  'Naevius', 'Neratius', 'Nigidius', 'Ninnius', 'Novius', 'Numisius', 'Occius', 'Ofilius', 'Ogulnius', 'Orbilius', 'Otacilius',
  'Ovinius', 'Paccius', 'Pactumeius', 'Papinius', 'Papirius', 'Papius', 'Pedanius', 'Pedius', 'Petillius', 'Petronius',
  'Pinarius', 'Plaetorius', 'Plautius', 'Poetelius', 'Pollius', 'Pontius', 'Popidius', 'Publicius', 'Publilius', 'Pupius',
  'Quinctilius', 'Quinctius', 'Racilius', 'Remmius', 'Roscius', 'Rubellius', 'Rubrius', 'Rufrius', 'Rupilius', 'Sabidius',
  'Salvius', 'Satrius', 'Saufeius', 'Scantius', 'Seius', 'Sentius', 'Sergius', 'Sestius', 'Sextilius', 'Sextius', 'Sicinius',
  'Silius', 'Sittius', 'Sosius', 'Staberius', 'Statilius', 'Stertinius', 'Tadius', 'Tarquitius', 'Tettius', 'Thorius',
  'Titinius', 'Trebatius', 'Trebellius', 'Trebonius', 'Tremellius', 'Tuccius', 'Turpilius', 'Turranius', 'Umbricius', 'Valgius',
  'Varius', 'Vedius', 'Velleius', 'Ventidius', 'Veranius', 'Verginius', 'Vestricius', 'Vettius', 'Veturius', 'Vibullius',
  'Villius', 'Vinicius', 'Vinius', 'Visellius', 'Voconius', 'Volcacius', 'Volumnius', 'Volusius', 'Albucius']);

/**
 * THE MEN'S THIRD NAMES (cognomina), 63: the men's list's and the second-name list's, less the 22 famous men, the marked,
 * and "Statius" and "Pius" (in "-ius", each reads as a family name). No trade form (N-23 point 4 (f)): "Figulus" and
 * "Salinator" stay, inherited and tied to no trade.
 */
export const LATIN_THIRD_NAMES = Object.freeze(['Rufus', 'Severus', 'Drusus', 'Corvus', 'Crispus', 'Gallus', 'Labeo',
  'Lentulus', 'Macro', 'Paullus', 'Pudens', 'Sabinus', 'Saturninus', 'Scaeva', 'Valens', 'Valentinus',
  'Bassus', 'Calvus', 'Capito', 'Celer', 'Cordus', 'Denter', 'Gratus', 'Julianus', 'Laenas', 'Lateranus', 'Macer', 'Moderatus',
  'Pansa', 'Plancus', 'Pulvillus', 'Scaevola', 'Serranus', 'Tubertus', 'Ursus', 'Vetus', 'Volso', 'Albinus', 'Balbus', 'Caepio',
  'Dentatus', 'Falco', 'Geminus', 'Hostus', 'Jucundus', 'Laevinus', 'Mamercus', 'Nasica', 'Ravilla', 'Salinator', 'Varus',
  'Maximus', 'Aquila', 'Silanus', 'Afer', 'Barba', 'Calvinus', 'Figulus', 'Gurges', 'Hispallus', 'Imperiosus', 'Laevus',
  'Merula',
  'Acer', 'Acutus', 'Albanus', 'Albus', 'Amatus', 'Ampliatus', 'Amplus', 'Antiquus', 'Aper', 'Aprilis', 'Aprinus', 'Aquilinus',
  'Asellus', 'Asellio', 'Asper', 'Audax', 'Augurinus', 'Avitus', 'Barbatus', 'Barbula', 'Bellicus', 'Bellus', 'Blaesus',
  'Blandus', 'Bonus', 'Bradua', 'Brocchus', 'Bubulcus', 'Buteo', 'Caldus', 'Calenus', 'Camerinus', 'Campanus', 'Candidus',
  'Caper', 'Capella', 'Carbo', 'Carus', 'Castus', 'Catulus', 'Catus', 'Celsus', 'Cerialis', 'Certus', 'Cimber', 'Civilis',
  'Clarus', 'Classicus', 'Clemens', 'Constans', 'Cornutus', 'Cossus', 'Cotta', 'Crescens', 'Crispinus', 'Cupitus', 'Curvus',
  'Datus', 'Densus', 'Dexter', 'Dignus', 'Docilis', 'Dulcis', 'Durus', 'Exoratus', 'Facilis', 'Facundus', 'Fadus',
  'Felicissimus', 'Ferox', 'Festus', 'Fidus', 'Firmus', 'Firminus', 'Flavus', 'Florus', 'Florentinus', 'Fortis', 'Frontinus',
  'Fructus', 'Fulvus', 'Fuscus', 'Fuscinus', 'Gemellus', 'Genialis', 'Germanus', 'Gracilis', 'Honoratus', 'Ingenuus', 'Justus',
  'Justinus', 'Laetus', 'Largus', 'Latinus', 'Leo', 'Libo', 'Longinus', 'Longus', 'Lucidus', 'Lupercus', 'Lupus', 'Luscus',
  'Mancinus', 'Mansuetus', 'Marcellinus', 'Marinus', 'Maternus', 'Maturus', 'Maurus', 'Memor', 'Modestus', 'Montanus', 'Murena',
  'Natalis', 'Nepos', 'Niger', 'Nigrinus', 'Novellus', 'Optatus', 'Pacatus', 'Paetus', 'Paternus', 'Patiens', 'Paulinus',
  'Peregrinus', 'Perpetuus', 'Placidus', 'Postumus', 'Potitus', 'Praesens', 'Primanus', 'Priscus', 'Proculus', 'Prudens',
  'Pullus', 'Quadratus', 'Quartus', 'Quietus', 'Rectus', 'Restitutus', 'Rogatus', 'Romanus', 'Rufinus', 'Rullus', 'Rusticus',
  'Rutilus', 'Sanctus', 'Secundinus', 'Secundus', 'Senecio', 'Septimus', 'Serenus', 'Severinus', 'Silo', 'Similis', 'Simplex',
  'Sospes', 'Sparsus', 'Speratus', 'Successus', 'Super', 'Sura', 'Surus', 'Taurus', 'Tenax', 'Tertius', 'Tertullus',
  'Tranquillus', 'Trio', 'Turbo', 'Tuscus', 'Urbanus', 'Urbicus', 'Ursinus', 'Ursulus', 'Vegetus', 'Velox', 'Venustus',
  'Verecundus', 'Verus', 'Victor', 'Victorinus', 'Vindex', 'Vitalis', 'Vitulus', 'Vocula', 'Fabullus', 'Faustinus', 'Gaudens']);

/**
 * THE WOMEN'S THIRD NAMES, 50: the women's list's 16 and 34 made from a men's third name of the "-us" kind ("Rufus", "Rufa").
 * NOT MADE: "Vetus" (not of that kind), "Hostus" and "Mamercus" (once
 * forenames). No man's third name in "-a" is a woman's (N-23 point 4 (g)); none ends in "-ia".
 */
export const LATIN_THIRD_NAMES_WOMEN = Object.freeze(['Marcella', 'Drusilla', 'Messalina', 'Plautilla', 'Plotina', 'Sabina',
  'Grata', 'Justa', 'Paetina', 'Tertulla', 'Urbana', 'Vera', 'Albina', 'Blanda', 'Cara', 'Macrina',
  'Rufa', 'Severa', 'Drusa', 'Corva', 'Crispa', 'Galla', 'Lentula', 'Paulla', 'Saturnina', 'Valentina', 'Bassa', 'Calva',
  'Corda', 'Juliana', 'Laterana', 'Moderata', 'Planca', 'Pulvilla', 'Serrana', 'Tuberta', 'Ursa', 'Balba', 'Dentata', 'Gemina',
  'Jucunda', 'Laevina', 'Vara', 'Maxima', 'Silana', 'Calvina', 'Figula', 'Hispalla', 'Imperiosa', 'Laeva',
  'Achaica', 'Aciliana', 'Aemiliana', 'Aequa', 'Afra', 'Antulla', 'Anulla', 'Apelliana', 'Aprulla', 'Babulla', 'Caesariana',
  'Crescentina', 'Dianilla', 'Exuperata', 'Hermina', 'Ianuaria', 'Luculla', 'Primigena', 'Procla', 'Procula', 'Prisca',
  'Porcina', 'Rufilla', 'Rufina', 'Margarita', 'Titulla', 'Fausta', 'Polla', 'Postuma', 'Tulla', 'Nona', 'Quarta', 'Septima',
  'Sexta', 'Primula', 'Ursilla', 'Ursula', 'Apicula', 'Apra', 'Capriola', 'Viticula', 'Amarantina', 'Secundina', 'Tertiola',
  'Quintilla', 'Quintina', 'Ampliata', 'Romana', 'Pacata', 'Musa', 'Ingenua', 'Victorina', 'Maximina', 'Paterna', 'Maximilla',
  'Candida', 'Firmina', 'Primitiva', 'Festa', 'Materna', 'Matrona', 'Ursina', 'Respecta', 'Nigrina', 'Proba', 'Cupita',
  'Aquilina', 'Verecunda', 'Procilla', 'Placida', 'Celerina', 'Bonosa', 'Modesta', 'Lupula', 'Proculina', 'Fusca', 'Decorata',
  'Silvina', 'Sperata', 'Clementilla', 'Felicissima', 'Censorina', 'Gemellina', 'Surilla', 'Pudentilla', 'Privata', 'Quieta',
  'Sabinilla', 'Firmilla', 'Casta', 'Maura', 'Accepta', 'Celsina', 'Digna', 'Frontina', 'Gratilla', 'Lucana', 'Supera', 'Finita',
  'Clementina', 'Modestina', 'Festiva', 'Quartina', 'Spectata', 'Procella', 'Urbica', 'Lucida', 'Exorata', 'Aventina', 'Germana',
  'Faventina', 'Ferocilla', 'Septimina', 'Rustica', 'Taurina', 'Hispanilla', 'Profutura', 'Campana', 'Graeca', 'Catulla',
  'Pervinca', 'Latina', 'Statuta', 'Atticilla', 'Valerina', 'Mansueta', 'Nigella', 'Pusinna', 'Pusilla', 'Hospita', 'Festina',
  'Decumina', 'Lasciva', 'Augurina', 'Fida', 'Potentina', 'Alpina', 'Dubitata', 'Honesta', 'Maternina', 'Festilla', 'Masculina',
  'Tacita', 'Amoena', 'Tuta', 'Satulla', 'Delicata', 'Hispana', 'Castellana', 'Nundina']);

/**
 * THE GREAT FAMILIES, 12: a family name with its own branch name, borne by every member (N-23 point 4 (b)); a woman bears the
 * family's feminine with the branch's feminine where it has one (`woman`, made of the "-us" kind alone). Each family name is
 * of the pool above and each branch name of the men's third names; NO PAIR A HOUSE OR A FAMOUS MAN OF HISTORY BORE
 * (`LATIN_PAIRS_OF_HISTORY`). One pair to a noble house in a town. The pairing is the seat's (N-96 (b)).
 */
export const LATIN_GREAT_FAMILIES = Object.freeze([
  Object.freeze({ family: 'Aemilius', branch: 'Calvus', woman: 'Calva' }),
  Object.freeze({ family: 'Valerius', branch: 'Ursus', woman: 'Ursa' }),
  Object.freeze({ family: 'Cornelius', branch: 'Geminus', woman: 'Gemina' }),
  Object.freeze({ family: 'Fabius', branch: 'Celer', woman: null }),
  Object.freeze({ family: 'Julius', branch: 'Laevus', woman: 'Laeva' }),
  Object.freeze({ family: 'Claudius', branch: 'Corvus', woman: 'Corva' }),
  Object.freeze({ family: 'Sulpicius', branch: 'Falco', woman: null }),
  Object.freeze({ family: 'Caecilius', branch: 'Pansa', woman: null }),
  Object.freeze({ family: 'Servilius', branch: 'Macer', woman: null }),
  Object.freeze({ family: 'Junius', branch: 'Capito', woman: null }),
  Object.freeze({ family: 'Sempronius', branch: 'Varus', woman: 'Vara' }),
  Object.freeze({ family: 'Postumius', branch: 'Cordus', woman: 'Corda' }),
]);

/**
 * THE SINGLE NAMES of the humble (with "son of" or "daughter of") and of the unfree (one name alone, never "son of", N-138
 * point 4 (a) (i)). The men's: the lists' three and nine searched (each borne by a freedman or a slave of the age). The women's:
 * the list's six. Disjoint from the forenames, the family names and the third names.
 */
export const LATIN_SINGLE_MEN = Object.freeze(['Felix', 'Zosimus', 'Zoilus', 'Agilis', 'Amandus', 'Auctus', 'Communis',
  'Donatus', 'Faustus', 'Hilarus', 'Onesimus', 'Philippus',
  'Fortunatus', 'Anthimus', 'Rhodo', 'Cerdo', 'Philargyrus', 'Agathon', 'Eutychides', 'Dama', 'Spendo', 'Trophimus', 'Atimetus',
  'Syneros', 'Thallus', 'Agapetus', 'Apolaustus', 'Auxetus', 'Chrestus', 'Erastus', 'Philetus', 'Pistus', 'Threptus', 'Xystus',
  'Primio', 'Quartio', 'Quintio', 'Secundio', 'Sextio', 'Zmaragdus', 'Anthus', 'Blastus', 'Hilario', 'Lucrio', 'Malchio',
  'Felicio', 'Vitalio', 'Ursio']);
export const LATIN_SINGLE_WOMEN = Object.freeze(['Vita', 'Prima', 'Tertia', 'Secunda', 'Decima', 'Felicia',
  'Fortunata', 'Hilara', 'Felicula', 'Daphne', 'Deutera', 'Quinta', 'Successa', 'Optata', 'Hedone', 'Homonoea', 'Callityche',
  'Anthusa', 'Arescusa', 'Philumina', 'Primilla', 'Quartilla', 'Secundilla', 'Viola']);

/**
 * NO PAIR OF HISTORY (N-23 point 4 (b)): THE CHECK'S FIVE (NAME FORMS CHECK 1) and the houses and famous men the seat recalls,
 * as a guard of exclusion only (no name enters a pool by it). A family name with a third name that stands here is never made.
 */
export const LATIN_PAIRS_OF_HISTORY = Object.freeze([
  'Licinius Calvus', 'Licinius Macer', 'Cornelius Balbus', 'Cornelius Gallus', 'Cornelius Merula',
  'Cornelius Lentulus', 'Cornelius Scipio', 'Cornelius Sulla', 'Cornelius Cinna', 'Cornelius Dolabella', 'Cornelius Nasica',
  'Cornelius Tacitus', 'Caecilius Metellus', 'Caecilius Jucundus', 'Caecilius Statius', 'Claudius Pulcher', 'Claudius Marcellus',
  'Claudius Nero', 'Claudius Drusus', 'Claudius Severus', 'Clodius Pulcher', 'Clodius Albinus', 'Licinius Crassus',
  'Licinius Lucullus', 'Licinius Murena', 'Aemilius Lepidus', 'Aemilius Paullus', 'Aemilius Scaurus', 'Aemilius Macer',
  'Fabius Maximus', 'Fabius Pictor', 'Julius Caesar', 'Julius Agricola', 'Valerius Messalla', 'Valerius Flaccus',
  'Valerius Laevinus', 'Valerius Corvus', 'Valerius Maximus', 'Valerius Gratus', 'Sulpicius Galba', 'Sulpicius Rufus',
  'Junius Silanus', 'Junius Brutus', 'Servilius Caepio', 'Servilius Vatia', 'Manlius Torquatus', 'Manlius Volso',
  'Postumius Albinus', 'Livius Drusus', 'Livius Salinator', 'Horatius Pulvillus', 'Horatius Flaccus', 'Munatius Plancus',
  'Tullius Cicero', 'Terentius Varro', 'Pompeius Strabo', 'Plinius Secundus', 'Antonius Felix', 'Antonius Primus',
  'Aelius Seianus', 'Aurelius Cotta', 'Domitius Ahenobarbus', 'Sempronius Gracchus', 'Vergilius Maro', 'Octavius Rufus',
  'Valeria Messalina', 'Pompeia Plotina', 'Julia Drusilla', 'Livia Drusilla',
]);

/** THE GROUNDS of every authored name that needed a search (N-138 point 4 (a) (ii)): the name, and what the search found. */
export const LATIN_GROUNDS = Object.freeze({
  Aulus: 'one of the eighteen or so forenames of the first century BC (Chase\'s count of the inscriptions)',
  Appius: 'the same',
  Manius: 'the same',
  Numerius: 'the same',
  Publius: 'the same',
  Servius: 'the same; a forename of the Cornelii and the Sulpicii',
  Sextus: 'the same',
  Spurius: 'the same',
  Tiberius: 'the same',
  Agilis: 'a name commonly servile among the freedmen of the early Empire (Duff, by a review)',
  Amandus: 'the same',
  Auctus: 'the same',
  Communis: 'the same',
  Donatus: 'the same',
  Faustus: 'the same',
  Hilarus: 'Quintus Decius Hilarus, a freedman, in a notice at Pompeii (Mau)',
  Onesimus: 'a public slave or freedman of Rome (the inscriptions of the city)',
  Philippus: 'the same',
  // GROUNDED 2026-12-21 by NAMES WIRE 2 (WIRE-STATE kind (iii)): a wired row's ground is its row in the name pools' wire file, shown to the owner
  Maximina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Maximilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Primitiva: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Matrona: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Respecta: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Proba: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Procilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Celerina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Bonosa: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Lupula: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Proculina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Decorata: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Silvina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Clementilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Censorina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Gemellina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Surilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Pudentilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Privata: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Sabinilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Firmilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Accepta: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Celsina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Gratilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Lucana: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Supera: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Finita: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Clementina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Modestina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Festiva: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Quartina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Spectata: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Procella: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Aventina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Faventina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Ferocilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Septimina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Taurina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Hispanilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Profutura: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Graeca: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Catulla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Pervinca: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Statuta: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Atticilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Valerina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Nigella: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Pusinna: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Pusilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Hospita: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Festina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Decumina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Lasciva: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Potentina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Alpina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Dubitata: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Honesta: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Maternina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Festilla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Masculina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Tacita: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Amoena: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Tuta: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Satulla: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Delicata: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Hispana: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Castellana: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
  Nundina: 'its row in the name pools\' wire file LATIN_THIRD_NAMES_WOMEN',
});

/**
 * THE POOLS AS THE ROW READS THEM (NAME FORMS BUILD 10, the row's second push). `roman` tells the maker the row's forms are its
 * own (`nameMaker.js :: romanName`). `forbiddenPairs`, lower-case: every pair of history and every great family's pair, a man's
 * and a woman's, which no name but a noble house's may end in. A great family's pair is the row's "seat" (one to a noble power
 * of a town, by the maker's one rule of seats): its words are the pairs whole, with no ending.
 */
const GREAT_PAIRS = LATIN_GREAT_FAMILIES.map((g) => `${g.family} ${g.branch}`);
export const LATIN_POOLS = Object.freeze({
  roman: true,
  forenames: LATIN_FORENAMES,
  families: LATIN_FAMILY_NAMES,
  thirds: LATIN_THIRD_NAMES,
  thirdsWomen: LATIN_THIRD_NAMES_WOMEN,
  great: LATIN_GREAT_FAMILIES,
  singleMen: LATIN_SINGLE_MEN,
  singleWomen: LATIN_SINGLE_WOMEN,
  /** one woman in four bears the family name alone, the older way, at every standing (N-23 point 4 (g)) */
  womanFamilyAlone: 1 / 4,
  forbiddenPairs: Object.freeze([...LATIN_PAIRS_OF_HISTORY, ...GREAT_PAIRS,
    ...LATIN_GREAT_FAMILIES.filter((g) => g.woman).map((g) => `${g.family.replace(/ius$/, 'ia')} ${g.woman}`)].map((x) => x.toLowerCase())),
  tradeOf: Object.freeze({}),
  officeOf: Object.freeze({}),
  originPrefixes: Object.freeze([]),
  originEndings: Object.freeze([]),
  seatPrefixes: Object.freeze(GREAT_PAIRS),
  seatEndings: Object.freeze(['']),
});
