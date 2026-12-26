/**
 * pdfRender.worker.js — the dossier PDF render lane, off the main thread (F41).
 *
 * @react-pdf's toBlob() runs its reconcile + layout + serialization
 * synchronously — a multi-second main-thread freeze on a large dossier, at the
 * exact moment a paying DM judges the product. This worker owns that render:
 * it receives the SettlementPDF props (plain, structured-cloneable data — the
 * settlement is normalized on the main thread first), builds the element tree,
 * renders the blob, and posts it back. The page stays interactive throughout.
 *
 * Protocol (matched by src/utils/generateSettlementPDF.js):
 *   in  : { props }                — props = SettlementPDF component props, forwarded WHOLE
 *                                    to createElement, so a new prop needs no edit here.
 *                                    `stateProse` (the woven dossier positions) is a plain
 *                                    string map built on the caller's thread for exactly
 *                                    that reason: the corpus desks never enter this bundle.
 *   out : { ok: true,  blob }      — rendered PDF Blob
 *         { ok: false, error }     — render threw; error is the message string
 *
 * ONE DOCUMENT, THEN THE WORKER IS ENDED by its caller: the renderer's fonts keep what
 * a document drew, and a second one drawn here would lose letters of its text. So an
 * answer needs no name of the question it belongs to.
 *
 * Environment notes:
 *   - pdfWorkerShim MUST stay the first import — it aliases `window` to the
 *     worker global before @react-pdf's module scope evaluates (the vendor
 *     build reads `window.*` unguarded). See pdfWorkerShim.js.
 *   - Font TTFs are fetched INSIDE the worker (theme.js Font.register URLs
 *     resolve against the worker's same-origin scope; workers have fetch).
 *     The next export's worker takes them from the browser's cache.
 *   - This module graph must stay free of dynamic import(). That is a LATENCY
 *     contract, not a build constraint: vite.config.js sets worker.format to
 *     'es', and townScene.worker code-splits under it today, so a split PDF
 *     graph would build fine. But this worker is constructed lazily, for
 *     an export (or as its panel opens), never with a page, so a split would land a
 *     second cold fetch inside the export the user is already waiting on —
 *     the exact freeze the worker exists to remove.
 *   - This file lives in src/utils (NOT src/pdf) on purpose: tsconfig.full
 *     includes src/pdf/**\/*.js, and a checked .js file that statically
 *     imports SettlementPDF.jsx would drag the whole deliberately-unchecked
 *     PDF JSX tree into the tsc gate (~200 pre-existing inferred-prop
 *     errors — see the tsconfig.full.json docblock). src/utils is excluded,
 *     exactly like generateSettlementPDF.js, this worker's only consumer.
 */
import './pdfWorkerShim.js';
import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { SettlementPDF } from '../pdf/SettlementPDF.jsx';

self.onmessage = async (event) => {
  const { props } = event.data || {};
  try {
    const blob = await pdf(React.createElement(SettlementPDF, props)).toBlob();
    self.postMessage({ ok: true, blob });
  } catch (err) {
    // whole, so that a report says where it was thrown: the name and the stack beside the text
    self.postMessage({ ok: false, error: err?.message || String(err), name: err?.name, stack: err?.stack });
  }
};
