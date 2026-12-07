/**
 * St. Joseph's Chapel, Chengalpet (Design Tech, completed January 2016): the 3D walkthrough.
 * Built from the studio's drawings and photographs: across the compound to the grotto on its
 * pool, the three curves, through the glass entrance, down the nave to the altar, then out
 * through the painted glass and up over the site.
 */
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { Q } from '../../config/quality.js';
import { createVegetationBuilders } from '../../scene/vegetation.js';
import {
  archBand,
  archCurve,
  buildWindows,
  gridGeometry,
  leaningPolygon,
  ledString,
  vaultGeometry,
  windowMask,
} from './builders.js';
import {
  ENTRANCE,
  FLOOR,
  GROTTO,
  FRONT_HEIGHT,
  HALF_WIDTH,
  LEAN,
  LENGTH,
  POWER,
  SHELL,
  ridge,
  sAt,
  sectionSampler,
  vaultX,
} from './form.js';
import { buildInterior, footprint } from './interior.js';
import { buildSite } from './site.js';
import { createChapelTextures } from './textures.js';

export { chapters, frameCamera, intro, keyframes } from './camera.js';

// Poly Haven, Kloofendal 48d Partly Cloudy (CC0). The sun is at pixel
// (614,119) in the 1024 × 512 panorama. Match the shadow direction to it.
export async function createSky(scene) {
  const sky = await new RGBELoader().loadAsync('/assets/chapel/daylight.hdr');
  sky.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = sky;
  scene.environment = sky;
  const longitude = (614 / 1024 - 0.5) * Math.PI * 2;
  const polar = (119 / 512) * Math.PI;
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, polar, Math.PI / 2 - longitude);
  return {
    sunDir,
    updateSky(level, dark) {
      scene.backgroundIntensity = level * THREE.MathUtils.lerp(1.35, 0.055, dark);
    },
  };
}

