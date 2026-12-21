/**
 * HelpPopover.jsx — inline Compendium help (W-GUIDE-1 disposition: RE-SKINNED +
 * ABSORBED).
 *
 * Drop a `<HelpPopover topic="trade-route" />` next to any config label and the
 * user gets a "?" mark; pressed, it unfolds the relevant Compendium note and a
 * link to the Compendium IN THE PAGE'S OWN FLOW, right after the mark (POP-UPS 4,
 * N4; the owner's order of 2026-12-20: the sign-in is the one pop-up the site
 * keeps). No layer (nothing placed over the page) and no box (no fill, no edge,
 * no shadow, no arrow): while open the host is `display: contents`, so the mark
 * and the note are items of the label's own row, which the sheet lets wrap
 * (src/styles/helpInPlace.css); the note takes a row of its own under the label.
 * Pressed again, or Escape on the mark or inside the note, it folds and the
 * writing mark is on the "?"; a press elsewhere, or Escape in another field,
 * does nothing: it is not a layer. Closed, the mark is drawn as it always was.
 *
 * The hint text and its Compendium anchor live in the guidance registry
 * (whispers `config_*` with glossaryRefs) and the copy registry
 * (en.js guidance.compendium.*), so they cannot drift from the reference.
 *
 * Self-gates on flag('compendiumInlineHelp'); measurement rides the existing
 * HELP_POPOVER_OPENED event (§7 — no new event names).
 */

import { useEffect, useRef, useState } from 'react';
import { FS, INK, BODY, GOLD_DEEP, sans } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { flag } from '../../lib/flags.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
import { whisperById } from '../../domain/display/guidanceRegistry.js';
import { t } from '../../copy/index.js';
import '../../styles/helpInPlace.css';

/** topic → the registry whisper id + the camelCase copy stem. */
function topicKeys(topic) {
  const id = `config_${String(topic).replace(/-/g, '_')}`;
  const camel = String(topic).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  return { id, camel };
}

// `name` (optional): the words the mark is spoken by after "Help: " (a field passes the label it prints); without it
// the mark is spoken by its Compendium title, as before (the chair's ruling (ii), 2026-12-08: the spoken name only).
export default function HelpPopover({ topic, label = 'Help', name }) {
  const enabled = flag('compendiumInlineHelp');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const markRef = useRef(null);

  // Escape folds the note when pressed on the mark or inside the note, the writing mark on the "?"; pressed inside
  // another field it does nothing, and a press elsewhere folds nothing (not a layer; as the section heads' "?").
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      const at = e.target;
      if (at instanceof Element && at !== document.body && !ref.current?.contains(at)) return;
      setOpen(false);
      markRef.current?.focus?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!enabled) return null;

  const { id, camel } = topicKeys(topic);
  const registered = whisperById(id);
  const title = registered ? t(`guidance.compendium.${camel}.title`) : null;
  const body = registered ? t(`guidance.compendium.${camel}.body`) : null;
  const anchor = registered?.glossaryRef || null;

  const handleToggle = () => {
    if (!open && registered) {
      Funnel.track(EVENTS.HELP_POPOVER_OPENED, { topic });
    }
    setOpen(o => !o);
  };

  return (
    <span ref={ref} data-help-open={open ? '' : undefined} style={open ? { display: 'contents' } : { position: 'relative', display: 'inline-block' }}>
      <Button
        ref={markRef}
        variant="ghost"
        size="sm"
        onClick={handleToggle}
        aria-label={`${label}: ${name || title || topic}`}
        aria-expanded={open}
        style={{ minWidth: 0, padding: '0 6px', fontWeight: 800, color: GOLD_DEEP }}
      >
        ?
      </Button>
      {open && (
        <div
          role="tooltip"
          className="sf-help-note"
          style={{ color: BODY, fontSize: FS.xs, lineHeight: 1.55, fontFamily: sans }}
        >
          {/* No title: a note does not say its field's name again (STRICT C, row N2). */}
          <div style={{ color: INK }}>
            {registered ? body : <>More about <b>{name || topic}</b> in the Compendium.</>}
          </div>
          <a
            href={registered && anchor ? `/compendium#${anchor}` : '/compendium'}
            style={{
              display: 'inline-block', marginTop: 8,
              color: GOLD_DEEP, fontSize: FS.xxs, fontWeight: 700,
              textDecoration: 'underline',
            }}
          >
            Go to the Compendium
          </a>
        </div>
      )}
    </span>
  );
}
