"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE, PROJECTS, REFLECTION_CONTENT } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { ZODIAC_BY_ID, ZODIAC_SIGNS, type ZodiacId } from "@/data/zodiac";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";
import { ConstellationSvg } from "@/components/celestial/ConstellationSvg";
import { AstrolabeLink } from "./AstrolabeLink";
import {
  ApertureMaskReveal,
  ConstellationNodeTitle,
  KineticWordSweep,
  OrbitalCircularText,
  ReticleCoordinateReadout,
} from "./AstrolabeTypography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const NATAL_RING_TEXT =
  ZODIAC_SIGNS.map((s) => s.viName.toUpperCase()).join(" · ") + " · ";

const ASPECT_PAIRS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 0],
  [0, 3],
  [1, 4],
  [2, 5],
  [0, 4],
  [3, 6],
];

const SYNTHESIS_PILLARS: {
  code: string;
  label: string;
  heading: string;
  zodiacId: ZodiacId;
  body: string;
}[] = [
  {
    code: "01 · CHẶNG ĐƯỜNG 360°",
    label: "Tổng kết hành trình",
    heading: "Từ nền tảng số đến sáng tạo di sản",
    zodiacId: "virgo",
    body: REFLECTION_CONTENT.summaryJourney,
  },
  {
    code: "02 · TRIẾT LÝ HÀNH ĐỘNG",
    label: "Bài học cốt lõi",
    heading: "AI đồng hành, con người định hình dấu ấn",
    zodiacId: "leo",
    body: REFLECTION_CONTENT.coreLesson,
  },
  {
    code: "03 · QUỸ ĐẠO KẾ TIẾP",
    label: "Định hướng tương lai",
    heading: "Giao điểm Nhân học, nghệ thuật & công nghệ",
    zodiacId: "pisces",
    body: REFLECTION_CONTENT.futureDirection,
  },
];

/**
 * `/reflection` — Bản Đồ Sao Hội Tụ 360° (Center -> RIGHT Shrinking & Clockwise Rotating Scroll):
 * - At scroll = 0: The 7-Star Natal Chart stands GRAND & DEAD-CENTER.
 * - As you scroll down all the way through `/reflection`:
 *   It smoothly shrinks, glides to the RIGHT (`+translateXvw`), and ROTATES CLOCKWISE (`0° -> +360°`)
 *   while the 7-Star Lesson Console, 3 Synthesis Pillars, and Solar Corona Finale scroll up on the LEFT!
 */
