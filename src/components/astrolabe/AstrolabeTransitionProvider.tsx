"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getProjectBySlug, OWNER_PROFILE } from "@/data/portfolio";
import { ZODIAC_BY_ID } from "@/data/zodiac";
import { type CameraMode, useAstrolabeStore } from "@/store/astrolabeStore";

export type IrisMode = "telescope-zoom" | "orbital-rotate" | "overview-pullback";

interface AstrolabeTransitionContextValue {
  navigate: (href: string) => void;
  registerStage: (el: HTMLDivElement | null) => void;
  isTransitioning: boolean;
}

const AstrolabeTransitionContext =
  createContext<AstrolabeTransitionContextValue | null>(null);

export function useAstrolabeTransition() {
  const ctx = useContext(AstrolabeTransitionContext);
  if (!ctx) {
    throw new Error(
      "useAstrolabeTransition must be used inside AstrolabeTransitionProvider"
    );
  }
  return ctx;
}

function resolveRouteTarget(toPath: string): {
  cameraMode: CameraMode;
  targetLongitude: number;
  activeZodiac: (typeof OWNER_PROFILE)["personalZodiac"];
  compassReadout: string;
} {
  if (toPath === "/") {
    return {
      cameraMode: "overview",
      targetLongitude: 0,
      activeZodiac: OWNER_PROFILE.cardinals[0].zodiacId,
      compassReadout: "000.0° · KHỞI NGUYÊN",
    };
  }
  if (toPath === "/reflection") {
    return {
      cameraMode: "natal",
      targetLongitude: 360,
      activeZodiac: "pisces",
      compassReadout: "360.0° · HỘI TỤ",
    };
  }
  if (toPath.startsWith("/projects/")) {
    const slug = toPath.replace("/projects/", "");
    const proj = getProjectBySlug(slug);
    if (proj) {
      const sign = ZODIAC_BY_ID[proj.zodiacId];
      return {
        cameraMode: "detail",
        targetLongitude: proj.longitude,
        activeZodiac: proj.zodiacId,
        compassReadout: `${proj.longitudeLabel} · ${sign.viName}`,
      };
    }
  }
  return {
    cameraMode: "wheel",
    targetLongitude: 30,
    activeZodiac: "virgo",
    compassReadout: "030.0° · TINH ĐỒ",
  };
}

function inferIrisMode(fromPath: string, toPath: string): IrisMode {
  if (toPath === "/" || toPath === "/reflection") {
    return "overview-pullback";
  }
  if (fromPath.startsWith("/projects/") && toPath.startsWith("/projects/")) {
    return "orbital-rotate";
  }
  return "telescope-zoom";
}

