"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE, PROJECTS, REFLECTION_CONTENT } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { ZODIAC_BY_ID, ZODIAC_SIGNS, type ZodiacId } from "@/data/zodiac";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { withBasePath } from "@/lib/assetPath";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";
import { ConstellationSvg } from "@/components/celestial/ConstellationSvg";
import { AstrolabeLink } from "./AstrolabeLink";
import {
  ApertureMaskReveal,
  CelestialShimmerTitle,
  ConstellationNodeTitle,
  KineticWordSweep,
  OrbitalArcUnderline,
  OrbitalCircularText,
  ReticleCoordinateReadout,
  StarlightScrambleText,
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
 * `/reflection` — Bản Đồ Sao Hội Tụ 360°:
 * 1) Hero -> Pinned 360° 7-Star Track:
 *    - Natal Chart starts GRAND & DEAD-CENTER, glides RIGHT & shrinks smoothly.
 *    - Left Lesson Console stays PINNED (đứng yên) while Natal Chart rotates clockwise `0° -> +360°`
 *      through all 7 stars (`AST-01 -> AST-07`).
 * 2) Below the Pinned 360° Track — Normal Full-Width Layout:
 *    - Once `360°` finishes and you scroll past the pinned track, the Natal Chart scrolls away cleanly.
 *    - Full-width 3-column Interactive Synthesis Pillars + Centered 3D Solar Corona Finale!
 */
