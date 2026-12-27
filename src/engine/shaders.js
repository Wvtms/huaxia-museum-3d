import * as THREE from 'three';

// V12.7 Cinema-Grade Procedural Sky Dome: Dual-Layer Cumulus + High-Altitude Cirrus Clouds, Mie Silver-Lining & Twilight Horizon Haze
export function createSkyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x050914) },
      horizonColor: { value: new THREE.Color(0x16243b) },
      bottomColor: { value: new THREE.Color(0x080e1a) },
      sunDir: { value: new THREE.Vector3(0.42, 0.35, -0.65).normalize() },
      sunColor: { value: new THREE.Color(0xffb870) },
      uTime: { value: 0 },
      uSkyTex: { value: null },
      uHasSkyTex: { value: 0.0 },
      uSkyExposure: { value: 1.0 },
      uSkyRotY: { value: 0.0 }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform float uTime;
      uniform sampler2D uSkyTex;
      uniform float uHasSkyTex;
      uniform float uSkyExposure;
      uniform float uSkyRotY;
      varying vec3 vWorldPos;

      const float INV_TWO_PI = 0.15915494;
      const float INV_PI = 0.31830989;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
                   mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbmCloud(vec2 p) {
        float v = 0.52 * noise2(p);
        p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.08 + vec2(1.7, 9.2);
        v += 0.28 * noise2(p);
        p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.12 + vec2(3.1, 5.4);
        v += 0.14 * noise2(p);
        p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.15 + vec2(6.4, 2.1);
        return v + 0.06 * noise2(p);
      }

      void main() {
        vec3 d = normalize(vWorldPos);
        float h = d.y;
        vec3 sDir = normalize(sunDir);
        float sunAmt = max(dot(d, sDir), 0.0);

        // V16.3 Tri-stop Rayleigh/Mie procedural fallback sky
        float duskBand = smoothstep(0.0, 0.22, h) * smoothstep(0.68, 0.18, h);
        float warmth = clamp((horizonColor.r - horizonColor.b) * 1.4, 0.0, 1.0);
        vec3 midSky = mix(mix(horizonColor, topColor, 0.46), vec3(0.46, 0.24, 0.34), warmth * 0.34);
        vec3 col = h >= 0.0
          ? mix(mix(horizonColor, midSky, smoothstep(0.0, 0.28, h)), topColor, pow(clamp(h, 0.0, 1.0), 0.56))
          : mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
        col += vec3(0.28, 0.11, 0.16) * duskBand * warmth * 0.22;
        float horizonGlow = exp(-abs(h) * 10.5);
        col += mix(horizonColor, sunColor, 0.58) * horizonGlow * (0.16 + 0.22 * pow(sunAmt, 3.0));
        col += sunColor * pow(sunAmt, 5.5) * 0.20 * smoothstep(-0.05, 0.42, h);

        // V28.0 2K Painted Chinese Landscape Panorama Skybox blending (flipY=true: v=0 horizon mountains, v=1 zenith)
        if (uHasSkyTex > 0.01) {
          float angle = atan(d.z, d.x) + uSkyRotY + uTime * 0.0022;
          float vCoord = h >= 0.0
            ? clamp(0.04 + pow(clamp(h, 0.0, 1.0), 0.74) * 0.94, 0.02, 0.98)
            : clamp(0.04 + h * 0.12, 0.005, 0.04);
          vec2 eqUV = vec2(fract(angle * INV_TWO_PI + 0.5), vCoord);
          vec3 texCol = texture2D(uSkyTex, eqUV).rgb * uSkyExposure;
          texCol = mix(texCol, topColor, smoothstep(0.58, 0.95, h) * 0.55);
          texCol = mix(texCol, bottomColor * 0.85, smoothstep(-0.01, -0.28, h));
          col = mix(col, texCol, clamp(uHasSkyTex, 0.0, 1.0));
        }

        // Twinkling night starfield + faint atmospheric starlight
        float nightFactor = 1.0 - smoothstep(0.08, 0.36, dot(topColor, vec3(0.299, 0.587, 0.114)));
        if (nightFactor > 0.02 && h > 0.08) {
          vec2 starUV = d.xz / (h + 0.35) * 48.0;
          vec2 cell = floor(starUV);
          vec2 lv = fract(starUV) - 0.5;
          float rnd = hash21(cell);
          if (rnd > 0.962) {
            float dist = length(lv - (vec2(hash21(cell + 3.1), hash21(cell + 7.7)) - 0.5) * 0.55);
            float twinkle = 0.65 + 0.35 * sin(uTime * (1.8 + rnd * 4.0) + rnd * 40.0);
            float star = smoothstep(0.11, 0.015, dist) * twinkle * nightFactor * smoothstep(0.08, 0.28, h);
            col += mix(vec3(0.85, 0.92, 1.0), vec3(1.0, 0.92, 0.75), fract(rnd * 17.3)) * star * 1.1;
          }
        }

        // Subtle animated wisps over painted skybox (full clouds when fallback active)
        float cloudWeight = mix(1.0, 0.16, uHasSkyTex);
        if (h > 0.012 && cloudWeight > 0.02) {
          vec2 cirrusUV = d.xz / (h + 0.28) * vec2(0.85, 2.2) + vec2(uTime * 0.004, uTime * 0.001);
          float cirrus = fbmCloud(cirrusUV * 1.55);
          float cirrusMask = smoothstep(0.52, 0.84, cirrus) * smoothstep(0.02, 0.24, h) * smoothstep(0.95, 0.32, h);
          vec3 cirrusCol = mix(horizonColor * 1.15, sunColor * 1.18, 0.42 + pow(sunAmt, 3.0) * 0.48);
          col = mix(col, cirrusCol, cirrusMask * 0.34 * cloudWeight);

          vec2 uv = d.xz / (h + 0.22) * 1.15 + vec2(uTime * 0.007, uTime * 0.002);
          float cl = fbmCloud(uv * 1.9);
          float clRim = fbmCloud((uv + sDir.xz * 0.075) * 1.9);
          float density = smoothstep(0.42, 0.78, cl) * smoothstep(0.015, 0.16, h) * smoothstep(0.92, 0.22, h);
          float rimLight = clamp((cl - clRim) * 2.8 + 0.46, 0.0, 1.0);
          float silverLining = pow(sunAmt, 8.0) * smoothstep(0.35, 0.72, cl) * (1.0 - density * 0.45);
          vec3 cloudShadow = mix(topColor * 0.60, horizonColor * 0.68, 0.42);
          vec3 cloudLit = mix(horizonColor * 1.24, sunColor * 1.26, 0.52 + pow(sunAmt, 3.5) * 0.44);
          float underLit = smoothstep(0.32, 0.04, h) * smoothstep(0.40, 0.70, cl) * warmth;
          float moonBreak = nightFactor * smoothstep(0.44, 0.74, cl) * (1.0 - density * 0.55) * smoothstep(0.06, 0.45, h);
          vec3 cloudCol = mix(cloudShadow, cloudLit, rimLight)
                        + sunColor * (silverLining * 0.60 + underLit * 0.24)
                        + vec3(0.48, 0.64, 0.88) * moonBreak * 0.22;
          col = mix(col, cloudCol, density * 0.70 * cloudWeight);
        }

        col += sunColor * pow(sunAmt, 18.0) * (uHasSkyTex > 0.5 ? 0.14 : 0.36);
        col += sunColor * pow(sunAmt, 140.0) * (uHasSkyTex > 0.5 ? 0.38 : 0.75);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(440, 48, 28), mat);
  return { mesh, mat };
}