export function AstrolabeTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() || "/";

  const irisOverlayRef = useRef<HTMLDivElement | null>(null);
  const irisRingRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const pendingHrefRef = useRef<string | null>(null);
  const prevPathRef = useRef<string>(pathname);
  const modeRef = useRef<IrisMode>("telescope-zoom");
  const safetyTimerRef = useRef<number | null>(null);

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [irisModeState, setIrisModeState] =
    useState<IrisMode>("telescope-zoom");

  const setAstrolabe = useAstrolabeStore((s) => s.setAstrolabe);
  const setIrisProgress = useAstrolabeStore((s) => s.setIrisProgress);

  const registerStage = useCallback((el: HTMLDivElement | null) => {
    stageRef.current = el;
  }, []);

  const openAperture = useCallback(
    (mode: IrisMode) => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      window.scrollTo({ top: 0, behavior: "instant" });

      const overlay = irisOverlayRef.current;
      const ring = irisRingRef.current;
      const stage = stageRef.current;
      const duration = reduced ? 0.14 : 0.3;

      if (overlay) {
        gsap.set(overlay, { pointerEvents: "none" });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setIrisProgress(0);
          setIsTransitioning(false);
          pendingHrefRef.current = null;
          if (overlay) {
            gsap.set(overlay, { opacity: 0, pointerEvents: "none" });
          }
          if (stage) {
            gsap.set(stage, { clearProps: "clipPath,transform,opacity" });
          }
          ScrollTrigger.refresh();
        },
      });

      if (overlay) {
        tl.to(overlay, { opacity: 0, duration, ease: "power2.inOut" }, 0);
      }

      if (ring && !reduced) {
        tl.fromTo(
          ring,
          { scale: 0.5, opacity: 0.9, rotation: mode === "orbital-rotate" ? -30 : 0 },
          {
            scale: 2.2,
            opacity: 0,
            rotation: mode === "orbital-rotate" ? 20 : 12,
            duration,
            ease: "power3.out",
          },
          0
        );
      }

      if (stage) {
        if (reduced) {
          tl.fromTo(stage, { opacity: 0 }, { opacity: 1, duration }, 0);
        } else {
          tl.fromTo(
            stage,
            {
              clipPath: "circle(14% at 50% 50%)",
              opacity: 0.4,
              scale: mode === "overview-pullback" ? 1.03 : 0.97,
            },
            {
              clipPath: "circle(140% at 50% 50%)",
              opacity: 1,
              scale: 1,
              duration,
              ease: "power3.out",
            },
            0
          );
        }
      }

      const proxy = { p: useAstrolabeStore.getState().irisProgress };
      tl.to(
        proxy,
        {
          p: 0,
          duration,
          ease: "power2.out",
          onUpdate: () => setIrisProgress(proxy.p),
        },
        0
      );
    },
    [setIrisProgress]
  );

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    const from = prevPathRef.current;
    prevPathRef.current = pathname;

    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }

    const wasProgrammatic = pendingHrefRef.current !== null;
    const mode = wasProgrammatic ? modeRef.current : inferIrisMode(from, pathname);

    if (!wasProgrammatic) {
      setAstrolabe(resolveRouteTarget(pathname));
    }

    const raf = window.requestAnimationFrame(() => {
      openAperture(mode);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname, openAperture, setAstrolabe]);

  const navigate = useCallback(
    (href: string) => {
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      const targetPath =
        href.length > 1 && href.endsWith("/") ? href.slice(0, -1) : href;
      const currPath =
        pathname.length > 1 && pathname.endsWith("/")
          ? pathname.slice(0, -1)
          : pathname;

      if (targetPath === currPath) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (pendingHrefRef.current === targetPath) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const mode = inferIrisMode(currPath, targetPath);
      const preview = resolveRouteTarget(targetPath);

      pendingHrefRef.current = targetPath;
      modeRef.current = mode;
      setIrisModeState(mode);
      setIsTransitioning(true);

      setAstrolabe({
        ...preview,
        spinVelocity: mode === "orbital-rotate" ? 2.0 : 1.2,
      });

      const closeDuration = reduced ? 0.12 : 0.26;
      const overlay = irisOverlayRef.current;
      const ring = irisRingRef.current;
      const stage = stageRef.current;

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(targetPath, { scroll: false });
          safetyTimerRef.current = window.setTimeout(() => {
            if (pendingHrefRef.current === targetPath) {
              openAperture(mode);
            }
          }, 900);
        },
      });

      if (overlay) {
        tl.fromTo(
          overlay,
          { opacity: 0, pointerEvents: "auto" },
          { opacity: 1, duration: closeDuration, ease: "power2.inOut" },
          0
        );
      }

      if (ring && !reduced) {
        tl.fromTo(
          ring,
          { scale: 1.85, opacity: 0, rotation: 0 },
          {
            scale: 0.55,
            opacity: 0.9,
            rotation: mode === "orbital-rotate" ? 38 : 14,
            duration: closeDuration,
            ease: "power2.inOut",
          },
          0
        );
      }

      if (stage) {
        if (reduced) {
          tl.to(stage, { opacity: 0.2, duration: closeDuration }, 0);
        } else {
          tl.to(
            stage,
            {
              clipPath: "circle(16% at 50% 50%)",
              opacity: 0.2,
              scale: mode === "telescope-zoom" ? 1.03 : 0.97,
              duration: closeDuration,
              ease: "power2.inOut",
            },
            0
          );
        }
      }

      const proxy = { p: 0 };
      tl.to(
        proxy,
        {
          p: mode === "overview-pullback" ? -0.3 : 0.9,
          duration: closeDuration,
          ease: "power2.inOut",
          onUpdate: () => setIrisProgress(proxy.p),
        },
        0
      );
    },
    [openAperture, pathname, router, setAstrolabe, setIrisProgress]
  );

  return (
    <AstrolabeTransitionContext.Provider
      value={{ navigate, registerStage, isTransitioning }}
    >
      {children}

      {/* Telescope Aperture Iris Overlay (tinted dynamically by active cosmic realm) */}
      <div
        ref={irisOverlayRef}
        data-iris-overlay={irisModeState}
        data-transitioning={isTransitioning ? "true" : "false"}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center opacity-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, var(--obs-glass-strong) 0%, var(--obs-bg) 68%)",
        }}
      >
        <div
          ref={irisRingRef}
          className="relative h-[300px] w-[300px] rounded-full border border-[var(--gold)]/70 opacity-0"
          style={{
            boxShadow:
              "0 0 56px var(--gold-line), inset 0 0 36px var(--gold-line)",
          }}
        >
          <span className="absolute inset-4 rounded-full border border-dashed border-[var(--gold)]/45" />
          <span className="absolute top-1/2 left-0 right-0 h-px -translate-y-1/2 bg-[var(--gold)]/30" />
          <span className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[var(--gold)]/30" />
        </div>
      </div>
    </AstrolabeTransitionContext.Provider>
  );
}

export function AstrolabeStage({ children }: { children: React.ReactNode }) {
  const { registerStage } = useAstrolabeTransition();
  return (
    <div
      ref={registerStage}
      className="relative z-10 min-h-screen"
    >
      {children}
    </div>
  );
}