function createChapelMaterials(materials, textures) {
  const { envMats } = materials;
  const M = (params, envI = 0.5, Klass = THREE.MeshStandardMaterial) => {
    const m = new Klass(params);
    m.userData.envI = envI;
    envMats.push(m);
    return m;
  };
  textures.mosaicShell.wrapS = THREE.RepeatWrapping;
  textures.mosaicShell.repeat.set(9, 1);
  textures.mosaicArch.wrapS = THREE.RepeatWrapping;
  textures.mosaicArch.repeat.set(2, 1);
  const glass = (map) =>
    M(
      {
        map,
        emissive: 0xffffff,
        emissiveMap: map,
        emissiveIntensity: 0.3,
        roughness: 0.12,
        metalness: 0.05,
        side: THREE.DoubleSide,
      },
      0.7,
    );

  const windowGlass = glass(textures.windowGlass);
  windowGlass.roughness = 0.36;
  windowGlass.userData.envI = 0.12;
  windowGlass.color.set(0x999999);
  const basic = (color) => new THREE.MeshBasicMaterial({ color });
  const tone = (color, roughness = 0.8, envI = 0.35) => M({ color, roughness }, envI);
  return {
    shellOuter: M(
      {
        map: textures.mosaicShell,
        bumpMap: textures.mosaicShell,
        bumpScale: 0.003,
        alphaMap: windowMask(0),
        alphaTest: 0.5,
        roughness: 0.5,
        side: THREE.DoubleSide,
      },
      0.55,
    ),
    shellInner: M(
      {
        map: textures.mural,
        alphaMap: windowMask(SHELL),
        alphaTest: 0.5,
        roughness: 0.92,
        side: THREE.DoubleSide,
      },
      0.2,
    ),
    white: M({ color: 0xecece7, roughness: 0.6, side: THREE.DoubleSide }, 0.32),
    archOuter: M(
      {
        map: textures.mosaicArch,
        bumpMap: textures.mosaicArch,
        bumpScale: 0.003,
        roughness: 0.45,
        side: THREE.DoubleSide,
      },
      0.55,
    ),
    archInner: M({ color: 0xd9d6cb, roughness: 0.7, side: THREE.DoubleSide }, 0.3),
    granite: M(
      {
        map: textures.granite,
        bumpMap: textures.granite,
        bumpScale: 0.006,
        roughness: 0.38,
        side: THREE.DoubleSide,
      },
      0.8,
    ),
    figure: M({ map: textures.figure, roughness: 0.58 }, 0.18),
    paving: M(
      {
        map: textures.paving,
        bumpMap: textures.paving,
        bumpScale: 0.008,
        color: 0xd6d9dc,
        roughness: 0.78,
        side: THREE.DoubleSide,
      },
      0.18,
    ),

    earth: new THREE.MeshLambertMaterial({ color: 0x57623f }),
    blueTile: M(
      {
        map: textures.tile,
        bumpMap: textures.tile,
        bumpScale: 0.004,
        color: 0xb5dfff,
        roughness: 0.3,
      },
      0.6,
    ),
    stoneLight: tone(0xb9b6b0, 0.55, 0.4),
    hex: M(
      {
        map: textures.hex,
        bumpMap: textures.hex,
        bumpScale: 0.009,
        normalMap: materials.mat.stone.normalMap,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.9,
      },
      0.25,
    ),
    crescent: glass(textures.crescent),
    windowGlass,
    steel: M({ color: 0xdfe1e3, metalness: 1, roughness: 0.17 }, 0.48),
    alu: M({ color: 0x2a2b2d, metalness: 0.8, roughness: 0.35 }, 0.8),
    wood: M({ map: materials.mat.oak.map, color: 0xb0743c, roughness: 0.55 }, 0.4),
    statueWhite: tone(0xb5afa4, 0.45, 0.18),
    altarGranite: M(
      { map: materials.mat.marble.map, color: 0x351c1e, roughness: 0.18, metalness: 0.05 },
      0.9,
    ),
    heart: tone(0x67191b, 0.4, 0.6),
    floor: M(
      { map: materials.mat.marble.map, color: 0xcab79c, roughness: 0.12, metalness: 0 },
      0.12,
    ),
    cane: M(
      {
        color: 0xb98a4c,
        roughness: 0.9,
        normalMap: materials.mat.rug.normalMap,
        normalScale: new THREE.Vector2(1.4, 1.4),
      },
      0.2,
    ),
    backdrop: M({ map: textures.backdrop, roughness: 0.9 }, 0.2),
    cream: tone(0xe6d79c, 0.85, 0.3),
    darkGlass: M({ color: 0x27323c, roughness: 0.15, metalness: 0.3 }, 1),
    pole: tone(0x5b5a57, 0.7, 0.3),
    led: new THREE.MeshStandardMaterial({
      color: 0xcfcfcb,
      emissive: 0xfff4dc,
      emissiveIntensity: 0,
    }),
    downlight: basic(0xfff3d6),
    host: basic(0xfff6dc),
    flame: basic(0xffd27a),
  };
}

