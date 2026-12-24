/**
 * What the staff pages do with a call that failed or was refused: the cause goes to the console, and an error WITHOUT words is
 * thrown, so that the page says its own line. Neither the client library's English nor the server's answer is ever printed.
 * @param {unknown} cause nothing where the call went well
 */
export function throwIfFailed(cause) {
  if (!cause) return;
  console.error('[admin]', cause);
  throw new Error();
}
