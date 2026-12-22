/**
 * editKit/calledBy.js: THE NAME A PRESSED QUILL SAID (QUILLS 1): "Edit {name}". The editing page of a part whose fields hold no name is
 * headed by it, so the page says whose words it holds. No storage: one name held between the press and the page. A leaf.
 */
/** @type {{ address: string, name: string } | null} */
let noted = null;

/** @param {string} address @param {string} name */
export function noteCalled(address, name) { noted = { address, name }; }

/** The name its quill said, for a card or an item; a single text keeps the heading of its own. @param {string} address @returns {string|null} */
export const calledAt = (address) => (noted?.address === address && /^(card|item):/.test(address) && noted.name.trim() ? noted.name : null);
