/**
 * domain/editKit/kinds/hooks.js: THE HOOKS THAT BELONG TO NO CARD (QUILLS 1; rows 18 and 19 of the one table): a hook of the
 * Outlook, marked by its `hook`, and a hook of Defence, whose item is the line itself. A hook of an event, a tension or a quarrel
 * is a field of that card; an NPC's stands on the NPC's page.
 */

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const HOOK_KINDS = Object.freeze({
  outlookHook: { item: ['economicViability', 'plotHooks'], marked: (h) => h?.hook, heading: 'Plot Hooks', fields: [['hook', 'Hook']] },
  defenseHook: { item: ['economicState', 'safetyProfile', 'plotHooks'], marked: (h) => h, heading: 'Plot Hooks', fields: [['line', 'Hook']] },
});
