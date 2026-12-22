/**
 * Final manual-authoring controls.
 *
 * An item is saved as soon as its definition is admitted; no sample is asked for first (row 1413: the served site forges
 * none, so nobody could save). The line under the button names the fields that are still wanted.
 */

import Button from '../primitives/Button.jsx';
import { FS, MUTED as MUT } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const statusStyle = (mobile) => ({
  marginTop: 4,
  maxWidth: 260,
  fontSize: chromeFontSize(FS.micro, mobile),
  color: MUT,
  lineHeight: 1.35,
});

export default function CustomContentCommitControls({
  definitionReady,
  handleSave,
  missingFields = [],
  resetDraft,
  saveBusy,
}) {
  const mobile = useIsMobile();

  return (
    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
      <div>
        <Button
          variant="primary"
          size="sm"
          busy={saveBusy}
          onClick={handleSave}
          disabled={saveBusy || !definitionReady}
        >
          Save
        </Button>
        {missingFields.length > 0 && (
          <div role="status" style={statusStyle(mobile)}>
            {`Still needed: ${missingFields.join(', ')}.`}
          </div>
        )}
      </div>
      <Button
        variant="secondary"
        size="sm"
        onClick={resetDraft}
        disabled={saveBusy}
      >
        Cancel
      </Button>
    </div>
  );
}
