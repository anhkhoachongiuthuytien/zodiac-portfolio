import * as THREE from "three";

/* ============================================================================
 * 1. SUN CORE & ANIMATED SOLAR CORONA FLARES
 * Adapted from abhay-byte/threejs_portfolio (IntroScene.jsx: SunMaterial & SunCoronaMaterial)
 * ============================================================================ */
const SUN_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SUN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTint;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise2d(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise2d(p); p *= 2.0; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.1);
    vec2 uv = vPosition.xy * 2.2;
    float t1 = fbm(uv + uTime * 0.14);
    float t2 = fbm(uv * 1.6 - uTime * 0.18 + 3.1);
    float spots = smoothstep(0.54, 0.62, t1 * t2);

    vec3 sunCore = vec3(1.0, 0.96, 0.78);
    vec3 sunMid = mix(vec3(0.96, 0.66, 0.22), uTint, 0.35);
    vec3 sunEdge = vec3(0.82, 0.28, 0.08);

    vec3 color = mix(sunCore, sunMid, t1);
    color = mix(color, sunEdge, fresnel * 0.68);
    color -= spots * vec3(0.28, 0.18, 0.08);
    color *= 0.96 + sin(uTime * 1.4) * 0.06;
    color += vec3(1.0, 0.85, 0.45) * fresnel * 0.75;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const CORONA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CORONA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTint;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise2d(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 center = vUv - 0.5;
    float dist = length(center);
    float angle = atan(center.y, center.x);
    float flare = noise2d(vec2(angle * 3.5, uTime * 0.35)) * 0.08;
    float radial = smoothstep(0.5, 0.06, dist + flare);
    float softHalo = pow(smoothstep(0.5, 0.0, dist), 2.4) * 0.52;
    float rays = pow(abs(sin(angle * 6.0 + uTime * 0.25)), 12.0)
               * smoothstep(0.48, 0.14, dist) * 0.24;

    vec3 coreColor = vec3(1.0, 0.94, 0.76);
    vec3 edgeColor = mix(vec3(0.92, 0.52, 0.18), uTint, 0.48);
    vec3 color = mix(edgeColor, coreColor, radial);
    float alpha = (radial * 0.42 + softHalo + rays) * smoothstep(0.5, 0.42, dist);
    gl_FragColor = vec4(color, alpha * 0.78);
  }
`;

/* ============================================================================
 * 2. PLANET SURFACE SHADERS
 * Adapted from abhay-byte/threejs_portfolio (Lava, Ice Crystal, Thin-Film Iridescent, Gas Giant)
 * ============================================================================ */
const PLANET_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const GAS_GIANT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBandA;
  uniform vec3 uBandB;
  uniform vec3 uAtmosphere;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    vec3 lightDir = normalize(vec3(0.75, 0.55, 0.65));
    float diff = smoothstep(-0.22, 0.95, dot(n, lightDir));
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.8);

    float storm = noise(vec2(vPosition.x * 3.0 + uTime * 0.08, vPosition.y * 7.5)) * 0.45
                + noise(vec2(vPosition.z * 5.0 - uTime * 0.06, vPosition.y * 12.0)) * 0.25;
    float bands = sin(vPosition.y * 11.0 + storm * 4.5) * 0.5 + 0.5;

    vec3 surf = mix(uBandA, uBandB, bands);
    vec3 lit = surf * (0.20 + diff * 0.92) + uAtmosphere * fresnel * 0.85;
    gl_FragColor = vec4(lit, 0.96);
  }
`;

const PLANET_RING_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    if (r < 0.52 || r > 0.99) discard;

    float t = (r - 0.52) / 0.47;
    float bands = 0.55 + 0.45 * sin(t * 42.0) * cos(t * 17.0);
    // Cassini division gap
    float gap = 1.0 - smoothstep(0.02, 0.0, abs(t - 0.58)) * 0.85;
    float edgeFade = smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.82, t);
    vec3 col = mix(uColorA, uColorB, t);
    gl_FragColor = vec4(col, bands * gap * edgeFade * 0.68);
  }
`;

const LAVA_PLANET_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise2d(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    vec3 lightDir = normalize(vec3(0.65, 0.5, 0.6));
    float diff = max(dot(n, lightDir), 0.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.5);

    vec2 uv = vPosition.xy * 3.4 + vPosition.z * 1.4;
    float n1 = noise2d(uv + uTime * 0.08);
    float n2 = noise2d(uv * 2.2 - uTime * 0.12);
    float cracks = smoothstep(0.42, 0.56, n1 * n2);

    vec3 darkBasalt = vec3(0.11, 0.06, 0.05) * (0.4 + diff * 0.8);
    vec3 magma = mix(vec3(0.95, 0.32, 0.12), vec3(1.0, 0.78, 0.28), n2);
    vec3 color = mix(darkBasalt, magma, cracks);
    color += vec3(0.95, 0.42, 0.18) * fresnel * 0.72;
    gl_FragColor = vec4(color, 0.96);
  }
`;

