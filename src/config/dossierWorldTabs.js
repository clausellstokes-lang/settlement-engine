/**
 * config/dossierWorldTabs.js: THE SWITCHES of a settlement's War and Faith tabs (CURES LOOK 2, unit (29); the owner's word of
 * about 03:03 UTC on 2026-12-16: "I actually want you to hide the war and faith tabs as they are not ready yet").
 *
 * While a switch is false its tab is not registered on a settlement's page (`src/components/OutputContainer.jsx`), so no tab,
 * no Jump to line, no search hit and no link reaches it; a link naming it falls back as an unknown tab does. Their files, their
 * data and the engine are unchanged. It is a constant of the code, not a flag of the flag registry, so that no address and no
 * stored setting can turn it on. Turning a switch true brings that tab back exactly as it stood.
 */
export const WAR_TAB_SHOWN = false;
export const FAITH_TAB_SHOWN = false;
