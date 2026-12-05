import { Surface } from '../../Manuscript.jsx';

/**
 * samples/look/LookPrimitives.jsx — the look samples' own apparatus (the LOOK SAMPLES seat, 2026-12-05): the sample sheet,
 * its notes for the owner, side-by-side forms, and the sample's page (which carries the `data-look-page` marks the capture
 * script counts by). The devices themselves were promoted to components/organic/Devices.jsx (foundation F1) and are
 * re-exported here so the compositions import one surface. Sample code: nothing live imports it
 * (tests/design/organicFixtureLeak.test.js).
 */

const cx = (...a) => a.filter(Boolean).join(' ');

/** The sample sheet: the notes for the owner beside the page(s) it shows. */
export function SampleSheet({ title, children }) {
  return <div className="lk-sheet" data-look-sheet={title}>{children}</div>;
}

/** The sample's own words for the owner (what is shown, which form, what is not the fixture's). Never part of a page. */
export function SampleNote({ title, children }) {
  return (
    <aside className="lk-note" data-look-note="">
      {title && <p className="lk-note__title">{title}</p>}
      {children}
    </aside>
  );
}

/** Several forms of the same block side by side (a row at desk width, a stack on a phone), each under its form label. */
export function Forms({ forms }) {
  return (
    <div className="lk-forms">
      {forms.map((f) => (
        <div className="lk-forms__one" key={f.label}>
          <p className="lk-note__form" data-look-note="">{f.label}</p>
          {f.body}
        </div>
      ))}
    </div>
  );
}

/**
 * One dossier page: the quiet sheet, a container for its own queries. `main` marks THE page of a sample (the one whose
 * words are checked against the fixture's runs); a comparison's pages are not main.
 */
export function LookPage({ children, className = '', label, main = false }) {
  return (
    <Surface as="article" className={cx('lk-page', className)} data-look-page={main ? 'main' : ''} aria-label={label}>
      {children}
    </Surface>
  );
}

// THE DEVICES were promoted to the organic kit (foundation F1): the samples draw them from there.
export * from '../../Devices.jsx';
export { DeviceRule as LookRule } from '../../Devices.jsx';

