import * as THREE from "three";
import { type CameraMode } from "@/store/astrolabeStore";

const RING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RING_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTickCount;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    float angleT = fract(vUv.x * uTickCount);
    float tick = smoothstep(0.055, 0.0, abs(angleT - 0.5));
    float majorT = fract(vUv.x * (uTickCount / 6.0));
    float majorTick = smoothstep(0.032, 0.0, abs(majorT - 0.5));

    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), viewDir)), 2.2);

    float brightness = 0.80 + tick * 0.28 + majorTick * 0.55 + fresnel * 0.6;
    float alpha = uOpacity * (0.68 + tick * 0.18 + majorTick * 0.34);

    gl_FragColor = vec4(uColor * brightness, alpha);
  }
`;

/**
 * 4-Ring 3D Antique Brass Armillary Sphere (Hỗn Thiên Nghi 4 vòng khắc độ 0°–360°).
 * Responds seamlessly to wheel longitude, spinVelocity, pointer tilt, and cameraMode.
 */
export class ArmillaryRings {
  readonly group = new THREE.Group();
  private rings: {
    mesh: THREE.Mesh;
    material: THREE.ShaderMaterial;
    baseTilt: THREE.Euler;
    speedMul: number;
  }[] = [];

  private spinPhase = 0;
  private tmpMetal = new THREE.Color("#d4af6a");

  constructor() {
    // 4 concentric brass meridian rings (Ecliptic, Equatorial, Solstitial Colure, Equinoctial Colure)
    const configs = [
      { radius: 4.55, tube: 0.012, ticks: 72, tilt: new THREE.Euler(0.32, 0.14, 0.08), speed: 0.075 },
      { radius: 3.92, tube: 0.010, ticks: 48, tilt: new THREE.Euler(-0.58, 0.42, 0.22), speed: -0.105 },
      { radius: 3.25, tube: 0.009, ticks: 36, tilt: new THREE.Euler(0.95, -0.36, -0.16), speed: 0.14 },
      { radius: 2.58, tube: 0.008, ticks: 24, tilt: new THREE.Euler(0.18, 0.88, -0.44), speed: -0.18 },
    ];

    for (const cfg of configs) {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 180);
      const mat = new THREE.ShaderMaterial({
        vertexShader: RING_VERTEX_SHADER,
        fragmentShader: RING_FRAGMENT_SHADER,
        uniforms: {
          uColor: { value: new THREE.Color("#d4af6a") },
          uOpacity: { value: 0.28 },
          uTickCount: { value: cfg.ticks },
        },
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.copy(cfg.tilt);
      this.group.add(mesh);
      this.rings.push({
        mesh,
        material: mat,
        baseTilt: cfg.tilt,
        speedMul: cfg.speed,
      });
    }

    this.group.position.set(0, 0, -5.0);
  }

  update(params: {
    delta: number;
    longitudeRad: number;
    spinVelocity: number;
    pointer: THREE.Vector2;
    cameraMode: CameraMode;
    aspect: number;
    reducedMotion: boolean;
    metalHex?: string;
  }) {
    const {
      delta,
      longitudeRad,
      spinVelocity,
      pointer,
      cameraMode,
      aspect,
      reducedMotion,
      metalHex,
    } = params;

    const velBoost = Math.min(3.2, Math.abs(spinVelocity) * 1.6);
    if (!reducedMotion) {
      this.spinPhase += delta * (0.24 + velBoost);
    }

    // Shift sphere subtly left on desktop Split Observatory Desk (`/projects/[slug]`)
    const targetX =
      cameraMode === "detail" && aspect >= 1.1 ? -Math.min(2.4, aspect * 1.35) : 0;
    const targetScale =
      cameraMode === "detail" ? 0.68 : cameraMode === "wheel" ? 0.92 : 1.0;

    this.group.position.x += (targetX - this.group.position.x) * Math.min(1, delta * 4);
    const nextScale = THREE.MathUtils.lerp(
      this.group.scale.x,
      targetScale,
      Math.min(1, delta * 4)
    );
    this.group.scale.setScalar(nextScale);

    this.group.rotation.y = pointer.x * 0.1 + longitudeRad * 0.35;
    this.group.rotation.x = pointer.y * 0.08;

    const baseOpacity =
      cameraMode === "overview" ? 0.32 : cameraMode === "natal" ? 0.28 : 0.24;

    const colorLerp = Math.min(1, delta * 3.6);
    if (metalHex) {
      this.tmpMetal.set(metalHex);
    }

    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (metalHex) {
        (r.material.uniforms.uColor.value as THREE.Color).lerp(
          this.tmpMetal,
          colorLerp
        );
      }
      r.material.uniforms.uOpacity.value = baseOpacity - i * 0.035;
      r.mesh.rotation.z =
        r.baseTilt.z +
        this.spinPhase * r.speedMul +
        longitudeRad * (0.45 + i * 0.16);
      r.mesh.rotation.y =
        r.baseTilt.y + Math.sin(this.spinPhase * 0.32 + i) * 0.14;
    }
  }

  dispose() {
    for (const r of this.rings) {
      r.mesh.geometry.dispose();
      r.material.dispose();
    }
  }
}
