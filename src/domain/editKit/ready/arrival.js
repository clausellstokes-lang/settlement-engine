/**
 * domain/editKit/ready/arrival.js: THE ARRIVAL SCENE (QUILLS 2, pool 2), asked again of its own writer
 * (narrative/arrivalScene.js :: composeArrivalScene), each time on a stream of its own; offered as the page would print it.
 */
import { composeArrivalScene } from '../../../generators/narrative/arrivalScene.js';
import { arrivalShown } from '../../display/moodOfPlace.js';
import { asWords, saidOver, seedOf } from './handful.js';

/** How often it is asked: some seven turns of the page. */
const TRIES = 40;

/** @param {import('./index.js').Asked} asked */
export const ready = ({ settlement, address, field }) => asWords(field, saidOver(`${seedOf(settlement)}::ready::${address}`, TRIES, () => { const scene = composeArrivalScene(settlement); return scene ? arrivalShown(scene, settlement) : scene; }));
