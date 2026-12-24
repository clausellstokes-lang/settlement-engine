// Moved out of useChosenSteps.js letter for letter (CHRONICLE 1): the maker's change log tells several changes together as the pages do.

/** The causes the seam of weight tells of the whole town: the last change's word stands for all. */
const OF_THE_WHOLE = ['not_fit', 'larger_hold_most'];

/**
 * WHAT SEVERAL CHANGES DO TOGETHER, against the saved town: a thing one adds and a later one removes is told as neither, a thing
 * removed and then added as changed; each line once.
 * @param {ReadonlyArray<{ delta: any[], left: any[] }>} steps
 * @returns {{ delta: any[], left: any[] }}
 */
export function tellTogether(steps) {
  /** @type {Map<string, any>} */
  const delta = new Map();
  /** @type {Map<string, any>} */
  const left = new Map();
  steps.forEach((step, i) => {
    for (const told of step.delta) {
      if (told.op === 'change') { delta.set(JSON.stringify([told.thing, told.field ?? null, 'change']), told); continue; }
      const thing = JSON.stringify([told.thing, null, 'whole']);
      const was = delta.get(thing);
      if (was && was.op === 'add' && told.op === 'remove') delta.delete(thing);
      else if (was && was.op === 'remove' && told.op === 'add') delta.set(thing, { ...told, op: 'change' });
      else delta.set(thing, was || told);
    }
    for (const told of step.left) {
      if (OF_THE_WHOLE.includes(told.cause) && i < steps.length - 1) continue;
      left.set(JSON.stringify([told.thing, told.cause, told.where ?? null]), told);
    }
  });
  return { delta: [...delta.values()], left: [...left.values()] };
}
