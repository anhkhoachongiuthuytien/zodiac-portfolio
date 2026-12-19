"use client";

import { create } from "zustand";
import { type ZodiacId } from "@/data/zodiac";

export type CameraMode = "overview" | "wheel" | "detail" | "natal";

interface AstrolabeState {
  /** Current ecliptic wheel rotation longitude (0..360) */
  targetLongitude: number;
  /** Currently focused zodiac constellation */
  activeZodiac: ZodiacId;
  /** Angular / wheel spin velocity for 3D Armillary & starfield streak response */
  spinVelocity: number;
  /** 0..1 Telescope Aperture Iris Zoom transition progress */
  irisProgress: number;
  /** Current 3D camera framing mode */
  cameraMode: CameraMode;
  /** 0..1 page scroll progress for smooth 3D planetary & armillary choreography */
  scrollProgress: number;
  /** Active label shown on the Bottom Celestial Compass */
  compassReadout: string;

  setAstrolabe: (payload: {
    targetLongitude?: number;
    activeZodiac?: ZodiacId;
    cameraMode?: CameraMode;
    compassReadout?: string;
    spinVelocity?: number;
    scrollProgress?: number;
  }) => void;
  setIrisProgress: (progress: number) => void;
}

export const useAstrolabeStore = create<AstrolabeState>((set) => ({
  targetLongitude: 0,
  activeZodiac: "leo",
  spinVelocity: 0,
  irisProgress: 0,
  cameraMode: "overview",
  scrollProgress: 0,
  compassReadout: "000.0° · KHỞI NGUYÊN",

  setAstrolabe: (payload) =>
    set((state) => ({
      targetLongitude: payload.targetLongitude ?? state.targetLongitude,
      activeZodiac: payload.activeZodiac ?? state.activeZodiac,
      cameraMode: payload.cameraMode ?? state.cameraMode,
      compassReadout: payload.compassReadout ?? state.compassReadout,
      spinVelocity: payload.spinVelocity ?? state.spinVelocity,
      scrollProgress: payload.scrollProgress ?? state.scrollProgress,
    })),

  setIrisProgress: (irisProgress) => set({ irisProgress }),
}));
