"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { PROJECTS } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { ZODIAC_BY_ID, ZODIAC_SIGNS } from "@/data/zodiac";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";
import { ConstellationSvg } from "@/components/celestial/ConstellationSvg";
import { AstrolabeLink } from "./AstrolabeLink";
import {
  ApertureMaskReveal,
  CelestialShimmerTitle,
  ConstellationNodeTitle,
  OrbitalArcUnderline,
  OrbitalCircularText,
  ReticleCoordinateReadout,
  StarlightScrambleText,
} from "./AstrolabeTypography";

const OUTER_RING_TEXT =
  ZODIAC_SIGNS.map((s) => s.viName.toUpperCase()).join("   ·   ") + "   ·   ";

/**
 * `/projects` — Bánh Xe Hoàng Đạo 360° & Ống Kính Thiên Văn (Single-Screen Swipe/Scroll Wheel).
 * No redundant ledger below — scroll mouse wheel, swipe on trackpad/touch, drag the wheel,
 * click the left 07-star index, or use `← Xoay trái / Xoay phải →` to rotate cleanly through all 7 realms.
 */
export function ZodiacWheelClient() {
  const [activeIndex, setActiveIndex] = useState(0);
  const wheelThrottleRef = useRef<number>(0);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const setAstrolabe = useAstrolabeStore((s) => s.setAstrolabe);

  const activeProject = PROJECTS[activeIndex];
  const activeSign = ZODIAC_BY_ID[activeProject.zodiacId];
  const activeRealm = COSMIC_THEMES[activeSign.id];

  const wheelRotationDeg = -activeProject.longitude;

  const focusProject = useCallback(
    (nextIndex: number, impulse = 1.3) => {
      const wrapped = (nextIndex + PROJECTS.length) % PROJECTS.length;
      setActiveIndex(wrapped);
      const proj = PROJECTS[wrapped];
      const sign = ZODIAC_BY_ID[proj.zodiacId];
      setAstrolabe({
        cameraMode: "wheel",
        targetLongitude: proj.longitude,
        activeZodiac: proj.zodiacId,
        compassReadout: `${proj.longitudeLabel} · ${sign.viName}`,
        spinVelocity: impulse,
      });
    },
    [setAstrolabe]
  );

  useEffect(() => {
    const first = PROJECTS[0];
    const sign = ZODIAC_BY_ID[first.zodiacId];
    setAstrolabe({
      cameraMode: "wheel",
      targetLongitude: first.longitude,
      activeZodiac: first.zodiacId,
      compassReadout: `${first.longitudeLabel} · ${sign.viName}`,
    });
  }, [setAstrolabe]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        focusProject(activeIndex + 1, 1.5);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        focusProject(activeIndex - 1, -1.5);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, focusProject]);

  // Smooth wheel / trackpad swipe rotates the 360° wheel through 01 -> 07
  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    const now = performance.now();
    if (now - wheelThrottleRef.current < 260) return;
    const dominant =
      Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(dominant) < 8) return;
    wheelThrottleRef.current = now;
    const step = dominant > 0 ? 1 : -1;
    focusProject(activeIndex + step, step * 1.7);
  };

  // Drag / Touch swipe support
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = null;
    if (Math.abs(dx) > 42 || Math.abs(dy) > 42) {
      const step =
        Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 1 : -1) : dy < 0 ? 1 : -1;
      focusProject(activeIndex + step, step * 1.6);
    }
  };

  return (
    <section
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="mx-auto flex min-h-[calc(100vh-60px)] w-full max-w-[1400px] flex-col justify-between px-5 pt-6 pb-8 sm:px-10 lg:h-[calc(100vh-60px)] lg:overflow-hidden"
    >
      {/* Top Reticle Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-coords text-[var(--gold)]">
          <StarlightScrambleText
            text={`TINH ĐỒ 360° · ${activeProject.code} (${activeProject.order}/07) · ${activeRealm.realmNameVi}`}
          />
        </span>
        <ReticleCoordinateReadout
          longitude={activeProject.longitude}
          raDec={activeSign.raDec}
          className="text-[var(--ink-secondary)]"
        />
      </div>

      {/* 3-Column Observatory Wheel Stage */}
      <div className="my-auto flex flex-col items-center justify-between gap-8 py-4 lg:flex-row">
        {/* LEFT: Clickable 07 Constellations Index */}
        <aside className="order-2 w-full max-w-md lg:order-1 lg:w-[270px] lg:shrink-0">
          <p className="font-coords mb-3 text-[10px] text-[var(--ink-muted)]">
            07 CHÒM SAO · 07 VÙNG VŨ TRỤ
          </p>
          <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1 lg:gap-1">
            {PROJECTS.map((proj, idx) => {
              const sign = ZODIAC_BY_ID[proj.zodiacId];
              const realm = COSMIC_THEMES[proj.zodiacId];
              const isCurrent = idx === activeIndex;
              return (
                <li key={proj.slug}>
                  <button
                    type="button"
                    onClick={() =>
                      focusProject(idx, idx > activeIndex ? 1.4 : -1.4)
                    }
                    style={{
                      borderColor: isCurrent ? realm.metalHex : "transparent",
                    }}
                    className={`astrolabe-focus flex w-full items-center justify-between gap-2 border px-3 py-2 text-left transition-all duration-300 ${
                      isCurrent
                        ? "bg-[var(--obs-glass-strong)] text-[var(--ink-primary)]"
                        : "bg-black/35 text-[var(--ink-muted)] hover:border-[var(--gold-line)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span style={{ color: realm.metalHex }}>
                        <ZodiacGlyph
                          sign={sign.id}
                          className="h-3.5 w-3.5 shrink-0"
                        />
                      </span>
                      <span className="font-coords truncate text-[10px]">
                        {sign.viName}
                      </span>
                    </span>
                    <span className="font-coords text-[10px] opacity-75">
                      {String(proj.longitude).padStart(3, "0")}°
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* CENTER: Rotating 360° Wheel + Clickable Ocular Reticle */}
        <div className="order-1 flex flex-col items-center lg:order-2">
          <div className="relative flex aspect-square w-[min(88vw,480px)] cursor-grab items-center justify-center active:cursor-grabbing sm:w-[min(76vw,520px)] lg:w-[min(58vh,540px)]">
            {/* Fixed Zenith Alignment Pointer at 12 o'clock */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center"
            >
              <span className="h-2.5 w-2.5 rotate-45 border-r border-b border-[var(--gold)] bg-[var(--obs-bg)]" />
              <span className="h-5 w-px bg-[var(--gold)]" />
            </div>

            {/* ROTATING 360° WHEEL */}
            <div
              className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{ transform: `rotate(${wheelRotationDeg}deg)` }}
            >
              <OrbitalCircularText
                id="wheel-ecliptic-ring"
                text={OUTER_RING_TEXT}
                radius={276}
                size={600}
                className="absolute inset-0 h-full w-full"
              />

              <svg
                viewBox="0 0 600 600"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <circle
                  cx="300"
                  cy="300"
                  r="262"
                  stroke="var(--gold)"
                  strokeOpacity="0.44"
                  strokeWidth="1"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="224"
                  stroke="var(--gold)"
                  strokeOpacity="0.24"
                  strokeWidth="0.8"
                  strokeDasharray="2 6"
                />
                {Array.from({ length: 72 }, (_, t) => {
                  const rad = ((t * 5 - 90) * Math.PI) / 180;
                  const major = t % 6 === 0;
                  const r1 = major ? 248 : 255;
                  return (
                    <line
                      key={t}
                      x1={(300 + Math.cos(rad) * r1).toFixed(2)}
                      y1={(300 + Math.sin(rad) * r1).toFixed(2)}
                      x2={(300 + Math.cos(rad) * 262).toFixed(2)}
                      y2={(300 + Math.sin(rad) * 262).toFixed(2)}
                      stroke="var(--gold)"
                      strokeOpacity="0.52"
                      strokeWidth={major ? "1.1" : "0.6"}
                    />
                  );
                })}
              </svg>

              {/* 7 Project Star Stations around the rotating wheel */}
              {PROJECTS.map((proj, idx) => {
                const sign = ZODIAC_BY_ID[proj.zodiacId];
                const rad = ((proj.longitude - 90) * Math.PI) / 180;
                const x = 50 + Math.cos(rad) * 40.5;
                const y = 50 + Math.sin(rad) * 40.5;
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={proj.slug}
                    type="button"
                    onClick={() => focusProject(idx, 1.3)}
                    style={{
                      left: `${x.toFixed(2)}%`,
                      top: `${y.toFixed(2)}%`,
                      transform: `translate(-50%, -50%) rotate(${-wheelRotationDeg}deg)`,
                    }}
                    aria-label={`${proj.title} — ${sign.viName} ${proj.longitudeLabel}`}
                    className={`astrolabe-focus absolute z-20 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
                      isSelected
                        ? "scale-125 border-[var(--gold)] bg-[var(--obs-glass-strong)] text-[var(--gold)]"
                        : "border-[var(--gold-line)] bg-[var(--obs-glass)] text-[var(--ink-muted)] hover:scale-110 hover:border-[var(--gold)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <ZodiacGlyph sign={sign.id} className="h-4 w-4" />
                  </button>
                );
              })}
            </div>

            {/* CENTRAL OCULAR RETICLE -> TELESCOPE IRIS ZOOM INTO DETAIL */}
            <AstrolabeLink
              href={`/projects/${activeProject.slug}`}
              style={{
                boxShadow: `0 0 70px rgba(0,0,0,0.75), 0 0 42px ${activeRealm.auraCenterCss}`,
              }}
              className="astrolabe-focus group relative z-20 flex aspect-square w-[64%] flex-col items-center justify-center overflow-hidden rounded-full border border-[var(--gold-line-strong)] bg-[var(--obs-glass)] p-5 text-center backdrop-blur-[3px] transition-all duration-500 hover:border-[var(--gold)] sm:p-8"
            >
              <div className="pointer-events-none absolute inset-0 opacity-32 transition-opacity duration-500 group-hover:opacity-50">
                <Image
                  src={activeProject.plateImage}
                  alt={activeProject.plateAlt}
                  fill
                  sizes="420px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(5,7,14,0.32)_0%,rgba(5,7,14,0.92)_76%)]" />
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-[var(--gold-line)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 right-3 h-px -translate-y-1/2 bg-[var(--gold-line)] opacity-50"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-3 bottom-3 w-px -translate-x-1/2 bg-[var(--gold-line)] opacity-50"
              />

              <div className="relative z-10 flex flex-col items-center">
                <span
                  className="font-coords inline-flex items-center gap-1.5 text-[10px]"
                  style={{ color: activeRealm.metalHex }}
                >
                  <ZodiacGlyph sign={activeSign.id} className="h-3.5 w-3.5" />
                  {activeSign.viName} · {activeSign.element}
                </span>

                <ApertureMaskReveal
                  triggerKey={activeProject.slug}
                  className="mt-2 max-w-[92%]"
                >
                  <h1 className="font-engraved text-[clamp(0.95rem,1.45vw,1.32rem)] font-semibold leading-[1.3] text-[var(--ink-primary)]">
                    <CelestialShimmerTitle accentHex={activeRealm.metalHex}>
                      {activeProject.title}
                    </CelestialShimmerTitle>
                  </h1>
                </ApertureMaskReveal>

                <p
                  className="font-display mt-1 text-sm italic sm:text-base"
                  style={{ color: activeRealm.metalHex }}
                >
                  {activeProject.constellationSubtitle}
                </p>

                <span className="font-coords mt-4 inline-flex items-center gap-2 border-t border-[var(--gold-line)] pt-2.5 text-[10px] text-[var(--gold)] transition-transform duration-300 group-hover:scale-105">
                  Phóng vào ống kính →
                </span>
              </div>
            </AstrolabeLink>
          </div>

          {/* Crisp Rotation Controls Right Below Wheel */}
          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => focusProject(activeIndex - 1, -1.5)}
              className="astrolabe-focus border border-[var(--gold-line)] bg-[var(--obs-glass)] px-4 py-1.5 font-coords text-[10px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              ← Xoay trái
            </button>
            <AstrolabeLink
              href={`/projects/${activeProject.slug}`}
              className="astrolabe-focus border border-[var(--gold)] bg-[var(--gold)]/15 px-4 py-1.5 font-coords text-[10px] text-[var(--gold)] transition-colors hover:bg-[var(--gold)] hover:text-[#05070e]"
            >
              Mở {activeProject.code}
            </AstrolabeLink>
            <button
              type="button"
              onClick={() => focusProject(activeIndex + 1, 1.5)}
              className="astrolabe-focus border border-[var(--gold-line)] bg-[var(--obs-glass)] px-4 py-1.5 font-coords text-[10px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              Xoay phải →
            </button>
          </div>
        </div>

        {/* RIGHT: Specimen Summary & Constellation Telemetry */}
        <aside className="order-3 hidden w-[270px] shrink-0 lg:block">
          <div className="border-y border-[var(--gold-line)] bg-[var(--obs-glass)] p-5 backdrop-blur-md">
            <div className="flex items-center justify-between pb-3">
              <span className="font-coords text-[10px] text-[var(--gold)]">
                TÓM TẮT MẪU VẬT
              </span>
              <span className="font-coords text-[10px] text-[var(--ink-muted)]">
                {activeProject.longitudeLabel}
              </span>
            </div>

            <div className="my-3 h-28 w-full border border-[var(--gold-line)] bg-black/45 p-2">
              <ConstellationSvg
                zodiacId={activeSign.id}
                strokeColor={activeRealm.metalHex}
                starColor="#f5f0e2"
                showReticle
              />
            </div>

            <p className="text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
              {activeProject.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-[var(--gold-line)] pt-3">
              {activeProject.keywords.map((kw) => (
                <span
                  key={kw}
                  className="font-coords text-[10px] text-[var(--ink-muted)]"
                >
                  {kw}
                </span>
              ))}
            </div>

            <div className="mt-4">
              <AstrolabeLink
                href={`/projects/${activeProject.slug}`}
                className="astrolabe-focus font-coords text-[11px] text-[var(--gold)] hover:text-[var(--ink-primary)]"
              >
                <OrbitalArcUnderline accentColor={activeRealm.metalHex}>
                  <ConstellationNodeTitle accentColor={activeRealm.metalHex}>
                    Mở Hồ Sơ Thiên Thể
                  </ConstellationNodeTitle>
                </OrbitalArcUnderline>
              </AstrolabeLink>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Swipe Hint & Direct Link to Natal Chart */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--gold-line)] pt-4">
        <span className="font-coords text-[10px] text-[var(--ink-muted)]">
          VUỐT / CUỘN CHUỘT ĐỂ XOAY BÁNH XE 360° · BẤM VÀO ỐNG KÍNH ĐỂ MỞ HỒ SƠ
        </span>
        <AstrolabeLink
          href="/reflection"
          className="astrolabe-focus font-coords text-[10px] text-[var(--gold)] hover:text-[var(--ink-primary)]"
        >
          Hội tụ Natal Chart →
        </AstrolabeLink>
      </div>
    </section>
  );
}
