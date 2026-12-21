"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { AstrolabeCanvas } from "./AstrolabeCanvas";
import {
  AstrolabeStage,
  AstrolabeTransitionProvider,
} from "./AstrolabeTransitionProvider";
import { AstrolabeTopBar } from "./AstrolabeTopBar";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function AstrolabeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const activeZodiac = useAstrolabeStore((s) => s.activeZodiac);
  const theme = COSMIC_THEMES[activeZodiac];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--obs-bg", theme.bgHex);
    root.style.setProperty("--gold", theme.metalHex);
    root.style.setProperty("--gold-oklch", theme.metalHex);
    root.style.setProperty("--gold-line", theme.metalLineCss);
    root.style.setProperty("--gold-line-strong", theme.metalLineStrongCss);
    root.style.setProperty("--obs-glass", theme.glassCss);
    root.style.setProperty("--obs-glass-strong", theme.glassStrongCss);
    document.body.style.backgroundColor = theme.bgHex;
  }, [theme]);

  // Smooth Lenis physics synced with GSAP ScrollTrigger on scrolling pages (`/`, `/projects/[slug]`, `/reflection`)
  // Automatically bypassed on `/projects` (which uses swipe/wheel to spin the 360° wheel) and inside `[data-lenis-prevent]`
  useEffect(() => {
    if (
      pathname === "/projects" ||
      pathname === "/projects/" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      prevent: (node) =>
        Boolean(node.closest("[data-lenis-prevent]")) ||
        node.tagName === "IFRAME",
    });

    lenis.on("scroll", () => {
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [pathname]);

  return (
    <div
      data-cosmic-realm={theme.id}
      className="relative min-h-screen text-[var(--ink-primary)] transition-colors duration-700"
      style={{ backgroundColor: theme.bgHex }}
    >
      {/* Dynamic Per-Realm Cosmic Atmospheric Wash behind the 3D Astrolabe & Planets */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-700 ease-out"
        style={{
          background: `
            radial-gradient(ellipse 74% 62% at 50% 42%, ${theme.auraCenterCss} 0%, ${theme.auraEdgeCss} 48%, transparent 82%),
            radial-gradient(ellipse 52% 44% at 82% 18%, ${theme.auraEdgeCss} 0%, transparent 72%)
          `,
        }}
      />

      <AstrolabeCanvas />

      <AstrolabeTransitionProvider>
        <AstrolabeTopBar />
        <AstrolabeStage>
          <main>{children}</main>
        </AstrolabeStage>
      </AstrolabeTransitionProvider>
    </div>
  );
}
