/**
 * UsagePage.jsx - the developer page: one filter bar, nine tabs. Only the open tab is
 * mounted, so only its reports are read; the choice stands while one changes tabs.
 */
import { useCallback, useEffect, useState } from 'react';
import Segmented from '../../primitives/Segmented.jsx';
import { CARD, SP } from '../../theme.js';
import { UsageProvider } from './UsageData.jsx';
import UsageFilterBar from './UsageFilterBar.jsx';
import OverviewTab from './OverviewTab.jsx';
import ErrorAlert from './ErrorAlert.jsx';
import WrongTab from './WrongTab.jsx';
import PeopleTab from './PeopleTab.jsx';
import { ForgedTab, JobsTable, MoneyTab } from './OtherTabs.jsx';
import BalanceTab from './BalanceTab.jsx';
import SuggestionsTab from './SuggestionsTab.jsx';
import { firstChoice } from './usageMath.js';

const TABS = [
  { id: 'overview', label: 'Overview' }, { id: 'wrong', label: 'What’s wrong' }, { id: 'people', label: 'What people do' }, { id: 'forged', label: 'Forged' }, { id: 'balance', label: 'Balance' }, { id: 'suggestions', label: 'Suggestions' },
  { id: 'money', label: 'Money and AI' }, { id: 'server', label: 'Server' }, { id: 'accounts', label: 'Accounts and support' },
];

/** @param {{ accounts?: import('react').ReactNode, server?: import('react').ReactNode }} props the older panels of their two tabs */
export default function UsagePage({ accounts = null, server = null }) {
  const [choice, setChoice] = useState(firstChoice);
  const [stamp, setStamp] = useState(0);
  const [tab, setTab] = useState('overview');
  const [target, setTarget] = useState(/** @type {{ table: string }|null} */ (null));
  const change = useCallback((/** @type {Record<string, any>} */ part) => setChoice((c) => ({ ...c, ...part })), []);

  const open = (/** @type {string} */ next, /** @type {string} */ table) => { setTab(next); setTarget({ table }); };
  useEffect(() => {
    const table = target && document.getElementById(`usage-${target.table}`);
    const page = table?.closest('[data-testid]');
    if (!table || !page) return undefined;
    const bring = () => { table.scrollIntoView?.({ block: 'start' }); table.focus({ preventScroll: true }); };
    bring();
    // The tables above it grow as their rows come in, so it is brought into sight once more when the last one stands.
    const waiting = () => page.querySelector('[data-loading]');
    if (!waiting()) return undefined;
    const watch = new MutationObserver(() => { if (!waiting()) { watch.disconnect(); bring(); } });
    watch.observe(page, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [target]);

  return (
    <UsageProvider choice={choice} stamp={stamp}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.md, minWidth: 0, background: CARD, padding: SP.md }}>
        <UsageFilterBar choice={choice} onChange={change} onRefresh={() => setStamp((n) => n + 1)} />
        <ErrorAlert />
        <div style={{ overflowX: 'auto' }}>
          <Segmented size="sm" ariaLabel="Parts of the page" options={TABS} value={tab} onChange={setTab} />
        </div>
        <div data-testid={`usage-tab-${tab}`} style={{ minWidth: 0 }}>
          {tab === 'overview' && <OverviewTab onOpen={open} />}
          {tab === 'wrong' && <WrongTab />}
          {tab === 'people' && <PeopleTab />}
          {tab === 'forged' && <ForgedTab />}
          {tab === 'balance' && <BalanceTab />}
          {tab === 'suggestions' && <SuggestionsTab />}
          {tab === 'money' && <MoneyTab />}
          {tab === 'server' && <><JobsTable />{server}</>}
          {tab === 'accounts' && accounts}
        </div>
      </div>
    </UsageProvider>
  );
}
