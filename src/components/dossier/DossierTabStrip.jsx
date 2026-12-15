import '../../styles/organicDevices.css';
import '../../styles/organicChrome.css';
import { Surface } from '../organic/Manuscript.jsx';
import { IndexTabs } from '../organic/Devices.jsx';

// THE INDEX OF TABS (LOOK CHROME 1, 2026-12-14: the owner's "new look please"). The group row and the tab row, drawn by
// the kit's device `IndexTabs` (organic/Devices.jsx) on a page of the kit, words alone, at a desk and on a phone alike.
// Presentational only: the visible groups, the selected group and tab, and the two handlers arrive via props, and the
// parent keeps every piece of state. The device gives what the old strips gave: two tablists named "Dossier sections"
// and "Dossier tabs", the ids sf-group-{id} and sf-tab-{id} (aria-controls sf-panel-{id}), a roving tabIndex, the arrow
// keys (wrapping), Home and End, and the selected tab brought into view in its row, which scrolls at a phone's width. A
// tab's `tone` ('crisis', 'launch') is drawn by the kit's own marks.
export default function DossierTabStrip({ visibleGroupEntries, selectedGroup, handleGroupClick, tabs, selectedTab, setActiveTab }) {
  const groups = visibleGroupEntries.map(([id, group]) => ({ id, label: group.label }));
  return (
    <Surface className="lk-page lk-chrome-index" data-look-page="">
      <IndexTabs groups={groups} active={selectedGroup} onGroup={handleGroupClick}
        tabs={tabs} activeTab={selectedTab} onTab={setActiveTab} />
    </Surface>
  );
}
