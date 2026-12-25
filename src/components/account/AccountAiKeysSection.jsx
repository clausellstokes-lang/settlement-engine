/**
 * AccountAiKeysSection.jsx — the BYOK MANAGEMENT SURFACE (owner commission #29).
 *
 * One account section that lets a Surveyor member: pick a provider and paste their key
 * (prefix hint-warnings only); VERIFY it by a real test-call (never shown healthy until
 * a real ping succeeds); choose a model per task class from the key's own list-models ∩
 * the adapter set (each by the name a reader knows); see a persistent
 * key-health status with a last-verified stamp; set daily/weekly usage caps (tokens or
 * estimated-$) and a PAUSE switch; and open a lazy usage dashboard.
 *
 * The key plaintext exists in the browser only for the paste→save instant, travels to
 * the encrypted vault, and is never read back or logged. This whole tree rides the lazy
 * AccountPage chunk (zero first-paint bytes); the dashboard is a further lazy split.
 */
import { Suspense, lazy, useEffect, useState } from 'react';
import { useAccountSurveyorGate } from './useAccountSurveyorGate.js';
import { INK, BODY, MUTED, GOLD, RED, AMBER, CARD_ALT, SP, R, FS, sans, swatch } from '../theme.js';
import { BLOT_CLEAR, GHOST_LINE, LINE_FIELD } from './accountTheme.js';
import Button from '../primitives/Button.jsx';
import {
  keyPrefixHint, getByokStatus, setByokKey, clearByokKey, verifyByokKey, probeByokKey,
  probeTierLabel, probeTierSentence, getSurveyorSettings, setSurveyorSettings,
} from '../../lib/surveyorByok.js';
import { accountDate } from '../../lib/accountDates.js';
import { modelNameOf } from '../../config/pricing.js';
import { refusalClassSentence } from '../../lib/surveyorRefusal.js';
import useIsMobile from '../../hooks/useIsMobile.js';

const AiUsageDashboard = lazy(() => import('./AiUsageDashboard.jsx'));

const PROVIDER = 'anthropic';
const TASK_CLASSES = [
  { id: 'analysis', label: 'Ask the Surveyor' },
];

// What each press says when it fails, whatever the program said (NEW WORDS 13, row 942): they all print at the head of the section,
// far from the press, so each names what failed.
const NOT_DONE = Object.freeze({
  save: 'Your key was not saved. Try again.',
  remove: 'Your key was not removed. Try again.',
  verify: 'Your key was not verified. Try again.',
  probe: 'The check did not run. Try again.',
  caps: 'Your caps were not saved. Try again.',
  model: 'Your model was not saved. Try again.',
  pause: 'The Surveyor’s pause was not changed. Try again.',
});

/** Perceivable status chip for each health state. */
function healthMeta(health) {
  switch (health) {
    case 'healthy':       return { label: 'Verified', color: BODY, bg: 'transparent' };
    case 'out_of_credit': return { label: 'No balance left', color: AMBER, bg: 'transparent' };
    case 'invalid':       return { label: 'Invalid or expired', color: RED, bg: 'transparent' };
    case 'rate_limited':  return { label: 'Too many requests', color: AMBER, bg: 'transparent' };
    case 'down':          return { label: 'Provider unavailable', color: MUTED, bg: CARD_ALT };
    default:              return { label: 'Not verified', color: MUTED, bg: CARD_ALT };
  }
}

const inputStyle = { ...LINE_FIELD, width: '100%' };
// THE FLOORS (FIXES 1, row i-6; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): the quiet ink to the house's #6B5340, ink only.
const labelStyle = (_mobile) => ({ fontSize: FS['14'], color: swatch['#6B5340'], fontFamily: sans, marginBottom: 2 });
const fmtDate = (iso) => accountDate(iso) || '–';

