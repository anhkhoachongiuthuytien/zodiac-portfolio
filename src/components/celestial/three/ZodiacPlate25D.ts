import * as THREE from "three";
import { ZODIAC_BY_ID, type ZodiacId } from "@/data/zodiac";
import { LAYER_A_MODEL_PATHS } from "./CelestialModelRig";

const PLATE_ACCENT_HEX: Record<ZodiacId, string> = {
  aries: "#e3b76f",
  taurus: "#83c49d",
  gemini: "#ede2a8",
  cancer: "#cbd7e6",
  leo: "#ebd07a",
  virgo: "#94cca9",
  libra: "#a2c9ec",
  scorpio: "#d97a6c",
  sagittarius: "#e2be7d",
  capricorn: "#cfc8aa",
  aquarius: "#84d0de",
  pisces: "#84cbc4",
};

const PLATE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScrollVelocity;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle low-gravity celestial silk wave along PlaneGeometry(w, h, 32, 16)
    float motion = 1.0 - uReducedMotion;
    float vel = clamp(uScrollVelocity, -2.0, 2.0);
    float wave = sin(uv.x * 4.5 + uTime * 0.9) * cos(uv.y * 3.8 + uTime * 0.7) * 0.085;
    pos.z += (wave + vel * (uv.y - 0.5) * 0.16) * motion;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const PLATE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uAccent;
  uniform vec3 uPointerWorld;
  uniform float uTime;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    if (uOpacity <= 0.01) discard;

    vec2 centered = vUv - vec2(0.5);
    float radial = length(centered) * 2.0;
    if (radial > 1.0) discard;

    // Soft circular museum medallion vignette (never shows harsh box corners)
    float mask = smoothstep(1.0, 0.76, radial);

    vec4 tex = texture2D(uMap, vUv);
    float lineLum = max(tex.r, max(tex.g, tex.b));

    // Shimmering starlight sweeping gently across the engraved strokes
    float glintBand = sin((vUv.x * 1.4 - vUv.y * 0.9) * 8.0 - uTime * 1.5);
    float glint = smoothstep(0.65, 1.0, glintBand) * lineLum * 0.55;

    // Interactive uPointerWorld observatory lantern brightening nearby constellation strokes
    float pDist = length(uPointerWorld.xy - vWorldPos.xy);
    float lantern = exp(-pDist * pDist * 0.42);

    vec3 col = mix(tex.rgb, uAccent, 0.35 + lantern * 0.45)
      + vec3(0.98, 0.94, 0.84) * (glint + lantern * lineLum * 0.72);

    float alpha = tex.a * mask * uOpacity * (0.68 + lantern * 0.42);
    if (alpha <= 0.01) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

/**
 * Layer B — High-Resolution (1024×1024) 2.5D Engraved Astronomical Shader Plates
 * on `PlaneGeometry(3.3, 3.3, 32, 16)` for complex constellations
 * (Virgo, Sagittarius, Aquarius, Gemini, Capricorn).
 */
export class ZodiacPlate25D {
  readonly group = new THREE.Group();
  private mesh: THREE.Mesh;
  private material: THREE.ShaderMaterial;
  private textureCache = new Map<ZodiacId, THREE.CanvasTexture>();
  private currentSign: ZodiacId | null = null;