export function NatalChartClient() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [activeStage, setActiveStage] = useState<number>(-1); // -1 hero, 0 console, 1..3 pillars, 4 finale
  const [scrollShift, setScrollShift] = useState(0); // 0 = centered, 1 = docked right
  const [wheelRotDeg, setWheelRotDeg] = useState(0); // 0 -> +360 exact full clockwise revolution!
  const [scrollPct, setScrollPct] = useState(0);
  const [isCompactDesktop, setIsCompactDesktop] = useState(false);
  const [coronaTilt, setCoronaTilt] = useState({ rx: 0, ry: 0 });
  const manualOverrideRef = useRef(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRefs = useRef<(HTMLElement | null)[]>([]);
  const setAstrolabe = useAstrolabeStore((s) => s.setAstrolabe);

  const selectedProject = PROJECTS[selectedIndex];
  const selectedSign = ZODIAC_BY_ID[selectedProject.zodiacId];
  const selectedRealm = COSMIC_THEMES[selectedSign.id];

  const selectVertex = useCallback(
    (idx: number, pauseAuto = false) => {
      const wrapped = (idx + PROJECTS.length) % PROJECTS.length;
      manualOverrideRef.current = true;
      setSelectedIndex(wrapped);
      if (pauseAuto) setAutoOrbit(false);
      const proj = PROJECTS[wrapped];
      const sign = ZODIAC_BY_ID[proj.zodiacId];
      setAstrolabe({
        cameraMode: "natal",
        targetLongitude: proj.longitude,
        activeZodiac: proj.zodiacId,
        compassReadout: `${proj.longitudeLabel} · ${sign.viName}`,
        spinVelocity: 1.0,
      });
    },
    [setAstrolabe]
  );

  // Scroll choreography: Center -> RIGHT shrink + CLOCKWISE (+0° -> +360°) rotation all through `/reflection`
  useEffect(() => {
    setAstrolabe({
      cameraMode: "natal",
      targetLongitude: PROJECTS[0].longitude,
      activeZodiac: PROJECTS[0].zodiacId,
      compassReadout: "360.0° · HỘI TỤ",
      scrollProgress: 0,
    });

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setIsCompactDesktop(window.innerWidth < 1120);

        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        setScrollPct(progress);

        // 0% -> 18% scroll: smooth cubic glide from CENTER to RIGHT + shrink
        const rawShift = Math.max(0, Math.min(1, progress / 0.18));
        const easedShift =
          rawShift < 0.5
            ? 4 * rawShift * rawShift * rawShift
            : 1 - Math.pow(-2 * rawShift + 2, 3) / 2;
        setScrollShift(easedShift);

        // 0% -> 100% scroll: exact, unbroken FULL 360° CLOCKWISE revolution (`0° -> +360°`)!
        const clockwiseDeg = progress * 360;
        setWheelRotDeg(clockwiseDeg);

        // When scrolling, step smoothly through all 7 stars across the full 360° revolution
        // and stay 100% steady whenever the user stops scrolling!
        const scrollStarIdx = Math.min(
          PROJECTS.length - 1,
          Math.floor(progress * PROJECTS.length)
        );
        if (!manualOverrideRef.current) {
          setSelectedIndex(scrollStarIdx);
        }

        // Detect which left-column stage is centered in viewport
        const vhMid = window.innerHeight * 0.5;
        let nextStage = -1;
        if (progress > 0.1) {
          let bestDist = Number.POSITIVE_INFINITY;
          stageRefs.current.forEach((el, idx) => {
            if (!el) return;
            const r = el.getBoundingClientRect();
            const d = Math.abs(r.top + r.height * 0.5 - vhMid);
            if (d < bestDist) {
              bestDist = d;
              nextStage = idx;
            }
          });
        }
        setActiveStage(nextStage);

        // Sync 3D scrollProgress & active cosmic realm smoothly with scroll
        const activeProj = PROJECTS[scrollStarIdx];
        setAstrolabe({
          cameraMode: "natal",
          scrollProgress: progress,
          targetLongitude: clockwiseDeg,
          activeZodiac: activeProj.zodiacId,
        });
      });
    };

    onScroll();
    const onUserScroll = () => {
      manualOverrideRef.current = false;
      onScroll();
    };
    window.addEventListener("scroll", onUserScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    // GSAP ScrollTrigger kinetic entrance choreography for left-column stages
    let ctx: gsap.Context | undefined;
    if (!reduced && rootRef.current) {
      ctx = gsap.context(() => {
        const cards = rootRef.current?.querySelectorAll<HTMLElement>(
          "[data-natal-card]"
        );
        cards?.forEach((card) => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              once: true,
            },
          });

          tl.fromTo(
            card,
            { opacity: 0, y: 60, rotateX: 8, scale: 0.95 },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              scale: 1,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "transform",
            },
            0
          );

          const rule = card.querySelector<HTMLElement>("[data-natal-rule]");
          if (rule) {
            tl.fromTo(
              rule,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 0.95, ease: "power3.out" },
              0.12
            );
          }

          const lines = card.querySelectorAll<HTMLElement>("[data-natal-line]");
          if (lines.length) {
            tl.fromTo(
              lines,
              { opacity: 0, y: 20, filter: "blur(5px)" },
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.7,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform,filter",
              },
              0.18
            );
          }
        });
      }, rootRef);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onUserScroll);
      window.removeEventListener("resize", onScroll);
      ctx?.revert();
    };
  }, [setAstrolabe]);

  // Smooth Auto-Orbit Star Tour (steps through the 7 stars while autoOrbit is active)
  useEffect(() => {
    if (!autoOrbit) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      setSelectedIndex((prev) => {
        const next = (prev + 1) % PROJECTS.length;
        const proj = PROJECTS[next];
        const sign = ZODIAC_BY_ID[proj.zodiacId];
        setAstrolabe({
          cameraMode: "natal",
          activeZodiac: proj.zodiacId,
          compassReadout: `${proj.longitudeLabel} · ${sign.viName}`,
          spinVelocity: 0.85,
        });
        return next;
      });
    }, 4200);

    return () => window.clearInterval(id);
  }, [autoOrbit, setAstrolabe]);

  const vertices = PROJECTS.map((proj) => {
    const rad = ((proj.longitude - 90) * Math.PI) / 180;
    return {
      x: Number((260 + Math.cos(rad) * 184).toFixed(2)),
      y: Number((260 + Math.sin(rad) * 184).toFixed(2)),
    };
  });

  const activeVertex = vertices[selectedIndex];

  // Center -> RIGHT glide (+translateXvw) & shrink math (works from 680px side-pane to 1440px+ desktop!)
  const targetRightVw = isCompactDesktop ? 24.5 : 26.2;
  const targetScaleReduction = isCompactDesktop ? 0.34 : 0.28;
  const translateXvw = scrollShift * targetRightVw;
  const dialScale = 1 - scrollShift * targetScaleReduction;

  const handleCoronaMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setCoronaTilt({
      rx: Number((-ny * 6).toFixed(2)),
      ry: Number((nx * 8).toFixed(2)),
    });
  };

  return (
    <div ref={rootRef} className="relative w-full">
      {/* =================================================================== */}
      {/* VIEWPORT-FIXED 7-STAR NATAL CHART (`>= 680px` side-pane & desktop): */}
      {/* Starts GRAND & DEAD-CENTER -> glides RIGHT & SHRINKS smoothly       */}
      {/* while ROTATING CLOCKWISE (`0° -> +360°`) all through `/reflection`! */}
      {/* =================================================================== */}
      <div className="pointer-events-none fixed inset-x-0 top-15 bottom-0 z-20 hidden items-center justify-center min-[680px]:flex">
        <div
          className="pointer-events-auto relative will-change-transform"
          style={{
            transform: `translate3d(${translateXvw.toFixed(3)}vw, 0, 0) scale(${dialScale.toFixed(4)})`,
          }}
        >
          <div className="relative aspect-square w-[min(68vh,54vw,540px)]">
            {/* Fixed Zenith Pointer Diamond at 12 o'clock */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center transition-opacity duration-500"
              style={{ opacity: Math.min(1, scrollShift * 1.4) }}
            >
              <span className="h-2.5 w-2.5 rotate-45 border border-[var(--gold)] bg-[var(--gold)]/35 shadow-[0_0_16px_var(--gold)]" />
              <span className="h-3.5 w-px bg-[var(--gold)]" />
            </div>

            {/* Subtle Connector Ray from Right Natal Chart pointing LEFT toward Active Content */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-full z-10 hidden h-px w-[7.5vw] -translate-y-1/2 transition-opacity duration-500 xl:block"
              style={{
                opacity: scrollShift > 0.72 ? 0.55 : 0,
                background:
                  "linear-gradient(270deg, var(--gold), transparent 95%)",
              }}
            />

            {/* CLOCKWISE ROTATING NATAL WHEEL (`0° -> +360°`, xoay phải!) */}
            <div
              className="absolute inset-0 will-change-transform"
              style={{ transform: `rotate(${wheelRotDeg.toFixed(2)}deg)` }}
            >
              <OrbitalCircularText
                id="natal-outer-ring"
                text={NATAL_RING_TEXT}
                radius={234}
                size={520}
                className="pointer-events-none absolute inset-0 h-full w-full"
              />

              <svg
                viewBox="0 0 520 520"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-label="Bản đồ sao hội tụ 7 dự án"
              >
                <defs>
                  <radialGradient id="natalCoreGlow" cx="50%" cy="50%" r="50%">
                    <stop
                      offset="0%"
                      stopColor={selectedRealm.metalHex}
                      stopOpacity="0.32"
                    />
                    <stop
                      offset="100%"
                      stopColor={selectedRealm.metalHex}
                      stopOpacity="0"
                    />
                  </radialGradient>
                </defs>

                <circle cx="260" cy="260" r="145" fill="url(#natalCoreGlow)" />

                <circle
                  cx="260"
                  cy="260"
                  r="218"
                  stroke="var(--gold)"
                  strokeOpacity="0.48"
                  strokeWidth="1.15"
                />
                <circle
                  cx="260"
                  cy="260"
                  r="184"
                  stroke="var(--gold)"
                  strokeOpacity="0.32"
                  strokeWidth="0.9"
                />
                <circle
                  cx="260"
                  cy="260"
                  r="122"
                  stroke="var(--gold)"
                  strokeOpacity="0.22"
                  strokeWidth="0.75"
                  strokeDasharray="2 5"
                />

                {/* 12 Astrological House Spokes */}
                {Array.from({ length: 12 }, (_, h) => {
                  const a = ((h * 30 - 90) * Math.PI) / 180;
                  return (
                    <line
                      key={h}
                      x1={(260 + Math.cos(a) * 122).toFixed(2)}
                      y1={(260 + Math.sin(a) * 122).toFixed(2)}
                      x2={(260 + Math.cos(a) * 218).toFixed(2)}
                      y2={(260 + Math.sin(a) * 218).toFixed(2)}
                      stroke="var(--gold)"
                      strokeOpacity="0.18"
                      strokeWidth="0.7"
                    />
                  );
                })}

                {/* Aspect Polygon Connecting the 7 Star Projects */}
                {ASPECT_PAIRS.map(([a, b], idx) => {
                  const va = vertices[a];
                  const vb = vertices[b];
                  const isConnected = a === selectedIndex || b === selectedIndex;
                  return (
                    <line
                      key={idx}
                      x1={va.x}
                      y1={va.y}
                      x2={vb.x}
                      y2={vb.y}
                      stroke={
                        isConnected ? selectedRealm.metalHex : "var(--gold)"
                      }
                      strokeWidth={isConnected ? "1.8" : "0.8"}
                      opacity={isConnected ? 0.95 : 0.22}
                      className="transition-all duration-500"
                    />
                  );
                })}

                {/* Live Glowing Radial Needle from Center -> Active Star Vertex */}
                <line
                  x1="260"
                  y1="260"
                  x2={activeVertex.x}
                  y2={activeVertex.y}
                  stroke={selectedRealm.metalHex}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  opacity="0.95"
                />
                <circle
                  cx={activeVertex.x}
                  cy={activeVertex.y}
                  r="18"
                  stroke={selectedRealm.metalHex}
                  strokeWidth="1.2"
                  opacity="0.55"
                />

                <circle
                  cx="260"
                  cy="260"
                  r="6"
                  fill={selectedRealm.metalHex}
                  opacity="0.95"
                />
                <circle
                  cx="260"
                  cy="260"
                  r="20"
                  stroke={selectedRealm.metalHex}
                  strokeWidth="0.9"
                  opacity="0.55"
                />
              </svg>

              {/* 7 Interactive Orbiting Constellation Vertices (glyphs counter-rotate to stay upright!) */}
              {PROJECTS.map((proj, idx) => {
                const sign = ZODIAC_BY_ID[proj.zodiacId];
                const realm = COSMIC_THEMES[proj.zodiacId];
                const v = vertices[idx];
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={proj.slug}
                    type="button"
                    onMouseEnter={() => selectVertex(idx, true)}
                    onClick={() => selectVertex(idx, true)}
                    style={{
                      left: `${((v.x / 520) * 100).toFixed(2)}%`,
                      top: `${((v.y / 520) * 100).toFixed(2)}%`,
                      transform: `translate(-50%, -50%) rotate(${(-wheelRotDeg).toFixed(2)}deg)`,
                      borderColor: isSelected
                        ? realm.metalHex
                        : realm.metalLineCss,
                      boxShadow: isSelected
                        ? `0 0 28px ${realm.auraCenterCss}, 0 0 12px ${realm.metalHex}`
                        : "none",
                      color: isSelected ? realm.metalHex : undefined,
                    }}
                    aria-label={`${proj.title} — ${sign.viName} ${proj.longitudeLabel}`}
                    className={`astrolabe-focus absolute flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-300 ${
                      isSelected
                        ? "z-20 scale-120 bg-[var(--obs-glass-strong)]"
                        : "z-10 bg-[var(--obs-glass)] text-[var(--ink-muted)] hover:scale-110 hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <ZodiacGlyph sign={sign.id} className="h-4.5 w-4.5" />
                  </button>
                );
              })}
            </div>

            {/* Live Center Badge inside Natal Chart (fades smoothly or stays crisp as subtle center hub) */}
            <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
              <span
                className="font-coords rounded-full border bg-black/70 px-2.5 py-0.5 text-[8.5px] backdrop-blur-sm"
                style={{
                  borderColor: selectedRealm.metalLineStrongCss,
                  color: selectedRealm.metalHex,
                }}
              >
                {Math.round(wheelRotDeg).toString().padStart(3, "0")}°
              </span>
            </div>

            {/* Bottom Controls & Progress Strip under Right-Docked Natal Chart */}
            <div className="absolute -bottom-14 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 whitespace-nowrap">
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                className="astrolabe-focus inline-flex items-center gap-2 border px-3.5 py-1 font-coords text-[9.5px] backdrop-blur-md transition-all duration-300"
                style={{
                  borderColor: autoOrbit
                    ? selectedRealm.metalHex
                    : "var(--gold-line)",
                  color: autoOrbit
                    ? selectedRealm.metalHex
                    : "var(--ink-muted)",
                  backgroundColor: "rgba(5, 7, 14, 0.78)",
                }}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    autoOrbit ? "animate-pulse bg-current" : "bg-white/30"
                  }`}
                />
                {autoOrbit ? "ĐANG TỰ CHUYỂN ĐỈNH · TẠM DỪNG" : "▶ TỰ CHUYỂN 07 ĐỈNH SAO"}
              </button>

              <div
                className="pointer-events-none flex items-center gap-2.5 transition-opacity duration-500"
                style={{ opacity: scrollShift > 0.65 ? 1 : 0 }}
              >
                <span className="font-coords text-[9px] text-[var(--gold)]">
                  HỘI TỤ 360°
                </span>
                <span className="block h-px w-16 bg-[var(--gold-line)]">
                  <span
                    className="block h-full bg-[var(--gold)] transition-all duration-150"
                    style={{ width: `${Math.round(scrollPct * 100)}%` }}
                  />
                </span>
                <span className="font-coords text-[9px] text-[var(--ink-muted)]">
                  {Math.round(scrollPct * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* SECTION 1: OPENING HERO (`100vh`) — GRAND CENTERED NATAL CHART      */}
      {/* =================================================================== */}
      <section className="relative z-10 flex min-h-[calc(100vh-60px)] flex-col items-center justify-between px-5 pt-6 pb-10 sm:px-10">
        <div className="flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-2">
          <span className="font-coords text-[var(--gold)]">
            BẢN ĐỒ SAO HỘI TỤ 360° &nbsp;·&nbsp; {selectedRealm.realmNameVi}
          </span>
          <ReticleCoordinateReadout
            longitude={wheelRotDeg > 1 ? wheelRotDeg : selectedProject.longitude}
            raDec={selectedSign.raDec}
            className="text-[var(--ink-muted)]"
          />
        </div>

        {/* Small Phone Fallback (`< 680px`): Shows compact Natal Chart inline */}
        <div className="my-8 flex flex-col items-center text-center min-[680px]:hidden">
          <h1 className="font-engraved text-3xl font-semibold text-[var(--ink-primary)]">
            Hội tụ{" "}
            <span className="font-display italic font-normal normal-case text-[var(--gold)]">
              bản đồ sao 360°
            </span>
          </h1>
          <div className="relative mt-6 aspect-square w-[min(84vw,320px)]">
            <svg viewBox="0 0 520 520" fill="none" className="h-full w-full">
              <circle
                cx="260"
                cy="260"
                r="210"
                stroke="var(--gold)"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              {ASPECT_PAIRS.map(([a, b], idx) => (
                <line
                  key={idx}
                  x1={vertices[a].x}
                  y1={vertices[a].y}
                  x2={vertices[b].x}
                  y2={vertices[b].y}
                  stroke={
                    a === selectedIndex || b === selectedIndex
                      ? selectedRealm.metalHex
                      : "var(--gold)"
                  }
                  strokeWidth={
                    a === selectedIndex || b === selectedIndex ? "2" : "0.9"
                  }
                  opacity={
                    a === selectedIndex || b === selectedIndex ? 0.95 : 0.25
                  }
                />
              ))}
            </svg>
            {PROJECTS.map((proj, idx) => {
              const sign = ZODIAC_BY_ID[proj.zodiacId];
              const v = vertices[idx];
              const active = idx === selectedIndex;
              return (
                <button
                  key={proj.slug}
                  type="button"
                  onClick={() => selectVertex(idx, true)}
                  style={{
                    left: `${((v.x / 520) * 100).toFixed(2)}%`,
                    top: `${((v.y / 520) * 100).toFixed(2)}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md ${
                    active
                      ? "border-[var(--gold)] bg-[var(--obs-glass-strong)] text-[var(--gold)]"
                      : "border-[var(--gold-line)] bg-[var(--obs-glass)] text-[var(--ink-muted)]"
                  }`}
                >
                  <ZodiacGlyph sign={sign.id} className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Scroll Cue (fades out once Natal Chart begins gliding RIGHT) */}
        <div
          className="flex flex-col items-center gap-2 transition-opacity duration-500"
          style={{ opacity: Math.max(0, 1 - scrollShift * 2.1) }}
        >
          <span className="font-coords text-[10px] text-[var(--gold)]">
            CUỘN XUỐNG ĐỂ THU NHỎ, DỊCH PHẢI & XOAY BẢN ĐỒ SAO 360°
          </span>
          <span className="block h-10 w-px bg-gradient-to-b from-[var(--gold)] to-transparent" />
        </div>
      </section>

      {/* Dedicated Glide Runway (`30vh` on >=680px) so you watch Natal Chart glide CENTER -> RIGHT */}
      <div aria-hidden="true" className="hidden h-[30vh] min-[680px]:block" />

      {/* =================================================================== */}
      {/* LONG SCROLLING LEFT-COLUMN JOURNEY (ALL OF `/reflection`!)          */}
      {/* While the 7-Star Natal Chart shrinks, docks RIGHT & rotates 0->+360°*/}
      {/* =================================================================== */}
      <div className="relative z-30 mx-auto max-w-[1400px] px-5 pb-28 sm:px-8 lg:px-10">
        <div className="space-y-24 min-[680px]:mr-auto min-[680px]:w-[49%] min-[680px]:space-y-0">
          {/* STAGE 0: INTERACTIVE 7-STAR LESSON CONSOLE */}
          <div className="flex items-center min-[680px]:min-h-[78vh] min-[680px]:py-10">
            <section
              ref={(el) => {
                stageRefs.current[0] = el;
              }}
              data-natal-card
              className="w-full [perspective:1100px]"
            >
              <div
                className={`relative overflow-hidden border p-6 backdrop-blur-md transition-all duration-700 sm:p-8 lg:p-9 ${
                  activeStage === 0 || activeStage === -1
                    ? "scale-100 opacity-100"
                    : "min-[680px]:scale-[0.97] min-[680px]:opacity-65"
                }`}
                style={{
                  borderColor: selectedRealm.metalHex,
                  background: `linear-gradient(150deg, ${selectedRealm.glassStrongCss} 0%, rgba(5,7,14,0.88) 100%)`,
                  boxShadow: `0 24px 66px rgba(0,0,0,0.58), 0 0 44px ${selectedRealm.auraCenterCss}`,
                }}
              >
                <span
                  key={`shimmer-${selectedProject.slug}`}
                  aria-hidden="true"
                  className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${selectedRealm.auraCenterCss}, transparent)`,
                  }}
                />
                <span
                  data-natal-rule
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 left-0 h-[2px]"
                  style={{
                    background: `linear-gradient(90deg, ${selectedRealm.metalHex}, transparent 88%)`,
                  }}
                />
                <span
                  className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t border-l"
                  style={{ borderColor: selectedRealm.metalHex }}
                />
                <span
                  className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b border-r"
                  style={{ borderColor: selectedRealm.metalHex }}
                />

                <span
                  data-natal-line
                  className="font-coords text-[10px]"
                  style={{ color: selectedRealm.metalHex }}
                >
                  HỘI TỤ 07 CHÒM SAO DỰ ÁN · ĐỐI CHIẾU BÀI HỌC
                </span>

                <h1 className="font-engraved mt-2.5 text-[clamp(1.6rem,2.8vw,2.45rem)] font-semibold text-[var(--ink-primary)]">
                  Hội tụ{" "}
                  <span
                    className="font-display italic font-normal normal-case tracking-normal"
                    style={{ color: selectedRealm.metalHex }}
                  >
                    bản đồ sao 360°
                  </span>
                </h1>

                <div
                  className="mt-5 flex flex-wrap items-center justify-between gap-2 border-y py-3"
                  style={{ borderColor: selectedRealm.metalLineCss }}
                >
                  <span
                    className="font-coords inline-flex items-center gap-2 text-[10px]"
                    style={{ color: selectedRealm.metalHex }}
                  >
                    <ZodiacGlyph sign={selectedSign.id} className="h-3.5 w-3.5" />
                    {selectedProject.code} · {selectedSign.viName} ·{" "}
                    {selectedProject.longitudeLabel}
                  </span>
                  <AstrolabeLink
                    href={`/projects/${selectedProject.slug}`}
                    className="astrolabe-focus font-coords text-[10px] transition-colors hover:text-[var(--ink-primary)]"
                    style={{ color: selectedRealm.metalHex }}
                  >
                    Mở hồ sơ gốc →
                  </AstrolabeLink>
                </div>

                <ApertureMaskReveal triggerKey={`lesson-${selectedProject.slug}`}>
                  <h2 className="font-display mt-5 text-[clamp(1.35rem,2.2vw,1.85rem)] font-semibold leading-[1.32] text-[var(--ink-primary)]">
                    <ConstellationNodeTitle accentColor={selectedRealm.metalHex}>
                      {selectedProject.title}
                    </ConstellationNodeTitle>
                  </h2>
                </ApertureMaskReveal>

                <p className="mt-3 text-[15px] leading-[1.78] text-[var(--ink-secondary)]">
                  {selectedProject.lesson}
                </p>

                {/* Quick 7-Star Selector Strip */}
                <div className="mt-6 flex flex-wrap items-center gap-1.5 border-t border-[var(--gold-line)] pt-4">
                  {PROJECTS.map((proj, idx) => {
                    const s = ZODIAC_BY_ID[proj.zodiacId];
                    const r = COSMIC_THEMES[proj.zodiacId];
                    const active = idx === selectedIndex;
                    return (
                      <button
                        key={proj.slug}
                        type="button"
                        onClick={() => selectVertex(idx, true)}
                        className="astrolabe-focus inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-coords text-[9.5px] transition-all duration-300"
                        style={{
                          borderColor: active ? r.metalHex : r.metalLineCss,
                          backgroundColor: active
                            ? r.glassStrongCss
                            : "transparent",
                          color: active ? r.metalHex : "var(--ink-muted)",
                        }}
                      >
                        <ZodiacGlyph sign={s.id} className="h-3 w-3" />
                        <span>0{idx + 1}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => selectVertex(selectedIndex - 1, true)}
                    className="astrolabe-focus border border-[var(--gold-line)] px-3.5 py-1.5 font-coords text-[10px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
                  >
                    ← Đỉnh sao trước
                  </button>
                  <button
                    type="button"
                    onClick={() => selectVertex(selectedIndex + 1, true)}
                    className="astrolabe-focus border border-[var(--gold-line)] px-3.5 py-1.5 font-coords text-[10px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
                  >
                    Đỉnh sao sau →
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* STAGES 1, 2, 3: 3 SYNTHESIS PILLARS SCROLLING ON THE LEFT */}
          {SYNTHESIS_PILLARS.map((pillar, idx) => {
            const stageIdx = idx + 1;
            const sign = ZODIAC_BY_ID[pillar.zodiacId];
            const realm = COSMIC_THEMES[pillar.zodiacId];
            const isFocus = activeStage === stageIdx;

            return (
              <div
                key={pillar.code}
                className="flex items-center min-[680px]:min-h-[76vh] min-[680px]:py-10"
              >
                <article
                  ref={(el) => {
                    stageRefs.current[stageIdx] = el;
                  }}
                  data-natal-card
                  className="group relative w-full [perspective:1100px]"
                >
                  <div
                    className={`relative overflow-hidden border p-6 backdrop-blur-md transition-all duration-700 ease-out sm:p-8 lg:p-10 ${
                      isFocus
                        ? "scale-100 opacity-100"
                        : "min-[680px]:scale-[0.965] min-[680px]:opacity-55"
                    }`}
                    style={{
                      borderColor: isFocus ? realm.metalHex : realm.metalLineCss,
                      background: `linear-gradient(155deg, ${realm.glassStrongCss} 0%, rgba(5,7,14,0.88) 100%)`,
                      boxShadow: isFocus
                        ? `0 26px 70px rgba(0,0,0,0.6), 0 0 48px ${realm.auraCenterCss}`
                        : "0 12px 32px rgba(0,0,0,0.38)",
                    }}
                  >
                    {isFocus && (
                      <span
                        key={`pillar-shimmer-${pillar.code}`}
                        aria-hidden="true"
                        className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${realm.auraCenterCss}, transparent)`,
                        }}
                      />
                    )}

                    <span
                      data-natal-rule
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 left-0 h-[2px]"
                      style={{
                        background: `linear-gradient(90deg, ${realm.metalHex}, transparent 88%)`,
                      }}
                    />

                    <span
                      className={`pointer-events-none absolute top-0 left-0 border-t border-l transition-all duration-500 ${
                        isFocus ? "h-6 w-6" : "h-3.5 w-3.5"
                      }`}
                      style={{ borderColor: realm.metalHex }}
                    />
                    <span
                      className={`pointer-events-none absolute bottom-0 right-0 border-b border-r transition-all duration-500 ${
                        isFocus ? "h-6 w-6" : "h-3.5 w-3.5"
                      }`}
                      style={{ borderColor: realm.metalHex }}
                    />

                    <div
                      data-natal-line
                      className="flex flex-wrap items-center justify-between gap-2 border-b pb-4"
                      style={{ borderColor: realm.metalLineCss }}
                    >
                      <span
                        className="font-coords text-[10px]"
                        style={{ color: realm.metalHex }}
                      >
                        {pillar.code}
                      </span>
                      <span className="font-coords text-[9.5px] text-[var(--ink-muted)]">
                        {realm.realmNameVi}
                      </span>
                    </div>

                    <h2 className="font-display mt-6 text-[clamp(1.6rem,2.7vw,2.35rem)] font-semibold text-[var(--ink-primary)]">
                      <KineticWordSweep text={pillar.heading} />
                    </h2>

                    <p
                      data-natal-line
                      className="font-coords mt-2 text-[9.5px]"
                      style={{ color: realm.metalHex }}
                    >
                      {pillar.label} · {sign.viName} ({sign.latinName})
                    </p>

                    <p
                      data-natal-line
                      className="mt-5 text-[15px] leading-[1.82] text-[var(--ink-secondary)] lg:text-[16px]"
                    >
                      {pillar.body}
                    </p>

                    <div
                      data-natal-line
                      className="mt-7 flex items-center justify-between gap-4 border-t pt-4"
                      style={{ borderColor: realm.metalLineCss }}
                    >
                      <span
                        className="font-coords text-[9.5px]"
                        style={{
                          color: isFocus ? realm.metalHex : "var(--ink-muted)",
                        }}
                      >
                        {isFocus
                          ? "● TRỤ CỘT ĐANG CHIẾU SÁNG"
                          : "○ CUỘN ĐỂ ĐỐI CHIẾU"}
                      </span>
                      <div
                        className={`h-11 w-11 shrink-0 rounded-full border bg-black/50 p-1.5 transition-transform duration-700 ${
                          isFocus ? "scale-110 rotate-12" : "scale-95"
                        }`}
                        style={{
                          borderColor: isFocus
                            ? realm.metalHex
                            : realm.metalLineCss,
                        }}
                      >
                        <ConstellationSvg
                          zodiacId={sign.id}
                          strokeColor={realm.metalHex}
                          starColor="#fff8e8"
                        />
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}

          {/* STAGE 4: SOLAR CORONA CONVERGENCE FINALE ON THE LEFT (COMPLETING 360°!) */}
          <div className="flex items-center min-[680px]:min-h-[82vh] min-[680px]:py-10">
            <footer
              ref={(el) => {
                stageRefs.current[4] = el;
              }}
              data-natal-card
              onMouseMove={handleCoronaMove}
              onMouseLeave={() => setCoronaTilt({ rx: 0, ry: 0 })}
              className="astrolabe-corona-glow relative w-full overflow-hidden border border-[var(--gold-line-strong)] bg-[var(--obs-glass-strong)] p-7 backdrop-blur-md sm:p-10 [perspective:1200px]"
            >
              {/* Subtle Solar Corona Background Engraving */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-24 transition-transform duration-300 ease-out"
                style={{
                  transform: `scale(1.06) rotateX(${coronaTilt.rx * 0.4}deg) rotateY(${coronaTilt.ry * 0.4}deg)`,
                }}
              >
                <Image
                  src="/images/celestial/reflection-corona.jpg"
                  alt=""
                  fill
                  sizes="720px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(5,7,14,0.38)_0%,rgba(5,7,14,0.94)_80%)]" />
              </div>

              <span
                data-natal-rule
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] bg-gradient-to-r from-[var(--gold)] to-transparent"
              />

              <div
                className="relative z-10 transition-transform duration-300 ease-out"
                style={{
                  transform: `rotateX(${coronaTilt.rx}deg) rotateY(${coronaTilt.ry}deg)`,
                }}
              >
                {/* Owner Avatar + Official USSH Seal Badge */}
                <div
                  data-natal-line
                  className="mb-6 inline-flex items-center gap-3 border border-[var(--gold-line-strong)] bg-black/60 px-3.5 py-2 backdrop-blur-md"
                >
                  <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[var(--gold)]/85">
                    <Image
                      src={OWNER_PROFILE.avatarImage}
                      alt={OWNER_PROFILE.fullName}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div className="text-left leading-tight">
                    <span className="font-engraved block text-[12px] font-semibold text-[var(--ink-primary)]">
                      {OWNER_PROFILE.fullName}
                    </span>
                    <span className="font-coords block text-[8.5px] text-[var(--gold)]">
                      {OWNER_PROFILE.identifier}
                    </span>
                  </div>
                  <div className="relative ml-1 h-8 w-8 overflow-hidden rounded-full border border-[var(--gold-line)] bg-white/95 p-[1px]">
                    <Image
                      src="/images/logo-ussh.png"
                      alt="VNU-USSH"
                      fill
                      sizes="36px"
                      className="object-contain p-[1px]"
                    />
                  </div>
                </div>

                <span
                  data-natal-line
                  className="font-coords block text-[10px] text-[var(--gold)]"
                >
                  SOLAR CORONA · KHÉP VÒNG THIÊN CẦU 360°
                </span>

                <blockquote className="font-display diacritic-pad mt-5 text-[clamp(1.45rem,2.6vw,2.2rem)] italic leading-[1.4] text-[var(--ink-primary)]">
                  <KineticWordSweep text={REFLECTION_CONTENT.closingQuote} />
                </blockquote>

                <div
                  data-natal-line
                  className="mt-8 flex flex-wrap items-center gap-3.5 border-t border-[var(--gold-line)] pt-6"
                >
                  <AstrolabeLink
                    href="/"
                    className="astrolabe-focus border border-[var(--gold)] bg-[var(--gold)]/18 px-5 py-2.5 font-coords text-[10.5px] text-[var(--gold)] transition-all duration-300 hover:bg-[var(--gold)] hover:text-[#05070e]"
                  >
                    Đưa thiên cầu về 0° · Khởi nguyên
                  </AstrolabeLink>
                  <AstrolabeLink
                    href="/projects"
                    className="astrolabe-focus font-coords text-[10.5px] text-[var(--ink-primary)] hover:text-[var(--gold)]"
                  >
                    <ConstellationNodeTitle accentColor="var(--gold)">
                      Mở lại Tinh đồ 07 Dự án
                    </ConstellationNodeTitle>
                  </AstrolabeLink>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
