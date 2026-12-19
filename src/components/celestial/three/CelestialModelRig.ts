import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { type ZodiacId } from "@/data/zodiac";
import { withBasePath } from "@/lib/assetPath";

export const LAYER_A_MODEL_PATHS: Partial<Record<ZodiacId, string>> = {
  leo: withBasePath("/models/leo-lion.glb"),
  scorpio: withBasePath("/models/scorpio-scorpion.glb"),
  cancer: withBasePath("/models/cancer-crab.glb"),
  pisces: withBasePath("/models/pisces-fish.glb"),
  aries: withBasePath("/models/aries-ram.glb"),
  taurus: withBasePath("/models/taurus-bull.glb"),
};

const MODEL_ACCENT_HEX: Record<ZodiacId, string> = {
  aries: "#e3b76f",
  taurus: "#83c49d",
  gemini: "#e6da9e",
  cancer: "#cbd7e6",
  leo: "#ebd07a",
  virgo: "#8ec4a2",
  libra: "#a2c9ec",
  scorpio: "#d97a6c",
  sagittarius: "#d9b475",
  capricorn: "#c7c0a5",
  aquarius: "#7dc7d6",
  pisces: "#84cbc4",
};

const SCULPTURE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = viewMatrix * worldPos;
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

/**
 * Museum-grade Celestial Sculpture Material:
 * Brushed matte antique brass & starlight obsidian glass + crisp Fresnel rim glow.
 * Harmonizes all CC0 `.glb` meshes into one cohesive observatory art direction.
 */
