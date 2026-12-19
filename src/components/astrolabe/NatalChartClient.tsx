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
 * `/reflection` — Bản Đồ Sao Hội Tụ 360°:
 * - Interactive 7-Star Natal Chart with live rotating brass pointer, glowing aspect beams,
 *   sonar pulse rings, and optional Auto-Orbit 360° Tour.
 * - Full-width 3-Pillar Interactive Synthesis Deck with GSAP ScrollTrigger 3D reveal,
 *   blur-to-sharp kinetic typography, metallic shimmer sweep, and expanding reticles.
 * - Mouse-reactive 3D Solar Corona Convergence Finale.
 */
export function NatalChartClient() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [activePillar, setActivePillar] = useState(1);
  const [coronaTilt, setCoronaTilt] = useState({ rx: 0, ry: 0 });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const setAstrolabe = useAstrolabeStore((s) => s.setAstrolabe);

  const selectedProject = PROJECTS[selectedIndex];
  const selectedSign = ZODIAC_BY_ID[selectedProject.zodiacId];
  const selectedRealm = COSMIC_THEMES[selectedSign.id];

  const selectVertex = useCallback(
    (idx: number, pauseAuto = false) => {
      const wrapped = (idx + PROJECTS.length) % PROJECTS.length;
      setSelectedIndex(wrapped);
      if (pauseAuto) setAutoOrbit(false);
      const proj = PROJECTS[wrapped];
      const sign = ZODIAC_BY_ID[proj.zodiacId];
      setAstrolabe({
        cameraMode: "natal",
        targetLongitude: proj.longitude,
        activeZodiac: proj.zodiacId,
        compassReadout: `${proj.longitudeLabel} · ${sign.viName}`,
        spinVelocity: 1.05,
      });
    },
    [setAstrolabe]
  );

  // Initial natal mode setup + GSAP ScrollTrigger animations for cards & finale
  useEffect(() => {
    setAstrolabe({
      cameraMode: "natal",
      targetLongitude: PROJECTS[0].longitude,
      activeZodiac: PROJECTS[0].zodiacId,
      compassReadout: "360.0° · HỘI TỤ",
    });

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const cards = rootRef.current?.querySelectorAll<HTMLElement>(
        "[data-natal-card]"
      );
      cards?.forEach((card, idx) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 58, rotateX: 8, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.85,
            delay: idx * 0.1,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              once: true,
            },
          }
        );

        const rule = card.querySelector<HTMLElement>("[data-natal-rule]");
        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              duration: 0.95,
              delay: 0.15 + idx * 0.08,
              ease: "power3.out",
              scrollTrigger: {
                trigger: card,
                start: "top 86%",
                once: true,
              },
            }
          );
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, [setAstrolabe]);

  // Smooth Auto-Orbit 360° Constellation Tour (every 4.4s)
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
          targetLongitude: proj.longitude,
          activeZodiac: proj.zodiacId,
          compassReadout: `${proj.longitudeLabel} · ${sign.viName}`,
          spinVelocity: 0.95,
        });
        return next;
      });
    }, 4400);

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

  const handleCoronaMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setCoronaTilt({
      rx: Number((-ny * 7).toFixed(2)),
      ry: Number((nx * 9).toFixed(2)),
    });
  };

  return (
    <div ref={rootRef} className="relative min-h-screen w-full">
      {/* Top Telemetry Strip */}
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-6 pt-7 sm:px-10">
        <span className="font-coords text-[var(--gold)]">
          BẢN ĐỒ SAO HỘI TỤ 360° · {selectedRealm.realmNameVi}
        </span>
        <ReticleCoordinateReadout
          longitude={selectedProject.longitude}
          raDec={selectedSign.raDec}
          className="text-[var(--ink-muted)]"
        />
      </div>

      {/* =================================================================== */}
      {/* STAGE 1: INTERACTIVE CIRCULAR NATAL CHART + LIVE LESSON CONSOLE     */}
      {/* =================================================================== */}
      <section className="mx-auto max-w-[1380px] px-6 pt-8 pb-20 sm:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* LEFT: Animated Circular Natal Chart */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-6">
            <div className="relative aspect-square w-[min(88vw,510px)] sm:w-[510px]">
              <OrbitalCircularText
                id="natal-outer-ring"
                text={NATAL_RING_TEXT}
                radius={234}
                size={520}
                className="animate-astrolabe-reverse absolute inset-0 h-full w-full"
              />

              <svg
                viewBox="0 0 520 520"
                fill="none"
                className="absolute inset-0 h-full w-full"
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

                {/* Ambient Core Radial Glow */}
                <circle cx="260" cy="260" r="145" fill="url(#natalCoreGlow)" />

                <circle
                  cx="260"
                  cy="260"
                  r="218"
                  stroke="var(--gold)"
                  strokeOpacity="0.46"
                  strokeWidth="1.1"
                />
                <circle
                  cx="260"
                  cy="260"
                  r="184"
                  stroke="var(--gold)"
                  strokeOpacity="0.30"
                  strokeWidth="0.9"
                />
                <circle
                  cx="260"
                  cy="260"
                  r="122"
                  stroke="var(--gold)"
                  strokeOpacity="0.20"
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
                      strokeOpacity="0.16"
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
                      opacity={isConnected ? 0.95 : 0.2}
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
                  opacity="0.92"
                  className="transition-all duration-500"
                />
                <circle
                  cx={activeVertex.x}
                  cy={activeVertex.y}
                  r="26"
                  stroke={selectedRealm.metalHex}
                  strokeWidth="1"
                  opacity="0.45"
                  className="animate-ping origin-center"
                  style={{
                    transformOrigin: `${activeVertex.x}px ${activeVertex.y}px`,
                    animationDuration: "2.4s",
                  }}
                />

                {/* Central Sun Reticle */}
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
                  r="19"
                  stroke={selectedRealm.metalHex}
                  strokeWidth="0.9"
                  opacity="0.55"
                />
              </svg>

              {/* 7 Interactive Constellation Vertices */}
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
                      borderColor: isSelected
                        ? realm.metalHex
                        : realm.metalLineCss,
                      boxShadow: isSelected
                        ? `0 0 26px ${realm.auraCenterCss}, 0 0 12px ${realm.metalHex}`
                        : "none",
                      color: isSelected ? realm.metalHex : undefined,
                    }}
                    aria-label={`${proj.title} — ${sign.viName} ${proj.longitudeLabel}`}
                    className={`astrolabe-focus absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
                      isSelected
                        ? "z-20 scale-125 bg-[var(--obs-glass-strong)]"
                        : "z-10 bg-[var(--obs-glass)] text-[var(--ink-muted)] hover:scale-115 hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <ZodiacGlyph sign={sign.id} className="h-4.5 w-4.5" />
                  </button>
                );
              })}
            </div>

            {/* Interactive Auto-Orbit Controls under Natal Chart */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                className="astrolabe-focus inline-flex items-center gap-2 border px-4 py-1.5 font-coords text-[10px] transition-all duration-300"
                style={{
                  borderColor: autoOrbit
                    ? selectedRealm.metalHex
                    : "var(--gold-line)",
                  color: autoOrbit
                    ? selectedRealm.metalHex
                    : "var(--ink-muted)",
                  backgroundColor: autoOrbit
                    ? selectedRealm.glassCss
                    : "transparent",
                }}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    autoOrbit ? "animate-pulse bg-current" : "bg-white/30"
                  }`}
                />
                {autoOrbit ? "ĐANG TỰ XOAY 360° · TẠM DỪNG" : "▶ BẬT TỰ XOAY 360°"}
              </button>
              <span className="font-coords text-[9.5px] text-[var(--ink-muted)]">
                RÊ CHUỘT HOẶC BẤM VÀO 07 ĐỈNH SAO ĐỂ ĐỐI CHIẾU
              </span>
            </div>
          </div>

          {/* RIGHT: Interactive Lesson Console + 7-Star Selector Bar */}
          <div className="lg:col-span-6">
            <ApertureMaskReveal triggerKey="natal-heading">
              <h1 className="font-engraved text-[clamp(2.1rem,4.3vw,3.45rem)] font-semibold text-[var(--ink-primary)]">
                Hội tụ{" "}
                <span
                  className="font-display italic font-normal normal-case tracking-normal transition-colors duration-500"
                  style={{ color: selectedRealm.metalHex }}
                >
                  bản đồ sao 360°
                </span>
              </h1>
            </ApertureMaskReveal>

            <p className="mt-3 max-w-xl text-[15.5px] leading-[1.72] text-[var(--ink-secondary)]">
              Bảy chòm sao dự án đan nối thành một mạng lưới năng lực hoàn chỉnh
              — chọn từng đỉnh sao để xem bài học đúc kết và mở lại hồ sơ gốc.
            </p>

            {/* Live Shimmering Selected Star Lesson Panel */}
            <div
              key={selectedProject.slug}
              className="relative mt-7 overflow-hidden border p-6 backdrop-blur-md transition-all duration-500 sm:p-8"
              style={{
                borderColor: selectedRealm.metalHex,
                background: `linear-gradient(150deg, ${selectedRealm.glassStrongCss} 0%, rgba(5,7,14,0.88) 100%)`,
                boxShadow: `0 22px 60px rgba(0,0,0,0.52), 0 0 42px ${selectedRealm.auraCenterCss}`,
              }}
            >
              {/* Metallic Shimmer Sweep on every star switch */}
              <span
                aria-hidden="true"
                className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2"
                style={{
                  background: `linear-gradient(90deg, transparent, ${selectedRealm.auraCenterCss}, transparent)`,
                }}
              />

              {/* Brass Corner Reticle Brackets */}
              <span
                className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t border-l"
                style={{ borderColor: selectedRealm.metalHex }}
              />
              <span
                className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t border-r"
                style={{ borderColor: selectedRealm.metalHex }}
              />
              <span
                className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b border-l"
                style={{ borderColor: selectedRealm.metalHex }}
              />
              <span
                className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b border-r"
                style={{ borderColor: selectedRealm.metalHex }}
              />

              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
                style={{ borderColor: selectedRealm.metalLineCss }}
              >
                <span
                  className="font-coords inline-flex items-center gap-2 text-[10.5px]"
                  style={{ color: selectedRealm.metalHex }}
                >
                  <ZodiacGlyph sign={selectedSign.id} className="h-4 w-4" />
                  {selectedProject.code} · {selectedSign.viName} ·{" "}
                  {selectedProject.longitudeLabel}
                </span>
                <AstrolabeLink
                  href={`/projects/${selectedProject.slug}`}
                  className="astrolabe-focus font-coords text-[10.5px] transition-colors hover:text-[var(--ink-primary)]"
                  style={{ color: selectedRealm.metalHex }}
                >
                  Mở hồ sơ gốc →
                </AstrolabeLink>
              </div>

              <ApertureMaskReveal triggerKey={`title-${selectedProject.slug}`}>
                <h2 className="font-display mt-5 text-[clamp(1.4rem,2.4vw,1.95rem)] font-semibold leading-[1.3] text-[var(--ink-primary)]">
                  <ConstellationNodeTitle accentColor={selectedRealm.metalHex}>
                    {selectedProject.title}
                  </ConstellationNodeTitle>
                </h2>
              </ApertureMaskReveal>

              <p className="mt-3.5 text-[15.5px] leading-[1.78] text-[var(--ink-secondary)]">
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
                        backgroundColor: active ? r.glassStrongCss : "transparent",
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
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* STAGE 2: 3-PILLAR INTERACTIVE SYNTHESIS DECK (GSAP SCROLLTRIGGER)   */}
      {/* =================================================================== */}
      <section className="mx-auto max-w-[1380px] px-6 py-16 sm:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--gold-line)] pb-5">
          <div>
            <span className="font-coords text-[10px] text-[var(--gold)]">
              ĐÚC KẾT HÀNH TRÌNH · 03 TRỤ CỘT TỔNG HỢP
            </span>
            <h2 className="font-display mt-2 text-[clamp(1.75rem,3.1vw,2.6rem)] font-semibold text-[var(--ink-primary)]">
              <KineticWordSweep text="Nhìn lại vòng tròn tri thức & bước chuyển mình" />
            </h2>
          </div>
          <span className="font-coords text-[10px] text-[var(--ink-muted)]">
            CHỌN HOẶC RÊ CHUỘT VÀO TỪNG TRỤ CỘT ĐỂ CHIẾU SÁNG
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {SYNTHESIS_PILLARS.map((pillar, idx) => {
            const sign = ZODIAC_BY_ID[pillar.zodiacId];
            const realm = COSMIC_THEMES[pillar.zodiacId];
            const isFocus = activePillar === idx;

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
                className="group relative cursor-pointer [perspective:1000px]"
              >
                <div
                  className={`relative flex h-full flex-col justify-between overflow-hidden border p-7 backdrop-blur-md transition-all duration-500 ${
                    isFocus ? "-translate-y-1.5" : "hover:-translate-y-1"
                  }`}
                  style={{
                    borderColor: isFocus ? realm.metalHex : realm.metalLineCss,
                    background: `linear-gradient(160deg, ${realm.glassStrongCss} 0%, rgba(5,7,14,0.88) 100%)`,
                    boxShadow: isFocus
                      ? `0 24px 64px rgba(0,0,0,0.58), 0 0 42px ${realm.auraCenterCss}`
                      : "0 12px 32px rgba(0,0,0,0.38)",
                  }}
                >
                  {isFocus && (
                    <span
                      key={`pillar-shimmer-${idx}`}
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

                  {/* Expanding Corner Brackets */}
                  <span
                    className={`pointer-events-none absolute top-0 left-0 border-t border-l transition-all duration-500 ${
                      isFocus ? "h-5 w-5" : "h-3 w-3"
                    }`}
                    style={{ borderColor: realm.metalHex }}
                  />
                  <span
                    className={`pointer-events-none absolute bottom-0 right-0 border-b border-r transition-all duration-500 ${
                      isFocus ? "h-5 w-5" : "h-3 w-3"
                    }`}
                    style={{ borderColor: realm.metalHex }}
                  />

                  <div>
                    <div
                      className="flex items-center justify-between gap-2 border-b pb-3.5"
                      style={{ borderColor: realm.metalLineCss }}
                    >
                      <span
                        className="font-coords text-[10px]"
                        style={{ color: realm.metalHex }}
                      >
                        {pillar.code}
                      </span>
                      <div
                        className={`h-10 w-10 shrink-0 rounded-full border bg-black/50 p-1.5 transition-transform duration-500 ${
                          isFocus ? "scale-110 rotate-12" : ""
                        }`}
                        style={{ borderColor: realm.metalLineCss }}
                      >
                        <ConstellationSvg
                          zodiacId={sign.id}
                          strokeColor={realm.metalHex}
                          starColor="#fff8e8"
                        />
                      </div>
                    </div>

                    <h3 className="font-display mt-5 text-[1.45rem] font-semibold leading-[1.32] text-[var(--ink-primary)]">
                      <KineticWordSweep text={pillar.heading} />
                    </h3>

                    <p
                      className="font-coords mt-1.5 text-[9.5px]"
                      style={{ color: realm.metalHex }}
                    >
                      {pillar.label} · {realm.realmNameVi}
                    </p>

                    <p className="mt-4 text-[15px] leading-[1.8] text-[var(--ink-secondary)]">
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
                    <span>
                      {sign.viName} ({sign.latinName})
                    </span>
                    <span>{isFocus ? "● ĐANG CHIẾU SÁNG" : "○ XEM TRỤ CỘT"}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* STAGE 3: INTERACTIVE 3D SOLAR CORONA CONVERGENCE FINALE             */}
      {/* =================================================================== */}
      <footer
        onMouseMove={handleCoronaMove}
        onMouseLeave={() => setCoronaTilt({ rx: 0, ry: 0 })}
        className="astrolabe-corona-glow relative mt-8 overflow-hidden border-t border-[var(--gold-line)] px-6 pt-24 pb-28 text-center sm:px-10 [perspective:1200px]"
      >
        {/* Subtle Solar Corona Background Engraving Plate */}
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
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(5,7,14,0.35)_0%,rgba(5,7,14,0.92)_76%)]" />
        </div>

        {/* Animated Concentric Orbital Rings Behind Finale Quote */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--gold)]/20"
        />
        <div
          aria-hidden="true"
          className="animate-astrolabe-slow pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[var(--gold)]/30"
        />

        <div
          className="relative z-10 mx-auto max-w-3xl transition-transform duration-300 ease-out"
          style={{
            transform: `rotateX(${coronaTilt.rx}deg) rotateY(${coronaTilt.ry}deg)`,
          }}
        >
          {/* Owner Avatar + Official USSH Seal Convergence Badge */}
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
                src="/images/logo-ussh.png"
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