const ICE_PLANET_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewDir;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise2d(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise2d(p); p *= 2.05; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    vec3 lightDir = normalize(vec3(0.7, 0.55, 0.65));
    float diff = smoothstep(-0.22, 0.95, dot(n, lightDir));
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.8);
    vec3 h = normalize(lightDir + v);
    float spec = pow(max(dot(n, h), 0.0), 28.0);

    vec2 p = vec2(atan(vPosition.z, vPosition.x) * 1.4, vPosition.y * 2.4);
    float drift = fbm(p + vec2(uTime * 0.03, 0.0));
    float cracks = smoothstep(0.56, 0.72, fbm(p * 2.6 + drift * 1.6));
    float polarCap = smoothstep(0.62, 0.92, abs(vPosition.y));

    vec3 deepGlacier = vec3(0.04, 0.16, 0.28);
    vec3 cyanShelf = vec3(0.26, 0.68, 0.84);
    vec3 frostWhite = vec3(0.86, 0.96, 1.0);

    vec3 surf = mix(deepGlacier, cyanShelf, drift * 0.85 + cracks * 0.35);
    surf = mix(surf, frostWhite, polarCap * 0.55 + cracks * 0.22);
    vec3 color = surf * (0.24 + diff * 0.86) + frostWhite * fresnel * 0.78 + vec3(0.75, 0.95, 1.0) * spec * 0.45;
    gl_FragColor = vec4(color, 0.95);
  }
`;

const IRIDESCENT_PLANET_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  vec3 thinFilm(float cosTheta, float thickness) {
    float delta = thickness * cosTheta;
    return vec3(
      0.48 + 0.40 * cos(6.2831 * (delta * 0.75 + 0.05)),
      0.56 + 0.34 * cos(6.2831 * (delta * 0.75 + 0.28)),
      0.42 + 0.32 * cos(6.2831 * (delta * 0.75 + 0.52))
    );
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    vec3 lightDir = normalize(vec3(0.6, 0.7, 0.6));
    float diff = max(dot(n, lightDir), 0.0);
    float cosTheta = max(dot(n, v), 0.0);
    float fresnel = pow(1.0 - cosTheta, 2.7);
    vec3 h = normalize(lightDir + v);
    float spec = pow(max(dot(n, h), 0.0), 36.0);

    float thickness = 1.9 + sin(uTime * 0.45 + vPosition.x * 3.0) * 0.45
                          + sin(uTime * 0.32 + vPosition.y * 3.5) * 0.35;
    vec3 iri = thinFilm(cosTheta, thickness);
    vec3 base = vec3(0.05, 0.09, 0.08) * (0.35 + diff * 0.65);
    vec3 col = base + iri * (fresnel * 0.75 + 0.24) + vec3(0.95, 0.84, 0.55) * spec * 0.9;
    gl_FragColor = vec4(col, 0.95);
  }
`;

interface OrbitingPlanet {
  pivot: THREE.Group;
  body: THREE.Mesh;
  material: THREE.ShaderMaterial;
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
  orbitInclination: number;
  selfSpin: number;
  baseY: number;
  baseZ: number;
}

/**
 * 3D Orbital Planetary System + Turbulent FBM Sun with Animated Solar Corona & Flare Rays.
 * Inspired directly by abhay-byte/threejs_portfolio's IntroScene.jsx & HeroCanvas.jsx.
 */
export class PlanetarySystem {
  readonly group = new THREE.Group();
  private sunGroup = new THREE.Group();
  private sunMat: THREE.ShaderMaterial;
  private coronaMat: THREE.ShaderMaterial;
  private planets: OrbitingPlanet[] = [];
  private ringMaterials: THREE.ShaderMaterial[] = [];
  private orbitLines: THREE.LineLoop[] = [];
  private tmpTint = new THREE.Color("#f2c661");

