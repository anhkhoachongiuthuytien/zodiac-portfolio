"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { AdaptiveQualityController } from "@/components/celestial/three/adaptiveQuality";
import { StarfieldEngine } from "@/components/celestial/three/StarfieldEngine";
import { ArmillaryRings } from "@/components/celestial/three/ArmillaryRings";
import { ConstellationLines } from "@/components/celestial/three/ConstellationLines";
import {
  CelestialModelRig,
  LAYER_A_MODEL_PATHS,
} from "@/components/celestial/three/CelestialModelRig";
import { ZodiacPlate25D } from "@/components/celestial/three/ZodiacPlate25D";
import { PlanetarySystem } from "@/components/celestial/three/PlanetarySystem";
import { SpiralGalaxy } from "@/components/celestial/three/SpiralGalaxy";

/**
 * Persistent full-viewport `<AstrolabeCanvas />` mounted ONCE in `app/layout.tsx`.
 * Never unmounts across route transitions.
 *
 * Renders the 4-Ring 3D Armillary Sphere, 3,500+ Blackbody Starfield, Milky Way FBM,
 * Solar Corona flare (`/reflection`), real CC0 `.glb` sculptures (Layer A),
 * 2.5D high-res engraved copperplate shader plates (Layer B), and RA/Dec Constellation Lines (Layer C).
 */
