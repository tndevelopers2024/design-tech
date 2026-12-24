import * as THREE from 'three';
import { Q } from '../config/quality.js';

export const noAO = (object) => {
  object.userData.noAO = true;
  return object;
};

/** Create the PBR material library and emissive/light intensity registry. */
export function createMaterials(textures) {
  const {
    tConcrete,
    tStone,
    tSlate,
    tOak,
    tMarble,
    tMarbleSlab,
    tGrass,
    tPlaster,
    tFabric,
    tWater,
    tTile,
    tFrond,
    tLeaf,
    tArt,
  } = textures;

  const envMats = [];
  const M = (params, envI = 0.6, Klass = THREE.MeshStandardMaterial) => {
    const m = new Klass(params);
    m.userData.envI = envI;
    envMats.push(m);
    return m;
  };
  const withTS = (m, ts) => {
    m.userData.ts = ts;
    return m;
  };

  const liveGlass = M(
    {
      color: 0xcfdde0,
      roughness: 0.03,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      forceSinglePass: true,
    },
    2.4,
  );

  const mat = {
    concrete: withTS(
      M(
        {
          map: tConcrete.map,
          roughnessMap: tConcrete.rough,
          normalMap: tConcrete.normal,
          normalScale: new THREE.Vector2(0.7, 0.7),
          color: 0xf2efe9,
        },
        0.55,
      ),
      3,
    ),
    concreteIn: withTS(
      M(
        {
          map: tConcrete.map,
          roughnessMap: tConcrete.rough,
          normalMap: tConcrete.normal,
          normalScale: new THREE.Vector2(0.5, 0.5),
          color: 0xd9d4cc,
        },
        0.25,
      ),
      3,
    ),
    stone: withTS(
      M(
        {
          map: tStone.map,
          roughnessMap: tStone.rough,
          normalMap: tStone.normal,
          normalScale: new THREE.Vector2(1.2, 1.2),
        },
        0.5,
      ),
      3,
    ),
    paver: withTS(
      M(
        { map: tStone.map, roughnessMap: tStone.rough, normalMap: tStone.normal, color: 0x9b958c },
        0.45,
      ),
      4,
    ),
    slate: withTS(
      M(
        {
          map: tSlate.map,
          roughnessMap: tSlate.rough,
          normalMap: tSlate.normal,
          normalScale: new THREE.Vector2(1.6, 1.6),
        },
        0.3,
      ),
      2.2,
    ),
    oak: withTS(
      M(
        {
          map: tOak.map,
          roughnessMap: tOak.rough,
          normalMap: tOak.normal,
          normalScale: new THREE.Vector2(0.5, 0.5),
          color: 0xe6d9cb,
        },
        0.35,
      ),
      2,
    ),
    oakSoffit: withTS(
      M({ map: tOak.map, roughnessMap: tOak.rough, normalMap: tOak.normal, color: 0xf0d4b4 }, 0.3),
      2,
    ),
    walnut: withTS(
      M({ map: tOak.map, roughnessMap: tOak.rough, normalMap: tOak.normal, color: 0x7a5641 }, 0.35),
      2,
    ),
    marble: withTS(
      M(
        {
          map: tMarble.map,
          roughnessMap: tMarble.rough,
          normalMap: tMarble.normal,
          normalScale: new THREE.Vector2(0.3, 0.3),
          color: 0xcfc9c1,
        },
        0.4,
        THREE.MeshPhysicalMaterial,
      ),
      2.4,
    ),
    marbleSlab: withTS(
      M(
        { map: tMarbleSlab.map, roughnessMap: tMarbleSlab.rough, roughness: 0.7, color: 0xdcd6ce },
        0.5,
        THREE.MeshPhysicalMaterial,
      ),
      1.6,
    ),
    plaster: withTS(
      M(
        {
          map: tPlaster.map,
          normalMap: tPlaster.normal,
          normalScale: new THREE.Vector2(0.4, 0.4),
          roughness: 0.92,
          emissive: 0xff9a50,
          emissiveMap: tPlaster.map,
          emissiveIntensity: 0,
        },
        0.2,
      ),
      3,
    ),
    travertine: withTS(
      M({ map: tStone.map, normalMap: tStone.normal, roughness: 0.55, color: 0xf4ece2 }, 0.35),
      1.2,
    ),
    grass: M({ map: tGrass.map, normalMap: tGrass.normal, roughness: 1, color: 0xffffff }, 0.25),
    black: M({ color: 0x141414, roughness: 0.4, metalness: 0.6 }, 0.6),
    alu: M({ color: 0x1c1d1f, roughness: 0.32, metalness: 0.85 }, 0.9),
    brass: M({ color: 0xc19a62, roughness: 0.28, metalness: 1 }, 1),
    linen: M(
      {
        color: 0xe9e3d8,
        roughness: 1,
        normalMap: tFabric.normal,
        sheen: 1,
        sheenColor: new THREE.Color(0xffffff),
        sheenRoughness: 0.7,
      },
      0.25,
      THREE.MeshPhysicalMaterial,
    ),
    boucle: M(
      {
        color: 0xd8cfc1,
        roughness: 1,
        normalMap: tFabric.normal,
        normalScale: new THREE.Vector2(1.5, 1.5),
        sheen: 1,
        sheenColor: new THREE.Color(0xfff6ea),
        sheenRoughness: 0.6,
      },
      0.25,
      THREE.MeshPhysicalMaterial,
    ),
    sage: M(
      {
        color: 0x6f7a69,
        roughness: 1,
        normalMap: tFabric.normal,
        sheen: 0.8,
        sheenColor: new THREE.Color(0xbfcab5),
      },
      0.2,
      THREE.MeshPhysicalMaterial,
    ),
    rust: M(
      {
        color: 0x9a4f2c,
        roughness: 1,
        normalMap: tFabric.normal,
        sheen: 0.8,
        sheenColor: new THREE.Color(0xe0a27c),
      },
      0.2,
      THREE.MeshPhysicalMaterial,
    ),
    charcoal: M(
      {
        color: 0x3a3c3b,
        roughness: 1,
        normalMap: tFabric.normal,
        sheen: 0.7,
        sheenColor: new THREE.Color(0x8a8f8c),
      },
      0.2,
      THREE.MeshPhysicalMaterial,
    ),
    leather: M(
      {
        color: 0x8b5530,
        roughness: 0.55,
        clearcoat: 0.2,
        clearcoatRoughness: 0.6,
        normalMap: tFabric.normal,
        normalScale: new THREE.Vector2(0.3, 0.3),
      },
      0.5,
      THREE.MeshPhysicalMaterial,
    ),
    rug: M(
      {
        map: tFabric.map,
        color: 0xb6a691,
        roughness: 1,
        normalMap: tFabric.normal,
        normalScale: new THREE.Vector2(2, 2),
      },
      0.1,
    ),
    ceramic: M(
      { color: 0xe8e2d6, roughness: 0.35, clearcoat: 0.5 },
      0.6,
      THREE.MeshPhysicalMaterial,
    ),
    ceramicDark: M({ color: 0x2d2a27, roughness: 0.6 }, 0.4),
    terracotta: M({ color: 0xa65e3e, roughness: 0.8 }, 0.3),
    bark: M({ map: tOak.map, normalMap: tOak.normal, color: 0x5a4a3c, roughness: 0.95 }, 0.2),
    palmBark: M(
      {
        map: tConcrete.map,
        normalMap: tConcrete.normal,
        normalScale: new THREE.Vector2(2, 2),
        color: 0x7b6d5c,
        roughness: 0.95,
      },
      0.2,
    ),
    leaf: M(
      { map: tLeaf, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, color: 0xd8e6c8 },
      0.3,
    ),
    leafDark: M(
      { map: tLeaf, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0x94a88a },
      0.2,
    ),
    frond: M(
      { map: tFrond, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.75, color: 0xdfe8cf },
      0.3,
    ),
    blade: M({ color: 0x9c946c, roughness: 0.9, side: THREE.DoubleSide }, 0.2),
    dry: M(
      { map: tLeaf, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9, color: 0xa7a58a },
      0.2,
    ),
    basin: M({ color: 0x101316, roughness: 0.9 }, 0.2),
    canvas: M({ map: tArt, roughness: 0.95 }, 0.1),
    pool: withTS(
      M({ map: tTile, roughness: 0.3, emissive: 0x1aa6b5, emissiveIntensity: 0 }, 0.4),
      1,
    ),
    water: M(
      {
        color: 0x0a3340,
        roughness: 0.03,
        metalness: 0,
        emissive: 0x0c5a64,
        emissiveIntensity: 0,
        normalMap: tWater.normal,
        normalScale: new THREE.Vector2(0.25, 0.25),
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      },
      1.6,
      THREE.MeshPhysicalMaterial,
    ),
    glass: Q.trans
      ? M(
          {
            color: 0xf4fbfc,
            roughness: 0.02,
            metalness: 0,
            transmission: 1,
            thickness: 0.02,
            ior: 1.5,
            specularIntensity: 0.6,
            side: THREE.DoubleSide,
          },
          0.55,
          THREE.MeshPhysicalMaterial,
        )
      : liveGlass,
    railGlass: M(
      {
        color: 0xdfeeee,
        roughness: 0.05,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      },
      1.5,
    ),
    sheer: M(
      {
        color: 0xf1e8db,
        roughness: 1,
        side: THREE.DoubleSide,
        emissive: 0xffa864,
        emissiveIntensity: 0,
      },
      0.1,
    ),
    gravel: withTS(
      M({ map: tGrass.map, color: 0x6c6761, roughness: 1, normalMap: tGrass.normal }, 0.2),
      3,
    ),
    hill: new THREE.MeshLambertMaterial({ color: 0x1a2326 }),
  };

  tGrass.map.repeat.set(1, 1);
  mat.grass.map.wrapS = mat.grass.map.wrapT = THREE.RepeatWrapping;

  const levels = { sky: 0.75, interior: 0, land: 0, accent: 0 };
  const reg = [];

  const glowMat = (hex, intensity, group) => {
    const m = new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: hex,
      emissiveIntensity: 0,
      roughness: 1,
    });
    reg.push({ o: m, p: 'emissiveIntensity', b: intensity, g: group });
    return m;
  };

  const registerLight = (light, group) => {
    reg.push({ o: light, p: 'intensity', b: light.intensity, g: group });
    light.intensity = 0;
    return light;
  };

  const ledWarm = glowMat(0xffc48a, 6, 'accent');
  const ledInt = glowMat(0xffcf9a, 5, 'interior');
  const bulb = glowMat(0xffd7a8, 9, 'interior');

  const opal = new THREE.MeshStandardMaterial({
    color: 0xf2ece4,
    emissive: 0xffd2a0,
    emissiveIntensity: 0,
    roughness: 0.4,
  });
  reg.push({ o: opal, p: 'emissiveIntensity', b: 2.6, g: 'interior' });

  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xe9dcc8,
    emissive: 0xffc890,
    emissiveIntensity: 0,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  reg.push({ o: shadeMat, p: 'emissiveIntensity', b: 1.4, g: 'interior' });

  const uplightMat = glowMat(0xffe0b0, 8, 'land');

  reg.push({ o: mat.pool, p: 'emissiveIntensity', b: 0.55, g: 'land' });
  reg.push({ o: mat.water, p: 'emissiveIntensity', b: 0.5, g: 'land' });
  reg.push({ o: mat.sheer, p: 'emissiveIntensity', b: 1.0, g: 'interior' });
  reg.push({ o: mat.plaster, p: 'emissiveIntensity', b: 0.16, g: 'interior' });

  return {
    mat,
    liveGlass,
    envMats,
    levels,
    reg,
    glowMat,
    registerLight,
    ledWarm,
    ledInt,
    bulb,
    opal,
    shadeMat,
    uplightMat,
  };
}
