import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Q } from '../config/quality.js';
import { progress } from '../utils/dom.js';

/** Configure EffectComposer with GTAO, UnrealBloom, ACES output, and color grade. */
export function createPostProcessing(renderer, scene, camera) {
  progress(0.86, 'Lighting the scene');
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType,
    samples: Q.msaa,
  });
  const composer = new EffectComposer(renderer, rt);
  // The renderer already applies the device pixel ratio to these dimensions.
  composer.setPixelRatio(1);
  composer.addPass(new RenderPass(scene, camera));

  let gtao = null;
  if (Q.ao) {
    gtao = new GTAOPass(scene, camera, size.x, size.y);
    gtao.overrideVisibility = function overrideVisibility() {
      const cache = this._visibilityCache;
      this.scene.traverse((o) => {
        cache.set(o, o.visible);
        if (o.isPoints || o.isLine || o.userData.noAO) o.visible = false;
      });
    };
    gtao.output = GTAOPass.OUTPUT.Default;
    gtao.blendIntensity = 0.55;
    gtao.updateGtaoMaterial({
      radius: 0.55,
      distanceExponent: 1.6,
      thickness: 1.4,
      scale: 1,
      samples: 12,
      distanceFallOff: 1,
    });
    gtao.updatePdMaterial({
      lumaPhi: 10,
      depthPhi: 2,
      normalPhi: 3,
      radius: 6,
      rings: 2,
      samples: 12,
    });
    composer.addPass(gtao);
  }

  const bloom = new UnrealBloomPass(size, 0.14, 0.5, 1.15);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, vig: { value: 0.07 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float vig;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(tDiffuse, vUv);
        vec2 d = vUv - .5;
        float v = 1. - dot(d, d) * vig * 2.2;
        c.rgb *= v;
        c.rgb = mix(c.rgb, c.rgb * vec3(1.02, 1.0, .97), .6);
        gl_FragColor = c;
      }
    `,
  });
  composer.addPass(grade);

  /** Strip heavy still-only passes after capturing portfolio screenshots. */
  function stripStillsPasses(root, mat, liveGlass, envMats) {
    if (gtao) {
      composer.removePass(gtao);
      gtao.dispose();
    }
    composer.removePass(bloom);
    bloom.dispose();
    composer.removePass(grade);
    grade.dispose();

    if (mat.glass !== liveGlass) {
      root.traverse((object) => {
        if (object.material === mat.glass) object.material = liveGlass;
      });
      envMats.splice(envMats.indexOf(mat.glass), 1);
      mat.glass.dispose();
      mat.glass = liveGlass;
    }
  }

  return { composer, stripStillsPasses };
}
