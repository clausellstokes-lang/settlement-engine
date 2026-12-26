# STATE: the signature beside words the maker typed (lane own-mark, 2026-12-26)

## The shape of point 4, and why

- An entry of `dossier_edits`: `typed: true`, absent where it is not so. Named in ENTRY_KEYS, read by `readEdit` alone, sent by the editing page's Save.
- A person's lines, and the role of one who was added: `dmNotes.typed`, `{ <person's id>: { <the line's place on the card>: <code> } }`. The code (11 signs, the
  one the count of suggestions makes) is of the words the line had before its first typing, so that they are known again when they are put back.
- A rumour: `typed: ['words', 'truth']` (those of the two that were) on the maker's choice, beside the words, in `dmNotes.rumours`.
- Why the maker's notes (`dmNotes`): every reader's road drops them whole today, on the client and on the server, the whole share and the import among
  them (the rumours' ruling of 2026-12-21). A key on the person's card would have to be cut on each road by itself, and one forgotten road would tell it.
  It is part of the record, so undo, redo, versions and a copy of one's own carry it with no line of theirs changed. It is kept by the person's id, so no
  new name moves it. At a new forging of the people it goes with whoever is kept, under the id they have then, and with nobody else.
- The door (domain/townEdit/door.js) lays it and takes it off: a line that another choice or its own re-dealing moved is typed no more.
- Read beside these: a prose field of the record's edit ledger (`_userEdits`: an institution's own description would stand there; no page writes one today), and
  things made in the Compendium.
- THE ONE FUNCTION: `typedParts(saved, shown)` in src/domain/editKit/typedByMaker.js, by address, each with its fields.
- `wordsCompared`, `namesOf` and `suggestionCode` moved letter for letter to src/domain/editKit/wordsCompared.js; src/lib/suggestionTally.js hands them on.