function add(parent, geometry, material, { cast = true, receive = true } = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

/** The outer shell, its thick front rim, and the stained-glass crescent inside it. */
function buildShell(root, cm) {
  add(root, vaultGeometry(0), cm.shellOuter);
  add(root, vaultGeometry(SHELL), cm.shellInner);
  add(
    root,
    archBand({
      halfWidth: HALF_WIDTH,
      height: FRONT_HEIGHT,
      power: POWER,
      outer: 0.12,
      inner: SHELL + 0.26,
      back: -0.5,
      front: 0.12,
    }),
    cm.white,
  );
  buildWindows(root, { reveal: cm.white, frame: cm.white, glass: cm.windowGlass, wood: cm.wood });

  const outer = archCurve(HALF_WIDTH - SHELL - 0.2, FRONT_HEIGHT - SHELL - 0.2, POWER).map((p) => [
    p.x,
    p.y,
  ]);
  const inner = archCurve(ENTRANCE.halfWidth + 0.06, ENTRANCE.height + 0.06, POWER).map((p) => [
    p.x,
    p.y,
  ]);
  add(root, leaningPolygon([...outer, ...inner.reverse()], { depth: -0.22 }), cm.crescent, {
    cast: false,
  });
}

/** The entrance arch (second curve), its mosaic shell, rim and the glass entrance wall. */
function buildEntrance(root, cm, materials) {
  const { halfWidth: w, height: h, depth, thickness } = ENTRANCE;
  const shell = (inset, material) => {
    const point = (u, v, out, section) => {
      const q = section(v);
      out.set(q.x, FLOOR + q.y, LEAN * q.y - 0.4 + (depth + 0.4) * u);
    };
    point.row = () => sectionSampler(w - inset, h - inset, POWER);
    return add(root, gridGeometry(24, 120, point), material);
  };
  shell(0, cm.archOuter);
  shell(thickness, cm.archInner);
  add(
    root,
    archBand({
      halfWidth: w,
      height: h,
      power: POWER,
      outer: 0.1,
      inner: thickness + 0.18,
      back: depth - 0.4,
      front: depth + 0.06,
    }),
    cm.white,
  );

  // Glass wall set back inside the arch, with an open double door.
  materials.liveGlass.color.set(0x344742);
  materials.liveGlass.opacity = 0.42;
  materials.liveGlass.userData.envI = 0.65;
  const glassDepth = 0.35;
  const door = { half: 0.95, height: 2.6 };
  const curve = archCurve(w - thickness - 0.02, h - thickness - 0.02, POWER).map((p) => [p.x, p.y]);
  const outline = [
    ...curve,
    [door.half, 0],
    [door.half, door.height],
    [-door.half, door.height],
    [-door.half, 0],
  ];
  add(root, leaningPolygon(outline, { depth: glassDepth }), materials.liveGlass, {
    cast: false,
    receive: false,
  }).userData.noAO = true;

  const bar = (x0, x1, y0, y1) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.05, x1 - x0), Math.max(0.05, y1 - y0), 0.07),
      cm.alu,
    );
    const y = (y0 + y1) / 2;
    mesh.position.set((x0 + x1) / 2, FLOOR + y, LEAN * y + glassDepth);
    mesh.rotation.x = -Math.atan(LEAN);
    root.add(mesh);
  };
  const archHeight = (x) => (h - thickness) * (1 - Math.pow(Math.abs(x) / (w - thickness), POWER));
  bar(-door.half - 0.03, -door.half + 0.03, 0, door.height);
  bar(door.half - 0.03, door.half + 0.03, 0, door.height);
  bar(-door.half, door.half, door.height - 0.03, door.height + 0.03);
  for (const x of [-2.0, 2.0]) bar(x - 0.03, x + 0.03, 0, archHeight(x));
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(
      new THREE.PlaneGeometry(door.half, door.height),
      materials.liveGlass,
    );
    leaf.geometry.translate((-side * door.half) / 2, door.height / 2, 0);
    leaf.position.set(side * door.half, FLOOR, glassDepth + 0.15);
    leaf.rotation.y = side * 1.15;
    leaf.userData.noAO = true;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.55, 12), cm.steel);
    handle.position.set(-side * (door.half - 0.09), -0.2, 0.055);
    leaf.add(handle);
    root.add(leaf);
  }
}

/** LED string lights along the three arch rims, which glow in the evening. */
function buildLeds(root, cm) {
  const points = [
    ...ledString({
      halfWidth: HALF_WIDTH,
      height: FRONT_HEIGHT,
      power: POWER,
      outer: 0.12,
      front: 0.13,
    }),
    ...ledString({
      halfWidth: ENTRANCE.halfWidth,
      height: ENTRANCE.height,
      power: POWER,
      outer: 0.1,
      front: ENTRANCE.depth + 0.07,
    }),
    ...ledString({
      halfWidth: GROTTO.halfWidth,
      height: GROTTO.height,
      power: 2,
      outer: 0.1,
      front: GROTTO.z + 0.06,
      lean: 0.1,
    }),
  ];
  const beads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.024, 8, 6),
    cm.led,
    points.length,
  );
  const m = new THREE.Matrix4();
  points.forEach((p, i) => beads.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
  beads.userData.noAO = true;
  root.add(beads);
}

