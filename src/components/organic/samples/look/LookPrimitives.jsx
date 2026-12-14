import { Surface } from '../../Manuscript.jsx';
import * as Devices from '../../Devices.jsx';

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

/**
 * THE ONE VOICE (ORDER 3, the chair, 2026-12-06): a card's quote, drawn the same on every look page, as the product's one
 * quote slot (components/primitives/CardVoice.jsx) prints it: the quoted line, its byline "Name, role" on its own line (no
 * dash), and the liar's DM note (its mark, then the note) in one owner-only form. It sits on its card's text column with no
 * indent of its own; one sheet styles it (look-voice.css). No tab draws a quote any other way.
 * ONE AMENDMENT (the sixteenth chair, 2026-12-06): `own` is the card's own person, as its head prints the name; a byline
 * whose person is that person ("Name" or "Name, role") would repeat the head one line above it, so it does not print. A
 * quote spoken by anyone else keeps its byline; a card that names no person of its own passes no `own`.
 */
export function Voice({ words, by = null, dm = null, own = null }) {
  const ownLine = by != null && own != null && (by === own || by.startsWith(`${own}, `));
  return (
    <div className="lk-voice" data-look-voice="">
      {/* Lines set as blocks, not paragraphs: no house rule for a card's paragraphs reaches the voice (one sheet draws it). */}
      <span className="lk-voice__words">{words}</span>
      {by && !ownLine && <span className="lk-voice__by">{by}</span>}
      {dm && <span className="lk-voice__dm" data-layer="dm"><span className="lk-voice__mark">{Devices.labelWords(dm[0])}</span> {dm.slice(1).join(' ')}</span>}
    </div>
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

/*
 * THE FORMS AS THE OWNER WAS SHOWN THEM (2026-12-05). The look pages up to F1 were drawn when every default in
 * design/organic/deviceChoices.js :: DEVICE_CHOICES was today's form; the chair has since set the defaults to his choices.
 * These pages are the record of what was put to the owner and stay byte-identical, so the sample apparatus pins the devices
 * whose default moved to the forms the pages were drawn with (a page that names a form still passes it, and wins).
 */
const SHOWN = Object.freeze({ accent: 'a', measure: 'none', headCase: 'today', total: 'figure' });
export const SectionHead = (p) => <Devices.SectionHead headCase={SHOWN.headCase} {...p} />;
export const SectionFold = (p) => <Devices.SectionFold headCase={SHOWN.headCase} {...p} />;
export const Entry = (p) => <Devices.Entry accent={SHOWN.accent} {...p} />;
export const Account = (p) => <Devices.Account totalForm={SHOWN.total} {...p} />;
export const Rating = (p) => <Devices.Rating measure={SHOWN.measure} {...p} />;
export const SituationRegister = (p) => <Devices.SituationRegister measure={SHOWN.measure} {...p} />;
export { DeviceRule as LookRule } from '../../Devices.jsx';

