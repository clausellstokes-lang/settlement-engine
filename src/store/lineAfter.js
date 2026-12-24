/**
 * store/lineAfter.js: A LINE OF THE MAKER'S CHANGE LOG FOR A DOOR THAT DOES NOT PASS lastChange.js (CHRONICLE 1): a restored snapshot, a settlement
 * destroyed, a link that went with a deleted neighbour. Once the change itself has landed; beside it, waited for by nobody, and silent where it fails.
 * @param {unknown} landed the change's own write: false, or a promise of false, where it did not land
 * @param {() => any} get @param {unknown} saveId @param {import('../domain/changeLog/changeLog.js').Act} act @returns {void}
 */
export function lineAfter(landed, get, saveId, act) {
  const at = new Date().toISOString();
  Promise.resolve(landed).then((ok) => (ok === false ? null : import('../components/changeLog/changeLogWriter.js').then((m) => m.logAct(get, String(saveId), act, at)))).catch(() => {});
}
