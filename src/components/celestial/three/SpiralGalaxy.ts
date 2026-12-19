import * as THREE from "three";

/* ============================================================================
 * PROCEDURAL LOGARITHMIC SPIRAL GALAXY
 * Adapted from sugaith/react-three-fiber-shader-galaxy (`galaxy.vert` / `galaxy.frag`)
 * ============================================================================ */
const GALAXY_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute vec3 aColor;
  attribute float aRadius;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSpinOffset;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Differential galactic rotation (inner stars orbit slightly faster than outer arms)
    float angle = (uTime * 0.045 + uSpinOffset) / max(0.6, sqrt(aRadius));
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    gl_PointSize = clamp(aScale * (34.0 / max(4.0, -mvPos.z)) * uPixelRatio, 1.4, 7.2);
    vColor = aColor;
    vAlpha = clamp(1.0 - aRadius / 13.5, 0.22, 0.92);
  }
`;

const GALAXY_FRAGMENT = /* glsl */ `
  uniform vec3 uTint;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5)) * 2.0;
    if (d > 1.0) discard;
    float glow = pow(1.0 - d, 1.85);
    vec3 col = mix(vColor, uTint, 0.35);
    gl_FragColor = vec4(col * (0.95 + glow * 0.45), glow * vAlpha * 0.76);
  }
`;

export class SpiralGalaxy {
  readonly group = new THREE.Group();
  private material: THREE.ShaderMaterial;
  private points: THREE.Points;
  private tmpTint = new THREE.Color("#d4af6a");

  constructor(pixelRatio: number, reducedMotion: boolean) {
    const count = reducedMotion ? 900 : 2200;
    const branches = 4;
    const maxRadius = 11.5;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const radii = new Float32Array(count);

    const innerColor = new THREE.Color("#f6e4b8");
    const outerColor = new THREE.Color("#5c85b8");
    const mixed = new THREE.Color();

    const hash = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };

    for (let i = 0; i < count; i++) {
      const rNorm = Math.pow(hash(i * 1.37 + 0.11), 1.45);
      const radius = 0.4 + rNorm * maxRadius;
      const branchAngle = ((i % branches) / branches) * Math.PI * 2;
      const spinAngle = radius * 0.72;

      const rx = (hash(i * 2.71) - 0.5) * (0.45 + rNorm * 1.45);
      const ry = (hash(i * 3.91) - 0.5) * (0.18 + rNorm * 0.55);
      const rz = (hash(i * 5.17) - 0.5) * (0.45 + rNorm * 1.45);

      positions[i * 3] = Math.cos(branchAngle + spinAngle) * radius + rx;
      positions[i * 3 + 1] = ry;
      positions[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * radius + rz;

      mixed.copy(innerColor).lerp(outerColor, rNorm);
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;

      scales[i] = 0.65 + hash(i * 7.13) * 1.5;
      radii[i] = radius;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader: GALAXY_VERTEX,
      fragmentShader: GALAXY_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uSpinOffset: { value: 0 },
        uTint: { value: new THREE.Color("#d4af6a") },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geo, this.material);
    this.group.add(this.points);

    // Tilted majestically in deep cosmic background
    this.group.position.set(0, -0.6, -15.5);
    this.group.rotation.set(0.58, 0.12, -0.26);
  }

  setPixelRatio(dpr: number) {
    this.material.uniforms.uPixelRatio.value = dpr;
  }

  update(params: {
    elapsed: number;
    delta: number;
    longitudeRad: number;
    scrollProgress: number;
    metalHex: string;
    reducedMotion: boolean;
  }) {
    const { elapsed, delta, longitudeRad, scrollProgress, metalHex, reducedMotion } =
      params;
    this.material.uniforms.uTime.value = reducedMotion ? 0 : elapsed;
    this.material.uniforms.uSpinOffset.value = longitudeRad * 0.4 + scrollProgress * 1.2;

    this.tmpTint.set(metalHex);
    (this.material.uniforms.uTint.value as THREE.Color).lerp(
      this.tmpTint,
      Math.min(1, delta * 3.0)
    );

    this.group.rotation.x = 0.56 + scrollProgress * 0.18;
    this.group.rotation.z = -0.24 - scrollProgress * 0.12;
  }

  dispose() {
    this.points.geometry.dispose();
    this.material.dispose();
  }
}
