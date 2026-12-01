// which fields the DM's card editor declares, per card (the tip's own table): is a person's TITLE editable?
const { FIELD_DECLARATIONS } = await import('/home/user/w-tip/src/domain/edit/fieldDeclarations.js');
for (const [card, rows] of Object.entries(FIELD_DECLARATIONS)) console.log(card.padEnd(14), rows.map((r) => `${r.field}${r.outputKey ? ` -> ${r.outputKey}` : ''}`).join(' | '));
const titled = Object.values(FIELD_DECLARATIONS).flat().filter((r) => /title/i.test(`${r.field} ${r.outputKey || ''}`));
console.log('fields that write a title:', titled.length ? titled.map((r) => `${r.card}.${r.field}`).join(', ') : 'NONE');
