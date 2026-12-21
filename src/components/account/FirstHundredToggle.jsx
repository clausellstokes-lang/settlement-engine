/**
 * FirstHundredToggle.jsx: a First Hundred holder's switch to be shown on /first-hundred (migration 230; HUNDRED 1, the
 * owner's order of 2026-12-21). Visible ONLY to an account that holds a place (the server's first_hundred_roll says so,
 * worked out on each read); toggles profiles.first_hundred_shown through the holder-gated set_first_hundred_shown RPC.
 * What appears on the page is the account's PUBLIC name and image, the same the Gallery shows for a maker. Off until the
 * holder turns it on.
 *
 * DORMANT-SAFE, the FounderCreditToggle form: if the read, the column or the RPC is absent (migration undeployed), the
 * switch hides itself rather than spewing errors. Self-contained (calls supabase directly), so it drops into
 * AccountProfileSection beside FounderCreditToggle without prop glue and rides the lazy AccountPage chunk.
 *
 * THE WINDOW (HUNDRED 2; lib/launchGate.js firstHundredShown): once it is over the roll is not read; the switch is drawn
 * only for an account whose choice is on, so a person who is shown can always turn it off, and once off it is gone.
 */
import { useCallback, useEffect, useId, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import { firstHundredShown } from '../../lib/launchGate.js';
import { MUTED, SECOND, SP, FS, sans } from '../theme.js';

export default function FirstHundredToggle() {
  const [shown, setShown] = useState(null); // null = unknown or not a holder, bool = known
  const [available, setAvailable] = useState(true); // false => read/column/RPC undeployed, or not a holder
  const [saving, setSaving] = useState(false);
  const cbId = useId();

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { if (alive) setAvailable(false); return; }
        const open = firstHundredShown();
        if (open) {
          const roll = await supabase.rpc('first_hundred_roll');
          if (!alive) return;
          if (roll.error || roll.data?.holder !== true) { setAvailable(false); return; } // undeployed, or holds no place -> hide
        }
        const { data, error } = await supabase
          .from('profiles').select('first_hundred_shown').eq('id', user.id).maybeSingle();
        if (!alive) return;
        if (error) { setAvailable(false); return; } // column undeployed -> hide
        if (!open && data?.first_hundred_shown !== true) { setAvailable(false); return; } // window over, choice off -> hide
        setShown(data?.first_hundred_shown === true);
      } catch {
        if (alive) setAvailable(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const onChange = useCallback(async (next) => {
    setSaving(true);
    try {
      const { error } = await supabase.rpc('set_first_hundred_shown', { p_shown: next });
      if (error) { setAvailable(false); return; } // RPC undeployed -> hide gracefully
      setShown(next);
      if (!next && !firstHundredShown()) setAvailable(false); // window over: once off it is gone
    } catch {
      setAvailable(false);
    } finally {
      setSaving(false);
    }
  }, []);

  if (!available || shown === null) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label htmlFor={cbId} style={{ display: 'flex', alignItems: 'center', gap: SP.sm, fontSize: FS['14'], color: SECOND, fontWeight: 700, fontFamily: sans }}>
        <input id={cbId} type="checkbox" checked={shown} disabled={saving}
          aria-label="Show my name and image on the First Hundred"
          onChange={(e) => onChange(e.target.checked)} />
        Show my name and image on the First Hundred
      </label>
      <span style={{ fontSize: FS['14'], color: MUTED, fontFamily: sans, paddingLeft: 24 }}>
        Your public name and image appear on the First Hundred page.
      </span>
    </div>
  );
}
