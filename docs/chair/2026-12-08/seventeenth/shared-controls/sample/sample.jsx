// SHARED CONTROLS: the sample page. NOT PRODUCT: it lives under docs/, is served by the dev server only
// (`npx vite --port 4190 --strictPort`, then /docs/chair/2026-12-08/seventeenth/shared-controls/sample/index.html),
// and mounts the product's own parts, unchanged, every part in every variant. `?proposal=1` lays the proposal's
// drawing (proposal.css, beside this file) over them; `?ground=painting` sets them on a painting.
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
import Toast from '../../../../../../src/components/primitives/Toast.jsx';
import FeatureErrorBoundary from '../../../../../../src/components/FeatureErrorBoundary.jsx';
import DialogClose from '../../../../../../src/components/primitives/DialogClose.jsx';
import EmptyState from '../../../../../../src/components/primitives/EmptyState.jsx';
import FounderBadge from '../../../../../../src/components/primitives/FounderBadge.jsx';
import { ConfirmDialog } from '../../../../../../src/components/primitives/Dialog.jsx';
import { Input, Select, Checkbox, Button as AuthButton, Alert } from '../../../../../../src/components/auth/authUI.jsx';
import { Loading } from '../../../../../../src/AppViews.jsx';
import { DOOR } from '../../../../../../src/lib/underDevelopment.js';

emitCssTokens();
const q = new URLSearchParams(location.search);
if (q.get('proposal') === '1') import('./proposal.css');
if (q.get('ground') === 'painting') document.documentElement.dataset.ground = 'painting';

class Safe extends Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() { return this.state.err ? <em data-failed="1">failed: {String(this.state.err.message).slice(0, 80)}</em> : this.props.children; }
}
const Spec = ({ part, v, children }) => (
  <div className="spec" data-part={part} data-variant={v}>
    <div className="spec-label">{part} {v}</div>
    <div className="spec-body"><Safe>{children}</Safe></div>
  </div>
);
const Thrower = () => { throw new Error('sample'); };
const BTN = ['primary', 'secondary', 'ghost', 'danger', 'ai', 'aiSolid', 'success', 'warning', 'info', 'gold', 'launch'];
const BADGE = ['neutral', 'muted', 'gold', 'success', 'warning', 'danger', 'info', 'ai'];
const ICON = ['default', 'primary', 'ghost', 'active', 'danger', 'inverse'];
const STATE = ['draft', 'canon', 'preplay', 'event_pending'];

