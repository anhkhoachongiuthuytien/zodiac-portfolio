"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OWNER_PROFILE, PROJECTS, type CardinalKey } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { ZODIAC_BY_ID, ZODIAC_SIGNS } from "@/data/zodiac";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";
import { ConstellationSvg } from "@/components/celestial/ConstellationSvg";
import { withBasePath } from "@/lib/assetPath";
import { AstrolabeLink } from "./AstrolabeLink";
import { VirgoInteractiveMap } from "./VirgoInteractiveMap";
import { CelestialHoverRevealList } from "./CelestialHoverRevealList";
import {
  ApertureMaskReveal,
  CelestialShimmerTitle,
  KineticWordSweep,
  OrbitalArcUnderline,
  OrbitalCircularText,
  ReticleCoordinateReadout,
  StarlightScrambleText,
} from "./AstrolabeTypography";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ZODIAC_RING_TEXT =
  ZODIAC_SIGNS.map((s) => s.viName.toUpperCase()).join(" · ") + " · ";

// Base angle (in degrees, 0° = 12 o'clock / Top, clockwise) for the 4 branches
const BRANCH_ANGLES: Record<CardinalKey, number> = {
  north: 0,
  east: 90,
  south: 180,
  west: 270,
};

/**
 * `/` — Long Scroll-Choreographed 4-Branch Celestial Astrolabe Observatory.
 *
 * Works cleanly from 680px side-pane browsers up to 1440px+ desktops:
 * - At scroll = 0: The 4-branch Astrolabe (`PHƯƠNG BẮC · ĐÔNG · NAM · TÂY`) stands GRAND & DEAD-CENTER.
 * - As you scroll down (`0% -> 20%`): It gradually glides LEFT and SHRINKS smoothly.
 * - As you continue scrolling through the 4 long chapters & 07-project gateway (`20% -> 100%`):
 *   ALL 4 BRANCHES, brass spokes, ticks, and zodiac ring PHYSICALLY ROTATE (`0° -> -360°`)
 *   so each active branch orbits smoothly into the glowing Zenith Reticle while labels stay level!
 */
