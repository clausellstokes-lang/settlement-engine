# READER 124d, FIFTH SEAT: NOTES (every hour from `date -u`; CONFIRMED = executed here; PLAUSIBLE = read)

## §1 THE CENSUS OF THE COPY-ONLY FIELDS (item (1)), taken from the code, not from the builder's table

**Where the shape is defined.** `src/domain/aiOutputSchema.js` (the AI OUTPUT SCHEMA) has no narrative surface: `SCHEMA_SURFACES` is
`customContent`, `construct`, `interpret`, `autonomy`. The narrative's output is shaped ONLY by each refinement pass's instruction
("Return JSON: …") and normalised by that pass's own `apply` (`supabase/functions/generate-narrative/prompts.ts :: REFINEMENT_PASSES`,
14 passes), by `index.ts` (`aiClone.thesis = thesis`; `wrapEntityRefsInProse(aiClone)`; the daily life as `done.dailyLife`), by
`overlayPriorRefinedProse` (progression: the prior copy's synthesized arrays copied wholesale, `{ ...x }`), and on the client by
`generators/aiLayer.js :: runTemplateNarrative` (the template) and `lib/ai.js :: scrubClerkRegister` (every delivered string). PLAUSIBLE
(read whole: the 14 applies, the overlay, the template, the wrapper).

**Copy-only** = a path the born record never holds. CONFIRMED: none of `thesis`, `identityMarkers`, `frictionPoints`, `connectionsMap`,
`dmCompass`, `narrativeNotes`, `tabNotes`, `dailyLife` is a key of any of 180 born records (every tenth town of C and V,
`results/copyonly-born.json`).

| copy-only path (as the copy stores it) | writer | what the writer asks for | class |
|---|---|---|---|
| `connectionsMap[].from`, `.to` | server `connectionsMap.apply` (normalised from `from/source/a/subject`, `to/target/b/object`) | "`<name>`", "ONLY use names that appear in the provided NPCs / factions / institutions lists" | NAME REFERENCE (one name) |
| `connectionsMap[].via` | the same (`via/through/mediator`) | "`<name or empty>`" | NAME REFERENCE (one name or empty) |
| `connectionsMap[].nature` | the same | "a short phrase naming the relationship" | prose |
| `frictionPoints[].who` | server `frictionPoints.apply` | "`<named party or parties>`"; "Each item MUST name specific parties" | NAME REFERENCE, **one OR SEVERAL names by the instruction's own words** |
| `frictionPoints[].what` | the same | "one sentence … grievance" | prose |
| `thesis` | `index.ts` (and the template) | the thesis call | prose (id tokens) |
| `identityMarkers[]` | server `identityMarkers.apply` (and the template) | "ONE concrete sensory or physical detail" | prose |
| `dmCompass.hooks[]`, `.redFlags[]`, `.twist` | server `dmCompass.apply` (and the template) | one sentence each | prose |
| `narrativeNotes.{economics, services, power, defense, npcs, history, resources, viability, plot_hooks}` | server `tabNotes.apply` (and the template, which adds `overview`, and the same object as `tabNotes`) | "1-2 sentences" | prose (id tokens) |
| `dailyLife` (inside the copy) | the template only | prose paragraphs | prose |
| `frictionPoints[]`, `connectionsMap[]`, `identityMarkers[]` as plain STRINGS | the template ("`X` reflects the settlement's public pressures.") | sentences | prose |
| `aiDailyLife.{dawn, morning, midday, evening, night}` (beside the copy) | `index.ts` daily-life phase | prose | prose |
| `aiData.chronicle[]` (earlier copies), `pinnedNpcs`, the stamps | client | history / ids | never opened by a rename (as on the line) |

Record leaves the passes refine in place (not copy-only; the record's cascade owns the person's homes among them): `arrivalScene`,
`pressureSentence`, `settlementReason`, `history.historicalCharacter`, `prominentRelationship.phrasing`, `coherenceNotes[]`,
`stress[].summary / .crisisHook`, `powerStructure.factions[].desc`, `powerStructure.conflicts[].issue / .stakes`,
`powerStructure.recentConflict`, `history.founding.{reason, initialChallenge, overcoming, stressNote, foundedBy}` (`foundedBy` is a
founder KIND, `narrative/foundingRowAdmits.js`, not a person), `history.historicalEvents[].description`,
`history.currentTensions[].description`, `institutions[].desc`, `npcs[].goal.short`, `npcs[].secret.what`, `economicViability.summary`,
`economicState.safetyProfile.{guardEffectivenessDesc, safetyDesc, economicDragDesc, crimeTypes[].desc}`.

**Readers of the references** (what a DM sees): `components/new/tabs/DMCompassTab.jsx` prints `{p.who}`, `{e.from}`, `{e.via}`, `{e.to}`;
`pdf/sections/AIAppendix.jsx` prints `who` UPPERCASED (it also tolerates `parties[]`, `source/target/a/b`, `note`, which no writer of
today's code produces: every server version since 2026-04-24 normalises to `{from, to, via, nature}` and `{who, what}`; PLAUSIBLE, by
`git log -S` over `generate-narrative/`); `components/ChroniclePanel.jsx` prints `${who} - ${what}`.

**THE CLOSED LIST IS COMPLETE AS A LIST OF FIELDS** (`factionRename.js :: PERSON_COPY_NAME_REFERENCES` = the four paths above; no other
copy-only field is a name reference). **ITS RULE IS NARROWER THAN ITS FIELDS:** `who` is, by the server's own instruction, "<named
party or parties>", and the addendum's rule moves only a leaf that IS the old name, so every `who` that names the person beside another
party stays under the old name (§2).

**HOW THE LIST IS KEPT COMPLETE: NOTHING BUT A COMMENT.** No test reads `PERSON_COPY_NAME_REFERENCES` (grep over `tests/`: 0 files);
the server bar carries its own copy of the four paths (`NAME_REFERENCE`); no test walks `REFINEMENT_PASSES`' outputs against the list. A
fifth reference field added to a pass would be walked as prose, its exact-name leaves frozen under the old name (the K12-S14 class),
and nothing would go red. (Executed as plant P-SCHEMA in §7.)
