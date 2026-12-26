/**
 * components/brand/HouseDevice — THE HOUSE MARK, the eager brand mark.
 *
 * THE MARK IS THE OWNER'S PAINTING, NOT A DRAWING (ODQ §934.17, 2026-09-19). This
 * renders public/brand/seal.png: the crimson wax seal with the two drips that ran
 * from under the stamp (the owner, 2026-12-26: on the pages the seal has its drip, by
 * day and by night). In the header's plate it stands struck into the wordmark in place
 * of its `o`, round and without them, and so it does in the tab icon and the print. By
 * night its wax is blue on every page, as on the night arrow; the tab icon, the print
 * and the mails keep the red one.
 *
 * The geometric device this module used to inline — a ring broken by a settlement
 * roofline, the station triangle, one seal-point — was the owner-approved mark of
 * 2026-07-18 and is superseded HERE. It is kept as the documentation goldens alone
 * (scripts/gen-organic-logo.mjs): the logo is this seal (the owner, 2026-12-25).
 *
 * The FILE NAME is historical. Three call sites and two instruments key on it, and
 * renaming the module would be churn bought with nothing a reader gains.
 *
 * A root-absolute public URL, never a Vite import — the painted header's own rule
 * (arrowGeometry.ARROW_STRIP_SRC): an import inlines the bytes into the eager
 * bundle, and every surface that draws this mark draws it below the fold. Hence
 * `loading="lazy"`, and explicit width/height so the box is reserved before the
 * bytes land (no layout shift).
 *
 * @param {Object} props
 * @param {number} [props.size=22]   how wide the wax is, CSS px; the drips hang under it, a quarter of that again
 * @param {string} [props.alt='SettlementForge']  pass '' where adjacent type says it
 * @param {React.CSSProperties} [props.style]
 */

import { useNight } from '../../hooks/useNight.js';

/** The shipped seal, a root-absolute public URL (never a Vite import), and the same seal in the wax of the night. */
export const HOUSE_SEAL_SRC = '/brand/seal.png';
export const HOUSE_SEAL_NIGHT_SRC = '/brand/seal-night.png';
/** The painting's own measures, drips and all. */
const WAX = Object.freeze({ width: 268, height: 336 });

export default function HouseDevice({ size = 22, alt = 'SettlementForge', style }) {
  const night = useNight();
  const height = Math.round((size * WAX.height) / WAX.width);
  return (
    <img
      src={night ? HOUSE_SEAL_NIGHT_SRC : HOUSE_SEAL_SRC}
      alt={alt}
      width={size}
      height={height}
      loading="lazy"
      decoding="async"
      draggable={false}
      style={{ width: size, height, ...style }}
    />
  );
}
