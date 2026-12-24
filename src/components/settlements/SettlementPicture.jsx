/**
 * SettlementPicture: the picture at the head of a settlement's line in the Library, drawn as the Gallery draws one
 * (`gallery/GalleryListCard.jsx`: the kit's plate, its ring without room), so that the two pages look alike.
 *
 * WHICH PICTURE is `settlementCardImage`'s answer and nobody else's (domain/display/tierStockImage.js, the Gallery's
 * own rule): the one its maker chose for sharing, else the painting of its size. The line reads it from the saved row,
 * which the share form writes at once (gallery/MakerSharing.jsx), so another cover, none, or the end of the share shows
 * here without a reload.
 *
 * A PICTURE THAT CANNOT BE LOADED gives way to the painting, and the painting to the settlement's own drawn sign: never
 * a broken mark. What failed is remembered by its address, so a new cover is always tried.
 *
 * It takes a fixed place, so nothing jumps while it loads. The line opens the dossier with the mouse wherever it is
 * pressed, so the picture is no second stop for the keyboard; its words are the maker's own for a chosen picture, and
 * none for a painting, which shows a size and not this place.
 */
import { useMemo, useState } from 'react';
import { emblem } from '../../design/organic/ornament/compose.js';
import { settlementCardImage } from '../../domain/display/tierStockImage.js';
import { CARD_ALT } from '../theme.js';

/** The picture's place (px): twice as wide as high over a phone's width, as the paintings are; at a phone's width narrower and a little higher. */
export const PICTURE = Object.freeze({ desk: { width: 144, height: 72 }, phone: { width: 104, height: 78 } });

/** @param {{ s: any, phone?: boolean }} props the saved row and the face */
export default function SettlementPicture({ s, phone = false }) {
  const [failed, setFailed] = useState(/** @type {string[]} */ ([]));
  const { width, height } = phone ? PICTURE.phone : PICTURE.desk;
  const chosen = settlementCardImage(s.gallery_image_url, s.tier);
  const painting = settlementCardImage(null, s.tier);
  const src = [chosen, painting].find((at) => at && !failed.includes(at)) || null;
  const sign = useMemo(() => (src ? '' : emblem(s.name || 'settlement', { mode: 'light', size: 32 })), [src, s.name]);
  if (!src) {
    return <span aria-hidden="true" className="lib-nopicture" style={{ width, height }} dangerouslySetInnerHTML={{ __html: sign }} />;
  }
  return (
    <div className="sg-plate lib-plate">
      <div className="sg-plate-ring">
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- onError is a resource's own event, no act of the reader */}
        <img src={src} alt={src === painting ? '' : (s.gallery_image_alt || '')} width={width} height={height} loading="lazy"
          onError={() => setFailed((had) => (had.includes(src) ? had : [...had, src]))}
          style={{ width, height, objectFit: 'cover', display: 'block', background: CARD_ALT }} />
      </div>
    </div>
  );
}
