/**
 * AdminExamplesPanel.jsx: "EXAMPLES", ONE BUTTON FOR THE STAFF (SAMPLE WORDS I, 2026-12-25). The press puts the site's examples in the Gallery as settlements
 * of the account that presses, or lays today's records over those an earlier press made (lib/samplesInGallery.js). One line for each example says where it
 * stands: in the Gallery, or why not. The first that fails ends the press; one that another account has put there, or whose address it holds, is passed by.
 * The server's own rule is the gate (migration 270); this panel is drawn for the staff roles alone (AdminPanel.jsx).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { SAMPLE_NAMES } from '../../data/samples/names.js';
import { useStore } from '../../store/index.js';
import Button from '../primitives/Button.jsx';
import { BODY, FS, INK, SP, sans } from '../theme.js';

/** The press's own module, with the saves and the sharing it calls: fetched when the panel is drawn. */
const thePress = () => import('../../lib/samplesInGallery.js');

/** What a failed step leaves, in words. @type {Record<import('../../lib/samplesInGallery.js').Step, string>} */
const FAILED = {
  record: 'its record did not load. Press again.',
  save: 'it was not saved. Press again.',
  listing: 'it is saved, but not shared yet. Press again.',
  share: 'it is saved, but not shared yet. Press again.',
  copy: 'its page in the Gallery is not up to date yet. Press again.',
  address: 'it is shared, but not at its own address yet. Press again.',
};
const THERE = 'in the Gallery';
const NOT_THERE = 'not in the Gallery yet';
const UNKNOWN = 'the Gallery did not answer. Reload the page.';
const UNDER_WAY = 'being put in the Gallery';
const ELSEWHERE = 'another account holds its address'; // true of one it has put there and of one it only holds the address of

export default function AdminExamplesPanel() {
  const owner = useStore((s) => s.auth?.user?.id);
  const [said, setSaid] = useState(/** @type {Record<string, string>} */ ({}));
  const [busy, setBusy] = useState(false);
  const open = useRef(true);
  const say = useCallback((/** @type {Record<string, string>} */ lines) => { if (open.current) setSaid((was) => ({ ...was, ...lines })); }, []);

  useEffect(() => {
    open.current = true;
    thePress().then((m) => m.examplesInGallery()).catch(() => null).then((there) => say(Object.fromEntries(SAMPLE_NAMES.map(({ slug }) => [slug, !there ? UNKNOWN : there.has(slug) ? THERE : NOT_THERE]))));
    return () => { open.current = false; };
  }, [say]);

  const put = async () => {
    if (busy || !owner) return;
    setBusy(true);
    let last = null;
    const { putExampleInGallery } = await thePress().catch(() => ({ putExampleInGallery: async () => /** @type {const} */ ({ ok: false, step: 'record' }) }));
    for (const { slug } of SAMPLE_NAMES) {
      say({ [slug]: UNDER_WAY });
      const answer = await putExampleInGallery(slug, String(owner));
      if (answer.id) last = answer.id;
      say({ [slug]: answer.ok ? THERE : answer.elsewhere ? ELSEWHERE : FAILED[answer.step] });
      if (!answer.ok && !answer.elsewhere) break;
    }
    // the Library holds them now: its own read, as after every fresh save
    if (last) import('../../store/freshSaveListRead.js').then(({ readListAfterFreshSave }) => readListAfterFreshSave(last)).catch(() => {});
    if (open.current) setBusy(false);
  };

  return (
    <div style={{ fontFamily: sans, fontSize: FS['14'], color: BODY }}>
      <Button variant="secondary" size="sm" onClick={put} disabled={busy || !owner} busy={busy}>Put the examples in the Gallery</Button>
      <ul role="status" style={{ listStyle: 'none', margin: `${SP.md}px 0 0`, padding: 0, display: 'flex', flexDirection: 'column', gap: SP.xs }}>
        {SAMPLE_NAMES.map(({ slug, name }) => (said[slug] ? <li key={slug}><strong style={{ color: INK }}>{name}:</strong> {said[slug]}</li> : null))}
      </ul>
    </div>
  );
}
