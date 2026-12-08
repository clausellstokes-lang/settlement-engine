// SHARED CONTROLS, part 3: the STATE BOARD. NOT PRODUCT: under docs/, served by the dev server only
// (`npx vite --port 4190 --strictPort`, then /docs/chair/2026-12-08/seventeenth/shared-controls/sample/board.html?set=buttons).
// It mounts the product's own parts, unchanged, one row a face, one column a state, each row once on the paper and once
// on a painting. `?proposal=1` lays proposal.css over the SAME elements (the proposal is a drawing only: every act,
// name and focus order is the product's). Hover, focus and pressed are forced by tools/shoot.mjs through the browser's
// own state forcing; chosen, disabled and busy are the parts' own props.
import { Component, useState } from 'react';
import ReactDOM from 'react-dom/client';
import '../../../../../../src/index.css';
import '../../../../../../src/styles/a11y.css';
import '../../../../../../src/styles/organic.css';
import '../../../../../../src/styles/organicVars.css';
import { emitCssTokens } from '../../../../../../src/design/tokens.js';
import Button from '../../../../../../src/components/primitives/Button.jsx';
import IconButton from '../../../../../../src/components/primitives/IconButton.jsx';
import Badge from '../../../../../../src/components/primitives/Badge.jsx';
import Pill from '../../../../../../src/components/primitives/Pill.jsx';
import AvailableAtLaunchPill from '../../../../../../src/components/primitives/AvailableAtLaunchPill.jsx';
import UnderDevelopmentMark from '../../../../../../src/components/UnderDevelopmentMark.jsx';
import RefusalNotice from '../../../../../../src/components/primitives/RefusalNotice.jsx';
import Segmented from '../../../../../../src/components/primitives/Segmented.jsx';
import PageHeader from '../../../../../../src/components/primitives/PageHeader.jsx';
import MobileTabStrip from '../../../../../../src/components/primitives/MobileTabStrip.jsx';
import Disclosure from '../../../../../../src/components/primitives/Disclosure.jsx';
import InfoPill from '../../../../../../src/components/primitives/InfoPill.jsx';
import HelpPopover from '../../../../../../src/components/compendium/HelpPopover.jsx';
import StateBadge from '../../../../../../src/components/primitives/StateBadge.jsx';
import FeatureErrorBoundary from '../../../../../../src/components/FeatureErrorBoundary.jsx';
import DialogClose from '../../../../../../src/components/primitives/DialogClose.jsx';
import EmptyState from '../../../../../../src/components/primitives/EmptyState.jsx';
import FounderBadge from '../../../../../../src/components/primitives/FounderBadge.jsx';
import { Input, Select, Checkbox, Button as AuthButton, Alert } from '../../../../../../src/components/auth/authUI.jsx';
import { Loading } from '../../../../../../src/AppViews.jsx';
import { DOOR } from '../../../../../../src/lib/underDevelopment.js';

emitCssTokens();
const q = new URLSearchParams(location.search);
const PROPOSED = q.get('proposal') === '1';
if (PROPOSED) { import('./proposal.css'); document.documentElement.classList.add('P'); }

class Safe extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() { return this.state.err ? <em>failed: {String(this.state.err.message).slice(0, 60)}</em> : this.props.children; }
}
const STATES = ['rest', 'hover', 'focus', 'pressed', 'chosen', 'disabled', 'busy'];
const FORCED = { hover: 'hover', focus: 'focus', pressed: 'active' };
const Thrower = () => { throw new Error('sample'); };
const noop = () => {};

