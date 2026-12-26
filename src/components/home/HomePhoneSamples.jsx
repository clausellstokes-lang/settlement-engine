/**
 * home/HomePhoneSamples.jsx: THE SITE'S THREE SAMPLE SETTLEMENTS, ON THE ONE PAPER UNDER THE HOME PAGE'S OPENING PICTURE ON A PHONE
 * (the owner, 2026-12-26). Below 640 px the home page is that picture and this paper; the film, the desk's papers and their paintings
 * are not mounted there, and so not fetched (HomeLanding.jsx).
 *
 * The cards are the ones a phone meets on the first page of Forge (generate/FoundingWorldsCards.jsx), so the three are drawn one way there,
 * and "Visit" is the one door (primitives/VisitSample.jsx). A chunk of its own, asked for once the opening picture stands.
 *
 * The paper is the page's own, edge to edge as every page's on a phone: its torn head lies over the picture's foot, and it runs on under the
 * ribbon's (src/styles/homePhone.css). Its edge turns with each load as the desk's papers do.
 */
import '../../styles/siteGrammar.css';
import '../../styles/homePhone.css';
import { paperEdge, skinSide } from '../../lib/edgeTurn.js';
import FoundingWorldsCards from '../generate/FoundingWorldsCards.jsx';

export default function HomePhoneSamples() {
  const worn = paperEdge('/home#samples');
  return (
    <div id="samples" className="sg sf-home-phone" data-skin={skinSide(worn)} style={worn}>
      <FoundingWorldsCards onPaper />
    </div>
  );
}
