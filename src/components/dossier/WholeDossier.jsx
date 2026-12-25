import FeatureErrorBoundary from '../FeatureErrorBoundary.jsx';
import { reportError } from '../../lib/errorReporter.js';
import { isChunkLoadError } from '../../lib/staleDeploy.js';

/**
 * dossier/WholeDossier.jsx: A DOSSIER THAT BREAKS AS A WHOLE, outside the boundary round its page (OutputContainer.jsx), is told as this
 * settlement's (lib/reportKinds.js, 'dossier.body'), and the error goes on to the boundary beyond, so the visitor sees what they always saw.
 * It is told here and not by `componentDidCatch`: a boundary that throws on is never committed. The boundary beyond does not tell it twice
 * (lib/errorReporter.js knows the error again).
 *
 * @param {{ settlement: any, children: import('react').ReactNode }} props
 */
export default function WholeDossier({ settlement, children }) {
  const onward = (/** @type {unknown} */ error) => {
    if (!isChunkLoadError(error)) reportError(error, { kind: 'dossier.body', seed: settlement?._seed ?? null });
    throw error;
  };
  return <FeatureErrorBoundary label="WholeDossier" fallback={onward}>{children}</FeatureErrorBoundary>;
}
