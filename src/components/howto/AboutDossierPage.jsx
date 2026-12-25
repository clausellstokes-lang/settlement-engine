/**
 * howto/AboutDossierPage.jsx: ONE PAGE OF A DOSSIER, DRAWN WHERE THE ABOUT PAGE SPEAKS OF IT (the owner, 2026-12-24).
 *
 * The home page's small dossier (home/LandingArtifacts.jsx :: MiniDossierCard) opened at another page: the same dark bar with its torn foot
 * and the same row of tabs (styles/siteLate.css), then the lines of "Economics" that the text beside it quotes, in the dossier's own faces
 * (styles/aboutPage.css). It is text, so it stays sharp at every width and is read aloud. Every word is the forge's own (howto/aboutTown.js).
 */
import '../../styles/siteLate.css';
import { tl } from '../../copy/landing.js';
import { aboutTown as town } from './aboutTown.js';

export default function AboutDossierPage() {
  return (
    <figure className="sg-plate sg-block sg-dossier" data-testid="about-dossier-page">
      <div className="sf-home-mini-bar">
        <p className="sf-home-mini-name">{town.name}</p>
        <p className="sg-dossier-line">{town.line} · {tl('brief.population', { n: town.population.toLocaleString('en-GB') })}</p>
      </div>
      <div className="sf-home-mini-tabs">
        {(tl('brief.tabs') || []).map((tab) => <span key={tab} className={tab === 'Systems' ? 'is-on' : undefined}>{tab}</span>)}
      </div>
      <div className="sg-dossier-page">
        <p className="sg-dossier-head">Economics: {town.section}</p>
        {town.groups.map((g) => (
          <div key={g.label} className="sg-dossier-group">
            <p className="sg-dossier-label">{g.label} ({g.count})</p>
            {g.entries.map((e) => (
              <div key={e.name} className="sg-dossier-entry">
                <p className="sg-dossier-name">{e.name} <span>{e.word}</span></p>
                {e.text && <p>{e.text}</p>}
                {e.facts.map(([label, value]) => <p key={label}><b>{label}:</b> {value}</p>)}
              </div>
            ))}
          </div>
        ))}
      </div>
      <figcaption>From the dossier of {town.name}, a town in the hills with its grain fields marked as depleted.</figcaption>
    </figure>
  );
}
