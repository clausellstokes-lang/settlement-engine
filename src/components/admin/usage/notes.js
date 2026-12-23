/** notes.js - the sentences beneath the tables: what is counted, and from when. */
export const BY_VISITS = 'Counting by visits began with the version that brought this page. Before this version most visits carried no ID.';
/** Under the tables of combinations, suggestions and picks. */
export const NO_DEVICE = 'These tables know the kind of account, not the device or the version.';
/** @param {{ from: string, to: string }} choice */
export const span = (choice) => `From ${choice.from} to ${choice.to}, days in UTC.`;
