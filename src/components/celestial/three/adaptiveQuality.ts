export interface QualityProfile {
  dpr: number;
  starCount: number;
  dustCount: number;
  enableNebula: boolean;
  enableShootingStars: boolean;
  reducedMotion: boolean;
}

/**
 * Adaptive quality controller keeping smooth >= 55 FPS, clamping `dpr <= 2`,
 * and honoring `prefers-reduced-motion` without exposing manual 3D toggle UI.
 */
export class AdaptiveQualityController {
  private reducedMotion: boolean;
  private currentDpr: number;
  private maxDpr: number;
  private frameTimes: number[] = [];
  private lastCheck = 0;

  constructor() {
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rawDpr =
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    this.maxDpr = Math.min(rawDpr, 2);
    this.currentDpr = this.reducedMotion ? Math.min(this.maxDpr, 1.25) : this.maxDpr;
  }

  getInitialProfile(): QualityProfile {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    return {
      dpr: this.currentDpr,
      starCount: this.reducedMotion ? 1400 : isMobile ? 2200 : 3600,
      dustCount: this.reducedMotion ? 90 : isMobile ? 160 : 280,
      enableNebula: !this.reducedMotion,
      enableShootingStars: !this.reducedMotion,
      reducedMotion: this.reducedMotion,
    };
  }

  /**
   * Call once per animation frame with deltaMs. Returns a new DPR if scaling is needed.
   */
  sampleFrame(now: number, deltaMs: number): number | null {
    if (this.reducedMotion || deltaMs <= 0 || deltaMs > 250) return null;
    this.frameTimes.push(deltaMs);
    if (this.frameTimes.length > 45) this.frameTimes.shift();

    if (now - this.lastCheck < 2500 || this.frameTimes.length < 30) {
      return null;
    }
    this.lastCheck = now;

    const avgMs =
      this.frameTimes.reduce((sum, v) => sum + v, 0) / this.frameTimes.length;
    const fps = 1000 / avgMs;

    if (fps < 52 && this.currentDpr > 1) {
      this.currentDpr = Math.max(1, Number((this.currentDpr - 0.25).toFixed(2)));
      return this.currentDpr;
    }
    if (fps > 58 && this.currentDpr < this.maxDpr) {
      this.currentDpr = Math.min(
        this.maxDpr,
        Number((this.currentDpr + 0.15).toFixed(2))
      );
      return this.currentDpr;
    }
    return null;
  }
}
