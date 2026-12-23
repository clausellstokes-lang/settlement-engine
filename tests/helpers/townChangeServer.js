/**
 * tests/helpers/townChangeServer.js: the real engine-generate handler, asked for a change of a settlement as the browser asks it: the same
 * body again with the workings it hands back, until the door's answer comes.
 */
import { adminDouble, loadEngineFunction } from '../../e2e/support/engineFunction.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { TOWN_CHANGE_REQUESTS } from '../../src/lib/engineRemote.js';

/** @typedef {Record<string, any>} Rec */
/** @type {(req: Request, deps?: object) => Promise<Response>} */
let handle;
export async function wakeTheServer() { ({ handleEngineGenerate: handle } = /** @type {any} */ (await loadEngineFunction())); }

/** What the browser's own door answers, as the server would write it down. @param {Rec} save @param {Rec} change @returns {string} */
export function doorAnswer(save, change) {
  const own = /** @type {any} */ (applyTownChange(save, change));
  return JSON.stringify(own.ok ? { ok: true, settlement: own.town.settlement, delta: own.delta, left: own.left } : own);
}

/** One request to the real handler, by a caller with an account. @param {Rec} body @param {object} [deps] @returns {Promise<{ status: number, reply: any }>} */
export async function askServer(body, deps = {}) {
  const res = await handle(new Request('https://engine.example/functions/v1/engine-generate', {
    method: 'POST', body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer mine', 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/124.0.0.0 Safari/537.36' },
  }), { adminClient: adminDouble({ users: { mine: 'user-1' } }), ...deps });
  return { status: res.status, reply: await res.json() };
}

/**
 * The server's answer to one change, and the requests it took.
 * @param {Rec} save @param {Rec} change
 * @param {{ cut?: boolean }} [opts] `cut`: a clock on which the budget is spent once one working was made; without it, one that stands still
 * @returns {Promise<{ answer: any, requests: number }>}
 */
export async function serverAnswer(save, change, { cut = false } = {}) {
  /** @type {any[] | undefined} */
  let workings;
  for (let requests = 1; requests <= TOWN_CHANGE_REQUESTS; requests += 1) {
    let at = 0;
    const clock = () => (cut ? (at += 60_000) : 0);
    const { status, reply } = await askServer({ op: 'townChange', save, change, ...(workings ? { workings } : {}) }, { clock });
    if (status !== 200) throw new Error(`${change.kind}: ${status} ${JSON.stringify(reply)}`);
    if (reply.more) { workings = reply.more; continue; }
    const { engineVersion, ...answer } = reply;
    if (typeof engineVersion !== 'string') throw new Error('no engine version');
    return { answer, requests };
  }
  throw new Error(`${change.kind}: no answer after ${TOWN_CHANGE_REQUESTS} requests`);
}