/** Plinth of light granite under the vault, at chapel floor level. */
function buildPlinth(root, cm) {
  const shape = new THREE.Shape(footprint(0.28).map(([x, z]) => new THREE.Vector2(x, -z)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: FLOOR,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geometry.rotateX(-Math.PI / 2);
  add(root, geometry, cm.paving);
}

function buildLighting(scene, root, sunDir, registerLight) {
  const hemi = registerLight(new THREE.HemisphereLight(0xc6deff, 0xbda98d, 0.55), 'sky');
  scene.add(hemi);
  const sun = registerLight(new THREE.DirectionalLight(0xffefd7, 2.7), 'sky');
  sun.position
    .copy(sunDir)
    .multiplyScalar(70)
    .add(new THREE.Vector3(0, 0, -4));
  sun.target.position.set(0, 0, -4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(Q.shadow, Q.shadow);
  Object.assign(sun.shadow.camera, {
    left: -30,
    right: 30,
    top: 30,
    bottom: -30,
    near: 1,
    far: 160,
  });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.015;
  scene.add(sun, sun.target);

  // Evening: the grotto and the front of the shell are lit from the ground.
  const grottoLight = registerLight(new THREE.SpotLight(0xfff0d6, 70, 14, 0.55, 0.7, 2), 'land');
  grottoLight.position.set(GROTTO.x, FLOOR + 0.6, GROTTO.z + 4);
  grottoLight.target.position.set(GROTTO.x, FLOOR + 2.2, GROTTO.z - 1.2);
  const facade = registerLight(new THREE.SpotLight(0xffe4c0, 160, 30, 0.7, 0.8, 2), 'accent');
  facade.position.set(0, 0.6, 16);
  facade.target.position.set(0, 5, 0);
  root.add(grottoLight, grottoLight.target, facade, facade.target);
}

export async function build({ scene, root, textures, materials, helpers, sunDir, maxAniso }) {
  const { mat, registerLight } = materials;
  const chapelTextures = await createChapelTextures(maxAniso);
  const cm = createChapelMaterials(materials, chapelTextures);

  const vegetation = createVegetationBuilders(root, textures, mat, helpers, FLOOR);
  mat.water.roughness = 0.24;
  mat.water.color.set(0x227898);
  mat.water.normalScale.set(0.65, 0.65);
  mat.water.userData.envI = 0.28;
  buildPlinth(root, cm);
  buildShell(root, cm);
  buildEntrance(root, cm, materials);
  const reflection = buildInterior({ root, cm, materials, helpers });
  buildSite({ root, cm, textures: chapelTextures, materials, vegetation, helpers });
  buildLeds(root, cm);
  buildLighting(scene, root, sunDir, registerLight);

  return {
    isInside: (p) => {
      if (p.z > 0.6 || p.z < -LENGTH + 1) return false;
      const y = Math.max(0, p.y - FLOOR);
      return y < ridge(sAt(p.z, y)) - SHELL && Math.abs(p.x) < vaultX(p.z, y, SHELL);
    },
    update({ time, levels, state }) {
      // Stained glass glows with daylight seen from inside, and at night from outside.
      const glow = levels.interior * (0.04 + 0.85 * state.inside + 0.65 * state.dark);
      cm.crescent.emissiveIntensity = glow;
      cm.windowGlass.emissiveIntensity =
        levels.interior * (0.42 + 0.6 * state.inside + 0.32 * state.dark);
      cm.led.emissiveIntensity = 3.2 * state.dark;
      reflection.visible = state.inside > 0.02;
      mat.water.normalMap.offset.set(time * 0.012, time * 0.008);
    },
  };
}