export default function AccountAiKeysSection() {
  // Defense-in-depth: the BYOK surface is Surveyor-gated (owner ruling
  // 2026-07-19). AccountPage already hides the nav tab + section render for
  // non-entitled accounts; this guard makes the component itself refuse to
  // render if it is ever mounted directly, so the discriminator can't leak.
  const mobile = useIsMobile();
  const surveyorEntitled = useAccountSurveyorGate();
  const [statusRow, setStatusRow] = useState(null); // the anthropic byok status row, or null
  const [settings, setSettings] = useState(null);
  const [keyInput, setKeyInput] = useState('');
  const [busy, setBusy] = useState(null);           // 'save' | 'verify' | 'probe' | 'remove' | 'model' | 'caps' | 'pause'
  const [verify, setVerify] = useState(null);       // last verify result { ok, health, models?, message? }
  const [probe, setProbe] = useState(null);         // last probe result { ok, tier, message? }
  const [error, setError] = useState(null);
  const [showUsage, setShowUsage] = useState(false);
  const [caps, setCaps] = useState({ daily_token_cap: '', weekly_token_cap: '', daily_usd_cap: '', weekly_usd_cap: '' });
  const [capsSaved, setCapsSaved] = useState(false);
  // THE KEY AND THE CAPS, READ OR NOT (NEW WORDS 13, row 943): a page that did not load them looked as if nothing had ever been
  // set, and "Save caps" then wiped every limit. null = on their way: the presses wait.
  const [read, setRead] = useState(/** @type {'read'|'failed'|null} */ (null));

  const refreshStatus = async () => {
    const rows = await getByokStatus(PROVIDER);
    setStatusRow(rows.find((r) => r.provider === PROVIDER) || null);
  };
  const loadSettings = async () => {
    const s = await getSurveyorSettings();
    setSettings(s);
    if (s) {
      setCaps({
        daily_token_cap: s.daily_token_cap ?? '',
        weekly_token_cap: s.weekly_token_cap ?? '',
        daily_usd_cap: s.daily_usd_cap ?? '',
        weekly_usd_cap: s.weekly_usd_cap ?? '',
      });
    }
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await Promise.all([refreshStatus(), loadSettings()]);
        if (alive) setRead('read');
      } catch (e) {
        console.error('The provider key and the caps did not load:', e);
        if (alive) setRead('failed');
      }
    })();
    return () => { alive = false; };
  }, []);

  // Surveyor-gate the whole surface (after the hooks, so hook order is stable).
  if (!surveyorEntitled) return null;

  const hint = keyPrefixHint(PROVIDER, keyInput);
  const health = verify?.health || statusRow?.health || 'unverified';
  const hm = healthMeta(health);
  const models = verify?.models || [];
  const modelPrefs = settings?.model_prefs || {};
  // The measured tier reads from the PERSISTED row, so it survives a reload; the live
  // probe result only supplies the refusal message when a run could not finish.
  const tierLabel = probeTierLabel(statusRow?.probe_tier);
  const probeSentence = health === 'healthy'
    ? probeTierSentence(statusRow)
    : 'Verify this key first.';
  const probeMeta = statusRow?.probe_checked_at
    ? `Last checked ${fmtDate(statusRow.probe_checked_at)}${statusRow.probe_model ? `, with ${modelNameOf(statusRow.probe_model)}` : ''}.`
    : null;

  const run = async (name, fn) => {
    setBusy(name); setError(null); setCapsSaved(false);
    try { await fn(); }
    catch (e) { console.error(`AI provider and keys, ${name}:`, e); setError(NOT_DONE[name]); }
    finally { setBusy(null); }
  };

  // An act that was done stays done where only the reading after it fails.
  const rereadStatus = () => refreshStatus().catch((e) => { console.error('The key\u2019s status did not load again:', e); });

  const handleSaveAndVerify = () => run('save', async () => {
    await setByokKey(PROVIDER, keyInput.trim());
    setKeyInput('');
    const res = await verifyByokKey(PROVIDER);
    setVerify(res);
    await rereadStatus();
  });

  const handleVerify = () => run('verify', async () => {
    const res = await verifyByokKey(PROVIDER);
    setVerify(res);
    await rereadStatus();
  });

  // THE COMPETENCY PROBE (docs/DESIGN_AI_CAPABILITY_LADDER.md): the step after verify.
  // Kept as its own button rather than folded into save-and-verify, because it runs
  // three real requests on the user's own provider account: verifying is a courtesy the
  // surface owes them, spending their tokens is a thing they should choose.
  const handleProbe = () => run('probe', async () => {
    const res = await probeByokKey(PROVIDER);
    setProbe(res);
    await rereadStatus();
  });

  const handleRemove = () => run('remove', async () => {
    await clearByokKey(PROVIDER);
    setVerify(null);
    setProbe(null);
    await rereadStatus();
  });

  const handlePickModel = (task, modelId) => run('model', async () => {
    const next = await setSurveyorSettings({ model_prefs: { ...modelPrefs, [task]: modelId } });
    setSettings(next);
  });

  const handleSaveCaps = () => run('caps', async () => {
    const num = (v) => (v === '' || v == null ? 0 : Number(v));
    const next = await setSurveyorSettings({
      daily_token_cap: num(caps.daily_token_cap),
      weekly_token_cap: num(caps.weekly_token_cap),
      daily_usd_cap: num(caps.daily_usd_cap),
      weekly_usd_cap: num(caps.weekly_usd_cap),
    });
    setSettings(next);
    setCapsSaved(true);
    // What was saved stands; a reading after it that fails is not a save that failed.
    await loadSettings().catch((e) => { console.error('The caps did not load again:', e); });
  });

  const handleTogglePause = (paused) => run('pause', async () => {
    const next = await setSurveyorSettings({ paused });
    setSettings(next);
  });

  const paused = !!settings?.paused;

  return (
    // Inline card matching AccountSection's default tone. The heading is text content,
    // NOT a `title=` prop, so this new section does not grow the shrink-only native
    // title= census (tests/domain/guidanceRegistry.walker.test.js — never-raise ceiling).
    // ACCOUNT SHEET 1: on the paper as every section is (AccountSection.jsx): no box, no ground.
    <div className="acct-section">
      <h2 className="acct-section__title">AI provider and keys</h2>
      <div className="acct-section__body">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.lg }}>
        <p style={{ fontSize: FS['14'], color: BODY, margin: 0, lineHeight: 1.5 }}>
          Add your own provider key, and what you ask the Surveyor runs on your provider account. A narration does
          not use it. Your key is stored encrypted, read only on the server, and not shown again.
        </p>

        {read === 'failed' ? (
          <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>Your key and caps did not load. Reload the page.</div>
        ) : (<>
        {error && (
          <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>{error}</div>
        )}

        {/* ── Provider + key + verify ─────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          <div>
            <div style={labelStyle(mobile)}>Provider</div>
            {/* One provider, and it cannot be changed: plain words, not a list that is switched off (row 983). */}
            <div style={{ fontSize: FS['14'], color: INK }}>Anthropic (Claude)</div>
          </div>

          <div>
            <div id="ai-provider-key" style={labelStyle(mobile)}>{statusRow?.has_key ? 'New provider key' : 'Provider key'}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
              <input
                type="password" autoComplete="off" spellCheck={false}
                aria-labelledby="ai-provider-key"
                placeholder="sk-ant-…" value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                style={{ ...inputStyle, flex: '1 1 260px' }}
              />
              <Button variant="primary" size="md" disabled={read !== 'read' || !keyInput.trim() || busy === 'save'} onClick={handleSaveAndVerify}>
                {busy === 'save' ? 'Saving…' : 'Save and verify'}
              </Button>
            </div>
            {hint && <div style={{ fontSize: FS['14'], color: AMBER, marginTop: 4 }}>{hint}</div>}
          </div>
        </div>

        {/* ── Key-health status ───────────────────────────────────────────────── */}
        {statusRow?.has_key && (
          <div style={{ display: 'flex', alignItems: 'center', gap: SP.md, flexWrap: 'wrap', padding: `${SP.sm + 1}px 0` }}>
            <span style={{ padding: `2px ${SP.sm}px`, borderRadius: R.pill || R.md, fontSize: FS['14'], fontWeight: 700, color: hm.color, background: hm.bg, border: `1px solid ${health === 'healthy' ? 'transparent' : hm.color}` }}>{hm.label}</span>
            <span style={{ fontSize: FS['14'], color: MUTED }}>Last verified: {fmtDate(statusRow?.last_verified_at)}</span>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: SP.sm }}>
              <Button variant="ghost" size="sm" disabled={busy === 'verify'} onClick={handleVerify}>{busy === 'verify' ? 'Verifying…' : 'Verify'}</Button>
              <Button variant="ghost" size="sm" disabled={busy === 'remove'} onClick={handleRemove} style={{ color: RED }}>Remove</Button>
            </div>
            {verify && !verify.ok && verify.message && (
              <div style={{ flexBasis: '100%', fontSize: FS['14'], color: BODY }}>{refusalClassSentence(verify.refusalClass) || verify.message}</div>
            )}
          </div>
        )}

        {/* ── Measured model capability (the competency probe) ─────────────────── */}
        {statusRow?.has_key && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: SP.md, flexWrap: 'wrap' }}>
              <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>Model capability</div>
              {tierLabel && (
                <span style={{ padding: `2px ${SP.sm}px`, fontSize: FS['14'], fontWeight: 700, color: GOLD, border: `1px solid ${GOLD}` }}>{tierLabel}</span>
              )}
              <div style={{ marginLeft: 'auto' }}>
                <Button variant="ghost" size="sm" disabled={busy === 'probe' || health !== 'healthy'} onClick={handleProbe}>
                  {busy === 'probe' ? 'Checking…' : (tierLabel ? 'Check again' : 'Run the check')}
                </Button>
              </div>
            </div>
            <div style={{ fontSize: FS['14'], color: BODY, lineHeight: 1.5 }}>{probeSentence}</div>
            {probeMeta && <div style={{ fontSize: FS['14'], color: MUTED }}>{probeMeta}</div>}
            {probe && !probe.ok && probe.message && (
              <div style={{ fontSize: FS['14'], color: BODY }}>{refusalClassSentence(probe.refusalClass) || probe.message}</div>
            )}
            <div style={{ fontSize: FS['14'], color: MUTED, lineHeight: 1.5 }}>
              The check sends three sample requests through your key. It costs no credits; your provider
              charges for the three requests.
            </div>
          </div>
        )}

        {/* ── Per-task model choice (from the key's models ∩ adapter set) ──────── */}
        {models.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
            <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>Model per task</div>
            {TASK_CLASSES.map((t) => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
                <div style={{ width: 130, fontSize: FS['14'], color: BODY }}>{t.label}</div>
                <select
                  aria-label={`Model for ${t.label}`}
                  value={modelPrefs[t.id] || ''} disabled={busy === 'model'}
                  onChange={(e) => handlePickModel(t.id, e.target.value)}
                  style={{ ...inputStyle, maxWidth: 320 }}
                >
                  <option value="">Default</option>
                  {orderByName(models, (m) => modelNameOf(m.id)).map((m) => (
                    <option key={m.id} value={m.id}>{modelNameOf(m.id)}</option>
                  ))}
                </select>
              </div>
            ))}
            <div style={{ fontSize: FS['14'], color: MUTED }}>Your provider’s own terms say how long it keeps what it is sent.</div>
          </div>
        ) : statusRow?.has_key && (
          <div style={{ fontSize: FS['14'], color: MUTED }}>Press “Verify” to see the models you can choose.</div>
        )}

        {/* ── Usage governors: caps + pause ────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>Usage caps</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: SP.sm }}>
            {[
              ['daily_token_cap', 'Daily tokens'],
              ['weekly_token_cap', 'Weekly tokens'],
              ['daily_usd_cap', 'Daily cost estimate ($)'],
              ['weekly_usd_cap', 'Weekly cost estimate ($)'],
            ].map(([field, label]) => (
              <div key={field}>
                <div style={labelStyle(mobile)}>{label}</div>
                <input
                  type="number" min="0" inputMode="numeric"
                  aria-label={label}
                  placeholder="No cap"
                  value={caps[field]} onChange={(e) => setCaps((c) => ({ ...c, [field]: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
            <Button variant="secondary" size="md" disabled={read !== 'read' || busy === 'caps'} onClick={handleSaveCaps}>
              {busy === 'caps' ? 'Saving…' : 'Save caps'}
            </Button>
            {capsSaved && <span role="status" style={{ fontSize: FS['14'], color: BODY }}>Saved.</span>}
            <label htmlFor="ai-pause-toggle" style={{ display: 'inline-flex', alignItems: 'center', gap: SP.sm, cursor: 'pointer' }}>
              <input id="ai-pause-toggle" aria-label="Pause the Surveyor" type="checkbox" checked={paused} disabled={read !== 'read' || busy === 'pause'} onChange={(e) => handleTogglePause(e.target.checked)} style={{ accentColor: GOLD, width: 18, height: 18 }} />
              <span style={{ fontSize: FS['14'], color: paused ? RED : BODY, fontWeight: paused ? 700 : 400 }}>
                {paused ? 'The Surveyor is paused' : 'Pause the Surveyor'}
              </span>
            </label>
          </div>
          {/* THE FLOORS (FIXES 1, row i-6): the quiet ink to the house's #6B5340, ink only. */}
          <div style={{ fontSize: FS['14'], color: swatch['#6B5340'], lineHeight: 1.5 }}>
            Over a cap or paused, what you ask the Surveyor is refused before it runs, and nothing is charged. A
            narration is not stopped by either.
          </div>
        </div>

        {/* ── Usage meter (lazy) ──────────────────────────────────────────────── */}
        <div>
          <Button variant="ghost" size="sm" style={GHOST_LINE.sm} onClick={() => setShowUsage((v) => !v)}>
            {showUsage ? 'Hide usage' : 'Show usage'}
          </Button>
          {showUsage && (
            <div style={{ marginTop: SP.md }}>
              <Suspense fallback={<div style={{ fontSize: FS['14'], color: BODY }}>Loading usage…</div>}>
                <AiUsageDashboard provider={PROVIDER} />
              </Suspense>
            </div>
          )}
        </div>
        </>)}
      </div>
      </div>
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 29; at the end of the file, so no cited line moves
