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
        color: 0xe1cda4,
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
        color: 0x888581,
        bumpMap: textures.granite,
        bumpScale: 0.006,
        roughness: 0.62,
        side: THREE.DoubleSide,
      },
      0.8,
    ),
    rubble: M(
      {
        map: textures.rubble,
        bumpMap: textures.rubble,
        bumpScale: 0.02,
        roughness: 0.6,
        side: THREE.DoubleSide,
      },
      0.9,
    ),
    // Unlit, so the statue keeps the colours of its picture whatever the scene's light does.
    figure: new THREE.MeshBasicMaterial({
      map: textures.figure,
      alphaTest: 0.4,
      transparent: true,
    }),
    halo: new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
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
    stoneLight: M({ map: textures.paving, color: 0x989694, roughness: 0.48 }, 0.22),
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
    // The altar: polished black granite, angels in white, a white and gold monstrance.
    altarGranite: M({ color: 0x0c0b0e, roughness: 0.1, metalness: 0.1 }, 0.9),
    altarStep: M({ map: materials.mat.marble.map, color: 0x3a3b40, roughness: 0.14 }, 0.5),
    robe: tone(0xdcdde2, 0.62, 0.25),
    skin: tone(0xc99a7c, 0.7, 0.2),
    hair: tone(0x432a1a, 0.6, 0.35),
    lip: tone(0xa8605a, 0.6, 0.2),
    linen: tone(0xe9e4d6, 0.85, 0.2),
    wing: new THREE.MeshStandardMaterial({
      map: textures.wing,
      emissive: 0x3a3a3a,
      emissiveMap: textures.wing,
      alphaTest: 0.5,
      roughness: 0.75,
      side: THREE.DoubleSide,
    }),
    monstrance: new THREE.MeshStandardMaterial({
      map: textures.monstrance,
      emissive: 0x4a4a4a,
      emissiveMap: textures.monstrance,
      roughness: 0.45,
    }),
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

  // Architectural frameless glass wall set back inside the second arch: clear low-iron
  // tempered glass, slim satin-steel channel & rectangular transom/jamb mullions, subtle
  // manifestation bands, and double doors swung open inward with standoff pull handles.
  materials.liveGlass.color.set(0xc8dedd);
  materials.liveGlass.opacity = 0.2;
  materials.liveGlass.roughness = 0.08;
  materials.liveGlass.metalness = 0.12;
  materials.liveGlass.userData.envI = 1.05;
  const glassDepth = 0.35;
  const door = { half: 0.95, height: 2.6 };
  const rx = w - thickness - 0.02;
  const ry = h - thickness - 0.02;
  const curve = archCurve(rx, ry, POWER).map((p) => [p.x, p.y]);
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

  const at = (x, y, zOffset = 0) =>
    new THREE.Vector3(x, FLOOR + y, LEAN * y + glassDepth + zOffset);
  const channel = new THREE.CatmullRomCurve3(curve.map(([x, y]) => at(x, y)));
  add(root, new THREE.TubeGeometry(channel, 180, 0.028, 8), cm.steel, { cast: false });

  /** Rectangular architectural mullion bar between two points of the leaning glass plane. */
  const mullion = (from, to, width, depthThickness) => {
    const span = to.clone().sub(from);
    const geometry = new THREE.BoxGeometry(width, span.length(), depthThickness);
    const mesh = add(root, geometry, cm.steel, { cast: false });
    mesh.position.copy(from).addScaledVector(span, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), span.normalize());
  };

  const edgeAtY = (y) => rx * Math.pow(Math.max(0, 1 - y / ry), 1 / POWER);
  const headerEdge = edgeAtY(door.height);
  // Transom header above the doors and vertical jamb mullions flanking the opening.
  mullion(at(-headerEdge, door.height), at(headerEdge, door.height), 0.05, 0.06);
  for (const side of [-1, 1]) {
    const jambTop = Math.min(ry * (1 - Math.pow(door.half / rx, POWER)), door.height + 1.45);
    mullion(at(side * door.half, 0), at(side * door.half, jambTop), 0.04, 0.055);
  }

  // Subtle frosted manifestation band on the fixed sidelights so the clear glass reads cleanly.
  const frost = new THREE.MeshStandardMaterial({
    color: 0xeaf2f0,
    roughness: 0.65,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (const side of [-1, 1]) {
    const outerX = edgeAtY(1.15);
    const spanW = outerX - door.half - 0.04;
    if (spanW > 0.12) {
      const band = new THREE.Mesh(new THREE.PlaneGeometry(spanW, 0.045), frost);
      band.position.copy(at(side * (door.half + 0.02 + spanW / 2), 1.15, 0.004));
      band.rotation.x = Math.atan(LEAN);
      band.userData.noAO = true;
      root.add(band);
    }
  }

  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(
      new THREE.PlaneGeometry(door.half, door.height),
      materials.liveGlass,
    );
    leaf.geometry.translate((-side * door.half) / 2, door.height / 2, 0);
    // Swung inward (~80°) into the chapel so the leaves frame the threshold cleanly.
    leaf.rotation.y = (-side * Math.PI) / 2.25;
    leaf.userData.noAO = true;

    // Subtle manifestation strip across each door leaf.
    const leafBand = new THREE.Mesh(new THREE.PlaneGeometry(door.half - 0.04, 0.045), frost);
    leafBand.position.set(-side * (door.half / 2), 1.15, 0.002);
    leafBand.userData.noAO = true;
    leaf.add(leafBand);

    // Top and bottom stainless patch fittings at the hinge corner + meeting stile.
    for (const y of [0.045, door.height - 0.045]) {
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, 0.032), cm.steel);
      patch.position.set(-side * 0.08, y, 0);
      leaf.add(patch);
    }
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.012, door.height, 0.016), cm.steel);
    lip.position.set(-side * door.half, door.height / 2, 0);
    leaf.add(lip);

    // Tubular stainless pull handles on both faces with horizontal standoff pins.
    const handleX = -side * (door.half - 0.12);
    for (const face of [-0.055, 0.055]) {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.85, 12), cm.steel);
      handle.position.set(handleX, 1.15, face);
      leaf.add(handle);
      for (const pinY of [0.82, 1.48]) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.055, 8), cm.steel);
        pin.rotation.x = Math.PI / 2;
        pin.position.set(handleX, pinY, face / 2);
        leaf.add(pin);
      }
    }

    // Hinged on the jamb, which leans forward with the glass wall.
    const hinge = new THREE.Group();
    hinge.position.set(side * door.half, FLOOR, glassDepth);
    hinge.rotation.x = Math.atan(LEAN);
    hinge.add(leaf);
    root.add(hinge);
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
      // Just inside the edge, so no bulb peeps over the top when seen from inside the chapel.
      outer: 0.04,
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

  const isInside = (p) => {
    if (p.z > 0.6 || p.z < -LENGTH + 1) return false;
    const y = Math.max(0, p.y - FLOOR);
    return y < ridge(sAt(p.z, y)) - SHELL && Math.abs(p.x) < vaultX(p.z, y, SHELL);
  };

  return {
    isInside,
    // The cream interior already fills the top of the view in the doorway, just before the camera is inside.
    isPale: (p) => isInside(p) || (p.z > 0 && p.z < 4.2 && Math.abs(p.x) < 2.5 && p.y < 4),
    update({ time, levels, state }) {
      // Stained glass glows with daylight seen from inside, and at night from outside.
      const glow = levels.interior * (0.04 + 0.85 * state.inside + 0.65 * state.dark);
      cm.crescent.emissiveIntensity = glow;
      cm.windowGlass.emissiveIntensity =
        levels.interior * (0.42 + 0.6 * state.inside + 0.32 * state.dark);
      cm.led.emissiveIntensity = 3.2 * state.dark;
      // The figure dims a little at night, as its halo comes up.
      cm.figure.color.setScalar(0.82 - 0.14 * state.dark);
      cm.halo.opacity = 0.4 + 0.35 * state.dark;
      reflection.visible = state.inside > 0.02;
      mat.water.normalMap.offset.set(time * 0.012, time * 0.008);
    },
  };
}