  constructor(reducedMotion: boolean) {
    const geometry = new THREE.PlaneGeometry(3.3, 3.3, 32, 16);
    const placeholderTex = this.getOrCreatePlateTexture("virgo");

    this.material = new THREE.ShaderMaterial({
      vertexShader: PLATE_VERTEX_SHADER,
      fragmentShader: PLATE_FRAGMENT_SHADER,
      uniforms: {
        uMap: { value: placeholderTex },
        uAccent: { value: new THREE.Color(PLATE_ACCENT_HEX.virgo) },
        uPointerWorld: { value: new THREE.Vector3(2.8, 0, -2.5) },
        uTime: { value: 0 },
        uScrollVelocity: { value: 0 },
        uOpacity: { value: 0 },
        uReducedMotion: { value: reducedMotion ? 1 : 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.group.add(this.mesh);
    this.group.position.set(2.85, 0.08, -2.6);
  }

  isPlateSign(zodiacId: ZodiacId): boolean {
    return !LAYER_A_MODEL_PATHS[zodiacId];
  }

  /**
   * Synthesizes a 1024×1024 museum-grade antique celestial engraving texture
   * (astrolabe meridians, 72 degree graduations, RA/Dec star geometry, constellation arcs & flares).
   */
  private getOrCreatePlateTexture(zodiacId: ZodiacId): THREE.CanvasTexture {
    const existing = this.textureCache.get(zodiacId);
    if (existing) return existing;

    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      const sign = ZODIAC_BY_ID[zodiacId];
      const cx = size / 2;
      const cy = size / 2;
      const accent = PLATE_ACCENT_HEX[zodiacId];

      ctx.clearRect(0, 0, size, size);

      // Soft ambient celestial medallion glow
      const radGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 460);
      radGrad.addColorStop(0, "rgba(222, 194, 134, 0.14)");
      radGrad.addColorStop(0.65, "rgba(120, 155, 195, 0.06)");
      radGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 460, 0, Math.PI * 2);
      ctx.fill();

      // Concentric engraved astrolabe meridian rings
      const rings = [448, 412, 344, 236];
      rings.forEach((r, idx) => {
        ctx.save();
        ctx.strokeStyle =
          idx === 0
            ? "rgba(224, 194, 132, 0.72)"
            : idx === 1
              ? "rgba(224, 194, 132, 0.45)"
              : "rgba(186, 206, 230, 0.24)";
        ctx.lineWidth = idx === 0 ? 2.2 : 1.3;
        if (idx === 2) ctx.setLineDash([5, 10]);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 72 engraved ecliptic graduation ticks
      for (let t = 0; t < 72; t++) {
        const a = (t * 5 * Math.PI) / 180;
        const isMajor = t % 6 === 0;
        const rIn = isMajor ? 412 : 430;
        const rOut = 448;
        ctx.strokeStyle = isMajor
          ? "rgba(235, 208, 148, 0.85)"
          : "rgba(218, 190, 132, 0.42)";
        ctx.lineWidth = isMajor ? 2.1 : 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
        ctx.stroke();
      }

      // 12 radial celestial house hairlines
      for (let h = 0; h < 12; h++) {
        const a = (h * 30 * Math.PI) / 180;
        ctx.strokeStyle = "rgba(218, 190, 132, 0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120);
        ctx.lineTo(cx + Math.cos(a) * 412, cy + Math.sin(a) * 412);
        ctx.stroke();
      }

      // Cardinal crosshair axes
      ctx.strokeStyle = "rgba(224, 194, 132, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 460, cy);
      ctx.lineTo(cx + 460, cy);
      ctx.moveTo(cx, cy - 460);
      ctx.lineTo(cx, cy + 460);
      ctx.stroke();

      // Engraved Constellation Lines in RA/Dec order
      const mapCoord = (v: number) => 200 + (v / 100) * 624;
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2.6;
      for (const [aIdx, bIdx] of sign.edges) {
        const sa = sign.stars[aIdx];
        const sb = sign.stars[bIdx];
        if (!sa || !sb) continue;
        ctx.beginPath();
        ctx.moveTo(mapCoord(sa.x), mapCoord(sa.y));
        ctx.lineTo(mapCoord(sb.x), mapCoord(sb.y));
        ctx.stroke();
      }
      ctx.restore();

      // Luminous Star Nodes & 4-Point Astronomical Diffraction Spikes
      for (const star of sign.stars) {
        const sx = mapCoord(star.x);
        const sy = mapCoord(star.y);
        const radius = 5.5 + star.mag * 2.5;

        const starGlow = ctx.createRadialGradient(sx, sy, 1, sx, sy, radius * 3.6);
        starGlow.addColorStop(0, "rgba(255, 252, 240, 0.98)");
        starGlow.addColorStop(0.35, accent);
        starGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = starGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, radius * 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Diffraction cross for bright stars
        const spike = 18 + star.mag * 9;
        ctx.strokeStyle = "rgba(255, 248, 232, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx - spike, sy);
        ctx.lineTo(sx + spike, sy);
        ctx.moveTo(sx, sy - spike);
        ctx.lineTo(sx, sy + spike);
        ctx.stroke();

        ctx.fillStyle = "#fffdf6";
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(3.5, radius * 0.42), 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle compass orbit dots on outer ring
      for (let d = 0; d < 36; d++) {
        const a = (d * 10 * Math.PI) / 180;
        const r = 344;
        ctx.fillStyle = "rgba(232, 206, 152, 0.32)";
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    this.textureCache.set(zodiacId, texture);
    return texture;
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

    const shouldShow = this.isPlateSign(zodiacId);

    if (shouldShow && this.currentSign !== zodiacId) {
      this.currentSign = zodiacId;
      this.material.uniforms.uMap.value = this.getOrCreatePlateTexture(zodiacId);
      this.material.uniforms.uAccent.value.set(PLATE_ACCENT_HEX[zodiacId]);
    }

    const mobileAttenuation = aspect < 1 ? 0.32 : 1.0;
    const desiredOpacity = shouldShow
      ? nightMix * (isDetailPage ? 0.82 : 0.62) * mobileAttenuation
      : 0;

    const currOp = this.material.uniforms.uOpacity.value as number;
    const nextOp = currOp + (desiredOpacity - currOp) * Math.min(1, delta * 3.8);

    this.material.uniforms.uOpacity.value = nextOp;
    this.material.uniforms.uTime.value = elapsed;
    this.material.uniforms.uScrollVelocity.value = scrollVelocity;
    this.material.uniforms.uPointerWorld.value.copy(pointerWorld);

    this.mesh.visible = nextOp > 0.015;

    // Frame 2.5D plate cleanly in the open observatory sky without overlapping Marginalia text
    const safeX =
      aspect < 1
        ? 0.0
        : isDetailPage
          ? Math.min(0.55, aspect * 0.34)
          : Math.min(2.75, aspect * 1.55);
    const safeY = isDetailPage ? 0.28 : 0.08;
    const safeZ = isDetailPage ? -3.15 : -2.6;
    const floatY = reducedMotion ? 0 : Math.sin(elapsed * 0.6 + 1.2) * 0.12;
    this.group.position.set(safeX, safeY + floatY, safeZ);

    if (this.mesh.visible) {
      this.group.rotation.y = pointer.x * 0.22 - 0.16;
      this.group.rotation.x = -pointer.y * 0.14;
    }
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
    for (const tex of this.textureCache.values()) {
      tex.dispose();
    }
    this.textureCache.clear();
  }
}