export function NatalChartClient() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [activePillar, setActivePillar] = useState(1);
  const [scrollShift, setScrollShift] = useState(0); // 0 = centered, 1 = docked right
  const [wheelRotDeg, setWheelRotDeg] = useState(0); // 0 -> +360 exact full clockwise revolution!
  const [exitOffsetPx, setExitOffsetPx] = useState(0); // scrolls Natal Chart up cleanly after 360° track ends
  const [exitOpacity, setExitOpacity] = useState(1);
  const [isCompactDesktop, setIsCompactDesktop] = useState(false);
  const [coronaTilt, setCoronaTilt] = useState({ rx: 0, ry: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pinnedTrackRef = useRef<HTMLDivElement | null>(null);
  const manualOverrideRef = useRef(false);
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

      const trackEl = pinnedTrackRef.current;
      if (trackEl) {
        const trackTop = trackEl.getBoundingClientRect().top + window.scrollY;
        const trackScrollable = Math.max(
          1,
          trackEl.offsetHeight - window.innerHeight
        );
        const targetRatio = (wrapped + 0.5) / PROJECTS.length;
        window.scrollTo({
          top: Math.round(trackTop + targetRatio * trackScrollable),
          behavior: "smooth",
        });
      }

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

  useEffect(() => {
    setAstrolabe({
      cameraMode: "natal",
      targetLongitude: PROJECTS[0].longitude,
      activeZodiac: PROJECTS[0].zodiacId,
      compassReadout: "000.0° · HỘI TỤ",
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

        const trackEl = pinnedTrackRef.current;
        let easedShift = 0;
        let trackProgress = 0;
        let nextExitPx = 0;
        let nextExitOpacity = 1;

        if (trackEl) {
          const trackTop = trackEl.getBoundingClientRect().top + window.scrollY;
          const glideEnd = Math.max(1, trackTop - 80);
          const rawShift = Math.max(0, Math.min(1, window.scrollY / glideEnd));
          easedShift =
            rawShift < 0.5
              ? 4 * rawShift * rawShift * rawShift
              : 1 - Math.pow(-2 * rawShift + 2, 3) / 2;

          const trackScrollable = Math.max(
            1,
            trackEl.offsetHeight - window.innerHeight
          );
          const trackEndY = trackTop + trackScrollable;

          trackProgress = Math.max(
            0,
            Math.min(1, (window.scrollY - trackTop) / trackScrollable)
          );

          // Once user scrolls PAST the pinned 360° track, scroll the Natal Chart up & fade cleanly!
          if (window.scrollY > trackEndY) {
            const pastPx = window.scrollY - trackEndY;
            nextExitPx = -pastPx;
            nextExitOpacity = Math.max(0, 1 - pastPx / (window.innerHeight * 0.6));
          }
        }

        setScrollShift(easedShift);
        setExitOffsetPx(nextExitPx);
        setExitOpacity(nextExitOpacity);

        // Exact FULL 360° CLOCKWISE revolution (`0° -> +360°`) inside the pinned track
        const clockwiseDeg = trackProgress * 360;
        setWheelRotDeg(clockwiseDeg);

        const scrollStarIdx = Math.min(
          PROJECTS.length - 1,
          Math.floor(trackProgress * PROJECTS.length)
        );
        if (!manualOverrideRef.current) {
          setSelectedIndex(scrollStarIdx);
        }

        setAstrolabe({
          cameraMode: "natal",
          scrollProgress: progress,
          targetLongitude: clockwiseDeg,
          ...(nextExitOpacity > 0.2
            ? { activeZodiac: PROJECTS[scrollStarIdx].zodiacId }
            : {}),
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

    // Reliable IntersectionObserver + GSAP reveal for bottom Synthesis Pillars & Closing Corona
    const observers: IntersectionObserver[] = [];
    if (!reduced && rootRef.current) {
      const cards = rootRef.current.querySelectorAll<HTMLElement>(
        "[data-natal-card]"
      );
      cards.forEach((card, idx) => {
        gsap.set(card, { opacity: 0.08, y: 48 });
        const rule = card.querySelector<HTMLElement>("[data-natal-rule]");
        if (rule) {
          gsap.set(rule, { scaleX: 0, transformOrigin: "left center" });
        }

        const obs = new IntersectionObserver(
          (entries) => {
            if (!entries.some((e) => e.isIntersecting)) return;
            obs.disconnect();
            gsap.to(card, {
              opacity: 1,
              y: 0,
              duration: 0.82,
              delay: idx * 0.09,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
            if (rule) {
              gsap.to(rule, {
                scaleX: 1,
                duration: 0.95,
                delay: 0.14 + idx * 0.09,
                ease: "power3.out",
              });
            }
          },
          { rootMargin: "0px 0px -5% 0px", threshold: 0.06 }
        );
        obs.observe(card);
        observers.push(obs);
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onUserScroll);
      window.removeEventListener("resize", onScroll);
      observers.forEach((o) => o.disconnect());
    };
  }, [setAstrolabe]);

  // Optional manual Auto-Orbit toggle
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
      {/* VIEWPORT-FIXED 7-STAR NATAL CHART (`>= 680px`):                     */}
      {/* Active ONLY through Hero + Pinned 360° Track — then scrolls up away!*/}
      {/* =================================================================== */}
      <div
        className="pointer-events-none fixed inset-x-0 top-15 bottom-0 z-20 hidden items-center justify-center min-[680px]:flex"
        style={{
          opacity: exitOpacity,
          visibility: exitOpacity <= 0.01 ? "hidden" : "visible",
        }}
      >
        <div
          className="relative will-change-transform"
          style={{
            pointerEvents: exitOpacity > 0.3 ? "auto" : "none",
            transform: `translate3d(${translateXvw.toFixed(3)}vw, ${exitOffsetPx.toFixed(1)}px, 0) scale(${dialScale.toFixed(4)})`,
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

            {/* Subtle Connector Ray from Right Natal Chart pointing LEFT toward Pinned Console */}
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
                  XOAY 360°
                </span>
                <span className="block h-px w-16 bg-[var(--gold-line)]">
                  <span
                    className="block h-full bg-[var(--gold)] transition-all duration-150"
                    style={{ width: `${Math.round((wheelRotDeg / 360) * 100)}%` }}
                  />
                </span>
                <span className="font-coords text-[9px] text-[var(--ink-muted)]">
                  {Math.round(wheelRotDeg)}°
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

        {/* Small Phone Fallback (`< 680px`) */}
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

        <div
          className="flex flex-col items-center gap-2 transition-opacity duration-500"
          style={{ opacity: Math.max(0, 1 - scrollShift * 2.1) }}
        >
          <span className="font-coords text-[10px] text-[var(--gold)]">
            CUỘN XUỐNG ĐỂ THU NHỎ, DỊCH PHẢI & XOAY ĐỦ 360° QUA 07 ĐỈNH SAO
          </span>
          <span className="block h-10 w-px bg-gradient-to-b from-[var(--gold)] to-transparent" />
        </div>
      </section>

      <div aria-hidden="true" className="hidden h-[26vh] min-[680px]:block" />

      {/* =================================================================== */}
      {/* SECTION 2: PINNED 360° 7-STAR CONSOLE TRACK (STAYS STILL UNTIL 360°)*/}
      {/* =================================================================== */}
      <div className="relative z-30 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-10">
        <div
          ref={pinnedTrackRef}
          className="relative min-[680px]:mr-auto min-[680px]:h-[340vh] min-[680px]:w-[49%]"
        >
          <div className="flex items-center min-[680px]:sticky min-[680px]:top-15 min-[680px]:h-[calc(100vh-60px)]">
            <section className="w-full">
              <div
                className="relative overflow-hidden border p-6 backdrop-blur-md transition-colors duration-500 sm:p-8 lg:p-9"
                style={{
                  borderColor: selectedRealm.metalHex,
                  background: `linear-gradient(150deg, ${selectedRealm.glassStrongCss} 0%, rgba(5,7,14,0.90) 100%)`,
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
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-[2.5px] transition-all duration-150"
                  style={{
                    width: `${Math.max(6, Math.round((wheelRotDeg / 360) * 100))}%`,
                    background: `linear-gradient(90deg, ${selectedRealm.metalHex}, #ffffff)`,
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

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-coords text-[10px]"
                    style={{ color: selectedRealm.metalHex }}
                  >
                    HỘI TỤ 07 CHÒM SAO · ĐỈNH 0{selectedIndex + 1} / 07
                  </span>
                  <span className="font-coords text-[9.5px] text-[var(--ink-muted)]">
                    {Math.round(wheelRotDeg).toString().padStart(3, "0")}° / 360°
                  </span>
                </div>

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
                    <StarlightScrambleText
                      text={`${selectedProject.code} · ${selectedSign.viName} · ${selectedProject.longitudeLabel}`}
                    />
                  </span>
                  <AstrolabeLink
                    href={`/projects/${selectedProject.slug}`}
                    className="astrolabe-focus font-coords text-[10px] transition-colors hover:text-[var(--ink-primary)]"
                    style={{ color: selectedRealm.metalHex }}
                  >
                    <OrbitalArcUnderline accentColor={selectedRealm.metalHex}>
                      Mở hồ sơ gốc →
                    </OrbitalArcUnderline>
                  </AstrolabeLink>
                </div>

                {/* Live Shutter-Reveal Celestial Specimen Preview Strip */}
                <ApertureMaskReveal
                  triggerKey={`plate-${selectedProject.slug}`}
                  className="mt-4"
                >
                  <div
                    className="celestial-plate relative h-28 w-full overflow-hidden border"
                    style={{ borderColor: selectedRealm.metalLineStrongCss }}
                  >
                    <div className="celestial-plate-img relative h-full w-full">
                      <Image
                        src={selectedProject.plateImage}
                        alt={selectedProject.plateAlt}
                        fill
                        sizes="460px"
                        className="object-cover"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-transparent to-black/50" />
                    <span
                      className="font-coords absolute bottom-2 left-3 text-[8.5px]"
                      style={{ color: selectedRealm.metalHex }}
                    >
                      {selectedRealm.realmNameVi} · {selectedSign.raDec}
                    </span>
                  </div>
                </ApertureMaskReveal>

                <ApertureMaskReveal triggerKey={`lesson-${selectedProject.slug}`}>
                  <h2 className="font-editorial mt-4 text-[clamp(1.5rem,2.4vw,2.05rem)] font-medium italic leading-[1.24] text-[var(--ink-primary)]">
                    <CelestialShimmerTitle accentHex={selectedRealm.metalHex}>
                      {selectedProject.title}
                    </CelestialShimmerTitle>
                  </h2>
                </ApertureMaskReveal>

                <p className="mt-2.5 text-[14.5px] leading-[1.78] text-[var(--ink-secondary)]">
                  {selectedProject.lesson}
                </p>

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
                  <span className="font-coords hidden text-[9px] text-[var(--ink-muted)] sm:inline">
                    {wheelRotDeg >= 355
                      ? "ĐÃ ĐỦ 360° · CUỘN TIẾP XEM TỔNG KẾT ↓"
                      : "CUỘN TIẾP ĐỂ XOAY ĐỦ 360° ↓"}
                  </span>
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
        </div>
      </div>

      {/* =================================================================== */}
      {/* SECTION 3: 3 DISTINCT FRAMELESS EDITORIAL SYNTHESIS CHAPTERS        */}
      {/* (Zero repetitive identical boxes — each pillar has its own voice!)  */}
      {/* =================================================================== */}
      <section className="relative z-30 mx-auto max-w-[1380px] px-6 pt-24 pb-20 sm:px-10">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--gold-line)] pb-5">
          <div>
            <span className="font-coords text-[10px] text-[var(--gold)]">
              ĐÚC KẾT HÀNH TRÌNH · 03 TRỤ CỘT TỔNG HỢP
            </span>
            <h2 className="font-editorial mt-2 text-[clamp(2rem,3.5vw,3.1rem)] font-medium italic text-[var(--ink-primary)]">
              <KineticWordSweep text="Nhìn lại vòng tròn tri thức & bước chuyển mình" />
            </h2>
          </div>
          <span className="font-coords text-[10px] text-[var(--ink-muted)]">
            RÊ CHUỘT VÀO TỪNG CHƯƠNG ĐỂ CHIẾU SÁNG CHÒM SAO
          </span>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-9">
          {SYNTHESIS_PILLARS.map((pillar, idx) => {
            const sign = ZODIAC_BY_ID[pillar.zodiacId];
            const realm = COSMIC_THEMES[pillar.zodiacId];
            const isFocus = activePillar === idx;
            const pillarPlate =
              idx === 0
                ? withBasePath("/images/celestial/bai-1-virgo.jpg")
                : idx === 1
                  ? withBasePath("/images/celestial/bai-5-leo.jpg")
                  : withBasePath("/images/celestial/reflection-corona.jpg");

            return (
              <article
                key={pillar.code}
                data-natal-card
                onMouseEnter={() => {
                  setActivePillar(idx);
                  setAstrolabe({
                    cameraMode: "natal",
                    activeZodiac: pillar.zodiacId,
                    spinVelocity: 0.55,
                  });
                }}
                onClick={() => setActivePillar(idx)}
                className={`group relative flex cursor-pointer flex-col justify-between border-t pt-7 transition-all duration-500 ${
                  isFocus ? "opacity-100" : "opacity-80 hover:opacity-100"
                }`}
                style={{
                  borderColor: isFocus ? realm.metalHex : realm.metalLineCss,
                }}
              >
                <span
                  data-natal-rule
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-[2px] w-full"
                  style={{
                    background: `linear-gradient(90deg, ${realm.metalHex}, transparent 85%)`,
                  }}
                />

                <div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <span
                        className="font-coords block text-[9.5px]"
                        style={{ color: realm.metalHex }}
                      >
                        {pillar.code}
                      </span>
                      <span className="font-coords mt-0.5 block text-[9px] text-[var(--ink-muted)]">
                        {pillar.label} · {sign.viName}
                      </span>
                    </div>
                    <span className="font-arch text-celestial-outline text-4xl font-bold leading-none">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Varied Photographic Aperture per Pillar */}
                  <div
                    className={`celestial-plate relative mt-5 w-full overflow-hidden border ${
                      idx === 1
                        ? "aspect-[16/9] rounded-t-[80px] rounded-b-[8px]"
                        : "aspect-[16/9]"
                    }`}
                    style={{
                      borderColor: isFocus ? realm.metalHex : realm.metalLineCss,
                    }}
                  >
                    <div className="celestial-plate-img relative h-full w-full">
                      <Image
                        src={pillarPlate}
                        alt={pillar.heading}
                        fill
                        sizes="(max-width: 1024px) 92vw, 420px"
                        className="object-cover"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070e]/82 via-transparent to-transparent" />
                    <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between font-coords text-[8.5px]">
                      <span style={{ color: realm.metalHex }}>
                        {realm.realmNameVi}
                      </span>
                      <span className="text-white/75">{sign.raDec}</span>
                    </div>
                  </div>

                  {/* Distinct Typography per Pillar */}
                  {idx === 0 && (
                    <h3 className="font-display mt-5 text-[1.5rem] font-semibold leading-[1.28] text-[var(--ink-primary)]">
                      <CelestialShimmerTitle accentHex={realm.metalHex}>
                        {pillar.heading}
                      </CelestialShimmerTitle>
                    </h3>
                  )}
                  {idx === 1 && (
                    <h3 className="font-arch mt-5 text-[1.45rem] font-bold tracking-tight leading-[1.24] text-[var(--ink-primary)]">
                      <KineticWordSweep text={pillar.heading} />
                    </h3>
                  )}
                  {idx === 2 && (
                    <h3 className="font-editorial mt-5 text-[1.85rem] font-medium italic leading-[1.16] text-[var(--ink-primary)]">
                      <KineticWordSweep text={pillar.heading} />
                    </h3>
                  )}

                  <p
                    className={`mt-4 text-[15px] leading-[1.84] text-[var(--ink-secondary)] ${
                      idx === 0 ? "celestial-drop-cap" : ""
                    }`}
                  >
                    {pillar.body}
                  </p>
                </div>

                <div
                  className="mt-6 flex items-center justify-between border-t pt-3.5 font-coords text-[9.5px]"
                  style={{
                    borderColor: realm.metalLineCss,
                    color: isFocus ? realm.metalHex : "var(--ink-muted)",
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <ZodiacGlyph sign={sign.id} className="h-3.5 w-3.5" />
                    {sign.viName} ({sign.latinName})
                  </span>
                  <div className="h-7 w-7 rounded-full border bg-black/50 p-1" style={{ borderColor: realm.metalLineCss }}>
                    <ConstellationSvg
                      zodiacId={sign.id}
                      strokeColor={realm.metalHex}
                      starColor="#fff8e8"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 4: NORMAL FULL-WIDTH CENTERED 3D SOLAR CORONA FINALE        */}
      {/* =================================================================== */}
      <footer
        onMouseMove={handleCoronaMove}
        onMouseLeave={() => setCoronaTilt({ rx: 0, ry: 0 })}
        className="astrolabe-corona-glow relative z-30 mt-6 overflow-hidden border-t border-[var(--gold-line)] px-6 pt-24 pb-28 text-center sm:px-10 [perspective:1200px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-24 transition-transform duration-300 ease-out"
          style={{
            transform: `scale(1.06) rotateX(${coronaTilt.rx * 0.4}deg) rotateY(${coronaTilt.ry * 0.4}deg)`,
          }}
        >
          <Image
            src={withBasePath("/images/celestial/reflection-corona.jpg")}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(5,7,14,0.35)_0%,rgba(5,7,14,0.92)_76%)]" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--gold)]/20"
        />
        <div
          aria-hidden="true"
          className="animate-astrolabe-slow pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[var(--gold)]/30"
        />

        <div
          data-natal-card
          className="relative z-10 mx-auto max-w-3xl transition-transform duration-300 ease-out"
          style={{
            transform: `rotateX(${coronaTilt.rx}deg) rotateY(${coronaTilt.ry}deg)`,
          }}
        >
          <div className="mx-auto mb-6 inline-flex items-center gap-3 border border-[var(--gold-line-strong)] bg-black/55 px-4 py-2 backdrop-blur-md">
            <div className="relative h-9 w-9 overflow-hidden rounded-full border border-[var(--gold)]/85">
              <Image
                src={OWNER_PROFILE.avatarImage}
                alt={OWNER_PROFILE.fullName}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="text-left leading-tight">
              <span className="font-engraved block text-[12px] font-semibold text-[var(--ink-primary)]">
                {OWNER_PROFILE.fullName}
              </span>
              <span className="font-coords block text-[9px] text-[var(--gold)]">
                {OWNER_PROFILE.identifier}
              </span>
            </div>
            <div className="relative ml-1 h-8 w-8 overflow-hidden rounded-full border border-[var(--gold-line)] bg-white/95 p-[1px]">
              <Image
                src={withBasePath("/images/logo-ussh.png")}
                alt="VNU-USSH"
                fill
                sizes="36px"
                className="object-contain p-[1px]"
              />
            </div>
          </div>

          <span className="font-coords block text-[10.5px] text-[var(--gold)]">
            SOLAR CORONA · KHÉP VÒNG THIÊN CẦU 360°
          </span>

          <blockquote className="font-display diacritic-pad mt-6 text-[clamp(1.65rem,3.5vw,2.75rem)] italic leading-[1.38] text-[var(--ink-primary)]">
            <KineticWordSweep text={REFLECTION_CONTENT.closingQuote} />
          </blockquote>

          <div className="mt-11 flex flex-wrap items-center justify-center gap-4">
            <AstrolabeLink
              href="/"
              className="astrolabe-focus border border-[var(--gold)] bg-[var(--gold)]/18 px-6 py-3 font-coords text-[11px] text-[var(--gold)] transition-all duration-300 hover:scale-103 hover:bg-[var(--gold)] hover:text-[#05070e]"
            >
              Đưa thiên cầu về 0° · Khởi nguyên
            </AstrolabeLink>
            <AstrolabeLink
              href="/projects"
              className="astrolabe-focus border border-[var(--gold-line-strong)] bg-black/50 px-6 py-3 font-coords text-[11px] text-[var(--ink-primary)] backdrop-blur-md transition-all duration-300 hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              <ConstellationNodeTitle accentColor="var(--gold)">
                Mở lại Tinh đồ 07 Dự án
              </ConstellationNodeTitle>
            </AstrolabeLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
