/**
 * townPages/powersPageOpen.js: WHETHER THE RENAMES' PAGE IS OPEN. The renames' page is closed until its Save is cured (the
 * chair's ruling of 2026-12-21 on a second reader's findings). The quill on the Power tab is the one way into that page, and it
 * is not drawn while this is false. The page and its own cases stand untouched. Setting this true reopens the quill and nothing
 * else has to change. It is CODE: no environment variable, global, query parameter or stored flag opens it; a test opens it only
 * by a module double of this file. A leaf: it imports nothing.
 */
export const POWERS_PAGE_OPEN = false;