// each row: [part, face, label, (state) => element | null, kind]; a null cell is a state the part does not have
const B = (variant, size) => (st) => <Button variant={variant} size={size} disabled={st === 'disabled'} busy={st === 'busy'} aria-pressed={st === 'chosen' ? true : undefined}>Generate a town</Button>;
const SETS = {
  buttons: [
    ['Button', 'primary', 'main action (gold)', (st) => (st === 'chosen' ? null : B('primary')(st))],
    ['Button', 'secondary', 'second action (plain)', B('secondary')],
    ['Button', 'ghost', 'quiet action', B('ghost')],
    ['Button', 'danger', 'danger', (st) => (st === 'chosen' ? null : B('danger')(st))],
    ['Button', 'primary-sm', 'main action, small', (st) => (st === 'chosen' ? null : B('primary', 'sm')(st))],
    ['Button', 'launch', 'launch skin (decided, left alone)', (st) => (['chosen', 'busy'].includes(st) ? null : <Button disabled={st === 'disabled'}>Buy the dossier <AvailableAtLaunchPill /></Button>)],
    ['IconButton', 'default', 'icon button', (st) => (st === 'busy' ? null : <IconButton glyph="×" label="Close" pressed={st === 'chosen'} disabled={st === 'disabled'} />)],
    ['DialogClose', 'ghost', 'dialog close', (st) => (['rest', 'hover', 'focus', 'pressed'].includes(st) ? <DialogClose onClose={noop} subject="the dialog" /> : null)],
  ],
  chosen: [
    ['Button', 'gold-by-state', 'a filter, chosen in gold today', (st) => (['busy', 'disabled'].includes(st) ? null : <span style={{ display: 'inline-flex', gap: 6 }}><Button variant={st === 'chosen' ? 'gold' : 'secondary'} aria-pressed={st === 'chosen'}>Canon</Button></span>)],
    ['Segmented', 'md', 'segmented choice', (st) => (['busy', 'disabled', 'chosen'].includes(st) ? null : <SegmentedDemo />)],
    ['Segmented', 'sm', 'segmented, small', (st) => (['busy', 'disabled', 'chosen'].includes(st) ? null : <SegmentedDemo size="sm" />)],
    ['MobileTabStrip', 'three', 'tabs (phone)', (st) => (['busy', 'disabled', 'chosen'].includes(st) ? null : <TabsDemo />)],
    ['Disclosure', 'closed', 'disclosure', (st) => (['busy', 'disabled', 'chosen'].includes(st) ? null : <Disclosure title="Advanced settings" count={3} hint="Optional">Body</Disclosure>)],
  ],
  marks: [
    ['HelpPopover', 'help', 'help mark "?" (Create)', (st) => (['rest', 'hover', 'focus', 'pressed'].includes(st) ? <HelpPopover topic="tier" /> : null)],
    ['InfoPill', 'help', 'help mark "?" (Create, library, Gallery)', (st) => (['rest', 'hover', 'focus', 'pressed'].includes(st) ? <InfoPill text="What the figure counts." /> : null)],
    ['AvailableAtLaunchPill', 'alone', '"Available at launch"', (st) => (st === 'rest' ? <AvailableAtLaunchPill /> : null)],
    ['Badge', 'neutral', 'badge', (st) => (st === 'rest' ? <Badge tone="neutral">Founder</Badge> : null)],
    ['Badge', 'gold', 'badge, gold', (st) => (st === 'rest' ? <Badge tone="gold">Founder</Badge> : null)],
    ['Badge', 'danger', 'badge, danger', (st) => (st === 'rest' ? <Badge tone="danger">Refused</Badge> : null)],
    ['StateBadge', 'draft', 'state badge', (st) => (st === 'rest' ? <StateBadge kind="draft" /> : st === 'hover' ? <StateBadge kind="canon" /> : st === 'focus' ? <StateBadge kind="event_pending" /> : null)],
    ['FounderBadge', 'md', 'founder badge', (st) => (st === 'rest' ? <FounderBadge force /> : null)],
    ['Pill', 'default', 'pill', (st) => (st === 'rest' ? <Pill>Draft</Pill> : null)],
  ],
  fields: [
    ['AuthButton', 'primary', 'sign-in button', (st) => (['chosen', 'busy'].includes(st) ? null : <AuthButton onClick={noop} disabled={st === 'disabled'}>Sign in</AuthButton>)],
    ['Input', 'text', 'field', (st) => (['rest', 'hover', 'focus', 'disabled'].includes(st) ? <Input label="Email" value="" onChange={noop} placeholder="you@example.com" disabled={st === 'disabled'} /> : null)],
    ['Select', 'default', 'select', (st) => (['rest', 'hover', 'focus', 'disabled'].includes(st) ? <Select ariaLabel="Role" value="a" onChange={noop} disabled={st === 'disabled'}><option value="a">Reader</option></Select> : null)],
    ['Checkbox', 'box', 'checkbox', (st) => (['rest', 'hover', 'focus', 'chosen', 'disabled'].includes(st) ? <Checkbox checked={st === 'chosen'} onChange={noop} label="Keep me signed in" disabled={st === 'disabled'} /> : null)],
    ['Alert', 'error', 'sign-in notice', (st) => (st === 'rest' ? <Alert type="error">The password is wrong.</Alert> : null)],
  ],
  frames: [
    ['PageHeader', 'lg', 'page header and kicker', (st) => (st === 'rest' ? <PageHeader eyebrow="The library" title="Your settlements" subtitle="Every town you have made." /> : null)],
    ['RefusalNotice', 'tier', 'refusal notice', (st) => (st === 'rest' ? <RefusalNotice refusal={{ reason: 'tier' }} /> : st === 'hover' ? <RefusalNotice refusal={{ reason: 'dailyCap' }} /> : null)],
    ['ErrorBox', 'caught', 'error box', (st) => (st === 'rest' ? <FeatureErrorBoundary name="Sample"><Thrower /></FeatureErrorBoundary> : null)],
    ['Loading', 'default', 'loading mark', (st) => (st === 'busy' ? <Loading /> : null)],
    ['EmptyState', 'default', 'empty state', (st) => (st === 'rest' ? <EmptyState heading="Nothing here yet" body="Your towns will be listed here." /> : null)],
    ['UnderDevelopmentMark', 'light', '"Under development" (decided, left)', (st) => (st === 'rest' ? <UnderDevelopmentMark doors={[DOOR.REALM]} /> : null)],
  ],
};
function SegmentedDemo({ size }) { const [v, setV] = useState('a'); return <Segmented size={size} ariaLabel="Size" value={v} onChange={setV} options={[{ id: 'a', label: 'Village' }, { id: 'b', label: 'Town' }, { id: 'c', label: 'City' }]} />; }
function TabsDemo() { const [v, setV] = useState('one'); return <MobileTabStrip ariaLabel="Sections" value={v} onChange={setV} tabs={[{ id: 'one', label: 'Overview' }, { id: 'two', label: 'People' }, { id: 'three', label: 'Trade' }]} />; }

