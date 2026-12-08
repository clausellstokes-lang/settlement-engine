/**
 * DmScreen.jsx — V-18 THE DM SCREEN (the table's desktop face).
 *
 * One at-the-table view that gathers the DM's tools: the Chronicler's Letter, the
 * dossier summary, the Session Ledger (R-1), and the Auspice (V-16) — with a
 * PLAYER-SAFE second face. The DM|Player toggle flips the whole screen: the
 * player face shows only the player-safe dossier (secrets stripped via the domain
 * audience gate, which reuses toPublicSafe and FAILS CLOSED), and hides every
 * DM-only tool (the ledger and the auspice).
 *
 * SLOTS (fold pass 2, mounts applied): the Letter panel (V-B,
 * ChroniclersLetterPanel) is on the composite base, so this screen MOUNTS it
 * directly. It null-guards its `campaign` prop — the Letter renders null with no
 * active campaign — so the screen stands even with nothing open. The Letter shows
 * on both faces through the shared Wizard News audience projection: DM truth stays
 * on the DM face while covert and explicitly DM-only beats cannot cross to the
 * player face. The ledger and auspice remain DM-only.
 */
import { useState } from 'react';
import { useStore } from '../../store/index.js';
import { toScreenView } from '../../domain/display/dmScreen.js';
import { sans, serif_, FS, SP, INK, BODY, MUTED, GOLD_DEEP } from '../theme.js';
import Page from '../primitives/Page.jsx';
import PageHeader from '../primitives/PageHeader.jsx';
import Card from '../primitives/Card.jsx';
import Segmented from '../primitives/Segmented.jsx';
import Badge from '../primitives/Badge.jsx';
import TableLedgerPanel from '../tableLedger/TableLedgerPanel.jsx';
import AuspicePanel from '../auspice/AuspicePanel.jsx';
import TemperamentPicker from '../temperament/TemperamentPicker.jsx';
import ChroniclersLetterPanel from '../map/ChroniclersLetterPanel.jsx';
import { formatCount } from '../../domain/formatNumber.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { navigate } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import { proseFontSize } from '../../design/proseScale.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';

// THE EMPTY TABLE'S SENTENCE, KEPT WHOLE (site defects B, the sixteenth chair's ruling on
// P28's walker red): the sentence is one literal, so tests/lint/presumedThings.walker.test.js
// reads it as it always did, and it is split around the words that become the link, the
// house's pattern for one string with an element inside it (components/edit/FreeField.jsx,
// `t('edit.field.uncovered').split('{chars}')`). The link's words are the sentence's own.
const EMPTY_LINE = 'Open a settlement from your library to set the table: its dossier, its ledger, and its auspices will gather here.';
// THE DOOR (lib/underDevelopment.js; the seventeenth chair's ruling T-35): while the Realm is
// closed the auspices cannot gather, so the line does not name them. Opened, the line above.
const EMPTY_LINE_REALM_CLOSED = 'Open a settlement from your library to set the table: its dossier and its ledger will gather here.';
const LIBRARY_WORDS = 'your library';
// THE PAGE'S SUBTITLE (the seventeenth chair's ruling T-40): it names the letter, which the
// Realm's door withholds; while the Realm is closed it does not. Opened, the first line.
const SUBTITLE = 'Your letter, your dossier, and the two faces of the table.';
const SUBTITLE_REALM_CLOSED = 'Your dossier and the two faces of the table.';

const AUDIENCE_OPTIONS = [
  { id: 'dm', label: 'DM view' },
  { id: 'player', label: 'Player view' },
];

/** The compact dossier summary — rendered from the AUDIENCE-projected settlement,
 * so the player face can only ever show player-safe fields. */