function Sample() {
  const [seg, setSeg] = useState('a');
  const [tab, setTab] = useState('one');
  const [chk, setChk] = useState(true);
  const only = q.get('part');
  const S = (part, v, el) => (!only || only === part) && <Spec key={part + v} part={part} v={v}>{el}</Spec>;
  return (
    <main className="sample">
      {BTN.map((v) => S('Button', v, <Button variant={v}>Generate a town</Button>))}
      {['sm', 'lg'].map((s) => S('Button', 'primary-' + s, <Button variant="primary" size={s}>Generate a town</Button>))}
      {S('Button', 'secondary-disabled', <Button disabled>Generate a town</Button>)}
      {S('Button', 'primary-busy', <Button variant="primary" busy>Generate a town</Button>)}
      {S('Button', 'carries-launch-pill', <Button>Buy the dossier <AvailableAtLaunchPill /></Button>)}
      {ICON.map((t) => S('IconButton', t, <IconButton glyph="×" label="Close" tone={t} />))}
      {S('IconButton', 'pressed', <IconButton glyph="×" label="Close" pressed />)}
      {S('IconButton', 'disabled', <IconButton glyph="×" label="Close" disabled />)}
      {BADGE.map((t) => S('Badge', t, <Badge tone={t}>Founder</Badge>))}
      {S('Badge', 'md', <Badge tone="gold" size="md">Founder</Badge>)}
      {S('Pill', 'default', <Pill>Draft</Pill>)}
      {S('AvailableAtLaunchPill', 'alone', <AvailableAtLaunchPill />)}
      {S('UnderDevelopmentMark', 'light', <UnderDevelopmentMark doors={[DOOR.REALM]} />)}
      {S('UnderDevelopmentMark', 'dark', <div style={{ background: '#1d1a14', padding: 8 }}><UnderDevelopmentMark doors={[DOOR.REALM]} ground="dark" /></div>)}
      {S('RefusalNotice', 'dailyCap', <RefusalNotice refusal={{ reason: 'dailyCap' }} />)}
      {S('RefusalNotice', 'tier', <RefusalNotice refusal={{ reason: 'tier' }} actions={<Button size="sm">Sign in</Button>} />)}
      {S('Segmented', 'md', <Segmented ariaLabel="Size" value={seg} onChange={setSeg} options={[{ id: 'a', label: 'Village' }, { id: 'b', label: 'Town' }, { id: 'c', label: 'City' }]} />)}
      {S('Segmented', 'sm', <Segmented size="sm" ariaLabel="Size" value={seg} onChange={setSeg} options={[{ id: 'a', label: 'Village' }, { id: 'b', label: 'Town' }]} />)}
      {S('PageHeader', 'lg', <PageHeader eyebrow="The library" title="Your settlements" subtitle="Every town you have made." actions={<Button variant="primary">New town</Button>} />)}
      {S('MobileTabStrip', 'three', <MobileTabStrip ariaLabel="Sections" value={tab} onChange={setTab} tabs={[{ id: 'one', label: 'Overview' }, { id: 'two', label: 'People' }, { id: 'three', label: 'Trade' }]} />)}
      {S('Disclosure', 'closed', <Disclosure title="Advanced settings" count={3} hint="Optional">Body</Disclosure>)}
      {S('InfoPill', 'default', <InfoPill text="What the figure counts." />)}
      {S('HelpPopover', 'tier', <HelpPopover topic="tier" />)}
      {STATE.map((k) => S('StateBadge', k, <StateBadge kind={k} />))}
      {S('Toast', 'info', <div style={{ position: 'relative', height: 70 }}><Toast toast={{ kind: 'info', text: 'Saved.' }} /></div>)}
      {S('Toast', 'error', <div style={{ position: 'relative', height: 70 }}><Toast toast={{ kind: 'error', text: 'Could not save.' }} /></div>)}
      {S('FeatureErrorBoundary', 'caught', <FeatureErrorBoundary name="Sample"><Thrower /></FeatureErrorBoundary>)}
      {S('Loading', 'default', <Loading />)}
      {S('DialogClose', 'ghost', <DialogClose onClose={() => {}} subject="the dialog" />)}
      {S('EmptyState', 'default', <EmptyState heading="Nothing here yet" body="Your towns will be listed here." action={<Button variant="primary">New town</Button>} />)}
      {S('FounderBadge', 'md', <FounderBadge force />)}
      {S('authUI.Input', 'text', <Input label="Email" value="" onChange={() => {}} placeholder="you@example.com" />)}
      {S('authUI.Select', 'default', <Select ariaLabel="Role" value="a" onChange={() => {}}><option value="a">Reader</option></Select>)}
      {S('authUI.Checkbox', 'checked', <Checkbox checked={chk} onChange={() => setChk(!chk)} label="Keep me signed in" />)}
      {S('authUI.Button', 'primary', <AuthButton onClick={() => {}}>Sign in</AuthButton>)}
      {S('authUI.Alert', 'error', <Alert type="error">The password is wrong.</Alert>)}
      {q.get('dialog') === '1' && S('Dialog', 'confirm', <ConfirmDialog open title="Delete this town?" body="It cannot be brought back." confirmLabel="Delete" onConfirm={() => {}} onCancel={() => {}} tone="danger" />)}
    </main>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<Sample />);
