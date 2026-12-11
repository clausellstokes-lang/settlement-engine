/**
 * ladderHarness.jsx — mounts the dossier ladder (src/components/dossier/DossierLadderModal.jsx)
 * on the VITE DEV SERVER for markContrast.mjs, because a visitor cannot open it on a built
 * tree while purchases are locked (its button in BuyThisDossier.jsx is disabled).
 *
 * Imported in the page by markContrast.mjs (`import('/docs/chair/.../tools/ladderHarness.jsx')`);
 * the dev server transforms it like any source module. Every handler is a no-op. Not part
 * of the app; no source file imports it.
 */
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import DossierLadderModal from '../../../../../../src/components/dossier/DossierLadderModal.jsx';

export function mountLadder() {
  const host = document.createElement('div');
  host.id = 'mark-contrast-ladder';
  document.body.appendChild(host);
  const noop = () => {};
  createRoot(host).render(createElement(DossierLadderModal, {
    onClose: noop, onCreateAccount: noop, onCartographer: noop, onOneTime: noop,
  }));
  return true;
}