// V6.5 Cinema-Grade GLSL Water Shader: Distance-Filtered Capillary Waves + Sun-Path Shimmer + Organic Rain Ripples
export function createShaderWater(ctx, width, length, deepHex, shallowHex) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color(deepHex) },
      uShallowColor: { value: new THREE.Color(shallowHex) },
      uSkyColor: { value: new THREE.Color(0x283e5e) },
      uSunColor: { value: new THREE.Color(0xffc988) },
      uSunDir: { value: new THREE.Vector3(0.42, 0.35, -0.65).normalize() },
      uFogColor: { value: new THREE.Color(0x0c1424) },
      uFogDensity: { value: 0.008 },
      uRain: { value: 0.0 },
      uLanternBoost: { value: 1.5 },
      uLightPos: { value: ctx.reflectLightPos },
      uLightCol: { value: ctx.reflectLightCol },
      uLightCount: { value: 0 }
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        // V12.9 Tri-directional organic Gerstner swell displacement
        float w1 = sin(wp.x * 0.26 + wp.z * 0.12 + uTime * 1.42) * 0.038;
        float w2 = cos(wp.z * 0.23 - wp.x * 0.14 - uTime * 1.12) * 0.036;
        float w3 = sin((wp.x - wp.z) * 0.34 + uTime * 1.75) * 0.018;
        wp.y += w1 + w2 + w3;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uRain;
      uniform float uLanternBoost;
      uniform vec4 uLightPos[16];
      uniform vec4 uLightCol[16];
      uniform int uLightCount;
      varying vec3 vWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }
      vec2 hash22(vec2 p) {
        float h = hash21(p);
        return vec2(h, hash21(p + h + 17.3));
      }
      vec2 rainRippleGrad(vec2 uv, float t) {
        vec2 g = floor(uv);
        vec2 f = fract(uv) - 0.5;
        vec2 rnd = hash22(g);
        if (rnd.x > 0.38) return vec2(0.0);
        vec2 center = (rnd - 0.5) * 0.44;
        vec2 d = f - center;
        float dist = length(d) + 0.0001;
        float phase = fract(t * 0.82 + rnd.y);
        float radius = phase * 0.44;
        float env = exp(-pow((dist - radius) * 20.0, 2.0)) * (1.0 - phase) * (1.0 - phase);
        float ringWave = sin((dist - radius) * 38.0) * env;
        return (d / dist) * ringWave;
      }
      void main() {
        vec2 p = vWorldPos.xz;
        float dist = length(cameraPosition - vWorldPos);
        // Distance-based wave anti-aliasing keeps distant lakes silky-smooth without zebra stripes
        float nearDetail = exp(-dist * 0.012);
        float midDetail = exp(-dist * 0.0055);

        // V10.1 Multi-directional domain-warped Gerstner-like wave normals (eliminates regular sine banding on open lakes)
        float warp = sin(p.x * 0.14 - p.y * 0.17 + uTime * 0.65) * 1.35 + cos(p.x * 0.09 + p.y * 0.13 - uTime * 0.52) * 1.15;
        vec2 pw = p + vec2(warp * 0.42, -warp * 0.36);

        float a1 = pw.x * 0.38 + pw.y * 0.27 + uTime * 1.32;
        float a2 = pw.x * -0.29 + pw.y * 0.49 - uTime * 1.08;
        float a3 = pw.x * 0.96 - pw.y * 0.78 + uTime * 1.88;
        float a4 = pw.x * 1.85 + pw.y * 1.54 - uTime * 2.45;
        float a5 = p.x * -0.64 - p.y * 0.41 + uTime * 1.54;

        // V12.9 High-frequency wind capillary micro-ripples to break smooth bands into liquid silk facets
        float c1 = pw.x * 2.75 - pw.y * 2.15 + uTime * 2.85;
        float c2 = pw.x * -3.40 - pw.y * 2.95 - uTime * 3.15;
        float capDetail = exp(-dist * 0.018);

        vec2 grad = vec2(
          (cos(a1) * 0.068 - cos(a2) * 0.058 - cos(a5) * 0.044) * (0.24 + 0.76 * midDetail)
            + (cos(a3) * 0.048 + cos(a4) * 0.028) * nearDetail
            + (cos(c1) * 0.022 - sin(c2) * 0.018) * capDetail,
          (sin(a1) * 0.048 + cos(a2) * 0.074 - sin(a5) * 0.040) * (0.24 + 0.76 * midDetail)
            + (-cos(a3) * 0.044 + cos(a4) * 0.026) * nearDetail
            + (sin(c1) * 0.020 + cos(c2) * 0.018) * capDetail
        );

        vec2 ripGrad = vec2(0.0);
        if (uRain > 0.05 && nearDetail > 0.06) {
          ripGrad += rainRippleGrad(p * 0.42, uTime) * 0.48;
          ripGrad += rainRippleGrad(p * 0.68 + vec2(7.3, 4.1), uTime * 1.14 + 0.37) * 0.34;
          ripGrad += rainRippleGrad(p * 1.05 + vec2(13.7, 9.2), uTime * 1.32 + 0.71) * 0.22;
          grad += ripGrad * uRain * nearDetail;
        }

        vec3 n = normalize(vec3(grad.x, 1.0, grad.y));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float NoV = max(dot(n, V), 0.0);
        float fresnel = pow(1.0 - NoV, 3.6);

        // V12.9 Translucent Subsurface Scattering (SSS) + deep wave-trough optical contrast
        float waveCrest = clamp(0.5 + grad.x * 2.3 + grad.y * 1.85, 0.0, 1.0);
        float troughAO = 0.74 + 0.32 * waveCrest;
        vec3 sDir = normalize(uSunDir);
        float sssPhase = pow(clamp(dot(V, -sDir + n * 0.55), 0.0, 1.0), 3.0);
        vec3 sssTint = mix(uShallowColor * 1.35, uSunColor * 0.78, 0.32);
        vec3 baseWater = mix(uDeepColor * 0.76, uShallowColor * 0.96, waveCrest * 0.56) * troughAO;
        baseWater += sssTint * sssPhase * (0.16 + 0.24 * waveCrest) * (1.0 - fresnel * 0.55);

        // V17.0 Deep-trough optical contrast + zenith-to-horizon dual-tone sky reflection
        vec3 R = reflect(-V, n);
        float reflElev = clamp(R.y, 0.0, 1.0);
        vec3 zenithRefl = mix(uDeepColor * 0.82, uSkyColor * 0.92, 0.65);
        vec3 horizonGlow = mix(uSkyColor * 1.04, mix(uFogColor, uSunColor * 0.76, 0.28), clamp(dist / 195.0, 0.0, 0.72));
        vec3 envRefl = mix(horizonGlow, zenithRefl, pow(reflElev, 0.62));
        vec3 col = mix(baseWater * (0.90 + 0.24 * waveCrest), envRefl, clamp(fresnel * 0.78 + 0.03, 0.0, 0.84));

        // V17.0 Dual-lobe "浮光跃金" sun/moon path + steep-crest micro-shimmer + diamond capillary sparkle glints
        float sunBroad = pow(max(dot(R, sDir), 0.0), 34.0) * 0.24;
        vec3 H = normalize(sDir + V);
        float NoH = max(dot(n, H), 0.0);
        float sunSharp = pow(NoH, 160.0) * 1.05;
        float diamondGlint = pow(NoH, 320.0) * 1.95 * (0.55 + 0.45 * sin(c1 * 1.4 - c2 * 1.1)) * midDetail;
        float crestFoam = pow(waveCrest, 5.2) * 0.075 * nearDetail;
        col += uSunColor * (sunBroad + sunSharp + max(diamondGlint, 0.0)) + mix(uSkyColor, uSunColor, 0.45) * crestFoam;

        // V11.7 Cinema-Grade Broken-Gold Anisotropic Lantern Reflections with Soft HDR Roll-off
        vec2 toCam = normalize(cameraPosition.xz - vWorldPos.xz + vec2(0.0001));
        vec2 perpCam = vec2(-toCam.y, toCam.x);
        float normalWarp = dot(grad, perpCam) * 4.8;
        float waveFacet = clamp(1.0 - abs(dot(grad, toCam) * 5.2), 0.0, 1.0);
        float specSparkle = 0.42 + 0.58 * pow(waveFacet, 1.6);
        float rippleGlint = length(ripGrad) * uRain * nearDetail;
        vec3 lanternAccum = vec3(0.0);

        for (int i = 0; i < 16; i++) {
          if (i >= uLightCount) break;
          vec3 lp = uLightPos[i].xyz;
          vec4 lc = uLightCol[i];
          vec2 d = vWorldPos.xz - lp.xz;
          float lateral = dot(d, perpCam);
          float along = dot(d, toCam);
          float jitter = sin(along * 1.45 - uTime * 2.6 + float(i) * 1.7) * 0.24 * nearDetail;
          float latDist = abs(lateral + normalWarp * (0.52 + max(along, 0.0) * 0.042) + jitter);
          float streakLen = clamp(lp.y * 2.4 + 7.5, 10.0, 32.0);
          float alongFade = smoothstep(-4.2, 1.0, along) * exp(-max(along, 0.0) / streakLen);
          float coreWidth = 0.68 + max(along, 0.0) * 0.095;
          float latCore = exp(-(latDist * latDist) / coreWidth);
          float latHalo = exp(-(latDist * latDist) / (coreWidth * 3.4)) * 0.22;
          float brokenRib = 0.48 + 0.68 * pow(max(0.0, sin(along * 3.1 + lateral * 0.95 + uTime * 3.5 + float(i) * 2.1)), 3.0) * nearDetail;
          float microGlint = brokenRib + rippleGlint * 1.05;
          // V17.0 Chromatic hot-ivory core to rich amber-gold halo transition on broken-gold lantern reflections
          vec3 coreCol = mix(lc.rgb, vec3(1.0, 0.94, 0.78), 0.42 * latCore);
          lanternAccum += coreCol * lc.a * alongFade * (latCore * 0.94 + latHalo) * specSparkle * microGlint * (0.34 + fresnel * 0.98) * (0.44 + uLanternBoost * 0.35);
        }

        // V17.0 Capillary wave-facet golden caustic sparkle & soft Reinhard highlight roll-off
        float capillarySparkle = pow(clamp(abs(sin(c1 * 1.35 + c2 * 0.85)) * waveFacet, 0.0, 1.0), 3.0) * capDetail;
        lanternAccum *= (0.94 + 0.38 * capillarySparkle);
        vec3 compressedLantern = lanternAccum / (vec3(1.0) + lanternAccum * 0.46);
        col += compressedLantern;

        // V17.0 Warm-lantern-kissed raindrop ring specular highlights with reduced grey monotony
        float lanternWarmth = clamp(length(compressedLantern) * 0.92, 0.0, 0.88);
        vec3 rippleTint = mix(uSkyColor * 1.05, vec3(1.0, 0.84, 0.54), lanternWarmth);
        col += rippleTint * rippleGlint * (0.24 + fresnel * 0.54 + lanternWarmth * 0.28);
        col = mix(col, uFogColor, clamp(1.0 - exp(-pow(dist * uFogDensity, 2.0)), 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  ctx.waterShaders.push(mat);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length, 56, 72).rotateX(-Math.PI / 2), mat);
  mesh.receiveShadow = true;
  return mesh;
}

