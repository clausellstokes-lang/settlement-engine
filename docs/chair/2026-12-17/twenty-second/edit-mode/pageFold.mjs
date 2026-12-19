// Prints the page's own letter folding as the two arguments of an SQL translate() for 225 (EDIT MODE 14, THE CHRONICLE WIDENED):
// a regular expression with the `i` flag and no `u` flag compares each code unit by its Canonicalize (ECMA-262): its upper case
// where that is ONE code unit, kept where a letter past ASCII would fold into ASCII. Folding both sides by this one map, the
// server matches exactly as the page's matcher does (veilWithheld.js :: namesAnyOf), whatever letter rules the database has.
const from = [];
const to = [];
for (let u = 0; u < 0x10000; u += 1) {
  if (u >= 0xd800 && u <= 0xdfff) continue;
  const c = String.fromCharCode(u);
  const up = c.toUpperCase();
  if (up.length !== 1 || up === c) continue;
  if (u >= 128 && up.charCodeAt(0) < 128) continue;
  from.push(c);
  to.push(up);
}
const q = (s) => `'${s.replace(/'/g, "''")}'`;
process.stdout.write(`${q(from.join(''))}, ${q(to.join(''))}`);
