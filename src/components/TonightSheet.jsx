/**
 * TonightSheet.jsx — THE ONE TONIGHT SHEET ON SCREEN (X-51, the owner 2026-11-03: "There should
 * be one consolidated dub it tonight sheet").
 *
 * The Table View and Session Mode both render this and nothing else of the old Quick Guide or
 * "Tonight at the table". It is handed the composed sheet (domain/summary/tonightSheet.js ::
 * composeTonightSheet) and a palette, so the lantern table and the parchment session screen
 * each keep their own colours while the words are one.
 *
 * ITS FORM IS HANDED BY THE MOUNT (LOOK PANELS B 5, part 5.8; the chair's ruling T-52 point 2 (w)): `form` is "today"
 * by default, the edged crisis box with its stripe, the people's left rule and the hooks' edged boxes, which the Table
 * View carries; the session's screen hands "kit", the new look's form: no edged box and no stripe, the kit's eyebrow and
 * hairline (its few rules in styles/organicEditStack.css, which that screen loads). Every word is the same in both.
 */
import '../styles/organicKit.css'; // the kit's sheet, loaded with the kit (CURES REDS 2, unit 6)
import { FS } from './theme.js';
import useIsMobile from '../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../design/proseScale.js';
import { TONIGHT_COPY, hookGroupsOf, moreLinesOf, personTagOf, printsAsWant, reasonLineOf, secretLeadOf, urgentOf } from '../domain/summary/tonightSheet.js';

const serif = '"Crimson Text", Georgia, serif';

/**
 * @typedef {Object} TonightPalette
 * @property {string} ink    names and the opening line
 * @property {string} body   reading text
 * @property {string} faint  labels
 * @property {string} rule   hairlines
 * @property {string} card   a lifted card's ground
 * @property {string} alarm  the crisis accent
 * @property {string} accent section eyebrows
 */

/** @param {{ children: import('react').ReactNode, color: string, kit?: boolean }} props */
function Eyebrow({ children, color, kit = false }) {
  const mobile = useIsMobile();
  // the capitals are the style's, the word TONIGHT_COPY's (tests/components/dossierLabelCase.test.jsx reads them here)
  if (kit) return <div className="oc-eyebrow lk-tonight__eyebrow" style={{ color, textTransform: 'uppercase' }}>{children}</div>;
  return (
    <div style={{
      fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800,
      letterSpacing: '0.14em', textTransform: 'uppercase', color, marginBottom: 6,
    }}>
      {children}
    </div>
  );
}

/**
 * @param {{ sheet: import('../domain/summary/tonightSheet.js').TonightSheet, palette: TonightPalette, form?: 'today' | 'kit' }} props
 */
export default function TonightSheet({ sheet, palette, form = 'today' }) {
  const mobile = useIsMobile();
  const kit = form === 'kit';
  const { crisis, urgent } = urgentOf(sheet);
  const box = kit ? undefined : { padding: '10px 12px', background: palette.card, border: `1px solid ${palette.rule}`, borderLeft: `3px solid ${palette.alarm}` };
  const lead = { fontFamily: serif, fontSize: proseFontSize(FS.lg, mobile), color: palette.ink, lineHeight: 1.4 };
  return (
    <section aria-label={TONIGHT_COPY.title} data-tonight-sheet="" className={kit ? 'lk-tonight' : undefined} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {crisis && (
        <div className={kit ? 'lk-tonight__ruled' : undefined} style={box}>
          <Eyebrow color={palette.alarm} kit={kit}>{crisis.head}</Eyebrow>
          <div style={lead}>{crisis.line}</div>
        </div>
      )}

      {urgent && (
        <div className={kit ? 'lk-tonight__ruled' : undefined} style={box}>
          <Eyebrow color={palette.alarm} kit={kit}>{urgent.head}</Eyebrow>
          {urgent.tensions.map((t) => (
            <div key={`${t.name}|${t.text}`} data-tonight-tension="" style={{ marginBottom: 8 }}>
              {t.name && <div style={{ fontFamily: serif, fontWeight: 700, fontSize: FS.md, color: palette.ink }}>{t.name}</div>}
              {t.text && <div style={lead}>{t.text}</div>}
              {t.sides.length > 0 && (
                <div style={{ fontSize: proseFontSize(FS.sm, mobile), color: palette.body, lineHeight: 1.45 }}>
                  <span style={{ fontWeight: 800 }}>{TONIGHT_COPY.sides}</span> {t.sides.join(' · ')}
                </div>
              )}
            </div>
          ))}
          {urgent.line && <div style={lead}>{urgent.line}</div>}
        </div>
      )}

      {sheet.people.length > 0 && (
        <div>
          <Eyebrow color={palette.accent} kit={kit}>{TONIGHT_COPY.people}</Eyebrow>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sheet.people.map((p) => (
              <div key={p.name} className={kit ? 'lk-tonight__ruled' : undefined} style={kit ? undefined : { paddingLeft: 9, borderLeft: `2px solid ${palette.rule}` }}>
                <div style={{ fontFamily: serif, fontWeight: 700, fontSize: FS.md, color: palette.ink }}>{p.name}</div>
                {personTagOf(p) && <div style={{ fontSize: chromeFontSize(FS.xs, mobile), color: palette.faint }}>
                  {personTagOf(p)}
                </div>}
                {reasonLineOf(p) && <div style={{ fontSize: proseFontSize(FS.sm, mobile), color: palette.body, lineHeight: 1.45 }}>{reasonLineOf(p)}</div>}
                {p.line && (
                  <div style={{ fontSize: proseFontSize(FS.sm, mobile), color: palette.body, lineHeight: 1.45 }}>
                    {!printsAsWant(p) ? <>{secretLeadOf(p) && <><span style={{ fontWeight: 800 }}>{secretLeadOf(p)}</span> </>}{p.line}</> : p.sameAs
                      ? <><span style={{ fontWeight: 800 }}>{TONIGHT_COPY.wantsSame}</span> {p.sameAs}.</>
                      : <><span style={{ fontWeight: 800 }}>{TONIGHT_COPY.wants}</span> {p.line}</>}
                  </div>
                )}
                {moreLinesOf(p).map((l) => (
                  <div key={l.label} style={{ fontSize: proseFontSize(FS.sm, mobile), color: palette.body, lineHeight: 1.45 }}>
                    <span style={{ fontWeight: 800 }}>{l.label}</span> {l.text}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {sheet.facts.length > 0 && (
        <div>
          <Eyebrow color={palette.accent} kit={kit}>{TONIGHT_COPY.facts}</Eyebrow>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {sheet.facts.map((f) => (
              <div key={f.id} style={{ fontSize: proseFontSize(FS.sm, mobile), color: palette.body, lineHeight: 1.45 }}>
                <span style={{ fontWeight: 800, color: palette.ink }}>{f.label}</span> {f.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {sheet.hooks.length > 0 && (
        <div>
          <Eyebrow color={palette.accent} kit={kit}>{TONIGHT_COPY.hooks}</Eyebrow>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {hookGroupsOf(sheet.hooks).map((h) => (
              <div key={h.texts[0]} className={kit ? 'lk-tonight__ruled' : undefined} style={kit ? undefined : {
                padding: '8px 10px', background: palette.card,
                border: `1px solid ${palette.rule}`,
              }}>
                {h.source && <div style={{ fontFamily: serif, fontWeight: 700, fontSize: FS.md, color: palette.ink }}>{h.source}</div>}
                {h.texts.map((text) => <div key={text} style={{ fontSize: proseFontSize(FS.sm, mobile), color: palette.body, lineHeight: 1.5 }}>{text}</div>)}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
