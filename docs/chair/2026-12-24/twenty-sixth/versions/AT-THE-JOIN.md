# AT THE JOIN

TABLES' lane (to `c3a65156dd`) and CHRONICLE's (to `7cce37e874`) are merged into this one, their conflicts resolved. What is left for the chair's hand is what this seat may not write.

## 1. `AT-THE-JOIN.patch` (files under `tests/security/`, and what cannot go without them)

`git apply --index docs/chair/2026-12-24/twenty-sixth/versions/AT-THE-JOIN.patch`; tried on this tree, every file it touches green.

- `tests/security/hideGoesFirstRoads.pglite.test.jsx` and `tests/security/showingKeepsToItsOwn.pglite.test.jsx`: the cases of a restore press the page's new road and the server's own
  function. Until the patch is laid they are red, for they press an action of the store that is gone. Each holds what it held; the one about a last write after the record now holds that no
  write follows it, and the one about a settlement that moved meanwhile that it is read once more and stays as closed.
- The comparison of two snapshots goes: `src/components/settlement/VersionDiffView.jsx`, its rules in `src/styles/organicEditStack.css`, the `heading` of
  `src/components/primitives/RegenerationDeltaCard.jsx`, its row in `tests/security/editTabsOverview.test.jsx`, its section in `tests/components/lookPanelsEditStack.test.jsx`. No page opens it
  any more.
- `tests/components/versionDiffView.test.jsx` goes with it; what holds its promises now:
  - which things differ between two states, by plain names, and nothing where nothing differs: tests/domain/changeLog/compareReadings.test.js, tests/store/changeLogWriter.test.jsx;
  - the reader knows which version is before them: tests/components/versionPreview.test.jsx;
  - a version that holds nothing is refused, never half drawn: tests/domain/versions/layVersion.test.js.

## 2. `AT-THE-JOIN-PACKETS.patch` (`docs/implementation/PACKET_MANIFEST.json`)

Five landed rows get their `retiredBy`. It is a part of its own, because the commit hook checks the whole manifest and stops at a row that was red before all three lanes (EM-P0,
`src/generators/power/conflicts.js`). The chair's to rule on first.