const SCULPTURE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform vec3 uRimColor;
  uniform vec3 uPointerWorld;
  uniform float uOpacity;
  uniform float uTime;

  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;
  varying vec3 vViewDir;

  void main() {
    if (uOpacity <= 0.01) discard;

    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    // Key observatory lamp (warm brass from upper left) + cool cosmic fill from lower right
    vec3 keyDir = normalize(vec3(-0.6, 0.85, 0.7));
    vec3 fillDir = normalize(vec3(0.75, -0.35, 0.5));

    float keyDiff = max(dot(N, keyDir), 0.0);
    float fillDiff = max(dot(N, fillDir), 0.0);

    // Brushed metallic specular highlight
    vec3 H = normalize(keyDir + V);
    float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.55;

    // Fresnel astronomical rim glow
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Interactive pointer starlight lantern grazing the sculpture ridges
    vec3 toPointer = uPointerWorld - vWorldPos;
    float pDist = length(toPointer);
    float pointerGlow = exp(-pDist * pDist * 0.22) * (0.45 + 0.55 * max(dot(N, normalize(toPointer)), 0.0));

    // Subtle longitudinal starlight shimmer
    float shimmer = 0.94 + 0.06 * sin(uTime * 1.4 + vWorldPos.y * 3.0);

    vec3 body = uBaseColor * (0.28 + keyDiff * 0.68) + vec3(0.10, 0.16, 0.25) * fillDiff * 0.42;
    vec3 col = body * shimmer
      + uRimColor * (fresnel * 1.15 + spec * 0.75)
      + mix(uRimColor, vec3(0.98, 0.94, 0.82), 0.5) * pointerGlow * 0.55;

    // Glass-brass semi-translucency: rim is crisper than core so underlying starfield breathes subtly
    float alpha = clamp(uOpacity * (0.64 + fresnel * 0.36), 0.0, 0.94);

    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Layer A — Real CC0 `.glb` Zodiac Sculptures (`GLTFLoader` + `SkeletonUtils.clone`).
 * Lazy-loaded on demand per route/zodiac, auto-normalized via Box3, never uses primitive animal shapes.
 */
export class CelestialModelRig {
  readonly group = new THREE.Group();
  private loader = new GLTFLoader();
  private templateCache = new Map<ZodiacId, THREE.Object3D>();
  private loadingSet = new Set<ZodiacId>();
  private instanceCache = new Map<
    ZodiacId,
    { root: THREE.Group; material: THREE.ShaderMaterial }
  >();

  private activeSign: ZodiacId | null = null;
  private disposed = false;

  constructor() {
    this.group.position.set(2.8, 0.05, -2.5);
  }

  hasModelFor(zodiacId: ZodiacId): boolean {
    return Boolean(LAYER_A_MODEL_PATHS[zodiacId]);
  }

  private ensureLoaded(zodiacId: ZodiacId) {
    const path = LAYER_A_MODEL_PATHS[zodiacId];
    if (!path || this.instanceCache.has(zodiacId) || this.loadingSet.has(zodiacId)) {
      return;
    }

    const cachedTemplate = this.templateCache.get(zodiacId);
    if (cachedTemplate) {
      this.createInstance(zodiacId, cachedTemplate);
      return;
    }

    this.loadingSet.add(zodiacId);
    this.loader.load(
      path,
      (gltf) => {
        this.loadingSet.delete(zodiacId);
        if (this.disposed) return;
        this.templateCache.set(zodiacId, gltf.scene);
        this.createInstance(zodiacId, gltf.scene);
      },
      undefined,
      () => {
        this.loadingSet.delete(zodiacId);
      }
    );
  }

  private createInstance(zodiacId: ZodiacId, template: THREE.Object3D) {
    if (this.instanceCache.has(zodiacId)) return;

    const cloned = SkeletonUtils.clone(template);
    const holder = new THREE.Group();
    holder.add(cloned);

    // Measure & normalize model scale cleanly (apply scale before scaled center offset!)
    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const targetSpan = zodiacId === "leo" ? 2.35 : 2.15;
    const scaleFactor = targetSpan / maxDim;

    cloned.scale.setScalar(scaleFactor);
    cloned.position.copy(center).multiplyScalar(-scaleFactor);

    // Orient gracefully toward the viewer
    if (zodiacId === "leo" || zodiacId === "taurus" || zodiacId === "aries") {
      cloned.rotation.y = -0.58;
    } else if (zodiacId === "scorpio" || zodiacId === "cancer") {
      cloned.rotation.x = 0.34;
      cloned.rotation.y = -0.45;
    } else if (zodiacId === "pisces") {
      cloned.rotation.y = -0.65;
    }

    const material = new THREE.ShaderMaterial({
      vertexShader: SCULPTURE_VERTEX_SHADER,
      fragmentShader: SCULPTURE_FRAGMENT_SHADER,
      uniforms: {
        uBaseColor: { value: new THREE.Color("#5a4a33") },
        uRimColor: { value: new THREE.Color(MODEL_ACCENT_HEX[zodiacId]) },
        uPointerWorld: { value: new THREE.Vector3(2.8, 0, -2.0) },
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: true,
    });

    cloned.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.material = material;
        node.frustumCulled = false;
      }
    });

    holder.visible = false;
    this.group.add(holder);
    this.instanceCache.set(zodiacId, { root: holder, material });
  }

  update(params: {
    elapsed: number;
    delta: number;
    zodiacId: ZodiacId;
    nightMix: number;
    isDetailPage: boolean;
    scrollVelocity: number;
    pointer: THREE.Vector2;
    pointerWorld: THREE.Vector3;
    aspect: number;
    reducedMotion: boolean;
  }) {
    const {
      elapsed,
      delta,
      zodiacId,
      nightMix,
      isDetailPage,
      scrollVelocity,
      pointer,
      pointerWorld,
      aspect,
      reducedMotion,
    } = params;

    if (this.hasModelFor(zodiacId)) {
      this.activeSign = zodiacId;
      this.ensureLoaded(zodiacId);
    } else {
      this.activeSign = null;
    }

    // Keep Dawn `/` parchment clean (Armillary Rings + gold dust only); show 3D sculptures on Deep Night pages
    // On detail pages, frame sculpture cleanly in the open central-right observatory sky so it never clashes with Marginalia
    const safeX =
      aspect < 1
        ? 0.0
        : isDetailPage
          ? Math.min(0.65, aspect * 0.38)
          : Math.min(2.75, aspect * 1.55);
    const safeY = aspect < 1 ? -1.4 : isDetailPage ? 0.32 : 0.08;
    const safeZ = isDetailPage ? -3.05 : -2.55;
    const floatY = reducedMotion ? 0 : Math.sin(elapsed * 0.72) * 0.14;
    this.group.position.set(safeX, safeY + floatY, safeZ);

    const targetTiltY = pointer.x * 0.26 + Math.sin(elapsed * 0.25) * (reducedMotion ? 0 : 0.14);
    const targetTiltX = -pointer.y * 0.14 + THREE.MathUtils.clamp(scrollVelocity * 0.09, -0.25, 0.25);

    const baseNightColor = new THREE.Color("#5c4d38");
    const baseDawnColor = new THREE.Color("#9e7d47");

    const mobileAttenuation = aspect < 1 ? 0.42 : 1.0;
    for (const [signId, inst] of this.instanceCache.entries()) {
      const isCurrent = signId === this.activeSign;
      // Zero intrusion on light Dawn `/`; luminous museum sculpture on Deep Night sky
      const desiredOpacity = isCurrent
        ? nightMix * (isDetailPage ? 0.78 : 0.74) * mobileAttenuation
        : 0;

      const currOp = inst.material.uniforms.uOpacity.value as number;
      const nextOp = currOp + (desiredOpacity - currOp) * Math.min(1, delta * 3.8);
      inst.material.uniforms.uOpacity.value = nextOp;
      inst.material.uniforms.uTime.value = elapsed;
      inst.material.uniforms.uPointerWorld.value.copy(pointerWorld);
      inst.material.uniforms.uBaseColor.value
        .copy(baseDawnColor)
        .lerp(baseNightColor, nightMix);

      inst.root.visible = nextOp > 0.015;
      if (inst.root.visible) {
        inst.root.rotation.y += (targetTiltY - inst.root.rotation.y) * Math.min(1, delta * 4);
        inst.root.rotation.x += (targetTiltX - inst.root.rotation.x) * Math.min(1, delta * 4);
      }
    }
  }

  dispose() {
    this.disposed = true;
    for (const { root, material } of this.instanceCache.values()) {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      material.dispose();
    }
    this.instanceCache.clear();
    this.templateCache.clear();
  }
}
