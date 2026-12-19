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

    // Rich GSAP ScrollTrigger kinetic entrance animations for every card & inner text layer
    let ctx: gsap.Context | undefined;
    if (!reduced && rootRef.current) {
      ctx = gsap.context(() => {
        const cards = rootRef.current?.querySelectorAll<HTMLElement>(
          "[data-obs-card]"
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
            {
              opacity: 0,
              y: 68,
              rotateX: 9,
              scale: 0.94,
            },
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

          const rule = card.querySelector<HTMLElement>("[data-card-rule]");
          if (rule) {
            tl.fromTo(
              rule,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 1.0, ease: "power3.out" },
              0.12
            );
          }

          const staggeredLines = card.querySelectorAll<HTMLElement>(
            "[data-card-line]"
          );
          if (staggeredLines.length) {
            tl.fromTo(
              staggeredLines,
              { opacity: 0, y: 22, filter: "blur(5px)" },
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.72,
                stagger: 0.09,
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
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ctx?.revert();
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
          <div className="relative aspect-square w-[min(68vh,54vw,560px)]">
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

              <span className="relative z-10 font-coords mt-1.5 text-[7.5px] text-[var(--gold)] lg:text-[8.5px]">
                {OWNER_PROFILE.identifier}
              </span>

              <ApertureMaskReveal triggerKey="owner-center" className="relative z-10 mt-0.5">
                <h1 className="font-engraved text-[clamp(0.95rem,1.68vw,1.46rem)] font-semibold leading-[1.2] text-[var(--ink-primary)]">
                  {OWNER_PROFILE.fullName}
                </h1>
              </ApertureMaskReveal>

              <p className="relative z-10 font-coords mt-0.5 inline-flex items-center justify-center gap-1.5 text-[7px] text-[var(--ink-muted)] lg:text-[8px]">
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
                  className="text-[7px] text-[var(--gold)] lg:text-[8px]"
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
          className="flex flex-col items-center gap-2 transition-opacity duration-500"
          style={{ opacity: Math.max(0, 1 - scrollShift * 2.1) }}
        >
          <span className="font-coords text-[10px] text-[var(--gold)]">
            CUỘN XUỐNG ĐỂ THU NHỎ, DỊCH TRÁI & XOAY 4 NHÁNH THIÊN CẦU
          </span>
          <span className="block h-10 w-px bg-gradient-to-b from-[var(--gold)] to-transparent" />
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
      {/* (While 4-branch Astrolabe shrinks, docks LEFT & rotates 360°!)      */}
      {/* =================================================================== */}
      <div className="relative z-30 mx-auto max-w-[1400px] px-5 pb-32 sm:px-8 lg:px-10">
        <div className="space-y-24 min-[680px]:ml-[49%] min-[680px]:w-[49%] min-[680px]:space-y-0">
          {OWNER_PROFILE.cardinals.map((chapter, idx) => {
            const sign = ZODIAC_BY_ID[chapter.zodiacId];
            const realm = COSMIC_THEMES[chapter.zodiacId];
            const isCurrent = activeStageIndex === idx;

            return (
              <div
                key={chapter.id}
                className="flex items-center min-[680px]:min-h-[76vh] min-[680px]:py-10"
              >
                <article
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  data-obs-card
                  className="group relative w-full [perspective:1100px]"
                >
                  <div
                    className={`relative overflow-hidden border p-6 backdrop-blur-md transition-all duration-700 ease-out sm:p-8 lg:p-10 ${
                      isCurrent
                        ? "scale-100 opacity-100"
                        : "min-[680px]:scale-[0.965] min-[680px]:opacity-55"
                    }`}
                    style={{
                      borderColor: isCurrent
                        ? realm.metalHex
                        : realm.metalLineCss,
                      background: `linear-gradient(155deg, ${realm.glassStrongCss} 0%, rgba(5,7,14,0.88) 100%)`,
                      boxShadow: isCurrent
                        ? `0 26px 70px rgba(0,0,0,0.6), 0 0 48px ${realm.auraCenterCss}`
                        : "0 12px 32px rgba(0,0,0,0.38)",
                    }}
                  >
                    {/* Animated Metallic Light Shimmer Sweep whenever this chapter becomes active! */}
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

                    {/* Animated Top Alloy Sweep Rule */}
                    <span
                      data-card-rule
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 left-0 h-[2px]"
                      style={{
                        background: `linear-gradient(90deg, ${realm.metalHex}, transparent 88%)`,
                      }}
                    />

                    {/* Precision Brass Corner Reticle Brackets (expand when active!) */}
                    <span
                      className={`pointer-events-none absolute top-0 left-0 border-t border-l transition-all duration-500 ${
                        isCurrent ? "h-6 w-6" : "h-3.5 w-3.5"
                      }`}
                      style={{ borderColor: realm.metalHex }}
                    />
                    <span
                      className={`pointer-events-none absolute top-0 right-0 border-t border-r transition-all duration-500 ${
                        isCurrent ? "h-6 w-6" : "h-3.5 w-3.5"
                      }`}
                      style={{ borderColor: realm.metalHex }}
                    />
                    <span
                      className={`pointer-events-none absolute bottom-0 left-0 border-b border-l transition-all duration-500 ${
                        isCurrent ? "h-6 w-6" : "h-3.5 w-3.5"
                      }`}
                      style={{ borderColor: realm.metalHex }}
                    />
                    <span
                      className={`pointer-events-none absolute bottom-0 right-0 border-b border-r transition-all duration-500 ${
                        isCurrent ? "h-6 w-6" : "h-3.5 w-3.5"
                      }`}
                      style={{ borderColor: realm.metalHex }}
                    />

                    {/* Chapter Metadata Row */}
                    <div
                      data-card-line
                      className="flex flex-wrap items-center justify-between gap-2 border-b pb-4"
                      style={{ borderColor: realm.metalLineCss }}
                    >
                      <span
                        className="font-coords inline-flex items-center gap-2 text-[10px] lg:text-[10.5px]"
                        style={{ color: realm.metalHex }}
                      >
                        <ZodiacGlyph sign={sign.id} className="h-4 w-4" />
                        0{idx + 1} · {chapter.compassCode} ·{" "}
                        {chapter.directionVi}
                      </span>
                      <span className="font-coords text-[9.5px] text-[var(--ink-muted)]">
                        {realm.realmNameVi}
                      </span>
                    </div>

                    {/* Kinetic Blur-to-Sharp Word-by-Word 3D Title Sweep */}
                    <h2 className="font-display mt-6 text-[clamp(1.6rem,2.8vw,2.5rem)] font-semibold text-[var(--ink-primary)]">
                      <KineticWordSweep text={chapter.heading} />
                    </h2>

                    <p
                      data-card-line
                      className="font-coords mt-2.5 text-[9.5px] lg:text-[10px]"
                      style={{ color: realm.metalHex }}
                    >
                      {chapter.topic} · {sign.viName} ({sign.latinName})
                    </p>

                    <p
                      data-card-line
                      className="mt-5 text-[15px] leading-[1.8] text-[var(--ink-secondary)] lg:text-[16px]"
                    >
                      {chapter.body}
                    </p>

                    {/* Bespoke Interactive Virgo (Xử Nữ ♍) Celestial Star-Map inside Chapter 01! */}
                    {chapter.id === "north" && (
                      <div data-card-line>
                        <VirgoInteractiveMap />
                      </div>
                    )}

                    {/* Bottom Constellation Diagram + Live Coordinate Readout */}
                    <div
                      data-card-line
                      className="mt-7 flex items-center justify-between gap-4 border-t pt-4"
                      style={{ borderColor: realm.metalLineCss }}
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-coords text-[9.5px] text-[var(--ink-muted)]">
                          {sign.raDec}
                        </span>
                        <span
                          className="font-coords text-[9px] transition-opacity duration-500"
                          style={{
                            color: realm.metalHex,
                            opacity: isCurrent ? 1 : 0.4,
                          }}
                        >
                          {isCurrent
                            ? "● NHÁNH ĐANG KHÓA TỌA ĐỘ"
                            : "○ CUỘN ĐỂ KHÓA NHÁNH"}
                        </span>
                      </div>
                      <div
                        className={`h-12 w-12 shrink-0 rounded-full border bg-black/50 p-1.5 transition-transform duration-700 ${
                          isCurrent ? "scale-110 rotate-6" : "scale-95"
                        }`}
                        style={{
                          borderColor: isCurrent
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

          {/* =============================================================== */}
          {/* FINAL STAGE: GATEWAY INTO 07 ZODIAC PROJECTS & NATAL CHART      */}
          {/* =============================================================== */}
          <div className="flex items-center min-[680px]:min-h-[82vh] min-[680px]:py-10">
            <section
              ref={gatewayRef}
              data-obs-card
              className={`relative w-full overflow-hidden border border-[var(--gold-line-strong)] bg-[var(--obs-glass-strong)] p-6 backdrop-blur-md transition-all duration-700 sm:p-8 lg:p-10 ${
                activeStageIndex === 4
                  ? "scale-100 opacity-100 shadow-[0_26px_70px_rgba(0,0,0,0.62)]"
                  : "min-[680px]:scale-[0.97] min-[680px]:opacity-75"
              }`}
            >
              <span
                data-card-rule
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] bg-gradient-to-r from-[var(--gold)] to-transparent"
              />

              <span
                data-card-line
                className="font-coords text-[10px] text-[var(--gold)]"
              >
                CHẶNG TIẾP THEO · 07 CHÒM SAO DỰ ÁN
              </span>

              <h2 className="font-display mt-3 text-[clamp(1.7rem,3vw,2.6rem)] font-semibold text-[var(--ink-primary)]">
                <KineticWordSweep text="Khám phá Bánh Xe 07 Dự Án Hoàng Đạo" />
              </h2>

              <p
                data-card-line
                className="mt-3 text-[15px] leading-[1.75] text-[var(--ink-secondary)]"
              >
                Mỗi chòm sao mang một vùng khí quyển vũ trụ, hành tinh 3D và hồ
                sơ tài liệu gốc riêng biệt. Chọn nhanh một dự án hoặc mở toàn bộ
                Bánh Xe 360°.
              </p>

              {/* Quick 7-Star Grid inside Gateway */}
              <div
                data-card-line
                className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
              >
                {PROJECTS.map((proj) => {
                  const s = ZODIAC_BY_ID[proj.zodiacId];
                  const r = COSMIC_THEMES[proj.zodiacId];
                  return (
                    <AstrolabeLink
                      key={proj.slug}
                      href={`/projects/${proj.slug}`}
                      className="astrolabe-focus group flex items-center justify-between gap-2 border px-3.5 py-2.5 transition-all duration-300 hover:translate-x-1"
                      style={{
                        borderColor: r.metalLineCss,
                        backgroundColor: r.glassCss,
                      }}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span style={{ color: r.metalHex }}>
                          <ZodiacGlyph
                            sign={s.id}
                            className="h-3.5 w-3.5 shrink-0"
                          />
                        </span>
                        <span className="font-display truncate text-[14.5px] text-[var(--ink-primary)]">
                          {proj.title}
                        </span>
                      </span>
                      <span
                        className="font-coords shrink-0 text-[9.5px] transition-transform duration-300 group-hover:translate-x-0.5"
                        style={{ color: r.metalHex }}
                      >
                        {proj.longitudeLabel} →
                      </span>
                    </AstrolabeLink>
                  );
                })}
              </div>

              <div
                data-card-line
                className="mt-7 flex flex-wrap items-center gap-4 border-t border-[var(--gold-line)] pt-5"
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
                  <ConstellationNodeTitle accentColor="var(--gold)">
                    Xem Bản Đồ Sao Hội Tụ
                  </ConstellationNodeTitle>
                </AstrolabeLink>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
