import { Unfolded } from '../organic/Devices.jsx';

/**
 * NarrativeNote: per-tab addendum from the Narrative Refinement layer, always shown at the top of a tab (NO FOLDS F11; the
 * owner's words of 2026-12-21, "Remember there are no collapsible in the dossier."): the kit's open form, a quiet label over
 * the note, on the paper, as the Economics tab prints its own.
 * Only renders when `note` is a non-empty string.
 *
 * The label drops "AI" deliberately. The settlement itself is simulated;
 * this is the optional refinement that turns the simulator's facts into
 * prose. Calling the note "AI" suggested the content was AI-generated
 * fiction, when in fact it's grounded paraphrasing of the simulator's
 * outputs.
 */
export function NarrativeNote({ note }) {
  if (!note) return null;
  return <Unfolded summary="Narrative Layer">{note}</Unfolded>;
}

export default NarrativeNote;
