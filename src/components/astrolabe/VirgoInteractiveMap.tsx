"use client";

import Image from "next/image";
import { useState } from "react";
import { VIRGO_SIGNATURE_STARS } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { withBasePath } from "@/lib/assetPath";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";

// Complete 11-star Virgo backbone connecting our 4 interactive principal stars + 7 minor stars
const VIRGO_BACKBONE: { x: number; y: number }[] = [
  { x: 24, y: 74 }, // 0: Spica (alpha)
  { x: 37, y: 62 }, // 1: Heze (zeta)
  { x: 47, y: 54 }, // 2: Porrima (gamma)
  { x: 56, y: 40 }, // 3: Auva (delta)
  { x: 65, y: 26 }, // 4: Vindemiatrix (epsilon)
  { x: 64, y: 52 }, // 5: Eta Virginis
  { x: 82, y: 57 }, // 6: Zavijava (beta)
  { x: 76, y: 72 }, // 7: Nu/Omicron wing
  { x: 43, y: 75 }, // 8: Theta
  { x: 14, y: 63 }, // 9: Kappa
];

const VIRGO_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [2, 5],
  [5, 6],
  [6, 7],
  [5, 3],
  [0, 8],
  [8, 1],
  [0, 9],
];

/**
 * Bespoke Interactive Virgo (Xử Nữ ♍) Celestial Star-Map Showcase
 * Embedded directly inside Chapter 01 (Phương Bắc — Chòm sao bản mệnh của Trịnh Lê Thuỳ Dương).
 */
