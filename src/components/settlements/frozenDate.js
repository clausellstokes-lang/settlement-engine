/**
 * The day a frozen settlement or campaign is deleted, as the Library prints it: "21 March 2027". '' when the row carries
 * no date a clock can read, so a caller drops the clause and never prints "Invalid Date".
 * @param {string|number|null|undefined} value  the row's own retention date
 * @returns {string}
 */
export function frozenUntil(value) {
  const day = new Date(value ?? NaN);
  return Number.isNaN(day.getTime())
    ? ''
    : day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