export function AstrolabeCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeZodiac = useAstrolabeStore((s) => s.activeZodiac);
  const cameraMode = useAstrolabeStore((s) => s.cameraMode);
  const activeLayer = LAYER_A_MODEL_PATHS[activeZodiac] ? "A-glb" : "B-plate25d";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const quality = new AdaptiveQualityController();
    const profile = quality.getInitialProfile();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(profile.dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const domElement = renderer.domElement;
    domElement.style.width = "100%";
    domElement.style.height = "100%";
    domElement.style.display = "block";
    container.appendChild(domElement);
    container.dataset.webglReady = "true";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, 6.0);

    const starfield = new StarfieldEngine({
      starCount: profile.starCount,
      dustCount: profile.dustCount,
      pixelRatio: profile.dpr,
      enableNebula: profile.enableNebula,
      enableShootingStars: profile.enableShootingStars,
      reducedMotion: profile.reducedMotion,
    });
    const armillary = new ArmillaryRings();
    const constellationLines = new ConstellationLines(profile.dpr);
    const modelRig = new CelestialModelRig();
    const zodiacPlate = new ZodiacPlate25D(profile.reducedMotion);
    const planetarySystem = new PlanetarySystem();
    const spiralGalaxy = new SpiralGalaxy(profile.dpr, profile.reducedMotion);

    scene.add(starfield.backdropGroup);
    scene.add(starfield.group);
    scene.add(spiralGalaxy.group);
    scene.add(planetarySystem.group);
    scene.add(armillary.group);
    scene.add(constellationLines.group);
    scene.add(modelRig.group);
    scene.add(zodiacPlate.group);

    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerSmooth = new THREE.Vector2(0, 0);
    const pointerWorld = new THREE.Vector3(0, 0, -2.5);
    const raycaster = new THREE.Raycaster();
    const interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 2.5);

    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerTarget.y = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    domElement.addEventListener("webglcontextlost", onContextLost);
    domElement.addEventListener("webglcontextrestored", onContextRestored);

    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;
    let smoothedLongitude = useAstrolabeStore.getState().targetLongitude;
    let smoothedVelocity = 0;
    let coronaMix = 0;
    let cameraZ = 6.0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (contextLost) return;

      const deltaMs = Math.min(50, Math.max(1, now - prevTime));
      prevTime = now;
      const delta = deltaMs * 0.001;
      const elapsed = (now - startTime) * 0.001;

      const updatedDpr = quality.sampleFrame(now, deltaMs);
      if (updatedDpr !== null) {
        renderer.setPixelRatio(updatedDpr);
        starfield.setPixelRatio(updatedDpr);
        spiralGalaxy.setPixelRatio(updatedDpr);
        constellationLines.setPixelRatio(updatedDpr);
      }

      const state = useAstrolabeStore.getState();

      // Shortest angular interpolation across 0°/360° boundary
      const angleDiff =
        (((state.targetLongitude - smoothedLongitude + 540) % 360) - 180);
      smoothedLongitude =
        (((smoothedLongitude + angleDiff * Math.min(1, delta * 5.2)) % 360) +
          360) %
        360;

      smoothedVelocity +=
        (state.spinVelocity - smoothedVelocity) * Math.min(1, delta * 6);
      smoothedVelocity *= 0.92;

      const targetCorona = state.cameraMode === "natal" ? 1 : 0;
      coronaMix += (targetCorona - coronaMix) * Math.min(1, delta * 3.5);

      const baseZ =
        state.cameraMode === "wheel"
          ? 5.2
          : state.cameraMode === "detail"
            ? 5.6
            : 6.1;
      const irisWarp = state.irisProgress * 2.15;
      cameraZ += (baseZ - irisWarp - cameraZ) * Math.min(1, delta * 5.5);

      pointerSmooth.lerp(pointerTarget, Math.min(1, delta * 6.5));
      raycaster.setFromCamera(pointerSmooth, camera);
      raycaster.ray.intersectPlane(interactionPlane, pointerWorld);

      camera.position.x = pointerSmooth.x * 0.2;
      camera.position.y = pointerSmooth.y * 0.14;
      camera.position.z = cameraZ;
      camera.lookAt(0, 0, -2.5);

      const longitudeRad = (smoothedLongitude * Math.PI) / 180;
      const aspect = camera.aspect;

      const theme = COSMIC_THEMES[state.activeZodiac];

      // Always Deep Cosmic Night Space (nightMix = 1) with live per-realm nebula colors
      starfield.update({
        elapsed,
        delta,
        nightMix: 1,
        coronaMix,
        longitudeRad,
        scrollVelocity: smoothedVelocity + state.irisProgress * 2.4,
        pointer: pointerSmooth,
        nebulaBaseHex: theme.nebulaBaseHex,
        nebulaMidHex: theme.nebulaMidHex,
        nebulaDustHex: theme.nebulaDustHex,
      });

      armillary.update({
        delta,
        longitudeRad,
        spinVelocity: smoothedVelocity,
        pointer: pointerSmooth,
        cameraMode: state.cameraMode,
        aspect,
        reducedMotion: profile.reducedMotion,
        metalHex: theme.metalHex,
      });

      // Shift 3D Armillary Sphere smoothly LEFT on `/` or RIGHT on `/reflection` (returning to center below 360° track!)
      if (state.cameraMode === "overview" && aspect >= 0.85) {
        const shiftT = Math.min(1, state.scrollProgress / 0.18);
        const eased =
          shiftT < 0.5
            ? 4 * shiftT * shiftT * shiftT
            : 1 - Math.pow(-2 * shiftT + 2, 3) / 2;
        armillary.group.position.x = THREE.MathUtils.lerp(
          0,
          -Math.min(2.2, aspect * 1.25),
          eased
        );
        armillary.group.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.72, eased));
      } else if (state.cameraMode === "natal" && aspect >= 0.85) {
        const enterT = Math.min(1, state.scrollProgress / 0.14);
        const exitT = Math.max(0, Math.min(1, (state.scrollProgress - 0.7) / 0.16));
        const activeRight = enterT * (1 - exitT);
        armillary.group.position.x = THREE.MathUtils.lerp(
          0,
          Math.min(2.2, aspect * 1.25),
          activeRight
        );
        armillary.group.scale.setScalar(
          THREE.MathUtils.lerp(1.0, 0.72, activeRight)
        );
      }

      planetarySystem.update({
        elapsed,
        delta,
        longitudeRad,
        scrollProgress: state.scrollProgress,
        pointer: pointerSmooth,
        metalHex: theme.metalHex,
        reducedMotion: profile.reducedMotion,
      });

      spiralGalaxy.update({
        elapsed,
        delta,
        longitudeRad,
        scrollProgress: state.scrollProgress,
        metalHex: theme.metalHex,
        reducedMotion: profile.reducedMotion,
      });

      constellationLines.update({
        elapsed,
        delta,
        nightMix: state.cameraMode === "detail" ? 0.55 : 0.85,
        zodiacId: state.activeZodiac,
        pointer: pointerSmooth,
        aspect,
        reducedMotion: profile.reducedMotion,
      });

      // Layer A & Layer B framing tailored to Radial Astrolabe modes:
      // - `wheel` (/projects): crisp centered inside the Ocular Reticle!
      // - `detail` (/projects/[slug]): nestled cleanly in the left 35% Observatory Desk!
      // - `overview` (/) & `natal` (/reflection): subtle ambient depth behind the dial
      const isWheel = state.cameraMode === "wheel";
      const isDetail = state.cameraMode === "detail";

      modelRig.update({
        elapsed,
        delta,
        zodiacId: state.activeZodiac,
        nightMix: isWheel ? 0.92 : isDetail ? 0.72 : 0.34,
        isDetailPage: isDetail,
        scrollVelocity: smoothedVelocity,
        pointer: pointerSmooth,
        pointerWorld,
        aspect,
        reducedMotion: profile.reducedMotion,
      });

      zodiacPlate.update({
        elapsed,
        delta,
        zodiacId: state.activeZodiac,
        nightMix: isWheel ? 0.92 : isDetail ? 0.65 : 0.36,
        isDetailPage: isDetail,
        scrollVelocity: smoothedVelocity,
        pointer: pointerSmooth,
        pointerWorld,
        aspect,
        reducedMotion: profile.reducedMotion,
      });

      // Override world position cleanly for Astrolabe Ocular Reticle vs Split Desk
      if (isWheel) {
        modelRig.group.position.x = 0;
        modelRig.group.position.y = 0.05 + Math.sin(elapsed * 0.72) * 0.08;
        modelRig.group.position.z = -1.75;
        zodiacPlate.group.position.x = 0;
        zodiacPlate.group.position.y = 0.05 + Math.sin(elapsed * 0.6) * 0.07;
        zodiacPlate.group.position.z = -1.95;
      } else if (isDetail && aspect >= 1.1) {
        const leftDeskX = -Math.min(2.35, aspect * 1.32);
        modelRig.group.position.x = leftDeskX;
        modelRig.group.position.y = 0.85 + Math.sin(elapsed * 0.7) * 0.07;
        modelRig.group.position.z = -2.4;
        zodiacPlate.group.position.x = leftDeskX;
        zodiacPlate.group.position.y = 0.85 + Math.sin(elapsed * 0.6) * 0.06;
        zodiacPlate.group.position.z = -2.5;
      } else if (state.cameraMode === "overview" || state.cameraMode === "natal") {
        modelRig.group.position.x = 0;
        modelRig.group.position.y = 0;
        modelRig.group.position.z = -3.8;
        zodiacPlate.group.position.x = 0;
        zodiacPlate.group.position.y = 0;
        zodiacPlate.group.position.z = -3.8;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      domElement.removeEventListener("webglcontextlost", onContextLost);
      domElement.removeEventListener("webglcontextrestored", onContextRestored);

      starfield.dispose();
      planetarySystem.dispose();
      spiralGalaxy.dispose();
      armillary.dispose();
      constellationLines.dispose();
      modelRig.dispose();
      zodiacPlate.dispose();
      renderer.dispose();

      if (domElement.parentNode === container) {
        container.removeChild(domElement);
      }
      delete container.dataset.webglReady;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      data-astrolabe-canvas="persistent-3d"
      data-camera-mode={cameraMode}
      data-active-zodiac={activeZodiac}
      data-active-layer={activeLayer}
      aria-hidden="true"
    />
  );
}