// V5.5 Cinema-Grade Wet Flagstone Street Shader: Puddle Mirror Reflections + Analytic Raindrop Shimmer
export function createWetStreetMat(ctx, baseHex = 0x3f454f) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(baseHex) },
      uSkyColor: { value: new THREE.Color(0x283e5e) },
      uFogColor: { value: new THREE.Color(0x0c1424) },
      uFogDensity: { value: 0.008 },
      uRain: { value: 0.0 },
      uWetness: { value: 0.72 },
      uLanternBoost: { value: 1.5 },
      uLightPos: { value: ctx.reflectLightPos },
      uLightCol: { value: ctx.reflectLightCol },
      uLightCount: { value: 0 }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uSkyColor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uRain;
      uniform float uWetness;
      uniform float uLanternBoost;
      uniform vec4 uLightPos[16];
      uniform vec4 uLightCol[16];
      uniform int uLightCount;
      varying vec3 vWorldPos;
      varying vec3 vNormal;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
                   mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float rainSparkle(vec2 uv, float t) {
        vec2 g = floor(uv), f = fract(uv) - 0.5;
        float h = hash21(g);
        if (h > 0.35) return 0.0;
        float phase = fract(t * 0.92 + h * 7.3);
        float d = length(f);
        return exp(-pow((d - phase * 0.44) * 20.0, 2.0)) * (1.0 - phase) * (1.0 - phase);
      }
      void main() {
        // V12.2 Running-Bond Carved Flagstone Masonry + Micro-Grain Stone + Soft HDR Wet Puddle Reflections
        vec2 p = vWorldPos.xz;
        float rowIdx = floor(p.y * 0.42);
        vec2 gridUV = vec2(p.x * 0.52 + mod(rowIdx, 2.0) * 0.5, p.y * 0.42);
        vec2 cellId = floor(gridUV);
        vec2 tile = fract(gridUV);
        float mortar = smoothstep(0.035, 0.085, tile.x) * smoothstep(0.035, 0.085, tile.y)
                     * smoothstep(0.035, 0.085, 1.0 - tile.x) * smoothstep(0.035, 0.085, 1.0 - tile.y);
        float slabVar = 0.82 + 0.28 * hash21(cellId);
        float stoneGrain = 0.92 + 0.16 * noise2(p * 3.4);
        float puddleNoise = noise2(p * 0.13) * 0.62 + noise2(p * 0.34 + 3.1) * 0.38;
        float puddle = smoothstep(0.36, 0.66, puddleNoise) * uWetness;
        vec3 col = uBaseColor * slabVar * stoneGrain * (0.52 + 0.48 * mortar);
        // V15.6 Rain-soaked flagstone meniscus contrast + mortar specular occlusion
        float puddleRim = smoothstep(0.32, 0.44, puddleNoise) * (1.0 - smoothstep(0.46, 0.60, puddleNoise)) * uWetness;
        col *= mix(1.0, 0.74, puddle * 0.68 + puddleRim * 0.32);
        float topFace = smoothstep(0.4, 0.85, vNormal.y);
        col *= (0.65 + 0.35 * topFace);
        // V17.0 Per-flagstone deterministic micro-tilt normal + mortar bevel facet for realistic grazing specular breakup
        vec2 slabTilt = (vec2(hash21(cellId + 5.7), hash21(cellId + 19.3)) - 0.5) * 0.13 * (1.0 - puddle * 0.72);
        vec2 bevelN = ((vec2(1.0) - smoothstep(vec2(0.03), vec2(0.09), tile)) - smoothstep(vec2(0.91), vec2(0.97), tile)) * 0.22;
        vec3 microN = normalize(vNormal + vec3(slabTilt.x + bevelN.x, 0.0, slabTilt.y + bevelN.y) * topFace);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(microN, V), 0.0), 3.0);
        float mirrorMask = puddle * topFace * (0.36 + 0.64 * mortar);
        col = mix(col, uSkyColor * 0.96, mirrorMask * (0.22 + fresnel * 0.64));

        if (topFace > 0.5) {
          float rip = uRain > 0.05 ? (rainSparkle(p * 0.62, uTime) + rainSparkle(p * 0.98 + 4.1, uTime * 1.15) * 0.7) : 0.0;
          vec2 toCam = normalize(cameraPosition.xz - vWorldPos.xz + vec2(0.0001));
          vec2 perpCam = vec2(-toCam.y, toCam.x);
          vec3 lightAccum = vec3(0.0);
          for (int i = 0; i < 16; i++) {
            if (i >= uLightCount) break;
            vec3 lp = uLightPos[i].xyz;
            vec4 lc = uLightCol[i];
            vec2 d = vWorldPos.xz - lp.xz;
            float distXZ = length(d);
            float lateral = abs(dot(d, perpCam));
            float along = dot(d, toCam);
            float pool = exp(-(distXZ * distXZ) / 132.0);
            float streak = smoothstep(-3.8, 1.4, along) * exp(-max(along, 0.0) / 24.0) * exp(-(lateral * lateral) / (1.35 + max(along, 0.0) * 0.11));
            float wetBoost = (0.28 + puddle * 1.34) * (0.48 + uLanternBoost * 0.44);
            float slabFacet = 0.86 + 0.28 * clamp(dot(microN.xz, toCam) * 2.5 + 0.5, 0.0, 1.0);
            vec3 wetTint = mix(lc.rgb, vec3(1.0, 0.93, 0.76), 0.28 * streak * puddle);
            lightAccum += wetTint * lc.a * (pool * 0.34 + streak * (0.44 + fresnel * 0.92)) * wetBoost * slabFacet * (1.0 + rip * 0.68);
          }
          // Soft Reinhard highlight compression prevents washed-out white glare on multi-lantern streets
          vec3 compStreet = lightAccum / (vec3(1.0) + lightAccum * 0.46);
          col += compStreet;
          col += mix(uSkyColor * 0.95, vec3(1.0, 0.84, 0.56), clamp(length(compStreet) * 0.85, 0.25, 0.85)) * rip * puddle * uRain * 0.46;
        }
        float dist = length(cameraPosition - vWorldPos);
        col = mix(col, uFogColor, clamp(1.0 - exp(-pow(dist * uFogDensity, 2.0)), 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  ctx.wetStreetShaders.push(mat);
  return mat;
}

// V6.5 Feathered Volumetric Tyndall Sun Shafts (View-Angle Fresnel Edge Falloff eliminates hard cylinder edges!)
export function addSunShafts(ctx, parent, count, spreadX, spreadZ) {
  for (let i = 0; i < count; i++) {
    const h = 56 + Math.random() * 24;
    const geo = new THREE.CylinderGeometry(1.8, 9.2, h, 20, 1, true);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(0xffdfa8) }, uOpacity: { value: 0.095 } },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 V = normalize(cameraPosition - vWorldPos);
          // Smooth grazing-angle Fresnel feathering completely removes cylinder silhouettes!
          float edgeSoft = pow(abs(dot(normalize(vWorldNormal), V)), 2.2);
          float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
          gl_FragColor = vec4(uColor, edgeSoft * vertFade * uOpacity);
        }
      `
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set((Math.random() - 0.5) * spreadX, h * 0.46, (Math.random() - 0.5) * spreadZ);
    m.rotation.z = -0.32 + (Math.random() - 0.5) * 0.08;
    m.rotation.x = 0.14;
    parent.add(m);
    ctx.sunShaftMeshes.push(m);
  }
}
