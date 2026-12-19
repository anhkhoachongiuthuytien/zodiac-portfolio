import * as THREE from "three";

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uNightMix;
  uniform float uVelocity;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vBright;

  void main() {
    vec3 pos = position;

    // Subtle velocity parallax stretch along vertical scroll axis
    float velOffset = clamp(uVelocity, -2.5, 2.5) * (1.0 - uReducedMotion);
    pos.y += velOffset * 0.45 * (0.25 + fract(aPhase));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // CK42BB multi-frequency stellar scintillation (twinkle1 + twinkle2 + twinkle3)
    float t1 = sin(uTime * aSpeed * 1.8 + aPhase) * 0.16;
    float t2 = sin(uTime * aSpeed * 4.2 + aPhase * 2.1) * 0.08;
    float t3 = sin(uTime * aSpeed * 8.4 + aPhase * 3.0) * 0.04;
    float twinkle = mix(clamp(0.84 + t1 + t2 + t3, 0.45, 1.15), 0.9, uReducedMotion);

    float distScale = 26.0 / max(4.0, -mvPosition.z);
    gl_PointSize = clamp(aSize * distScale * uPixelRatio * twinkle, 1.2, 8.8);

    vColor = aColor;
    vBright = smoothstep(2.0, 4.2, aSize);
    vAlpha = twinkle * mix(0.0, 0.95, uNightMix);
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vBright;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Physical point-spread core + soft halo + CK42BB 4-point diffraction spikes on bright stars
    float core = exp(-d * d * 26.0);
    float halo = exp(-d * d * 7.5) * 0.45;
    float angle = atan(uv.y, uv.x);
    float spike = pow(abs(cos(angle * 2.0)), 28.0) * max(0.0, 1.0 - d * 2.3) * vBright * 0.55;
    float intensity = core + halo + spike;

    gl_FragColor = vec4(vColor * (0.88 + core * 0.48), intensity * vAlpha);
  }
`;

const NEBULA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Subtle Milky Way FBM nebula dust veil + upper Solar Corona glow for `/reflection`.
 * Strictly restrained museum palette: deep cosmic indigo, slate teal, and warm champagne dust.
 * Zero neon purple-pink gradients.
 */
const NEBULA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uNightMix;
  uniform float uCoronaMix;
  uniform float uLongitudeRad;
  uniform vec2 uPointer;
  uniform vec3 uNebulaBase;
  uniform vec3 uNebulaMid;
  uniform vec3 uNebulaDust;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    if (uNightMix <= 0.01) discard;

    vec2 uv = vUv;
    vec2 drift = vec2(uLongitudeRad * 0.14 + uTime * 0.008, -uTime * 0.005);

    // Diagonal Milky Way galactic band
    vec2 centered = uv - vec2(0.5);
    float bandAngle = 0.36;
    vec2 rotUv = vec2(
      centered.x * cos(bandAngle) - centered.y * sin(bandAngle),
      centered.x * sin(bandAngle) + centered.y * cos(bandAngle)
    );
    float galacticBand = exp(-rotUv.y * rotUv.y * 11.0);

    float n1 = fbm(uv * 3.2 + drift);
    float n2 = fbm(uv * 6.0 - drift * 0.6 + n1 * 0.5);

    // Live per-constellation cosmic nebula colors (morphed smoothly per frame)
    vec3 col = mix(uNebulaBase, uNebulaMid, smoothstep(0.32, 0.80, n1));
    col = mix(col, uNebulaDust, smoothstep(0.54, 0.88, n2) * 0.44);

    float nebulaMask = (galacticBand * 0.72 + 0.22) * smoothstep(0.28, 0.86, n1 * 0.7 + n2 * 0.45);
    float alpha = nebulaMask * 0.38 * uNightMix;

    // Gentle pointer starlight breath
    float pDist = length(uv - (uPointer * 0.5 + 0.5));
    col += uNebulaDust * exp(-pDist * pDist * 8.0) * 0.20 * uNightMix;

    // Upper Solar Corona halo for /reflection (illuminating downward onto deep night)
    if (uCoronaMix > 0.01) {
      vec2 coronaPos = vec2((uv.x - 0.5) * 1.15, (1.0 - uv.y) * 2.1);
      float coronaDist = length(coronaPos);
      float coronaFlare = exp(-coronaDist * coronaDist * 2.6) * (0.78 + 0.22 * n2);
      vec3 coronaGold = vec3(0.84, 0.69, 0.42);
      col += coronaGold * coronaFlare * 0.55 * uCoronaMix;
      alpha = max(alpha, coronaFlare * 0.38 * uCoronaMix * uNightMix);
    }

    gl_FragColor = vec4(col, alpha);
  }
`;