function DossierSummary({ view, audience }) {
  const mobile = useIsMobile();
  const name = view.name || 'This settlement';
  const tier = view.tier || '';
  const population = view.population;
  const institutions = Array.isArray(view.institutions) ? view.institutions.length : 0;
  const npcs = Array.isArray(view.npcs) ? view.npcs.length : 0;
  return (
    <Card title="Dossier" kicker={audience === 'player' ? 'What the table sees' : 'At a glance'}
      actions={audience === 'player' ? <Badge tone="info" size="sm">Player-safe</Badge> : null}>
      <div style={{ fontFamily: serif_, fontSize: FS.xl, color: INK, marginBottom: SP.xs }}>{name}</div>
      <div style={{ display: 'flex', gap: SP.md, flexWrap: 'wrap', fontFamily: sans, fontSize: FS.sm, color: BODY }}>
        {tier && <span><strong style={{ color: GOLD_DEEP }}>{tier}</strong></span>}
        {population != null && <span>{formatCount(population)} souls</span>}
        <span>{institutions} institutions</span>
        <span>{npcs} named folk</span>
      </div>
      {audience === 'player' && (
        <p style={{ fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), color: MUTED, margin: `${SP.sm}px 0 0` }}>
          Secrets, DM notes, and covert marks are hidden on this face. Show it to your table.
        </p>
      )}
    </Card>
  );
}

export default function DmScreen() {
  const settlement = useStore((s) => s.settlement);
  const campaigns = useStore((s) => s.campaigns);
  const activeCampaignId = useStore((s) => s.activeCampaignId);
  const [audience, setAudience] = useState('dm');

  const activeCampaign = (campaigns || []).find((c) => c.id === activeCampaignId) || null;
  const view = toScreenView(settlement, audience);
  const isDm = audience === 'dm';
  // THE DOOR: the letter's frame, the Auspice and the temper picker fill only from a living
  // campaign, which only the Realm makes; while it is closed they are withheld (census rows
  // D10, D11, D12), the grid closes over them, and no door is drawn inside this page.
  const realmOpen = !doorClosed(DOOR.REALM);
  const [EMPTY_BEFORE, EMPTY_AFTER] = (realmOpen ? EMPTY_LINE : EMPTY_LINE_REALM_CLOSED).split(LIBRARY_WORDS);

  return (
    <Page>
      <PageHeader
        eyebrow="At the table"
        title="The DM Screen"
        subtitle={realmOpen ? SUBTITLE : SUBTITLE_REALM_CLOSED}
        actions={<Segmented options={AUDIENCE_OPTIONS} value={audience} onChange={setAudience} ariaLabel="Screen audience" />}
      />

      {!settlement && (
        <Card title="Open a settlement" kicker="Nothing on the table yet">
          {/* ONE LINK (site defects B, P28, 2026-12-06): the card named the library and gave
              no way there. "your library" is the link, no word added, in the paragraph's own
              ink and underlined; a plain click navigates in place. */}
          <p style={{ fontFamily: sans, fontSize: FS.sm, color: MUTED, margin: 0 }}>
            {EMPTY_BEFORE}
            <a
              href={viewToPath('settlements')}
              onClick={(e) => {
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate('settlements');
              }}
              style={{ color: 'inherit', textDecoration: 'underline' }}
            >
              {LIBRARY_WORDS}
            </a>
            {EMPTY_AFTER}
          </p>
        </Card>
      )}

      {settlement && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: SP.lg, alignItems: 'start' }}>
          <DossierSummary view={view} audience={audience} />

          {/* Letter slot — V-B's Chronicler's Letter (fold-pass-2 mount). Shown on
              both faces through its audience projection; renders null with no active
              campaign. The panel carries its own header, so the Card supplies only
              the frame + kicker (no dup title). */}
          {realmOpen && (
            <Card kicker="Session prep">
              <ChroniclersLetterPanel campaign={activeCampaign} audience={audience} />
            </Card>
          )}

          {/* DM-only tools. The player face never renders these. */}
          {isDm && realmOpen && <AuspicePanel campaign={activeCampaign} />}
          {isDm && <TableLedgerPanel />}
          {isDm && realmOpen && <TemperamentPicker />}
        </div>
      )}
    </Page>
  );
}
