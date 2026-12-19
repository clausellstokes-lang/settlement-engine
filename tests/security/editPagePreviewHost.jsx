/**
 * editPagePreviewHost.jsx: THE SETTLEMENT'S PAGE'S SWITCH TO ITS PREVIEW, FOR THE CASES (EDIT PAGE 6, unit (V)). The very hook and
 * component SettlementDetail.jsx uses (`usePreviewPage`, `ReaderPreview`), round the page's own children: while the preview stands
 * at its address, the reader's page is drawn and the children are not.
 */
import React from 'react';
import { usePreviewPage } from '../../src/components/settlementDetail/usePreviewPage.js';
import ReaderPreview from '../../src/components/gallery/ReaderPreview.jsx';

export function PreviewHost({ saveId, children }) {
  const p = usePreviewPage(saveId);
  if (p.preview) return <ReaderPreview way={p.preview.way} dossier={p.preview.dossier} onExit={p.exit} />;
  return <div data-maker-page="">{typeof children === 'function' ? children(p) : children}</div>;
}