interface MeteorState {
  active: boolean;
  age: number;
  duration: number;
  nextSpawn: number;
  start: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
}

/**
 * Layer C — Procedural GPU Starfield, Milky Way FBM Nebula, Dust Motes & Shooting Stars.
 * Inspired by CK42BB/procedural-stars-threejs (strictly 4 draw calls with AdditiveBlending).
 */
export class StarfieldEngine {
  readonly group = new THREE.Group();
  readonly backdropGroup = new THREE.Group();
  private starMaterial: THREE.ShaderMaterial;
  private nebulaMaterial: THREE.ShaderMaterial;
  private dustMaterial: THREE.PointsMaterial;
  private dustPoints: THREE.Points;
  private meteors: {
    line: THREE.Line;
    material: THREE.LineBasicMaterial;
    positions: Float32Array;
    state: MeteorState;
  }[] = [];

  private enableShootingStars: boolean;
  private reducedMotion: boolean;

  constructor(options: {
    starCount: number;
    dustCount: number;
    pixelRatio: number;
    enableNebula: boolean;
    enableShootingStars: boolean;
    reducedMotion: boolean;
  }) {
    this.enableShootingStars = options.enableShootingStars;
    this.reducedMotion = options.reducedMotion;

    // 1. 3,600+ Blackbody Spectral Stars (76% M, 12% K, 8% G, 4% O/B/A)
    const starGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(options.starCount * 3);
    const colors = new Float32Array(options.starCount * 3);
    const sizes = new Float32Array(options.starCount);
    const phases = new Float32Array(options.starCount);
    const speeds = new Float32Array(options.starCount);

    const colM = new THREE.Color("#e8c8b6"); // M-class soft warm red-ivory
    const colK = new THREE.Color("#f0c992"); // K-class warm amber
    const colG = new THREE.Color("#f7ebd0"); // G-class solar champagne
    const colOB = new THREE.Color("#c4e0ff"); // O/B/A-class ice blue-white
    const tmpColor = new THREE.Color();

    for (let i = 0; i < options.starCount; i++) {
      // Deterministic pseudo-random spherical shell distribution
      const u = this.hash(i * 1.17 + 0.31);
      const v = this.hash(i * 2.43 + 0.73);
      const rRoll = this.hash(i * 3.71 + 0.19);
      const spectral = this.hash(i * 5.13 + 0.61);

      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 14 + rRoll * 26;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72;
      positions[i * 3 + 2] = -Math.abs(radius * Math.sin(phi) * Math.sin(theta)) - 4;

      if (spectral > 0.96) {
        tmpColor.copy(colOB);
        sizes[i] = 2.6 + rRoll * 2.2;
      } else if (spectral > 0.88) {
        tmpColor.copy(colG);
        sizes[i] = 2.0 + rRoll * 1.8;
      } else if (spectral > 0.76) {
        tmpColor.copy(colK);
        sizes[i] = 1.6 + rRoll * 1.4;
      } else {
        tmpColor.copy(colM);
        sizes[i] = 1.0 + rRoll * 1.25;
      }

      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;

      phases[i] = u * Math.PI * 2;
      speeds[i] = 0.45 + v * 1.15;
    }

    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    starGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    starGeo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));

    this.starMaterial = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: options.pixelRatio },
        uNightMix: { value: 0 },
        uVelocity: { value: 0 },
        uReducedMotion: { value: options.reducedMotion ? 1 : 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const starField = new THREE.Points(starGeo, this.starMaterial);
    starField.frustumCulled = false;
    this.group.add(starField);

    // 2. Milky Way FBM Nebula + Reflection Solar Corona Backdrop Plane
    this.nebulaMaterial = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX_SHADER,
      fragmentShader: NEBULA_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uNightMix: { value: 0 },
        uCoronaMix: { value: 0 },
        uLongitudeRad: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uNebulaBase: { value: new THREE.Color("#082920") },
        uNebulaMid: { value: new THREE.Color("#15634d") },
        uNebulaDust: { value: new THREE.Color("#6cd8ab") },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    if (options.enableNebula) {
      const nebulaPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(88, 52),
        this.nebulaMaterial
      );
      nebulaPlane.position.set(0, 0, -28);
      this.backdropGroup.add(nebulaPlane);
    }

    // 3. Drifting Nebula Dust Motes (visible gently in both Dawn as gold dust & Night as starlight dust)
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(options.dustCount * 3);
    for (let i = 0; i < options.dustCount; i++) {
      dustPos[i * 3] = (this.hash(i * 4.11) - 0.5) * 20;
      dustPos[i * 3 + 1] = (this.hash(i * 6.37) - 0.5) * 12;
      dustPos[i * 3 + 2] = -2 - this.hash(i * 8.19) * 10;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));

    this.dustMaterial = new THREE.PointsMaterial({
      color: new THREE.Color("#d9bd8a"),
      size: 0.045,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.dustPoints = new THREE.Points(dustGeo, this.dustMaterial);
    this.group.add(this.dustPoints);

    // 4. Two slender shooting star meteor streaks (8-12s natural cadence)
    for (let m = 0; m < 2; m++) {
      const meteorPositions = new Float32Array(6);
      const meteorGeo = new THREE.BufferGeometry();
      meteorGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(meteorPositions, 3)
      );
      const meteorMat = new THREE.LineBasicMaterial({
        color: m === 0 ? "#f7e8c8" : "#cfe4ff",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const line = new THREE.Line(meteorGeo, meteorMat);
      line.frustumCulled = false;
      this.group.add(line);

      this.meteors.push({
        line,
        material: meteorMat,
        positions: meteorPositions,
        state: {
          active: false,
          age: 0,
          duration: 1.15,
          nextSpawn: 3.5 + m * 6.5,
          start: new THREE.Vector3(),
          dir: new THREE.Vector3(-1, -0.45, 0).normalize(),
          speed: 14,
        },
      });
    }
  }

  private hash(n: number): number {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  setPixelRatio(dpr: number) {
    this.starMaterial.uniforms.uPixelRatio.value = dpr;
  }

  private tmpNebBase = new THREE.Color();
  private tmpNebMid = new THREE.Color();
  private tmpNebDust = new THREE.Color();

  update(params: {
    elapsed: number;
    delta: number;
    nightMix: number;
    coronaMix: number;
    longitudeRad: number;
    scrollVelocity: number;
    pointer: THREE.Vector2;
    nebulaBaseHex?: string;
    nebulaMidHex?: string;
    nebulaDustHex?: string;
  }) {
    const {
      elapsed,
      delta,
      nightMix,
      coronaMix,
      longitudeRad,
      scrollVelocity,
      pointer,
      nebulaBaseHex,
      nebulaMidHex,
      nebulaDustHex,
    } = params;

    this.starMaterial.uniforms.uTime.value = elapsed;
    this.starMaterial.uniforms.uNightMix.value = nightMix;
    this.starMaterial.uniforms.uVelocity.value = scrollVelocity;

    this.nebulaMaterial.uniforms.uTime.value = elapsed;
    this.nebulaMaterial.uniforms.uNightMix.value = nightMix;
    this.nebulaMaterial.uniforms.uCoronaMix.value = coronaMix;
    this.nebulaMaterial.uniforms.uLongitudeRad.value = longitudeRad;
    this.nebulaMaterial.uniforms.uPointer.value.copy(pointer);

    const lerpRate = Math.min(1, delta * 3.4);
    if (nebulaBaseHex) {
      this.tmpNebBase.set(nebulaBaseHex);
      (this.nebulaMaterial.uniforms.uNebulaBase.value as THREE.Color).lerp(
        this.tmpNebBase,
        lerpRate
      );
    }
    if (nebulaMidHex) {
      this.tmpNebMid.set(nebulaMidHex);
      (this.nebulaMaterial.uniforms.uNebulaMid.value as THREE.Color).lerp(
        this.tmpNebMid,
        lerpRate
      );
    }
    if (nebulaDustHex) {
      this.tmpNebDust.set(nebulaDustHex);
      (this.nebulaMaterial.uniforms.uNebulaDust.value as THREE.Color).lerp(
        this.tmpNebDust,
        lerpRate
      );
      this.dustMaterial.color.lerp(this.tmpNebDust, lerpRate);
    }

    // Subtle galactic rotation tracking ecliptic longitude
    this.group.rotation.y = -longitudeRad * 0.16 + pointer.x * 0.03;
    this.group.rotation.x = pointer.y * 0.025;

    // Dust drifts gently with scroll velocity
    if (!this.reducedMotion) {
      this.dustPoints.rotation.y = elapsed * 0.015;
      this.dustPoints.position.y =
        ((elapsed * 0.06 + scrollVelocity * 0.2) % 2) - 1;
    }
    this.dustMaterial.opacity = THREE.MathUtils.lerp(0.14, 0.36, nightMix);
    this.dustMaterial.blending =
      nightMix > 0.5 ? THREE.AdditiveBlending : THREE.NormalBlending;

    // Update shooting stars (only on deep night sky)
    if (!this.enableShootingStars || nightMix < 0.4) {
      for (const m of this.meteors) m.material.opacity = 0;
      return;
    }

    for (let idx = 0; idx < this.meteors.length; idx++) {
      const m = this.meteors[idx];
      const st = m.state;
      if (!st.active) {
        if (elapsed >= st.nextSpawn) {
          st.active = true;
          st.age = 0;
          st.duration = 0.95 + this.hash(elapsed + idx * 7.3) * 0.5;
          const sx = 4 + this.hash(elapsed * 1.9 + idx) * 9;
          const sy = 2.5 + this.hash(elapsed * 3.1 + idx) * 4;
          st.start.set(sx, sy, -12 - idx * 3);
          st.dir
            .set(
              -0.95 - this.hash(elapsed + idx) * 0.25,
              -0.38 - this.hash(elapsed * 2.3 + idx) * 0.22,
              0.08
            )
            .normalize();
          st.speed = 13 + this.hash(elapsed * 4.1 + idx) * 5;
        }
      } else {
        st.age += delta;
        const t = st.age / st.duration;
        if (t >= 1) {
          st.active = false;
          st.nextSpawn = elapsed + 8 + this.hash(elapsed * 5.7 + idx) * 4.5;
          m.material.opacity = 0;
        } else {
          const headDist = st.age * st.speed;
          const tailLen = 2.2 * Math.sin(t * Math.PI);
          const hx = st.start.x + st.dir.x * headDist;
          const hy = st.start.y + st.dir.y * headDist;
          const hz = st.start.z + st.dir.z * headDist;

          m.positions[0] = hx;
          m.positions[1] = hy;
          m.positions[2] = hz;
          m.positions[3] = hx - st.dir.x * tailLen;
          m.positions[4] = hy - st.dir.y * tailLen;
          m.positions[5] = hz - st.dir.z * tailLen;
          m.line.geometry.attributes.position.needsUpdate = true;
          m.material.opacity = Math.sin(t * Math.PI) * 0.78 * nightMix;
        }
      }
    }
  }

  dispose() {
    for (const root of [this.group, this.backdropGroup]) {
      root.traverse((obj) => {
        if (obj instanceof THREE.Points || obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    }
  }
}
