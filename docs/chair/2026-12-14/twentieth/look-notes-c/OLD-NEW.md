# LOOK NOTES C 1: the notes' own tab, old and new (T-32 point 3)

The pictures are the new tab alone (T-32 point 3 (c)), taken on this lane's own tree at `fd5912a1d`. Before each shot the
script waited for the faces and asserted that Lora and Nunito, the faces `src/index.css` names, were loaded. Each picture
was looked at before it was pushed.

| Picture | What it shows |
| --- | --- |
| `pictures/1-dm-notes-written-1440.png` | The maker's saved page at 1,440: the head "DM Notes", two lines of a person's notes on the field's feint rules, "Save notes" at the page's foot. No box round the field. |
| `pictures/2-campaign-context-1440.png` | The same page, the AI Notes tab: the head "Campaign Context" in slate, the placeholder on slate rules, the disclosure beneath the field in slate, "Save notes" at the foot. |
| `pictures/3-dm-notes-unsaved-draft-1280.png` | A draft on Create, not yet saved, at 1,280: the DM notes and, at the foot, "Notes are kept when the settlement is saved." with no save. The bar above and the row beneath are Create's and not this tab's. |
| `pictures/4-dm-notes-phone-390.png` | The saved page at a phone's 390: the written notes wrap on the rules; the save at the foot. |

## WHAT THE OLD ONE DID THAT THE NEW ONE DOES NOT

From a reading of the old markup and the new one, and one mounted walk of each (the tab's own guard
`tests/components/notesTabLook.test.jsx`, whose three saving cases ran green on both).

| What the old tab did | The new tab |
| --- | --- |
| Drew a lucide `Save` icon in the save button. | No icon (no icon that is not a logo). The words are the same. |
| Drew the save as a filled primary button. | The kit's main verb, no box. The same three states ("Save notes", "Saving..." inert, "Saved"). |
| Framed each section in a bordered box on its own ground, and the field in a second bordered box on `#fffbf5`. | No box. Each section is a block under its head; the field is the kit's feint field on the page's paper. |
| Set each head in small capitals by its sheet ("DM NOTES"). | The head at the kit's head size, in the words as written ("DM Notes"). |
| Named each field by an `aria-label`. | Names each field by its head (`aria-labelledby`), the same name. |

No function is lost: every edit, the save, its three states, the in-flight edit kept, the error's line with the words kept,
and the unsaved line stand and do what they did.

FOUND WHILE LOOKING, NOT CHANGED: a focused field draws its focus outline with corners of 3 px. The outline is the
sample's own rule (1 px, offset 2 px); the corner comes from the site's global `:focus-visible` rule in `src/index.css`,
which gives every focused control on the site `border-radius: 3px`. The mock, drawn without that sheet, has a square
outline. A NAMED DIFFERENCE FROM THE MOCK, RULED by the chair (T-43 point 4 (d)): the site's mark of focus, not a box of
the page; it stands and is not changed.
