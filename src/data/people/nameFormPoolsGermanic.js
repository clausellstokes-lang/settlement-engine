/**
 * data/people/nameFormPoolsGermanic.js: THE GERMANIC-INSPIRED ROW'S POOLS (NAME FORMS BUILD 4, unit 4d-ii; NAME FORMS MEASURE 1's
 * Germanic-inspired table, the nineteenth chair's N-18 point 5, N-20 point 14, N-21 point 3, N-38 point 6). DATA ONLY: the row in
 * `nameFormRows.js` reads it. The given names, the seats' and origins' town halves and the fathers come from the culture's own
 * naming lists (`data/namingData.js`), which stay the cultures' builder's; the words below are this table's own.
 */
import { NAMING_DATA } from '../namingData.js';

const LISTS = NAMING_DATA.germanic;

/**
 * THE TRADE'S OWN NAME BY THE FACE'S TITLE (G1, its own trade; authored, each word searched for a modern derogatory sense before
 * it was written, N-25 point 9; N-38 point 6 (e) lets the four of a second colloquial sense stand). No word for a criminal's, a
 * slaver's, a lender's or a horse-dealer's face.
 */
export const GERMANIC_TRADE_OF = Object.freeze({
  'the miller': 'Müller', 'the smith': 'Schmidt', 'the master smith': 'Schmidt', 'the master baker': 'Becker',
  'the master butcher': 'Metzger', 'the carpenter': 'Zimmermann', 'the master carpenter': 'Zimmermann', 'the tanner': 'Gerber',
  'the master tanner': 'Gerber', 'the master weaver': 'Weber', 'the brewer': 'Brauer', 'the brickmaker': 'Ziegler',
  'the cobbler': 'Schuster', 'the cooper': 'Böttcher', 'the dyer': 'Färber', 'the fuller': 'Walker', 'the potter': 'Töpfer',
  'the ropemaker': 'Seiler', 'the sawyer': 'Säger', 'the tailor': 'Schneider', 'the woodcarver': 'Schnitzer',
  'the glassmaker': 'Glaser', 'the vintner': 'Winzer', 'the thatcher': 'Decker', 'the maltster': 'Mälzer', 'the bowyer': 'Bogner',
  'the scribe': 'Schreiber', 'the head shepherd': 'Schäfer', 'the beekeeper': 'Zeidler', 'the wildfowler': 'Vogler',
  'the collier': 'Köhler', 'the ferryman': 'Fährmann', 'the fishmonger': 'Fischer', 'the master fishmonger': 'Fischer',
  'the master furrier': 'Kürschner', 'the innkeeper': 'Wirth', 'the tavern keeper': 'Wirth', 'the coaching-inn keeper': 'Wirth',
  'the bath-keeper': 'Bader', 'the toll-keeper': 'Zöllner', 'the customs collector': 'Zöllner', 'the mint master': 'Münzer',
  'the master of the hunt': 'Jäger', "the carriers' master": 'Fuhrmann', 'the barge master': 'Schiffer',
  'the quarry master': 'Steinbrecher', 'the salt master': 'Salzer',
});

/** G8, THE LORD'S SERVANT: the office's name by the face's title (the reeve's thorp face, "the overseer", N-43). */
export const GERMANIC_OFFICE_OF = Object.freeze({ 'the steward': 'Meyer', 'the reeve': 'Schulz', 'the overseer': 'Schulz' });

/** G1, AN INHERITED TRADE: the naming list's names of a trade or an office (NAME FORMS MEASURE 1's kinds). */
export const GERMANIC_TRADES = Object.freeze(['Müller', 'Schmidt', 'Bauer', 'Wagner', 'Fischer', 'Weber', 'Meyer', 'Schneider',
  'Richter', 'Koch', 'Becker', 'Schulz', 'Hoffmann', 'Schäfer', 'Schröder', 'Zimmermann', 'Krüger', 'Köhler', 'Maier', 'Huber',
  'Wirth', 'Keller', 'Brauer', 'Pfeiffer', 'Schenk', 'Forster', 'Gärtner', 'Jäger', 'Vogt', 'Zimmerer', 'Meister', 'Schmitt',
  'Mayer', 'Schubert', 'Lehmann', 'Stahl',
  'Ackermann', 'Armbruster', 'Bader', 'Baumann', 'Becherer', 'Beutler', 'Binder', 'Bogner', 'Brenner', 'Buettner', 'Decker',
  'Drechsler', 'Dreher', 'Drescher', 'Droste', 'Falkner', 'Fiedler', 'Fuhrmann', 'Faehrmann', 'Gerber', 'Glaser', 'Gloeckner',
  'Grapengiesser', 'Guertler', 'Hafner', 'Hirte', 'Kannengiesser', 'Kastner', 'Kaufmann', 'Kellner', 'Kirchner', 'Knochenhauer',
  'Kretschmer', 'Kraemer', 'Kaemmerer', 'Koerber', 'Kuefer', 'Kuerschner', 'Kuester', 'Lederer', 'Leitgeb', 'Laeufer', 'Maler',
  'Marschall', 'Maurer', 'Metzger', 'Maelzer', 'Muenzer', 'Pauker', 'Pelzer', 'Pfister', 'Pflueger', 'Pfoertner', 'Rademacher',
  'Riemer', 'Salzer', 'Sattler', 'Sauter', 'Scherer', 'Schiffer', 'Schlosser', 'Schnitter', 'Schreiber', 'Schumacher',
  'Schuster', 'Schuetze', 'Seiler', 'Singer', 'Spengler', 'Sporer', 'Steinhauer', 'Steinmetz', 'Stellmacher', 'Taschner',
  'Toepfer', 'Vogler', 'Walker', 'Weissgerber', 'Waechter', 'Zehender', 'Zeidler', 'Zoellner', 'Truchsess', 'Messner',
  'Weinmann', 'Fleischmann', 'Wollenweber', 'Schwerdtfeger', 'Kleinschmidt', 'Messerer', 'Huter', 'Boettcher', 'Kuebler',
  'Holzschuher', 'Schindler', 'Plattner', 'Fleischer', 'Fleischhauer', 'Tischler', 'Goldschmidt', 'Messerschmidt', 'Hufschmidt',
  'Kupferschmied', 'Schnitzer', 'Kessler', 'Weingaertner', 'Kalkbrenner', 'Wamser']);

