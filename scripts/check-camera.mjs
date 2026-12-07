#!/usr/bin/env node
/**
 * Checks the chapel walkthrough's camera path (src/scenes/chapel/camera.js) for moments
 * where the camera would pass through the building, the grotto, the railing or a tree, or
 * swing round too fast. Prints each problem with the scroll stop it happens near.
 */
import * as THREE from 'three';
import { createCameraPath } from '../src/config/cameraPath.js';
import { keyframes } from '../src/scenes/chapel/camera.js';
import {
  ENTRANCE,
  FLOOR,
  GROTTO,
  LEAN,
  LENGTH,
  POWER,
  SHELL,
  ridge,
  sAt,
  vaultX,
} from '../src/scenes/chapel/form.js';
import { LAMPS, PLATFORM, RAMP, TREES } from '../src/scenes/chapel/layout.js';

const SAMPLES = 6000;
const NK = keyframes.length - 1;
const sample = createCameraPath(keyframes);
const problems = [];
/** Record a problem; repeats of the same kind close together merge into one range. */
const report = (p, message, amount = 0) => {
  const at = p * NK;
  const last = problems.findLast((problem) => problem.message === message);
  if (last && at - last.to < 0.1) {
    last.to = at;
    last.amount = Math.max(last.amount, amount);
    return;
  }
  problems.push({ from: at, to: at, message, amount });
};

const local = (pos) => ({ x: pos.x, y: pos.y - FLOOR, z: pos.z });

/** Which space the camera is in: inside the vault, under the entrance arch, or outside. */
function zone(pos) {
  const { x, y, z } = local(pos);
  if (y < 0) return 'outside';
  const front = LEAN * y;
  if (z <= front - 0.25 && z > -LENGTH && y < ridge(sAt(z, y)) && Math.abs(x) < vaultX(z, y))
    return 'vault';
  const w = ENTRANCE.halfWidth;
  const h = ENTRANCE.height;
  const archX = w * Math.pow(Math.max(0, 1 - y / h), 1 / POWER);
  if (z > front - 0.25 && z < front + ENTRANCE.depth && y < h && Math.abs(x) < archX)
    return 'porch';
  return 'outside';
}

function checkShellClearance(p, pos, where) {
  const { x, y, z } = local(pos);
  if (where === 'vault') {
    const side = vaultX(z, y, SHELL) - Math.abs(x);
    const top = ridge(sAt(z, y)) - SHELL - y;
    if (side < 0.35 || top < 0.35) report(p, 'too close to the inside of the shell');
  } else if (
    where === 'outside' &&
    z < LEAN * y - 0.3 &&
    z > -LENGTH &&
    y < ridge(sAt(z, y)) + 0.4
  ) {
    // (The front plane itself is open: the stained glass and the door are checked as crossings.)
    const gap = Math.abs(x) - vaultX(z, y);
    if (gap < 0.4) report(p, 'too close to the outside of the shell');
  }
}

function checkCrossing(p, prev, pos, from, to) {
  const { x, y, z } = local(pos);
  const key = `${from}>${to}`;
  if (key === 'porch>vault' || key === 'vault>porch') {
    if (!(Math.abs(x) < 0.85 && y < 2.45))
      report(p, 'passes through the glass entrance wall, not the door');
  } else if (key === 'outside>porch' || key === 'porch>outside') {
    const { y: py, z: pz } = local(prev);
    const viaFront = Math.max(pz, z) > LEAN * Math.max(py, y) + ENTRANCE.depth - 0.3;
    if (!viaFront) report(p, 'passes through the entrance arch shell');
  } else if (key === 'vault>outside' || key === 'outside>vault') {
    const throughGlass =
      Math.abs(x) < 2 && y > ENTRANCE.height + 0.2 && y < ridge(1) - SHELL - 0.45;
    if (!throughGlass) report(p, 'passes through the vault shell');
  }
}

