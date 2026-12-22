/**
 * domain/display/plainLetters.js: A NAME WITH ACCENTS AND ITS PLAIN LETTERS COMPARE AS ONE (migration 258 holds the same table).
 *
 * WHAT IS GUARANTEED: a marked letter of the Latin alphabet (`marked`) stands beside the plain letter it is read as (`plain`), its case
 * kept, one sign for one, so a name found in the folded words is found at the same place of the words as they stand. A letter that has no
 * single plain one (\u00df, \u00e6, \u0153, \u00fe) stays as it is. The table is every letter that is one plain letter and its marks, and the
 * named ones whose stroke is no mark: \u00d0 \u00f0 \u0110 \u0111 \u00d8 \u00f8 \u0141 \u0142 \u0126 \u0127 \u0166 \u0167 \u0131.
 *
 * Pure: no imports. @enforced-by tests/domain/plainLetters.test.js
 */
export const PLAIN_LETTERS = Object.freeze({
  marked: 'ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝàáâãäåçèéêëìíîïðñòóôõöøùúûüýÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĴĵĶķĹĺĻļĽľŁłŃńŅņŇňŌōŎŏŐőŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžƠơƯưǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǞǟǠǡǦǧǨǩǪǫǬǭǰǴǵǸǹǺǻȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȞȟȦȧȨȩȪȫȬȭȮȯȰȱȲȳḀḁḂḃḄḅḆḇḈḉḊḋḌḍḎḏḐḑḒḓḔḕḖḗḘḙḚḛḜḝḞḟḠḡḢḣḤḥḦḧḨḩḪḫḬḭḮḯḰḱḲḳḴḵḶḷḸḹḺḻḼḽḾḿṀṁṂṃṄṅṆṇṈṉṊṋṌṍṎṏṐṑṒṓṔṕṖṗṘṙṚṛṜṝṞṟṠṡṢṣṤṥṦṧṨṩṪṫṬṭṮṯṰṱṲṳṴṵṶṷṸṹṺṻṼṽṾṿẀẁẂẃẄẅẆẇẈẉẊẋẌẍẎẏẐẑẒẓẔẕẖẗẘẙẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹÅ',
  plain: 'AAAAAACEEEEIIIIDNOOOOOOUUUUYaaaaaaceeeeiiiidnoooooouuuuyyAaAaAaCcCcCcCcDdDdEeEeEeEeEeGgGgGgGgHhHhIiIiIiIiIiJjKkLlLlLlLlNnNnNnOoOoOoRrRrRrSsSsSsSsTtTtTtUuUuUuUuUuUuWwYyYZzZzZzOoUuAaIiOoUuUuUuUuUuAaAaGgKkOoOojGgNnAaAaAaEeEeIiIiOoOoRrRrUuUuSsTtHhAaEeOoOoOoOoYyAaBbBbBbCcDdDdDdDdDdEeEeEeEeEeFfGgHhHhHhHhHhIiIiKkKkKkLlLlLlLlMmMmMmNnNnNnNnOoOoOoOoPpPpRrRrRrRrSsSsSsSsSsTtTtTtTtUuUuUuUuUuVvVvWwWwWwWwWwXxXxYyZzZzZzhtwyAaAaAaAaAaAaAaAaAaAaAaAaEeEeEeEeEeEeEeEeIiIiOoOoOoOoOoOoOoOoOoOoOoOoUuUuUuUuUuUuUuYyYyYyYyA',
});

const PLAIN = new Map([...PLAIN_LETTERS.marked].map((c, i) => [c, PLAIN_LETTERS.plain[i]]));

/** Words whose letters carry their marks as signs of their own, each letter and its marks as one sign; other words as they stand. @param {string} text */
export const oneLetter = (text) => (/[\u0300-\u036f]/.test(text) ? text.normalize('NFC') : text);

/** Words with each marked letter plain, sign for sign: the length does not change (words with marks of their own: `oneLetter` first). @param {string} text */
export const plainLetters = (text) => {
  if (!/[\u0080-\uffff]/.test(text)) return text;
  let out = '';
  for (const c of text) out += PLAIN.get(c) ?? c;
  return out;
};