export function CardinalStarDialClient() {
  const [activeKey, setActiveKey] = useState<CardinalKey>("north");
  const [activeStageIndex, setActiveStageIndex] = useState<number>(-1); // -1 hero, 0..3 chapters, 4 gateway
  const [wheelRotDeg, setWheelRotDeg] = useState(0); // 0 -> -360 (rotates active branch to zenith!)
  const [scrollShift, setScrollShift] = useState(0); // 0 = centered hero, 1 = parked left
  const [scrollPct, setScrollPct] = useState(0);
  const [isCompactDesktop, setIsCompactDesktop] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const gatewayRef = useRef<HTMLElement | null>(null);
  const setAstrolabe = useAstrolabeStore((s) => s.setAstrolabe);

  const activeChapter =
    OWNER_PROFILE.cardinals.find((c) => c.id === activeKey) ??
    OWNER_PROFILE.cardinals[0];
  const activeSign = ZODIAC_BY_ID[activeChapter.zodiacId];
  const activeRealm = COSMIC_THEMES[activeSign.id];

  useEffect(() => {
    setAstrolabe({
      cameraMode: "overview",
      targetLongitude: 0,
      activeZodiac: OWNER_PROFILE.cardinals[0].zodiacId,
      compassReadout: "000.0° · PHƯƠNG BẮC",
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
        const vw = window.innerWidth;
        setIsCompactDesktop(vw < 1120);

        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        setScrollPct(progress);

        // 0% -> 18% scroll: smooth cubic glide from CENTER to LEFT + gradual shrink
        const rawShift = Math.max(0, Math.min(1, progress / 0.18));
        const easedShift =
          rawShift < 0.5
            ? 4 * rawShift * rawShift * rawShift
            : 1 - Math.pow(-2 * rawShift + 2, 3) / 2;
        setScrollShift(easedShift);

        // 16% -> 100% scroll: continuously rotate all 4 branches 0° -> -360°
        // so North(0°) -> East(-90°) -> South(-180°) -> West(-270°) -> North(-360°)
        // physically orbit straight into the glowing Zenith Reticle!
        const rotProgress = Math.max(0, Math.min(1, (progress - 0.16) / 0.84));
        const nextWheelRot = -rotProgress * 360;
        setWheelRotDeg(nextWheelRot);

        // Detect which stage is centered in the viewport
        const vhMid = window.innerHeight * 0.5;
        let nextStage = -1;
        let nextKey: CardinalKey = "north";

        if (progress > 0.11) {
          let bestDist = Number.POSITIVE_INFINITY;
          OWNER_PROFILE.cardinals.forEach((chap, idx) => {
            const el = chapterRefs.current[idx];
            if (!el) return;
            const r = el.getBoundingClientRect();
            const d = Math.abs(r.top + r.height * 0.5 - vhMid);
            if (d < bestDist) {
              bestDist = d;
              nextKey = chap.id;
              nextStage = idx;
            }
          });

          if (gatewayRef.current) {
            const gr = gatewayRef.current.getBoundingClientRect();
            const gd = Math.abs(gr.top + gr.height * 0.5 - vhMid);
            if (gd < bestDist) {
              nextStage = 4;
              nextKey = "west";
            }
          }
        }

        const matched =
          OWNER_PROFILE.cardinals.find((c) => c.id === nextKey) ??
          OWNER_PROFILE.cardinals[0];
        setActiveKey(nextKey);
        setActiveStageIndex(nextStage);
        setAstrolabe({
          cameraMode: "overview",
          targetLongitude: Math.abs(nextWheelRot),
          activeZodiac: matched.zodiacId,
          scrollProgress: progress,
          spinVelocity: 0.45,
        });
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    // Reliable IntersectionObserver + GSAP kinetic entrance animations for every chapter & gateway
    const observers: IntersectionObserver[] = [];
    if (!reduced && rootRef.current) {
      const cards = rootRef.current.querySelectorAll<HTMLElement>(
        "[data-obs-card]"
      );
      cards.forEach((card) => {
        const rule = card.querySelector<HTMLElement>("[data-card-rule]");
        const staggeredLines = card.querySelectorAll<HTMLElement>(
          "[data-card-line]"
        );
        gsap.set(card, { opacity: 0.08, y: 52 });
        if (rule) gsap.set(rule, { scaleX: 0, transformOrigin: "left center" });
        if (staggeredLines.length) {
          gsap.set(staggeredLines, { opacity: 0.08, y: 18 });
        }

        const obs = new IntersectionObserver(
          (entries) => {
            if (!entries.some((e) => e.isIntersecting)) return;
            obs.disconnect();
            const tl = gsap.timeline();
            tl.to(
              card,
              {
                opacity: 1,
                y: 0,
                duration: 0.82,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
              0
            );
            if (rule) {
              tl.to(
                rule,
                { scaleX: 1, duration: 0.95, ease: "power3.out" },
                0.1
              );
            }
            if (staggeredLines.length) {
              tl.to(
                staggeredLines,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.68,
                  stagger: 0.07,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                },
                0.15
              );
            }
          },
          { rootMargin: "0px 0px -5% 0px", threshold: 0.05 }
        );
        obs.observe(card);
        observers.push(obs);
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observers.forEach((o) => o.disconnect());
    };
  }, [setAstrolabe]);

  const jumpToChapter = (idx: number) => {
    const el = chapterRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Responsive center -> LEFT glide & gradual shrink math (works from 680px side-pane to 1440px+ desktop!)
  const targetLeftVw = isCompactDesktop ? 24.5 : 26.2;
  const targetScaleReduction = isCompactDesktop ? 0.34 : 0.28;
  const translateXvw = -scrollShift * targetLeftVw;
  const dialScale = 1 - scrollShift * targetScaleReduction;
  const displayDeg = Math.abs(wheelRotDeg);

  return (
    <div ref={rootRef} className="relative w-full">
      {/* =================================================================== */}
      {/* VIEWPORT-FIXED 4-BRANCH ASTROLABE DIAL (`>= 680px` side-pane & PC): */}
      {/* Starts GRAND & DEAD-CENTER -> glides LEFT & SHRINKS smoothly        */}
      {/* while ALL 4 BRANCHES physically rotate in sync with scrolling!      */}
      {/* =================================================================== */}
      <div className="pointer-events-none fixed inset-x-0 top-15 bottom-0 z-20 hidden items-center justify-center min-[680px]:flex">
        <div
          className="pointer-events-auto relative will-change-transform"
          style={{
            transform: `translate3d(${translateXvw.toFixed(3)}vw, 0, 0) scale(${dialScale.toFixed(4)})`,
          }}
        >
          {/* Responsive Square Astrolabe Stage */}
          <div className="relative aspect-square w-[min(64vh,52vw,540px)]">
            {/* Fixed Zenith Target Reticle Diamond at 12 o'clock (shows which branch rotated into lock!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center transition-opacity duration-500"
              style={{ opacity: Math.min(1, scrollShift * 1.4) }}
            >
              <span className="h-2.5 w-2.5 rotate-45 border border-[var(--gold)] bg-[var(--gold)]/35 shadow-[0_0_16px_var(--gold)]" />
              <span className="h-3.5 w-px bg-[var(--gold)]" />
            </div>

            {/* Subtle Horizontal Connector Ray from Left Astrolabe pointing RIGHT toward Active Chapter */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-full z-10 hidden h-px w-[8vw] -translate-y-1/2 transition-opacity duration-500 xl:block"
              style={{
                opacity: scrollShift > 0.75 ? 0.55 : 0,
                background:
                  "linear-gradient(90deg, var(--gold), transparent 95%)",
              }}
            />

            {/* Rotating Outer Zodiac Ring synced directly to scroll */}
            <div
              className="pointer-events-none absolute inset-0 will-change-transform"
              style={{ transform: `rotate(${wheelRotDeg.toFixed(2)}deg)` }}
            >
              <OrbitalCircularText
                id="home-scroll-orbital-ring"
                text={ZODIAC_RING_TEXT}
                radius={238}
                size={520}
                className="h-full w-full"
              />
            </div>

            {/* Rotating Brass Astrolabe Geometry + 4 Engraved Radial Spokes */}
            <svg
              viewBox="0 0 520 520"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <circle
                cx="260"
                cy="260"
                r="224"
                stroke="var(--gold)"
                strokeOpacity="0.48"
                strokeWidth="1.15"
              />
              <circle
                cx="260"
                cy="260"
                r="192"
                stroke="var(--gold)"
                strokeOpacity="0.25"
                strokeWidth="0.85"
                strokeDasharray="2 5"
              />
              <circle
                cx="260"
                cy="260"
                r="142"
                stroke="var(--silver)"
                strokeOpacity="0.20"
                strokeWidth="0.75"
              />

              {/* Rotating Group: 72 Degree Ticks + 4 Cardinal Radial Branch Spokes */}
              <g transform={`rotate(${wheelRotDeg.toFixed(2)} 260 260)`}>
                {Array.from({ length: 72 }, (_, t) => {
                  const a = ((t * 5 - 90) * Math.PI) / 180;
                  const major = t % 6 === 0;
                  const r1 = major ? 211 : 218;
                  return (
                    <line
                      key={t}
                      x1={(260 + Math.cos(a) * r1).toFixed(2)}
                      y1={(260 + Math.sin(a) * r1).toFixed(2)}
                      x2={(260 + Math.cos(a) * 224).toFixed(2)}
                      y2={(260 + Math.sin(a) * 224).toFixed(2)}
                      stroke="var(--gold)"
                      strokeOpacity={major ? "0.68" : "0.28"}
                      strokeWidth={major ? "1.15" : "0.6"}
                    />
                  );
                })}

                {/* 4 Prominent Cardinal Branch Spokes (North / East / South / West) */}
                {OWNER_PROFILE.cardinals.map((c) => {
                  const deg = BRANCH_ANGLES[c.id];
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const isSelected = c.id === activeKey;
                  const x1 = (260 + Math.cos(rad) * 142).toFixed(2);
                  const y1 = (260 + Math.sin(rad) * 142).toFixed(2);
                  const x2 = (260 + Math.cos(rad) * 252).toFixed(2);
                  const y2 = (260 + Math.sin(rad) * 252).toFixed(2);
                  return (
                    <g key={c.id}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="var(--gold)"
                        strokeWidth={isSelected ? "2.1" : "1.0"}
                        strokeOpacity={isSelected ? "0.95" : "0.34"}
                      />
                      <circle
                        cx={(260 + Math.cos(rad) * 224).toFixed(2)}
                        cy={(260 + Math.sin(rad) * 224).toFixed(2)}
                        r={isSelected ? "5.2" : "3"}
                        fill="var(--gold)"
                        opacity={isSelected ? "1" : "0.45"}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* 4 PHYSICALLY ORBITING & ROTATING CARDINAL BRANCH BUTTONS!         */}
            {/* Orbit smoothly around the wheel as you scroll; labels stay level! */}
            <div
              className="pointer-events-none absolute inset-0 z-20 will-change-transform"
              style={{ transform: `rotate(${wheelRotDeg.toFixed(2)}deg)` }}
            >
              {OWNER_PROFILE.cardinals.map((c, idx) => {
                const isSelected = c.id === activeKey;
                const deg = BRANCH_ANGLES[c.id];
                const rad = ((deg - 90) * Math.PI) / 180;
                // Place each branch cleanly along the 50% perimeter radius
                const leftPct = 50 + Math.cos(rad) * 50;
                const topPct = 50 + Math.sin(rad) * 50;

                return (
                  <div
                    key={c.id}
                    className="pointer-events-auto absolute"
                    style={{
                      left: `${leftPct.toFixed(3)}%`,
                      top: `${topPct.toFixed(3)}%`,
                      // Keep every Vietnamese label 100% horizontal while orbiting!
                      transform: `translate(-50%, -50%) rotate(${(-wheelRotDeg).toFixed(2)}deg)`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => jumpToChapter(idx)}
                      className={`astrolabe-focus flex items-center gap-1.5 border px-2.5 py-1.5 backdrop-blur-md transition-all duration-300 lg:gap-2 lg:px-3 ${
                        isSelected
                          ? "scale-108 border-[var(--gold)] bg-[var(--obs-glass-strong)] text-[var(--gold)] shadow-[0_0_26px_var(--gold-line)]"
                          : "border-[var(--gold-line)] bg-[var(--obs-glass)] text-[var(--ink-muted)] hover:border-[var(--gold)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                          isSelected
                            ? "bg-[var(--gold)] shadow-[0_0_8px_var(--gold)]"
                            : "bg-white/30"
                        }`}
                      />
                      <span className="font-coords whitespace-nowrap text-[9px] lg:text-[10px]">
                        {c.directionVi}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Center Engraved Owner Medallion — Crowned with Virgo (Xử Nữ) Celestial Engraving */}
            <div className="pointer-events-none absolute inset-[14%] flex flex-col items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(9,21,32,0.88)_46%,rgba(9,21,32,0.22)_100%)] px-4 text-center lg:px-6">
              {/* Subtle Engraved Virgo Star-Chart Veil behind Portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-full opacity-22"
              >
                <Image
                  src={withBasePath("/images/celestial/bai-1-virgo.jpg")}
                  alt=""
                  fill
                  sizes="420px"
                  className="object-cover hue-rotate-35 saturate-75"
                />
                <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(9,21,32,0.45)_0%,rgba(9,21,32,0.94)_76%)]" />
              </div>

              {/* Prominent Circular Brass-Framed Portrait Medallion with Monochrome Virgo Crest */}
              <div className="relative z-10 mb-2.5 h-22 w-22 shrink-0 rounded-full border border-[var(--gold)]/90 p-[3px] shadow-[0_0_36px_var(--gold-line)] lg:mb-2.5 lg:h-26 lg:w-26">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-[var(--gold)]/45"
                />
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <Image
                    src={OWNER_PROFILE.avatarImage}
                    alt={OWNER_PROFILE.fullName}
                    fill
                    priority
                    sizes="128px"
                    className="object-cover"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap border border-[var(--gold)] bg-[#091520] px-2 py-0.5 font-coords text-[7.5px] text-[var(--gold)] shadow-[0_0_12px_rgba(0,0,0,0.85)]"
                >
                  <ZodiacGlyph sign="virgo" className="h-2.5 w-2.5 shrink-0" />
                  <span>XỬ NỮ</span>
                </span>
              </div>

              <span className="relative z-10 font-coords mt-1.5 whitespace-nowrap text-[7.5px] text-[var(--gold)] lg:text-[8.5px]">
                {OWNER_PROFILE.identifier}
              </span>

              <ApertureMaskReveal triggerKey="owner-center" className="relative z-10 mt-0.5">
                <h1 className="font-engraved whitespace-nowrap text-[clamp(0.95rem,1.62vw,1.42rem)] font-semibold leading-[1.2] text-[var(--ink-primary)]">
                  {OWNER_PROFILE.fullName}
                </h1>
              </ApertureMaskReveal>

              <p className="relative z-10 font-coords mt-1 inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-[7.5px] text-[var(--ink-muted)] lg:text-[8.5px]">
                <Image
                  src={withBasePath("/images/logo-ussh.png")}
                  alt="USSH"
                  width={15}
                  height={15}
                  className="h-3.5 w-3.5 shrink-0 rounded-full bg-white/95 object-contain p-[0.5px]"
                />
                <span>{OWNER_PROFILE.organization}</span>
              </p>

              <p className="relative z-10 font-display mt-1.5 max-w-[24ch] text-[clamp(0.72rem,0.92vw,0.88rem)] italic leading-[1.36] text-[var(--ink-secondary)]">
                {OWNER_PROFILE.quote}
              </p>

              <div className="relative z-10 mt-1.5 border-t border-[var(--gold-line)] pt-1.5">
                <ReticleCoordinateReadout
                  longitude={displayDeg}
                  raDec={activeSign.raDec}
                  className="whitespace-nowrap text-[7px] text-[var(--gold)] lg:text-[7.5px]"
                />
              </div>
            </div>

            {/* Live Chapter Progress Strip below Dial once docked to Left */}
            <div
              className="pointer-events-none absolute -bottom-11 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap transition-opacity duration-500"
              style={{ opacity: scrollShift > 0.65 ? 1 : 0 }}
            >
              <span className="font-coords text-[9.5px] text-[var(--gold)]">
                {activeStageIndex >= 0 && activeStageIndex < 4
                  ? `CHƯƠNG 0${activeStageIndex + 1} / 04`
                  : activeStageIndex === 4
                    ? "CỔNG TINH ĐỒ · 07"
                    : "KHỞI NGUYÊN"}
              </span>
              <span className="block h-px w-16 bg-[var(--gold-line)]">
                <span
                  className="block h-full bg-[var(--gold)] transition-all duration-150"
                  style={{ width: `${Math.round(scrollPct * 100)}%` }}
                />
              </span>
              <span className="font-coords text-[9.5px] text-[var(--ink-muted)]">
                {Math.round(displayDeg).toString().padStart(3, "0")}°
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* SECTION 1: FULL-HEIGHT OPENING HERO (`100vh`)                       */}
      {/* =================================================================== */}
      <section className="relative z-10 flex min-h-[calc(100vh-60px)] flex-col items-center justify-between px-5 pt-6 pb-10 sm:px-10">
        {/* Top Live Realm Stamp */}
        <div className="flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-2">
          <span className="font-coords text-[var(--gold)]">
            {OWNER_PROFILE.editionStamp} &nbsp;·&nbsp; {activeRealm.realmNameVi}
          </span>
          <span className="font-coords hidden text-[10px] text-[var(--ink-muted)] sm:inline">
            HỆ HÀNH TINH 3D · THIÊN HÀ XOẮN ỐC · HỖN THIÊN NGHI
          </span>
        </div>

        {/* Small Phone Fallback (`< 680px`): Still shows all 4 Cardinal Branches! */}
        <div className="my-10 flex flex-col items-center text-center min-[680px]:hidden">
          <div className="relative flex aspect-square w-[min(82vw,320px)] items-center justify-center rounded-full border border-[var(--gold-line-strong)] bg-[var(--obs-glass)] p-6 backdrop-blur-md">
            <OrbitalCircularText
              id="mobile-home-ring"
              text={ZODIAC_RING_TEXT}
              radius={154}
              size={340}
              className="animate-astrolabe-slow absolute inset-0 h-full w-full"
            />
            {OWNER_PROFILE.cardinals.map((c, idx) => {
              const deg = BRANCH_ANGLES[c.id];
              const rad = ((deg - 90) * Math.PI) / 180;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  className="astrolabe-focus absolute z-20 border border-[var(--gold-line-strong)] bg-[var(--obs-glass-strong)] px-2 py-1 font-coords text-[8.5px] text-[var(--gold)]"
                  style={{
                    left: `${(50 + Math.cos(rad) * 51).toFixed(2)}%`,
                    top: `${(50 + Math.sin(rad) * 51).toFixed(2)}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  {c.directionVi}
                </button>
              );
            })}
            <div className="relative z-10 flex flex-col items-center px-3">
              <div className="relative mb-2.5 h-22 w-22 overflow-hidden rounded-full border border-[var(--gold)]/85 p-[3px] shadow-[0_0_24px_var(--gold-line)]">
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <Image
                    src={OWNER_PROFILE.avatarImage}
                    alt={OWNER_PROFILE.fullName}
                    fill
                    priority
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
              </div>
              <span className="font-coords text-[8px] text-[var(--gold)]">
                {OWNER_PROFILE.identifier}
              </span>
              <h1 className="font-engraved mt-1 text-[15.5px] font-semibold leading-[1.22] text-[var(--ink-primary)]">
                {OWNER_PROFILE.fullName}
              </h1>
              <p className="font-display mt-1.5 text-[12px] italic leading-[1.35] text-[var(--ink-secondary)]">
                {OWNER_PROFILE.quote}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue (fades smoothly as Astrolabe begins gliding left) */}
        <div
          className="flex flex-col items-center gap-1.5 pt-4 transition-opacity duration-500"
          style={{ opacity: Math.max(0, 1 - scrollShift * 2.1) }}
        >
          <span className="font-coords text-[9.5px] text-[var(--gold)]">
            CUỘN XUỐNG ĐỂ KHÁM PHÁ ↓
          </span>
        </div>
      </section>

      {/* =================================================================== */}
      {/* DEDICATED GLIDE RUNWAY (`34vh` on >=680px):                         */}
      {/* Gives the user clear visual space to WATCH the 4-branch Astrolabe   */}
      {/* gradually shrink and glide from CENTER to LEFT before Chapter 01!   */}
      {/* =================================================================== */}
      <div aria-hidden="true" className="hidden h-[34vh] min-[680px]:block" />

      {/* =================================================================== */}
      {/* LONG SCROLLING RIGHT-COLUMN CHAPTERS & GATEWAY                      */}
      {/* 4 COMPLETELY DISTINCT EDITORIAL TEXT ARCHITECTURES!                 */}
      {/* =================================================================== */}
      <div className="relative z-30 mx-auto max-w-[1400px] px-5 pb-32 sm:px-8 lg:px-10">
        <div className="space-y-24 min-[680px]:ml-[49%] min-[680px]:w-[49%] min-[680px]:space-y-0">
          {OWNER_PROFILE.cardinals.map((chapter, idx) => {
            const sign = ZODIAC_BY_ID[chapter.zodiacId];
            const realm = COSMIC_THEMES[chapter.zodiacId];
            const isCurrent = activeStageIndex === idx;
            const plateMap: Record<CardinalKey, string> = {
              north: withBasePath("/images/celestial/bai-1-virgo.jpg"),
              east: withBasePath("/images/celestial/bai-2-sagittarius.jpg"),
              south: withBasePath("/images/celestial/bai-5-leo.jpg"),
              west: withBasePath("/images/celestial/bai-3-aquarius.jpg"),
            };

            return (
              <div
                key={chapter.id}
                className="flex items-center min-[680px]:min-h-[78vh] min-[680px]:py-10"
              >
                <article
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  data-obs-card
                  className="group relative w-full [perspective:1100px]"
                >
                  {/* --------------------------------------------------------- */}
                  {/* CHAPTER 01 (NORTH · XỬ NỮ): MANUSCRIPT FOLIO + ARCH PLATE */}
                  {/* --------------------------------------------------------- */}
                  {chapter.id === "north" && (
                    <div
                      className={`relative overflow-hidden border p-6 backdrop-blur-md transition-all duration-700 ease-out sm:p-8 lg:p-10 ${
                        isCurrent
                          ? "scale-100 opacity-100"
                          : "min-[680px]:scale-[0.965] min-[680px]:opacity-55"
                      }`}
                      style={{
                        borderColor: isCurrent ? realm.metalHex : realm.metalLineCss,
                        background: `linear-gradient(155deg, ${realm.glassStrongCss} 0%, rgba(5,7,14,0.88) 100%)`,
                        boxShadow: isCurrent
                          ? `0 26px 70px rgba(0,0,0,0.6), 0 0 48px ${realm.auraCenterCss}`
                          : "0 12px 32px rgba(0,0,0,0.38)",
                      }}
                    >
                      {isCurrent && (
                        <span
                          key={`shimmer-${chapter.id}`}
                          aria-hidden="true"
                          className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2"
                          style={{
                            background: `linear-gradient(90deg, transparent, ${realm.auraCenterCss}, transparent)`,
                          }}
                        />
                      )}
                      <span
                        data-card-rule
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 left-0 h-[2px]"
                        style={{
                          background: `linear-gradient(90deg, ${realm.metalHex}, transparent 88%)`,
                        }}
                      />

                      {/* Oversized Hollow Outline Watermark */}
                      <span
                        aria-hidden="true"
                        className="font-arch text-celestial-outline pointer-events-none absolute top-2 right-5 select-none text-[5.5rem] font-bold leading-none opacity-45"
                      >
                        01
                      </span>

                      <div
                        data-card-line
                        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
                        style={{ borderColor: realm.metalLineCss }}
                      >
                        <span
                          className="font-coords inline-flex items-center gap-2 text-[10px]"
                          style={{ color: realm.metalHex }}
                        >
                          <ZodiacGlyph sign={sign.id} className="h-4 w-4" />
                          <StarlightScrambleText
                            text={`01 · ${chapter.compassCode} · ${chapter.directionVi}`}
                          />
                        </span>
                        <span className="font-coords text-[9px] text-[var(--ink-muted)]">
                          {realm.realmNameVi}
                        </span>
                      </div>

                      {/* Asymmetric Top Split: Title + Arched Virgo Specimen */}
                      <div className="mt-6 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
                        <div className="sm:col-span-8">
                          <p
                            data-card-line
                            className="font-coords text-[9.5px]"
                            style={{ color: realm.metalHex }}
                          >
                            {chapter.topic} · {sign.viName} ({sign.latinName})
                          </p>
                          <h2 className="font-display mt-2 text-[clamp(1.65rem,2.7vw,2.35rem)] font-semibold leading-[1.18] text-[var(--ink-primary)]">
                            <CelestialShimmerTitle accentHex={realm.metalHex}>
                              {chapter.heading}
                            </CelestialShimmerTitle>
                          </h2>
                        </div>
                        <div
                          data-card-line
                          className="celestial-plate relative mx-auto aspect-[3/4] w-28 overflow-hidden rounded-t-[80px] rounded-b-[6px] border sm:col-span-4 sm:mx-0 sm:ml-auto sm:w-full sm:max-w-[126px]"
                          style={{ borderColor: realm.metalHex }}
                        >
                          <div className="celestial-plate-img relative h-full w-full">
                            <Image
                              src={plateMap.north}
                              alt="Tinh vân Xử Nữ"
                              fill
                              sizes="140px"
                              className="object-cover"
                            />
                          </div>
                        </div>
                      </div>

                      <p
                        data-card-line
                        className="celestial-drop-cap mt-5 text-[15px] leading-[1.82] text-[var(--ink-secondary)] lg:text-[15.5px]"
                      >
                        {chapter.body}
                      </p>

                      <div data-card-line>
                        <VirgoInteractiveMap />
                      </div>
                    </div>
                  )}

                  {/* --------------------------------------------------------- */}
                  {/* CHAPTER 02 (EAST · NHÂN MÃ): FRAMELESS ARCHITECTURAL SPLIT*/}
                  {/* --------------------------------------------------------- */}
                  {chapter.id === "east" && (
                    <div
                      className={`relative border-l-2 py-4 pl-6 transition-all duration-700 ease-out sm:pl-9 ${
                        isCurrent
                          ? "scale-100 opacity-100"
                          : "min-[680px]:scale-[0.97] min-[680px]:opacity-55"
                      }`}
                      style={{ borderColor: realm.metalHex }}
                    >
                      <div
                        data-card-line
                        className="flex items-end justify-between gap-4"
                      >
                        <div>
                          <span
                            className="font-coords inline-flex items-center gap-2 text-[10px]"
                            style={{ color: realm.metalHex }}
                          >
                            <ZodiacGlyph sign={sign.id} className="h-4 w-4" />
                            <StarlightScrambleText
                              text={`02 · ${chapter.compassCode} · ${chapter.directionVi}`}
                            />
                          </span>
                          <span className="font-coords mt-1 block text-[9px] text-[var(--ink-muted)]">
                            {chapter.topic} · {realm.realmNameVi}
                          </span>
                        </div>
                        <span className="font-arch text-celestial-outline text-[clamp(3.6rem,6vw,5.4rem)] font-bold leading-none">
                          02
                        </span>
                      </div>

                      <div
                        data-card-rule
                        className="my-5 h-px w-full"
                        style={{
                          background: `linear-gradient(90deg, ${realm.metalHex}, transparent 90%)`,
                        }}
                      />

                      <h2 className="font-arch text-[clamp(1.85rem,3.1vw,2.75rem)] font-bold tracking-tight text-[var(--ink-primary)]">
                        <CelestialShimmerTitle accentHex={realm.metalHex}>
                          {chapter.heading}
                        </CelestialShimmerTitle>
                      </h2>

                      <p
                        data-card-line
                        className="mt-5 text-[15.5px] leading-[1.86] text-[var(--ink-secondary)]"
                      >
                        {chapter.body}
                      </p>

                      {/* Framed Wide Celestial Specimen Plate */}
                      <div
                        data-card-line
                        className="mt-6 grid grid-cols-1 items-center gap-5 sm:grid-cols-12"
                      >
                        <AstrolabeLink
                          href={`/projects/${PROJECTS[1].slug}`}
                          className="celestial-plate astrolabe-focus relative block aspect-[16/9] overflow-hidden border sm:col-span-8"
                          style={{ borderColor: realm.metalLineStrongCss }}
                        >
                          <div className="celestial-plate-img relative h-full w-full">
                            <Image
                              src={plateMap.east}
                              alt="Chòm sao Nhân Mã"
                              fill
                              sizes="420px"
                              className="object-cover"
                            />
                          </div>
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                          <span
                            className="font-coords absolute bottom-2.5 left-3 text-[9px]"
                            style={{ color: realm.metalHex }}
                          >
                            AST-02 · {sign.viName.toUpperCase()} · {sign.raDec}
                          </span>
                        </AstrolabeLink>

                        <div className="flex flex-col items-start gap-2 sm:col-span-4">
                          <div
                            className="h-14 w-14 rounded-full border bg-black/55 p-2"
                            style={{ borderColor: realm.metalHex }}
                          >
                            <ConstellationSvg
                              zodiacId={sign.id}
                              strokeColor={realm.metalHex}
                              starColor="#fff8e8"
                            />
                          </div>
                          <span className="font-coords text-[9px] text-[var(--ink-muted)]">
                            {sign.raDec}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --------------------------------------------------------- */}
                  {/* CHAPTER 03 (SOUTH · SƯ TỬ): EDITORIAL MAGAZINE SPREAD     */}
                  {/* --------------------------------------------------------- */}
                  {chapter.id === "south" && (
                    <div
                      className={`relative border-y py-8 transition-all duration-700 ease-out sm:py-10 ${
                        isCurrent
                          ? "scale-100 opacity-100"
                          : "min-[680px]:scale-[0.97] min-[680px]:opacity-55"
                      }`}
                      style={{ borderColor: realm.metalLineStrongCss }}
                    >
                      <div
                        data-card-line
                        className="flex flex-wrap items-center justify-between gap-2"
                      >
                        <span
                          className="font-coords inline-flex items-center gap-2 text-[10px]"
                          style={{ color: realm.metalHex }}
                        >
                          <ZodiacGlyph sign={sign.id} className="h-4 w-4" />
                          <StarlightScrambleText
                            text={`03 · ${chapter.compassCode} · ${chapter.directionVi}`}
                          />
                        </span>
                        <span className="font-coords text-[9.5px] text-[var(--ink-muted)]">
                          {sign.viName} ({sign.latinName}) · {sign.raDec}
                        </span>
                      </div>

                      {/* Giant Italic Cormorant Editorial Title */}
                      <h2 className="font-editorial mt-4 text-[clamp(2.2rem,3.9vw,3.4rem)] font-medium italic leading-[1.08] text-[var(--ink-primary)]">
                        <KineticWordSweep text={chapter.heading} />
                      </h2>

                      <div
                        data-card-rule
                        className="my-5 h-[1.5px] w-40"
                        style={{
                          background: `linear-gradient(90deg, ${realm.metalHex}, transparent)`,
                        }}
                      />

                      <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                        <div data-card-line className="sm:col-span-7">
                          <span
                            className="font-coords block text-[9px]"
                            style={{ color: realm.metalHex }}
                          >
                            {chapter.topic}
                          </span>
                          <p className="mt-3 text-[15.5px] leading-[1.86] text-[var(--ink-secondary)]">
                            {chapter.body}
                          </p>
                        </div>

                        <div data-card-line className="sm:col-span-5">
                          <AstrolabeLink
                            href={`/projects/${PROJECTS[4].slug}`}
                            className="celestial-plate astrolabe-focus relative block aspect-[4/5] w-full overflow-hidden rounded-t-[110px] rounded-b-[10px] border"
                            style={{ borderColor: realm.metalHex }}
                          >
                            <div className="celestial-plate-img relative h-full w-full">
                              <Image
                                src={plateMap.south}
                                alt="Nhật hoa Sư Tử"
                                fill
                                sizes="260px"
                                className="object-cover"
                              />
                            </div>
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            <span
                              className="font-coords absolute right-3 bottom-3 left-3 flex items-center justify-between text-[8.5px]"
                              style={{ color: realm.metalHex }}
                            >
                              <span>AST-05 · SƯ TỬ</span>
                              <span>210° →</span>
                            </span>
                          </AstrolabeLink>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --------------------------------------------------------- */}
                  {/* CHAPTER 04 (WEST · BẢO BÌNH): CELESTIAL BLUEPRINT SHEET   */}
                  {/* --------------------------------------------------------- */}
                  {chapter.id === "west" && (
                    <div
                      className={`blueprint-grid-bg relative overflow-hidden border p-6 backdrop-blur-md transition-all duration-700 ease-out sm:p-8 lg:p-9 ${
                        isCurrent
                          ? "scale-100 opacity-100"
                          : "min-[680px]:scale-[0.965] min-[680px]:opacity-55"
                      }`}
                      style={{
                        borderColor: isCurrent ? realm.metalHex : realm.metalLineCss,
                        backgroundColor: "rgba(6, 12, 24, 0.82)",
                        boxShadow: isCurrent
                          ? `0 24px 68px rgba(0,0,0,0.62), 0 0 44px ${realm.auraCenterCss}`
                          : "0 12px 32px rgba(0,0,0,0.38)",
                      }}
                    >
                      <span
                        data-card-rule
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 left-0 h-[2px]"
                        style={{
                          background: `linear-gradient(90deg, ${realm.metalHex}, transparent 88%)`,
                        }}
                      />
                      {/* Blueprint Corner Crosshairs */}
                      <span
                        className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2"
                        style={{ borderColor: realm.metalHex }}
                      />
                      <span
                        className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2"
                        style={{ borderColor: realm.metalHex }}
                      />

                      <div
                        data-card-line
                        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
                        style={{ borderColor: realm.metalLineCss }}
                      >
                        <span
                          className="font-coords inline-flex items-center gap-2 text-[10px]"
                          style={{ color: realm.metalHex }}
                        >
                          <ZodiacGlyph sign={sign.id} className="h-4 w-4" />
                          <StarlightScrambleText
                            text={`04 · ${chapter.compassCode} · ${chapter.directionVi}`}
                          />
                        </span>
                        <span className="font-coords text-[9px] text-[var(--ink-muted)]">
                          BLUEPRINT · {sign.raDec}
                        </span>
                      </div>

                      <h2 className="font-arch mt-5 text-[clamp(1.65rem,2.7vw,2.4rem)] font-bold tracking-tight text-[var(--ink-primary)]">
                        <KineticWordSweep text={chapter.heading} />
                      </h2>

                      <p
                        data-card-line
                        className="font-editorial mt-2 text-xl italic"
                        style={{ color: realm.metalHex }}
                      >
                        {chapter.topic} — {realm.realmNameVi}
                      </p>

                      <p
                        data-card-line
                        className="mt-4 text-[15px] leading-[1.82] text-[var(--ink-secondary)]"
                      >
                        {chapter.body}
                      </p>

                      <div
                        data-card-line
                        className="mt-6 flex items-center justify-between gap-4 border-t pt-4"
                        style={{ borderColor: realm.metalLineCss }}
                      >
                        <AstrolabeLink
                          href={`/projects/${PROJECTS[2].slug}`}
                          className="celestial-plate astrolabe-focus relative block h-16 w-32 shrink-0 overflow-hidden border"
                          style={{ borderColor: realm.metalLineStrongCss }}
                        >
                          <div className="celestial-plate-img relative h-full w-full">
                            <Image
                              src={plateMap.west}
                              alt="Tinh vân Bảo Bình"
                              fill
                              sizes="140px"
                              className="object-cover"
                            />
                          </div>
                        </AstrolabeLink>
                        <div className="min-w-0 flex-1 text-right">
                          <span
                            className="font-coords block text-[9px]"
                            style={{ color: realm.metalHex }}
                          >
                            {isCurrent
                              ? "● ĐANG KHÓA TỌA ĐỘ PHƯƠNG TÂY"
                              : "○ CUỘN ĐỂ KHÓA NHÁNH"}
                          </span>
                          <span className="font-coords mt-1 block text-[9px] text-[var(--ink-muted)]">
                            {sign.viName} ({sign.latinName})
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              </div>
            );
          })}

          {/* =============================================================== */}
          {/* FINAL STAGE: CODROPS `ImageRevealHover` 07-CONSTELLATION GATEWAY*/}
          {/* =============================================================== */}
          <div className="flex items-center min-[680px]:min-h-[82vh] min-[680px]:py-10">
            <section
              ref={gatewayRef}
              data-obs-card
              className={`relative w-full transition-all duration-700 ${
                activeStageIndex === 4
                  ? "scale-100 opacity-100"
                  : "min-[680px]:scale-[0.97] min-[680px]:opacity-75"
              }`}
            >
              <span
                data-card-line
                className="font-coords block text-[10px] text-[var(--gold)]"
              >
                CHẶNG TIẾP THEO · RÊ CHUỘT ĐỂ MỞ TRANH 07 CHÒM SAO
              </span>

              <h2 className="font-editorial mt-2 text-[clamp(2rem,3.4vw,3.1rem)] font-medium italic leading-[1.1] text-[var(--ink-primary)]">
                <KineticWordSweep text="Khám phá Bánh Xe 07 Dự Án Hoàng Đạo" />
              </h2>

              <p
                data-card-line
                className="mt-3 text-[15px] leading-[1.78] text-[var(--ink-secondary)]"
              >
                Mỗi chòm sao mang một vùng khí quyển vũ trụ và hồ sơ tài liệu gốc riêng biệt. Rê chuột qua từng chòm sao để xem bản khắc thiên thể hoặc mở toàn bộ Bánh Xe 360°.
              </p>

              {/* Genuine Codrops ImageRevealHover Star Index */}
              <div data-card-line className="mt-6">
                <CelestialHoverRevealList projects={PROJECTS} />
              </div>

              <div
                data-card-line
                className="mt-7 flex flex-wrap items-center gap-6 pt-2"
              >
                <AstrolabeLink
                  href="/projects"
                  className="astrolabe-focus border border-[var(--gold)] bg-[var(--gold)]/15 px-5 py-2.5 font-coords text-[11px] text-[var(--gold)] transition-colors hover:bg-[var(--gold)] hover:text-[#05070e]"
                >
                  Mở Bánh Xe 360° →
                </AstrolabeLink>
                <AstrolabeLink
                  href="/reflection"
                  className="astrolabe-focus font-coords text-[11px] text-[var(--ink-secondary)] hover:text-[var(--gold)]"
                >
                  <OrbitalArcUnderline accentColor="var(--gold)">
                    Xem Bản Đồ Sao Hội Tụ →
                  </OrbitalArcUnderline>
                </AstrolabeLink>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
