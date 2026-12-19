import * as THREE from "three";
import { ZODIAC_BY_ID, type ZodiacId } from "@/data/zodiac";

const LINE_VERTEX_SHADER = /* glsl */ `
  attribute float aProgress;
  varying float vProgress;
  void main() {
    vProgress = aProgress;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LINE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uDrawProgress;
  uniform float uOpacity;
  varying float vProgress;

  void main() {
    float reveal = smoothstep(uDrawProgress, uDrawProgress - 0.12, vProgress);
    if (reveal <= 0.01) discard;
    gl_FragColor = vec4(uColor, uOpacity * reveal);
  }
`;

const NODE_VERTEX_SHADER = /* glsl */ `
  attribute float aMag;
  uniform float uPixelRatio;
  uniform float uHighlight;
  varying float vMag;
  void main() {
    vMag = aMag;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((2.6 + aMag * 1.45) * (1.0 + uHighlight * 0.32) * uPixelRatio, 3.0, 14.0);
  }
`;

const NODE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vMag;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 28.0);
    float crossHair =
      (exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 5.0) +
       exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 5.0)) * 0.35;
    float alpha = clamp((core + crossHair * smoothstep(2.6, 3.8, vMag)) * uOpacity, 0.0, 1.0);
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.92), core * 0.72);
    gl_FragColor = vec4(col, alpha);
  }