export function VirgoInteractiveMap() {
  const [selectedId, setSelectedId] = useState<string>(
    VIRGO_SIGNATURE_STARS[0].id
  );
  const realm = COSMIC_THEMES.virgo;
  const activeStar =
    VIRGO_SIGNATURE_STARS.find((s) => s.id === selectedId) ??
    VIRGO_SIGNATURE_STARS[0];

  return (
    <div
      className="relative mt-5 overflow-hidden border"
      style={{
        borderColor: realm.metalLineStrongCss,
        backgroundColor: "rgba(9, 21, 32, 0.88)",
      }}
    >
      {/* Top Virgo Celestial Ephemeris Strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{
          borderColor: realm.metalLineCss,
          backgroundColor: "rgba(13, 30, 46, 0.88)",
        }}
      >
        <span
          className="font-coords inline-flex items-center gap-2 text-[9.5px]"
          style={{ color: realm.metalHex }}
        >
          <ZodiacGlyph sign="virgo" className="h-3.5 w-3.5" />
          CHÒM SAO BẢN MỆNH · XỬ NỮ (VIRGO · 150°–180°)
        </span>
        <span className="font-coords text-[9px] text-[var(--ink-muted)]">
          NGUYÊN TỐ ĐẤT · SAO CHỦ SPICA
        </span>
      </div>

      {/* Interactive Celestial Engraving + Live 4-Star Virgo Map */}
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <Image
          src={withBasePath("/images/celestial/bai-1-virgo.jpg")}
          alt="Bản đồ thiên văn chòm sao Xử Nữ (Virgo) của Trịnh Lê Thuỳ Dương"
          fill
          sizes="(max-width: 1024px) 100vw, 680px"
          className="object-cover opacity-50 hue-rotate-35 saturate-75 transition-transform duration-700"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_45%_52%,rgba(168,224,250,0.2)_0%,rgba(9,21,32,0.75)_78%)]"
        />

        {/* Crisp Live SVG Virgo Constellation Lines & Stars */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {VIRGO_EDGES.map(([a, b], idx) => (
            <line
              key={idx}
              x1={VIRGO_BACKBONE[a].x}
              y1={VIRGO_BACKBONE[a].y}
              x2={VIRGO_BACKBONE[b].x}
              y2={VIRGO_BACKBONE[b].y}
              stroke={realm.metalHex}
              strokeWidth="0.45"
              strokeOpacity="0.68"
            />
          ))}

          {/* Minor Virgo background stars */}
          {VIRGO_BACKBONE.map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r="0.85"
              fill="#f3fff9"
              opacity="0.72"
            />
          ))}
        </svg>

        {/* 4 Interactive Principal Virgo Stars (Spica, Porrima, Vindemiatrix, Zavijava) */}
        {VIRGO_SIGNATURE_STARS.map((star) => {
          const isActive = star.id === activeStar.id;
          return (
            <button
              key={star.id}
              type="button"
              onMouseEnter={() => setSelectedId(star.id)}
              onClick={() => setSelectedId(star.id)}
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
              }}
              aria-label={`${star.starName} — ${star.traitTitle}`}
              className="astrolabe-focus group/star absolute z-20 -translate-x-1/2 -translate-y-1/2 p-2"
            >
              {/* Expanding Sonar Halo on Active Star */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="animate-ping pointer-events-none absolute inset-0 rounded-full border"
                  style={{
                    borderColor: realm.metalHex,
                    animationDuration: "2.2s",
                  }}
                />
              )}

              {/* 4-Point Diffraction Spike Star Glint */}
              <span className="relative flex h-4 w-4 items-center justify-center">
                <span
                  aria-hidden="true"
                  className={`absolute h-[1px] transition-all duration-300 ${
                    isActive ? "w-7 opacity-100" : "w-4 opacity-55"
                  }`}
                  style={{
                    background: `linear-gradient(90deg, transparent, #fff7dd, transparent)`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className={`absolute w-[1px] transition-all duration-300 ${
                    isActive ? "h-7 opacity-100" : "h-4 opacity-55"
                  }`}
                  style={{
                    background: `linear-gradient(180deg, transparent, #fff7dd, transparent)`,
                  }}
                />
                <span
                  className={`relative block rounded-full transition-all duration-300 ${
                    isActive
                      ? "h-2.5 w-2.5 bg-[#f0faff] shadow-[0_0_16px_#a8e0fa,0_0_8px_#ffffff]"
                      : "h-2 w-2 bg-[#d6f1ff] group-hover/star:scale-125"
                  }`}
                />
              </span>

              {/* Floating Bayer Star Tag (preserve Greek letter case!) */}
              <span
                className={`pointer-events-none absolute top-full left-1/2 mt-0.5 -translate-x-1/2 whitespace-nowrap border px-1.5 py-0.5 font-mono text-[8.5px] tracking-[0.14em] backdrop-blur-sm transition-all duration-300 ${
                  isActive
                    ? "border-[var(--gold)] bg-black/85 text-[var(--gold)]"
                    : "border-white/15 bg-black/60 text-white/75"
                }`}
              >
                {star.bayerCode.split(" ")[0]}{" "}
                {star.starName.split(" · ")[0].toUpperCase()}
              </span>
            </button>
          );
        })}

        {/* Corner Hint */}
        <span className="pointer-events-none absolute right-3 bottom-2.5 font-coords text-[8.5px] text-white/65">
          CHẠM VÀO 04 NGÔI SAO CHỦ ĐỂ KHÁM PHÁ BẢN MỆNH XỬ NỮ
        </span>
      </div>

      {/* Live Selected Virgo Star Trait Readout */}
      <div
        key={activeStar.id}
        className="relative overflow-hidden border-t px-4 py-3.5 sm:px-5"
        style={{
          borderColor: realm.metalLineCss,
          backgroundColor: "rgba(9, 22, 34, 0.94)",
        }}
      >
        <span
          aria-hidden="true"
          className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2"
          style={{
            background: `linear-gradient(90deg, transparent, ${realm.auraCenterCss}, transparent)`,
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-mono text-[10px] tracking-[0.14em]"
            style={{ color: realm.metalHex }}
          >
            ✦ {activeStar.starName.toUpperCase()} ({activeStar.bayerCode})
          </span>
          <span className="font-coords text-[9px] text-[var(--ink-muted)]">
            {activeStar.magnitude}
          </span>
        </div>
        <p className="font-display mt-1 text-[17px] font-semibold text-[var(--ink-primary)]">
          {activeStar.traitTitle}
        </p>
        <p className="mt-1 text-[13.5px] leading-[1.65] text-[var(--ink-secondary)]">
          {activeStar.traitDesc}
        </p>
      </div>
    </div>
  );
}
