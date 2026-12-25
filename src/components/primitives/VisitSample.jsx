/**
 * primitives/VisitSample.jsx: "Visit <name>", THE ONE WAY TO A SAMPLE SETTLEMENT OF THE SITE (SAMPLE WORDS I, 2026-12-25). It leads to the sample's page in
 * the Gallery, the same for everybody: nothing is forged, nothing is refused and nothing is counted against a visitor's day. A real link with an address, in
 * the look of the site's button: a new tab opens it, Back leads to where the press was
 * (hooks/useVisitPlace.js), and a settlement not saved on Create asks its question first, as at
 * every other way out (hooks/useRoute.js, generate/useLeavingCreate.js). The page opens at its top, on the Overview.
 *
 * Every mount of it: the home page's small dossier and its strip of three (home/LandingArtifacts.jsx, generate/FoundingWorlds.jsx), About's two
 * (howto/ForgeExactDemo.jsx), the first page of Forge (generate/FoundingWorldsCards.jsx) and an empty Library (settlements/SampleCard.jsx).
 *
 * @enforced-by tests/components/visitSample.test.jsx
 */
import Button from './Button.jsx';
import { navigate } from '../../hooks/useRoute.js';
import useVisitPlace, { keepVisitPlace } from '../../hooks/useVisitPlace.js';
import { viewToPath } from '../../lib/routes.js';
import { sampleNamed } from '../../lib/sampleAddress.js';
import { usedTool } from '../../lib/usage.js';

/** A click the page takes for itself: the main button, no modifier key. @param {import('react').MouseEvent} e */
const plainClick = (e) => !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

/**
 * @param {{ name: string, onVisit?: () => void, variant?: string, size?: string, style?: import('react').CSSProperties }} props `onVisit`: what the page it
 *   stands on counts of the press, beside the press's own count
 */
export default function VisitSample({ name, onVisit, ...look }) {
  const params = { slug: sampleNamed(name)?.slug };
  const href = viewToPath('gallery', params);
  useVisitPlace(href);
  if (!params.slug) return null;
  const visit = (/** @type {import('react').MouseEvent<HTMLElement>} */ e) => {
    onVisit?.();
    usedTool('founding_worlds', 'visit');
    if (!plainClick(e)) return; // the browser's own: a new tab, a new window
    e.preventDefault();
    keepVisitPlace(e.currentTarget);
    navigate('gallery', { params });
  };
  return <Button {...look} href={href} onClick={visit}>{`Visit ${name}`}</Button>;
}