`;

const ACCENT_HEX_BY_ZODIAC: Record<ZodiacId, string> = {
  aries: "#dfb16b",
  taurus: "#7ec49c",
  gemini: "#e6da9e",
  cancer: "#cbd7e6",
  leo: "#e7c66c",
  virgo: "#8ec4a2",
  libra: "#9cc3e8",
  scorpio: "#d97868",
  sagittarius: "#d9b475",
  capricorn: "#c7c0a5",
  aquarius: "#7dc7d6",
  pisces: "#78bfb8",
};

/**
 * Layer C — Interactive 3D RA/Dec Constellation Star Nodes & Self-Drawing Arcs.
 * When pointer approaches the constellation anchor, luminous brass/accent lines draw progressively.
 */
export class ConstellationLines {
  readonly group = new THREE.Group();
  private currentSignId: ZodiacId | null = null;
  private lineMesh: THREE.LineSegments | null = null;
  private nodePoints: THREE.Points | null = null;
  private lineMaterial: THREE.ShaderMaterial;
  private nodeMaterial: THREE.ShaderMaterial;

  private drawProgress = 0.35;
  private pointerProximity = 0;

  constructor(pixelRatio: number) {
    this.lineMaterial = new THREE.ShaderMaterial({
      vertexShader: LINE_VERTEX_SHADER,
      fragmentShader: LINE_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color("#d9bc82") },
        uDrawProgress: { value: 0.45 },
        uOpacity: { value: 0.55 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.nodeMaterial = new THREE.ShaderMaterial({
      vertexShader: NODE_VERTEX_SHADER,
      fragmentShader: NODE_FRAGMENT_SHADER,
      uniforms: {
        uColor: { value: new THREE.Color("#f4e5c4") },
        uOpacity: { value: 0.9 },
        uPixelRatio: { value: pixelRatio },
        uHighlight: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Positioned gracefully on the left cosmic margin so it complements right-flank Layer A/B sculptures
    this.group.position.set(-2.9, 0.4, -3.2);
    this.setZodiac("virgo");
  }

  setPixelRatio(dpr: number) {
    this.nodeMaterial.uniforms.uPixelRatio.value = dpr;
  }

  setZodiac(zodiacId: ZodiacId) {
    if (this.currentSignId === zodiacId) return;
    this.currentSignId = zodiacId;
    this.drawProgress = 0.08;

    if (this.lineMesh) {
      this.group.remove(this.lineMesh);
      this.lineMesh.geometry.dispose();
    }
    if (this.nodePoints) {
      this.group.remove(this.nodePoints);
      this.nodePoints.geometry.dispose();
    }

    const sign = ZODIAC_BY_ID[zodiacId];
    const scale = 3.2;

    // 3D star node positions with authentic subtle z-depth stratification
    const nodePositions = new Float32Array(sign.stars.length * 3);
    const nodeMags = new Float32Array(sign.stars.length);
    const starVecs: THREE.Vector3[] = [];

    sign.stars.forEach((star, i) => {
      const vx = ((star.x - 50) / 100) * scale;
      const vy = -((star.y - 50) / 100) * scale;
      const vz = (Math.sin(i * 2.1 + sign.order) * 0.35);
      starVecs.push(new THREE.Vector3(vx, vy, vz));
      nodePositions[i * 3] = vx;
      nodePositions[i * 3 + 1] = vy;
      nodePositions[i * 3 + 2] = vz;
      nodeMags[i] = star.mag;
    });

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
    nodeGeo.setAttribute("aMag", new THREE.BufferAttribute(nodeMags, 1));
    this.nodePoints = new THREE.Points(nodeGeo, this.nodeMaterial);
    this.group.add(this.nodePoints);

    // Progressive connecting line segments in RA/Dec order
    const edgeCount = sign.edges.length;
    const segPositions = new Float32Array(edgeCount * 2 * 3);
    const segProgress = new Float32Array(edgeCount * 2);

    sign.edges.forEach(([a, b], idx) => {
      const va = starVecs[a];
      const vb = starVecs[b];
      if (!va || !vb) return;
      const offset = idx * 6;
      segPositions[offset] = va.x;
      segPositions[offset + 1] = va.y;
      segPositions[offset + 2] = va.z;
      segPositions[offset + 3] = vb.x;
      segPositions[offset + 4] = vb.y;
      segPositions[offset + 5] = vb.z;

      const t0 = idx / Math.max(1, edgeCount);
      const t1 = (idx + 1) / Math.max(1, edgeCount);
      segProgress[idx * 2] = t0;
      segProgress[idx * 2 + 1] = t1;
    });

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(segPositions, 3));
    lineGeo.setAttribute("aProgress", new THREE.BufferAttribute(segProgress, 1));
    this.lineMesh = new THREE.LineSegments(lineGeo, this.lineMaterial);
    this.group.add(this.lineMesh);

    const accent = new THREE.Color(ACCENT_HEX_BY_ZODIAC[zodiacId]);
    this.lineMaterial.uniforms.uColor.value.copy(accent);
    this.nodeMaterial.uniforms.uColor.value.copy(accent);
  }

  update(params: {
    elapsed: number;
    delta: number;
    nightMix: number;
    zodiacId: ZodiacId;
    pointer: THREE.Vector2;
    aspect: number;
    reducedMotion: boolean;
  }) {
    const { elapsed, delta, nightMix, zodiacId, pointer, aspect, reducedMotion } =
      params;

    this.setZodiac(zodiacId);

    // Responsive safe placement so stars never clip on smaller screens
    const safeX = aspect < 1 ? -1.1 : -Math.min(3.15, aspect * 1.9);
    this.group.position.x = safeX;
    this.group.position.y =
      0.35 + (reducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.14);

    // Compute pointer proximity to the constellation's screen-space anchor (-0.45, 0.08)
    const distToAnchor = pointer.distanceTo(new THREE.Vector2(-0.45, 0.08));
    const targetProx = THREE.MathUtils.clamp(1.0 - distToAnchor * 1.15, 0, 1);
    this.pointerProximity += (targetProx - this.pointerProximity) * Math.min(1, delta * 5);

    // Lines self-draw progressively on activation and fully illuminate when pointer nears
    const targetDraw = Math.min(1.05, 0.58 + this.pointerProximity * 0.52);
    this.drawProgress += (targetDraw - this.drawProgress) * Math.min(1, delta * 2.4);

    this.lineMaterial.uniforms.uDrawProgress.value = this.drawProgress;
    this.lineMaterial.uniforms.uOpacity.value =
      nightMix * (0.34 + this.pointerProximity * 0.44);
    this.nodeMaterial.uniforms.uOpacity.value =
      nightMix * (0.72 + this.pointerProximity * 0.28);
    this.nodeMaterial.uniforms.uHighlight.value = this.pointerProximity;

    this.group.rotation.y = pointer.x * 0.12;
    this.group.rotation.x = -pointer.y * 0.08;
  }

  dispose() {
    if (this.lineMesh) this.lineMesh.geometry.dispose();
    if (this.nodePoints) this.nodePoints.geometry.dispose();
    this.lineMaterial.dispose();
    this.nodeMaterial.dispose();
  }
}
