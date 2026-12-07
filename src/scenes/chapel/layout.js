/**
 * Layout of the chapel's surroundings (no browser code, so scripts/check-camera.mjs can read
 * it too). Positions are in metres: x across, z towards the plaza; the chapel front is z = 0.
 */
import { GROTTO } from './form.js';

/** The curved ramps: arcs round the grotto, rising from the paving to the entrance landing. */
export const RAMP = { inner: 5.3, outer: 6.6, from: 35, to: 112 };

/** Stepped planter platform in front of the grotto pool. */
export const PLATFORM = { z: GROTTO.z + 0.3, radius: 4.4, step: 0.5 };

export const LAMPS = [
  [-20, 22],
  [-25, 4],
  [-25, -16],
];

// Leave the west elevation camera and the approach across the plaza clear.
export const TREES = [
  [-19, -29],
  [-14, -24],
  [-20, -17],
  [-17, 5],
  [-21, 12],
  [-15, 20],
  [17, -27],
  [20, -18],
  [14, -12],
  [18, -5],
  [22, 3],
  [18, 13],
  [20, 23],
  [-10, -32],
  [-4, -29],
  [3, -33],
  [9, -29],
  [14, -34],
  [-17, 33],
  [-9, 35],
  [0, 32],
  [9, 36],
  [16, 32],
];