/** G4, WHERE THE HOUSE STANDS: the naming list's names of a place or a dwelling. */
export const GERMANIC_DWELLINGS = Object.freeze(['Gruber', 'Berger', 'Steiner', 'Moser', 'Baum', 'Brandt', 'Fischbach', 'Waldmann',
  'Hofer', 'Pichler', 'Busch', 'Dorn', 'Hagedorn', 'Backhaus', 'Bruehl', 'Brink', 'Horst', 'Kamp', 'Pohl', 'Teichmann',
  'Bachmann', 'Brinkmann', 'Lindemann', 'Grundmann', 'Steinweg', 'Buschmann', 'Kirchhof', 'Baumgarten', 'Strauch', 'Angermann',
  'Thalmann', 'Eichler']);

/**
 * G5, A NICKNAME: the naming list's nicknames, less the one a modern reader takes as a disparaging word for a priest (named for the
 * lists' reader; it leaves this pool and no list by this lane's hand).
 */
export const GERMANIC_NICKNAMES = Object.freeze(['Klein', 'Wolf', 'Braun', 'Krause', 'Lange', 'Schwarz', 'Fuchs', 'Vogel', 'Jung',
  'Haas', 'Fink', 'Adler', 'Groß', 'Roth', 'Weis', 'Weise', 'Held', 'Reich', 'Sauer', 'Licht', 'Neumann', 'Naumann', 'Biber',
  'Kern', 'Engel', 'Friedmann',
  'Kraushaar', 'Haupt', 'Wrede', 'Herbst', 'Schilling', 'Vetter', 'Hahn', 'Hirsch', 'Holzapfel', 'Sonntag', 'Kranich', 'Specht',
  'Storch', 'Geier', 'Sperling', 'Taube', 'Gans', 'Ochs', 'Bock', 'Kalb', 'Hecht', 'Froehlich', 'Freund', 'Gut', 'Kopf', 'Bart',
  'Frosch', 'Schwan', 'Sommer', 'Winter', 'Schnee', 'Freitag', 'Apfel', 'Pfeffer', 'Stolz', 'Riese', 'Koenig', 'Vater', 'Oheim',
  'Wurm', 'Sonne', 'Hering', 'Kahle', 'Loewe', 'Habenicht', 'Biedermann', 'Falke', 'Ostertag', 'Pfau', 'Senf', 'Brot', 'Bier',
  'Schenkel', 'Wurst', 'Schaf', 'Duerr', 'Kurz', 'Glatz', 'Klug', 'Baer', 'Pilz', 'Wind', 'Nebel', 'Sturm', 'Hornung', 'Pfund',
  'Ehrlich', 'Schaden', 'Spatz', 'Wunderlich', 'Fruehauf', 'Stiefel', 'Korb', 'Huebsch', 'Mock', 'Mueck', 'Bruder', 'Sohn']);

/**
 * THE ORNAMENTAL SHAPE OF A LATER AGE IS NOT FORMED (N-38 point 6 (f), reading N-21 point 3 (d) for the maker's own compounds): a
 * prefix here takes none of the endings here, in a seat or in an origin. The colour prefixes stay: their compounds are place
 * names of the age.
 */
export const GERMANIC_NOT_FORMED = Object.freeze({ prefixes: Object.freeze(['Gold', 'Silber']), endings: Object.freeze(['stein', 'berg', 'thal', 'feld']) });

/** The pools of the Germanic-inspired row (`NameFormRow.pools`). */
export const GERMANIC_POOLS = Object.freeze({
  tradeOf: GERMANIC_TRADE_OF,
  trades: GERMANIC_TRADES,
  fathers: Object.freeze([...LISTS.maleNames]),
  fatherGenitive: 0.5,
  originPrefixes: Object.freeze([...LISTS.settlementPrefixes]),
  originEndings: Object.freeze(['burg', 'heim', 'dorf', 'hausen', 'feld', 'hof', 'bach', 'thal', 'furt', 'brunn', 'berg', 'hain', 'holz', 'grund']),
  dwellings: GERMANIC_DWELLINGS,
  nicknames: GERMANIC_NICKNAMES,
  officeOf: GERMANIC_OFFICE_OF,
  houseParticle: 'von',
  seatPrefixes: Object.freeze([...LISTS.settlementPrefixes]),
  seatEndings: Object.freeze(['burg', 'stein', 'berg', 'eck', 'fels']),
  notFormed: GERMANIC_NOT_FORMED,
});
