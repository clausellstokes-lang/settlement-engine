/**
 * accountDates.js: ONE FORM FOR EVERY DATE THE ACCOUNT PRINTS (NEW WORDS 13, row 978): "1 Dec 2026, 12:00", and "1 Dec 2026" where
 * the hour says nothing. The page wrote a date four ways, and 12/1/2026 is December to one reader and January to another. The
 * locale is named, so no reader's own setting changes it; the hour is the reader's own.
 * @param {string|number|null|undefined} value
 * @param {{ time?: boolean }} [form]
 * @returns {string} '' for a date that cannot be read
 */
export function accountDate(value, { time = true } = {}) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', ...(time ? { timeStyle: /** @type {const} */ ('short') } : {}) }).format(date);
}
