# OSR rung 46 -> 47: notes (RENAME-TAIL 2, point 124c)

Act 1 daee9f00d, act 2 e72bc7aae. The review and its builder are beside this file.

## The four banked rows of `type on eventLog`: which `type` each one reads

The chair asked at 23:10 UTC on 2026-11-29. ODQ §346.1 called these reads "a polymorphic mis-binding": reads of the INNER
Event's `type` that the scanner binds to `eventLog`.

- The lines come from the scan artifact (act 2, step 1).
- Each row was READ (PLAUSIBLE) and PLANTED (CONFIRMED). The plant was a flat RENAME_SETTLEMENT row and a nested applyEvent
  row (`{ event: { type: 'CHANGE_RULING_POWER' } }`), each with an empty `narrativeSummary`, passed through the three readers.

| row | read | flat row gives | nested row gives | verdict |
|---|---|---|---|---|
| `components/settlement/NarrativeArchivePanel.jsx:99` | `hit.type` (after `hit.event?.type`) | "RENAME SETTLEMENT", from the top-level `type` | "CHANGE RULING POWER", from `hit.event?.type`, a different read | TOP-LEVEL: explained by the declared writers |
| `domain/dossier/chronicleFeed.js:61` | `raw.type` | "RENAME_SETTLEMENT", top-level | falls through (no top-level `type`) | TOP-LEVEL: explained |
| `domain/dossier/chronicleFeed.js:61` | `inner.type` (`inner = raw.event \|\| raw`) | not reached (`raw.type` answers first) | "CHANGE_RULING_POWER", the INNER Event | INNER EVENT: still the mis-binding, banked only because the instrument tags by identity |
| `domain/events/mutate.js:205` | `event.type` (`event = entry.event \|\| entry`) | "RENAME_SETTLEMENT", top-level (the flat shape its docblock names: DESTROY_SETTLEMENT) | "CHANGE_RULING_POWER", the INNER Event | POLYMORPHIC: top-level on flat rows (explained), the inner Event on nested ones (the mis-binding) |
| `domain/townRename.js:312` (new) | `(e).type` | top-level | none: an applyEvent row has no top-level `type` | TOP-LEVEL: explained |

## A false sentence in the declaration's `why` (for a later instrument seat; NOT re-minted, by the chair's word)

The `why` says the key is "The kind of a FLAT canon chronicle row", then "Read by townRename.js :: renameTownInEventLog
(every rename record keeps its words), chronicleFeed.js, mutate.js and NarrativeArchivePanel.jsx."

That is FALSE of two of the five reads:
- `chronicleFeed.js`'s `inner.type` reads the INNER Event's type on every entry it reaches;
- `mutate.js`'s `event.type` reads it on every nested entry.

No declared writer writes those. The inner Event's `type` comes from whoever authors the event (the composers,
`userRouteCharter.js`, the queued-event drain).

## The writer set of a TOP-LEVEL `type` on eventLog entries (CONFIRMED by grep, 22:4x)

- `store/settlementRenameHelpers.js`:
  - `renameSettlementImpl` writes `type: 'RENAME_SETTLEMENT'`;
  - `recordCanonFlavorEntryImpl` writes `type,`.
- `store/settlementSlice.js :: destroySavedSettlement` writes `type: 'DESTROY_SETTLEMENT'`, spread into the row.
- These NEST it, at `event.type` or `sourceEvent.type`, and none at top level: applyEvent's logEntry, `drainQueuedEvents`,
  `prepareCanonEvent`, and `region/graph.js :: appendRegionalEvent`.
- The instrument takes ONE `writer` per identity and refuses a repeat. So the entry names `settlementRenameHelpers.js`, and
  its `why` lists the whole set.