function checkGrotto(p, pos) {
  const v = new THREE.Vector3(pos.x - GROTTO.x, pos.y - FLOOR, pos.z - GROTTO.z);
  v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -GROTTO.turn);
  const zz = v.z - 0.1 * v.y;
  const xi2 = (v.x / (GROTTO.halfWidth + 0.4)) ** 2 + (Math.min(0, zz) / (GROTTO.depth + 0.4)) ** 2;
  if (zz < 0.4 && xi2 <= 1 && v.y < GROTTO.height * (1 - xi2) + 0.4)
    report(p, 'inside or touching the grotto');
  if (v.z > 0 && Math.hypot(v.x, v.z) < 2.5 && v.y < 1.2) report(p, 'through the grotto pool');
}

// Railings follow the outside edge of each ramp.
const rails = [];
for (const side of [-1, 1]) {
  const r = RAMP.outer - 0.1;
  for (let a = RAMP.from; a <= RAMP.to; a += 2) {
    const t = (a - RAMP.from) / (RAMP.to - RAMP.from);
    const y = FLOOR * t * t * (3 - 2 * t) + 0.95;
    const rad = (a * Math.PI) / 180;
    rails.push(new THREE.Vector3(side * r * Math.sin(rad), y, GROTTO.z + r * Math.cos(rad)));
  }
}
function checkRailing(p, pos) {
  for (const point of rails) {
    if (Math.hypot(point.x - pos.x, point.z - pos.z) < 0.45 && pos.y < point.y + 0.5) {
      report(p, 'through a railing');
      return;
    }
  }
}

function checkSite(p, pos) {
  for (const [x, z] of TREES) {
    if (Math.hypot(pos.x - x, pos.z - z) < 1 && pos.y < 14) report(p, 'through a tree trunk');
  }
  if (
    Math.hypot(pos.x, pos.z - PLATFORM.z) < PLATFORM.radius + 0.6 &&
    pos.z > PLATFORM.z &&
    pos.y < 1.6
  ) {
    report(p, 'through the stepped forecourt');
  }
  for (const [x, z] of LAMPS) {
    if (Math.hypot(pos.x - x, pos.z - z) < 0.8 && pos.y < 7) report(p, 'through a lamp post');
  }
}

const pos = new THREE.Vector3();
const target = new THREE.Vector3();
const prev = new THREE.Vector3();
const dir = new THREE.Vector3();
const prevDir = new THREE.Vector3();
let prevZone = null;
let worstTurn = { degrees: 0, at: 0 };
const window = Math.round(SAMPLES / NK / 4);
const dirs = [];

for (let i = 0; i <= SAMPLES; i++) {
  const p = i / SAMPLES;
  sample(p, pos, target);
  const where = zone(pos);
  if (prevZone && where !== prevZone) checkCrossing(p, prev, pos, prevZone, where);
  checkShellClearance(p, pos, where);
  checkGrotto(p, pos);
  checkRailing(p, pos);
  checkSite(p, pos);
  if (pos.y < 0.9) report(p, 'camera below eye level of a child (y < 0.9 m)');
  dir.subVectors(target, pos).normalize();
  dirs.push(dir.clone());
  if (i >= window) {
    const degrees = THREE.MathUtils.radToDeg(dirs[i - window].angleTo(dir));
    if (degrees > worstTurn.degrees) worstTurn = { degrees, at: p * NK };
    if (degrees > 75) report(p, 'turns too fast (degrees per quarter stop)', degrees);
  }
  if (pos.distanceTo(target) < 1.5)
    report(p, 'look-at point almost on the camera (view will spin)');
  prev.copy(pos);
  prevDir.copy(dir);
  prevZone = where;
}

for (const { from, to, message, amount } of problems) {
  const range = to - from > 0.01 ? `${from.toFixed(2)}–${to.toFixed(2)}` : from.toFixed(2);
  console.log(`✖ stops ${range}: ${message}${amount ? `: up to ${Math.round(amount)}` : ''}`);
}
console.log(
  `${problems.length ? `${problems.length} problem(s)` : 'Camera path is clear'}; fastest turn ${Math.round(worstTurn.degrees)}° per quarter stop, near stop ${worstTurn.at.toFixed(2)}.`,
);
process.exitCode = problems.length ? 1 : 0;
