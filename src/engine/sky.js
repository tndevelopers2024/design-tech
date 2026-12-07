import * as THREE from 'three';

/** Create procedural shader sky dome and bake PMREM scene environment map. */
export function createSky(scene, renderer, noAO) {
  const sunDir = new THREE.Vector3(45, 42, 32).normalize();
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      sunDir: { value: sunDir },
      level: { value: 1 },
      dark: { value: 0 },
    },
    vertexShader: `
      varying vec3 vW;
      void main() {
        vW = (modelMatrix * vec4(position, 1.)).xyz - cameraPosition;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.);
        gl_Position.z = gl_Position.w;
      }
    `,
    fragmentShader: `
      varying vec3 vW;
      uniform vec3 sunDir;
      uniform float level;
      uniform float dark;
      void main() {
        vec3 d = normalize(vW);
        float h = d.y;
        float s = max(dot(d, sunDir), 0.);

        vec3 zen = vec3(.36, .57, .77);
        vec3 mid = vec3(.59, .73, .84);
        vec3 warm = vec3(.94, .87, .73);
        vec3 haze = vec3(.78, .84, .87);
        vec3 hor = mix(haze, warm, pow(s, 3.) * .65);
        vec3 dayC = mix(mid, zen, smoothstep(.08, .7, h));
        dayC = mix(hor, dayC, smoothstep(-.02, .32, h));

        vec2 q = d.xz / (h + .18) * 1.6;
        float cl = 0.;
        float a = .5;
        for (int i = 0; i < 4; i++) {
          cl += a * (sin(q.x * 1.7 + sin(q.y * 1.3)) * .5 + .5) * (sin(q.y * 2.1 + sin(q.x * .9)) * .5 + .5);
          q *= 2.07;
          q += vec2(1.3, .7);
          a *= .5;
        }
        dayC = mix(dayC, vec3(.94, .96, .98), cl * .38 * smoothstep(0., .25, h));
        dayC = mix(dayC, vec3(.63, .67, .59), 1. - smoothstep(-.08, 0., h));

        vec3 nightZen = vec3(.035, .048, .072);
        vec3 nightHor = mix(vec3(.085, .095, .112), vec3(.22, .15, .10), pow(s, 3.) * .55);
        vec3 nightC = mix(nightHor, nightZen, smoothstep(-.02, .55, h));
        nightC = mix(nightC, vec3(.14, .16, .19), cl * .16 * smoothstep(0., .3, h));
        nightC = mix(nightC, vec3(.05, .055, .05), 1. - smoothstep(-.08, 0., h));

        vec3 baseBg = mix(vec3(.88, .89, .87), vec3(.043, .043, .039), dark);
        vec3 sceneSky = mix(dayC, nightC, dark);
        gl_FragColor = vec4(mix(baseBg, sceneSky, level), 1.);
      }
    `,
  });

  const sky = noAO(new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), skyMat));
  sky.renderOrder = -10;
  scene.add(sky);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat));

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(48, 32),
    new THREE.MeshBasicMaterial({ color: 0xb8b3a1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.5;
  envScene.add(ground);

  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.25, 1.07) }),
  );
  warmPanel.position.set(0, 4, -40);
  envScene.add(warmPanel);

  scene.environment = pmrem.fromScene(envScene, 0.03, 0.1, 200).texture;
  pmrem.dispose();

  return {
    sunDir,
    updateSky(level, dark) {
      skyMat.uniforms.level.value = level;
      skyMat.uniforms.dark.value = dark;
    },
  };
}