const css = `
body { margin: 0; background: var(--sem-page-bg); font-family: system-ui, sans-serif; }
.board { padding: 16px; }
.board h1 { font: 700 18px system-ui; margin: 0 0 8px; color: #1B1408; }
.ground { padding: 10px 12px; margin: 0 0 12px; }
.ground--painting { background: url(/backgrounds/about.jpg) center/cover; }
.ground-name { font: 700 12px ui-monospace, monospace; color: #1B1408; background: #FBF5E6; display: inline-block; padding: 1px 6px; margin-bottom: 6px; }
.row { display: grid; grid-template-columns: 150px repeat(7, minmax(0, 1fr)); gap: 6px; align-items: center; margin: 0 0 6px; }
.row-name { font: 600 12px ui-monospace, monospace; color: #1B1408; background: #FBF5E6; padding: 2px 4px; }
.cell { min-height: 44px; display: flex; flex-direction: column; gap: 2px; align-items: flex-start; justify-content: center; overflow: visible; padding: 4px; }
.cell-state { font: 11px ui-monospace, monospace; color: #6B5340; background: #FBF5E6; padding: 0 3px; }
.head { font: 700 11px ui-monospace, monospace; color: #1B1408; background: #FBF5E6; padding: 2px 4px; }
@media (max-width: 600px) {
  .row { grid-template-columns: 1fr 1fr; }
  .row-name { grid-column: 1 / -1; }
  .head { display: none; }
}`;

function Board() {
  const set = q.get('set') || 'buttons';
  const rows = SETS[set];
  return (
    <main className="board">
      <style>{css}</style>
      <h1>{PROPOSED ? 'PROPOSED' : 'TODAY'}: {set}</h1>
      {['paper', 'painting'].map((g) => (
        <section key={g} className={`ground ground--${g}`}>
          <div className="ground-name">on the {g}</div>
          <div className="row"><span /> {STATES.map((s) => <span key={s} className="head">{s}</span>)}</div>
          {rows.map(([part, face, label, make]) => (
            <div key={part + face} className="row">
              <span className="row-name">{label}</span>
              {STATES.map((st) => {
                const el = make(st);
                return (
                  <div key={st} className="cell" data-part={part} data-face={face} data-state={st} data-force={el ? FORCED[st] : undefined}>
                    {el ? <><span className="cell-state">{st}</span><Safe>{el}</Safe></> : null}
                  </div>
                );
              })}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<Board />);
if (PROPOSED) {
  // THE TYPE FLOOR, laid over: every text run of a part under 14 px is set at 14 (the launch skin's words excepted:
  // decided). The sizes are the owner's to sign; this shows the floor, it builds no size.
  const floor = () => document.querySelectorAll('.cell > :not(.cell-state) *, .cell > :not(.cell-state)').forEach((el) => {
    if (el.closest('[data-skin=launch]') || el.closest('[data-part=UnderDevelopmentMark]')) return;
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) < 14) el.style.setProperty('font-size', '14px', 'important');
  });
  setTimeout(floor, 400); setTimeout(floor, 1200);
}