  constructor() {
    // 1. RADIANT SUN + CORONA + 6 PULSING FLARE RAYS (positioned upper-right deep space)
    this.sunMat = new THREE.ShaderMaterial({
      vertexShader: SUN_VERTEX,
      fragmentShader: SUN_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uTint: { value: new THREE.Color("#f2c661") },
      },
    });
    const sunSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 48, 48),
      this.sunMat
    );
    this.sunGroup.add(sunSphere);

    this.coronaMat = new THREE.ShaderMaterial({
      vertexShader: CORONA_VERTEX,
      fragmentShader: CORONA_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uTint: { value: new THREE.Color("#f2c661") },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const coronaPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 4.4),
      this.coronaMat
    );
    coronaPlane.renderOrder = -1;
    this.sunGroup.add(coronaPlane);

    this.sunGroup.position.set(7.6, 3.6, -13.8);
    this.group.add(this.sunGroup);

    // 2. FIVE DISTINCT ORBITING SHADER PLANETS (including Ringed Gas Giant!)
    const sharedSphere = new THREE.SphereGeometry(1, 40, 40);

    // Planet A — Ringed Champagne-Gold Gas Giant (Saturnian, prominent upper-left/orbiting)
    this.addPlanet({
      geometry: sharedSphere,
      radius: 0.46,
      orbitRadius: 6.1,
      orbitSpeed: 0.075,
      orbitPhase: 2.55,
      orbitInclination: 0.22,
      selfSpin: 0.22,
      baseY: 1.85,
      baseZ: -8.0,
      hasRing: true,
      ringColors: ["#e7c77c", "#9e7b44"],
      material: new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: GAS_GIANT_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uBandA: { value: new THREE.Color("#2b1f12") },
          uBandB: { value: new THREE.Color("#d9b168") },
          uAtmosphere: { value: new THREE.Color("#f5d794") },
        },
        transparent: true,
      }),
    });

    // Planet B — Glacial Ice Crystal World (Aquarius/Neptunian, lower-left/right orbit)
    this.addPlanet({
      geometry: sharedSphere,
      radius: 0.36,
      orbitRadius: 5.5,
      orbitSpeed: -0.092,
      orbitPhase: 3.65,
      orbitInclination: -0.24,
      selfSpin: 0.28,
      baseY: -1.75,
      baseZ: -7.4,
      hasRing: true,
      ringColors: ["#8ce2f4", "#235570"],
      material: new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: ICE_PLANET_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
      }),
    });

    // Planet C — Molten Lava / Magma World (Scorpio/Aries, mid-lower orbit)
    this.addPlanet({
      geometry: sharedSphere,
      radius: 0.28,
      orbitRadius: 4.8,
      orbitSpeed: 0.12,
      orbitPhase: 5.45,
      orbitInclination: 0.3,
      selfSpin: 0.36,
      baseY: -1.45,
      baseZ: -6.8,
      hasRing: false,
      material: new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: LAVA_PLANET_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
      }),
    });

    // Planet D — Iridescent Emerald-Copper World (Virgo/Taurus, wide upper orbit)
    this.addPlanet({
      geometry: sharedSphere,
      radius: 0.32,
      orbitRadius: 6.9,
      orbitSpeed: 0.065,
      orbitPhase: 0.72,
      orbitInclination: -0.18,
      selfSpin: 0.24,
      baseY: 2.2,
      baseZ: -9.4,
      hasRing: false,
      material: new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: IRIDESCENT_PLANET_FRAGMENT,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
      }),
    });

    // Planet E — Cobalt Twilight Moon / Dwarf Planet (Libra/Gemini, inner orbit)
    this.addPlanet({
      geometry: sharedSphere,
      radius: 0.2,
      orbitRadius: 4.2,
      orbitSpeed: -0.15,
      orbitPhase: 1.55,
      orbitInclination: 0.38,
      selfSpin: 0.42,
      baseY: 1.15,
      baseZ: -6.4,
      hasRing: false,
      material: new THREE.ShaderMaterial({
        vertexShader: PLANET_VERTEX,
        fragmentShader: GAS_GIANT_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uBandA: { value: new THREE.Color("#101b3a") },
          uBandB: { value: new THREE.Color("#8ab4f8") },
          uAtmosphere: { value: new THREE.Color("#cce0ff") },
        },
        transparent: true,
      }),
    });
  }

  private addPlanet(cfg: {
    geometry: THREE.SphereGeometry;
    radius: number;
    orbitRadius: number;
    orbitSpeed: number;
    orbitPhase: number;
    orbitInclination: number;
    selfSpin: number;
    baseY: number;
    baseZ: number;
    hasRing: boolean;
    ringColors?: [string, string];
    material: THREE.ShaderMaterial;
  }) {
    const pivot = new THREE.Group();
    const body = new THREE.Mesh(cfg.geometry, cfg.material);
    body.scale.setScalar(cfg.radius);
    pivot.add(body);

    if (cfg.hasRing) {
      const ringMat = new THREE.ShaderMaterial({
        vertexShader: CORONA_VERTEX,
        fragmentShader: PLANET_RING_FRAGMENT,
        uniforms: {
          uColorA: { value: new THREE.Color(cfg.ringColors?.[0] ?? "#e7c77c") },
          uColorB: { value: new THREE.Color(cfg.ringColors?.[1] ?? "#9e7b44") },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(cfg.radius * 4.4, cfg.radius * 4.4),
        ringMat
      );
      ringMesh.rotation.x = Math.PI * 0.42;
      ringMesh.rotation.y = 0.28;
      pivot.add(ringMesh);
      this.ringMaterials.push(ringMat);
    }

    // Hairline elliptical orbital track in deep space
    const pts: THREE.Vector3[] = [];
    const segs = 96;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * cfg.orbitRadius,
          cfg.baseY + Math.sin(a) * cfg.orbitRadius * Math.sin(cfg.orbitInclination),
          cfg.baseZ + Math.sin(a) * cfg.orbitRadius * 0.45
        )
      );
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const orbitLine = new THREE.LineLoop(
      orbitGeo,
      new THREE.LineBasicMaterial({
        color: "#d4af6a",
        transparent: true,
        opacity: 0.08,
        depthWrite: false,
      })
    );
    this.orbitLines.push(orbitLine);
    this.group.add(orbitLine);

    this.group.add(pivot);
    this.planets.push({
      pivot,
      body,
      material: cfg.material,
      orbitRadius: cfg.orbitRadius,
      orbitSpeed: cfg.orbitSpeed,
      orbitPhase: cfg.orbitPhase,
      orbitInclination: cfg.orbitInclination,
      selfSpin: cfg.selfSpin,
      baseY: cfg.baseY,
      baseZ: cfg.baseZ,
    });
  }

  update(params: {
    elapsed: number;
    delta: number;
    longitudeRad: number;
    scrollProgress: number;
    pointer: THREE.Vector2;
    metalHex: string;
    reducedMotion: boolean;
  }) {
    const {
      elapsed,
      delta,
      longitudeRad,
      scrollProgress,
      pointer,
      metalHex,
      reducedMotion,
    } = params;

    const motion = reducedMotion ? 0.12 : 1.0;

    // Tint Sun Corona & orbital lines subtly with active cosmic realm
    this.tmpTint.set(metalHex);
    const lerpRate = Math.min(1, delta * 3.0);
    (this.sunMat.uniforms.uTint.value as THREE.Color).lerp(this.tmpTint, lerpRate);
    (this.coronaMat.uniforms.uTint.value as THREE.Color).lerp(this.tmpTint, lerpRate);
    this.sunMat.uniforms.uTime.value = elapsed;
    this.coronaMat.uniforms.uTime.value = elapsed;

    // Gentle Sun breathing & parallax arc on scroll
    const sunBreathe = 1.0 + Math.sin(elapsed * 0.85) * 0.025 * motion;
    this.sunGroup.scale.setScalar(sunBreathe);
    this.sunGroup.position.x = 7.6 - scrollProgress * 1.6 + pointer.x * 0.3;
    this.sunGroup.position.y = 3.6 - scrollProgress * 0.9 + pointer.y * 0.24;

    for (const line of this.orbitLines) {
      (line.material as THREE.LineBasicMaterial).color.lerp(this.tmpTint, lerpRate);
    }

    // Update all 5 orbiting planets (smoothly accelerated by ecliptic longitude + scroll)
    for (const p of this.planets) {
      p.material.uniforms.uTime.value = elapsed;
      const angle =
        p.orbitPhase +
        elapsed * p.orbitSpeed * motion +
        longitudeRad * 0.55 +
        scrollProgress * Math.PI * 0.8;

      p.pivot.position.x =
        Math.cos(angle) * p.orbitRadius + pointer.x * 0.24;
      p.pivot.position.y =
        p.baseY +
        Math.sin(angle) * p.orbitRadius * Math.sin(p.orbitInclination) +
        pointer.y * 0.18;
      p.pivot.position.z =
        p.baseZ + Math.sin(angle) * p.orbitRadius * 0.45;

      p.body.rotation.y += delta * p.selfSpin * motion;
      p.pivot.rotation.z = Math.sin(elapsed * 0.3 + p.orbitPhase) * 0.08;
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineLoop) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.ringMaterials.forEach((m) => m.dispose());
  }
}
