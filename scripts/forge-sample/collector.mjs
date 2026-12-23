/** forge-sample/collector.mjs: stands in for the site's usage queue. An event the site would send is kept here and goes nowhere. */
/** @type {Array<{ event: string, props: any, consent_tier: string }>} */
let held = [];
let edits = 0;
export const takeEvents = () => { const out = held; held = []; return out; };
/** Whether an event of this name is held. @param {string} event */
export const heldEvent = (event) => held.some((e) => e.event === event);
export const editsKept = () => edits;
export const enqueueEvent = (/** @type {string} */ event, /** @type {any} */ props, /** @type {any} */ opts = {}) => { held.push({ event, props: props || {}, consent_tier: opts._class || 'essential' }); };
export const enqueueEdit = () => { edits += 1; };
export const enqueueSnapshot = () => {};
export const enqueuePulseEffect = () => {};
export const setAnalyticsElevated = () => {};
export const setAnalyticsSessionId = () => {};
export const setAnalyticsAccount = () => {};
export const flush = async () => {};
export const flushOnLeave = () => {};
export const installAnalyticsQueue = () => {};
export const debugSnapshot = () => ({});
export const __resetQueueForTests = () => { held = []; };
export const __loadFlushForTests = async () => {};
export const __unloadFlushForTests = () => {};
