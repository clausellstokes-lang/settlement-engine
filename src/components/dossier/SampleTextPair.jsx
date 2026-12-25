import { Verb } from '../organic/Devices.jsx';
import { t } from '../../copy/index.js';
import './sampleTextPair.css';

/**
 * dossier/SampleTextPair.jsx: "Narrated" | "Simulated" IN THE BLACK BAR OF A SAMPLE SETTLEMENT (SAMPLE WORDS, 2026-12-25), the bar's own two words and
 * verbs (organic/DossierBar.jsx, a narrated settlement's choice). A press changes the text and nothing else. "Available at launch" does not stand here: at
 * 390 px it crowded the settlement's name out of the bar, so it stands on the label line of the narrated passage under it (DossierNarrativeBanner.jsx).
 * @param {{ pair: { narrated: boolean, choose: (narrated: boolean) => void } | null }} props
 */
export default function SampleTextPair({ pair }) {
  if (!pair) return null;
  return (
    <span className="lk-textpair" role="group" aria-label="Text shown" data-sample-text="">
      <Verb onAction={() => pair.choose(true)} pressed={pair.narrated}>{t('state.badges.narrated')}</Verb>
      <Verb onAction={() => pair.choose(false)} pressed={!pair.narrated}>{t('state.badges.raw')}</Verb>
    </span>
  );
}
