import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// ============================================================
// V22.1 GONGBI 3D-TO-2D INK & MINERAL PIGMENT POST-PROCESSING PASS
// (Thin-Rain/Halo Ink Suppression + Smooth Mineral Cel + Song Silk-Xuan Paper)
// ============================================================

const GongbiInkShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1440, 860) },
    uStrength: { value: 1.0 },
    uInkColor: { value: new THREE.Color(0x211813) },
    uPaperTint: { value: new THREE.Color(0xf8efe0) }
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uStrength;
    uniform vec3 uInkColor;
    uniform vec3 uPaperTint;
    varying vec2 vUv;

    float luma(vec3 c) {
      return dot(c, vec3(0.299, 0.587, 0.114));
    }

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    // V22.1 Song/Ming silk-weave + Xuan-paper fiber texture (古绢宣纸双频肌理)
    float silkPaperGrain(vec2 uv, vec2 res) {
      vec2 px = uv * res;
      float fineFiber = hash21(floor(px * 0.55));
      float warpThread = sin(px.x * 1.57) * 0.5 + 0.5;
      float weftThread = sin(px.y * 1.57) * 0.5 + 0.5;
      float fiberH = hash21(vec2(floor(px.x * 0.10), floor(px.y * 0.62)));
      float weave = (warpThread * 0.5 + weftThread * 0.5) * 0.28 + fineFiber * 0.40 + fiberH * 0.32;
      return weave - 0.5;
    }

    // Smooth S-curve mineral-pigment cel ramp (eliminates harsh posterization bands on water/sky)
    float smoothQuantize(float x, float levels) {
      float scaled = x * levels;
      float idx = floor(scaled);
      float frac = fract(scaled);
      float softStep = smoothstep(0.18, 0.82, frac);
      return (idx + softStep) / levels;
    }

    void main() {
      vec4 baseSample = texture2D(tDiffuse, vUv);
      vec3 col = baseSample.rgb;

      if (uStrength <= 0.001) {
        gl_FragColor = baseSample;
        return;
      }

      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      float strength = clamp(uStrength, 0.0, 1.5);

      // 5-tap cross gradient for crisp 1px Gongbi pine-soot ink outlines
      vec3 cL = texture2D(tDiffuse, vUv + vec2(-texel.x, 0.0)).rgb;
      vec3 cR = texture2D(tDiffuse, vUv + vec2( texel.x, 0.0)).rgb;
      vec3 cU = texture2D(tDiffuse, vUv + vec2(0.0,  texel.y)).rgb;
      vec3 cD = texture2D(tDiffuse, vUv + vec2(0.0, -texel.y)).rgb;

      float curLuma = luma(col);
      float lL = luma(cL), lR = luma(cR), lU = luma(cU), lD = luma(cD);

      float gxL = lR - lL;
      float gyL = lU - lD;
      float edgeL = sqrt(gxL * gxL + gyL * gyL);

      vec3 gxC = cR - cL;
      vec3 gyC = cU - cD;
      float edgeC = sqrt(dot(gxC, gxC) + dot(gyC, gyC)) * 0.66;

      float edgeRaw = max(edgeL, edgeC);

      // V22.1 Bright-emitter & lantern halo ink suppression (removes dark rings around lanterns/moon/glints)
      float maxNbLuma = max(curLuma, max(max(lL, lR), max(lU, lD)));
      float brightFade = 1.0 - smoothstep(0.74, 0.94, maxNbLuma) * 0.82;

      // V22.1 Thin cool-drizzle / rain-streak ink suppression (prevents black-bordered cartoon rain capsules)
      vec3 brightNb = (lR >= lL) ? cR : cL;
      float coolBias = clamp((brightNb.b - brightNb.r) * 6.0, 0.0, 1.0);
      float vertStreak = smoothstep(0.04, 0.14, abs(gxL)) * (1.0 - smoothstep(0.015, 0.055, abs(gyL)));
      float centerSpike = smoothstep(0.05, 0.14, curLuma - 0.5 * (lL + lR));
      float rainSuppress = 1.0 - clamp((vertStreak * coolBias * 0.90) + (centerSpike * coolBias * 0.85), 0.0, 0.92);

      // Subtle atmospheric ink-density fade ("墨分五色": crisp dark ink on architecture, softer ink in mist)
      float inkMask = smoothstep(0.095, 0.25, edgeRaw) * brightFade * rainSuppress * strength;

      // Smooth mineral-pigment cel tonal grading (preserves silky water & twilight sky gradients)
      float smoothCelL = mix(curLuma, smoothQuantize(curLuma, 7.0), 0.38 * clamp(uStrength, 0.0, 1.2));
      vec3 celCol = col * (smoothCelL / max(curLuma, 0.001));

      // Warm Song/Ming mineral pigment tint & silk-Xuan paper fiber grain
      celCol = mix(celCol, celCol * uPaperTint * 1.035, 0.18 * clamp(uStrength, 0.0, 1.2));
      float celL = luma(celCol);
      celCol = mix(vec3(celL), celCol, 1.0 + 0.11 * clamp(uStrength, 0.0, 1.0));
      celCol += silkPaperGrain(vUv, uResolution) * 0.032 * clamp(uStrength, 0.0, 1.3);

      // Composite warm pine-soot ink outlines modulated by local tone
      vec3 localInk = mix(uInkColor, uInkColor * 1.45 + vec3(0.05, 0.03, 0.02), smoothstep(0.45, 0.85, curLuma) * 0.45);
      vec3 finalCol = mix(celCol, localInk, clamp(inkMask * 0.72, 0.0, 0.80));

      // Warm aged-scroll corner patina vignette (古画卷边温润包浆)
      vec2 vc = vUv - 0.5;
      float vig = clamp(1.0 - dot(vc, vc) * 0.24 * clamp(uStrength, 0.0, 1.0), 0.78, 1.0);
      finalCol *= mix(vec3(0.92, 0.86, 0.76), vec3(1.0), vig);

      gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), baseSample.a);
    }
  `
};

export function createGongbiInkPass(width, height) {
  const pass = new ShaderPass(GongbiInkShader);
  pass.uniforms.uResolution.value.set(width, height);
  pass.uniforms.uStrength.value = 1.0;
  pass.enabled = true;

  pass.setResolution = (w, h) => {
    pass.uniforms.uResolution.value.set(w, h);
  };
  pass.setStrength = (s) => {
    pass.uniforms.uStrength.value = s;
  };
  return pass;
}
