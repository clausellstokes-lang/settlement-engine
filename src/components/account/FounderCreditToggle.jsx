/**
 * FounderCreditToggle.jsx — the founder's opt-in switch for the public credits
 * roll (170). Visible ONLY to founder accounts; toggles
 * profiles.founder_credit_listed via the founder-gated set_founder_credit_listed
 * RPC. What appears in the roll is the account's PUBLIC gallery name
 * (external_name), the same name every gallery surface already shows.
 *
 * DORMANT-SAFE: if the column/RPC is absent (migration undeployed), the toggle
 * hides itself rather than spewing errors — feature-detected on the profile read.
 * A CHANGE THAT IS NOT SAVED IS SAID (NEW WORDS 13, row 921): the two words keep the choice that stands, and a line says that the
 * new one was not kept. Self-contained (reads the store's isFounder selector + calls
 * supabase directly), so it drops into AccountProfileSection without prop glue and
 * rides the lazy AccountPage chunk.
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import { useStore } from '../../store/index.js';
import { SP, swatch } from '../theme.js';
import { FS } from './accountTheme.js';
import { SettingRow } from './OnOff.jsx';

export default function FounderCreditToggle() {
  const isFounder = useStore((s) => s.isFounder?.() ?? false);
  const [listed, setListed] = useState(null); // null = unknown, bool = known
  const [available, setAvailable] = useState(true); // false ⇒ column/RPC undeployed
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isFounder) return undefined;
    let alive = true;
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { if (alive) setAvailable(false); return; }
        const { data, error } = await supabase
          .from('profiles').select('founder_credit_listed').eq('id', user.id).maybeSingle();
        if (!alive) return;
        if (error) { setAvailable(false); return; } // column undeployed → hide
        setListed(data?.founder_credit_listed === true);
      } catch {
        if (alive) setAvailable(false);
      }
    })();
    return () => { alive = false; };
  }, [isFounder]);

  const onChange = useCallback(async (next) => {
    setSaving(true);
    setFailed(false);
    try {
      const { error } = await supabase.rpc('set_founder_credit_listed', { p_listed: next });
      if (error) throw error;
      setListed(next);
    } catch (e) {
      console.error('The Founders\u2019 credits choice was not saved:', e);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }, []);

  if (!isFounder || !available || listed === null) return null;

  return (
    <SettingRow title="Show your public name as a founder" on={listed} disabled={saving} onChange={onChange}
      desc="It stands in the credits on the About page and on your chair in the Founders’ Hall.">
      {failed && (
        <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, marginTop: SP.xs }}>
          Your choice was not saved. Try again.
        </div>
      )}
    </SettingRow>
  );
}
