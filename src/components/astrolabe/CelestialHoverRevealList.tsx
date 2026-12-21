"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { type ProjectEntry } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { ZODIAC_BY_ID } from "@/data/zodiac";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";
import { AstrolabeLink } from "./AstrolabeLink";

interface CelestialHoverRevealListProps {
  projects: ProjectEntry[];
}

/**
 * Codrops `ImageRevealHover` port for Zodiac Portfolio:
 * Minimalist hairline 07-constellation index where hovering any star row triggers
 * an opposite-direction shutter-wipe celestial plate that glides & tilts with cursor velocity!
 */
export function CelestialHoverRevealList({
  projects,
}: CelestialHoverRevealListProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);

  const posRef = useRef({ tx: 0, ty: 0, x: 0, y: 0, rot: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let rafId = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const p = posRef.current;
      const vx = p.tx - p.x;
      p.x += vx * 0.14;
      p.y += (p.ty - p.y) * 0.14;
      const targetRot = Math.max(-8, Math.min(8, vx * 0.11));
      p.rot += (targetRot - p.rot) * 0.14;
      if (floatRef.current) {
        floatRef.current.style.transform = `translate3d(${(p.x - 320).toFixed(1)}px, ${(p.y - 105).toFixed(1)}px, 0) rotate(${p.rot.toFixed(2)}deg)`;
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleEnter = (idx: number, e: React.MouseEvent) => {
    setHoveredIdx(idx);
    posRef.current.tx = e.clientX;
    posRef.current.ty = e.clientY;
    if (posRef.current.x === 0 && posRef.current.y === 0) {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!innerRef.current || !imgWrapRef.current) return;

    gsap.killTweensOf([innerRef.current, imgWrapRef.current]);
    gsap
      .timeline()
      .fromTo(
        innerRef.current,
        { xPercent: -102 },
        { xPercent: 0, duration: 0.4, ease: "power3.out" },
        0
      )
      .fromTo(
        imgWrapRef.current,
        { xPercent: 102, scale: 1.15 },
        { xPercent: 0, scale: 1, duration: 0.4, ease: "power3.out" },
        0
      );
  };

  const hoveredProj = hoveredIdx !== null ? projects[hoveredIdx] ?? null : null;
  const hoveredSign = hoveredProj ? ZODIAC_BY_ID[hoveredProj.zodiacId] : null;
  const hoveredRealm = hoveredProj ? COSMIC_THEMES[hoveredProj.zodiacId] : null;

  return (
    <div onMouseLeave={() => setHoveredIdx(null)} className="relative w-full">
      {/* Floating Shutter-Wipe Celestial Specimen Card */}
      <div
        ref={floatRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-50 hidden h-[196px] w-[288px] overflow-hidden shadow-[0_28px_72px_rgba(0,0,0,0.78)] transition-opacity duration-300 lg:block ${
          hoveredProj ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          ref={innerRef}
          className="relative h-full w-full overflow-hidden border bg-[#060912]"
          style={{ borderColor: hoveredRealm?.metalHex ?? "var(--gold)" }}
        >
          <div ref={imgWrapRef} className="relative h-full w-full">
            {hoveredProj && (
              <Image
                src={hoveredProj.plateImage}
                alt={hoveredProj.plateAlt}
                fill
                sizes="300px"
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#05070e]/90 via-transparent to-[#05070e]/30" />
            {hoveredProj && hoveredSign && hoveredRealm && (
              <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between font-coords text-[8.5px] text-white">
                <span style={{ color: hoveredRealm.metalHex }}>
                  {hoveredProj.code} · {hoveredSign.viName}
                </span>
                <span>{hoveredProj.longitudeLabel}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hairline Minimalist 07-Star Index Rows */}
      <div className="divide-y divide-[var(--gold-line)] border-y border-[var(--gold-line)]">
        {projects.map((proj, idx) => {
          const sign = ZODIAC_BY_ID[proj.zodiacId];
          const realm = COSMIC_THEMES[proj.zodiacId];
          const isCur = hoveredIdx === idx;
          const isDim = hoveredIdx !== null && !isCur;

          return (
            <AstrolabeLink
              key={proj.slug}
              href={`/projects/${proj.slug}`}
              onMouseEnter={(e) => handleEnter(idx, e)}
              onMouseMove={(e) => {
                posRef.current.tx = e.clientX;
                posRef.current.ty = e.clientY;
              }}
              className={`astrolabe-focus group flex items-center justify-between gap-3 py-3.5 transition-all duration-300 ${
                isDim ? "opacity-40" : "opacity-100"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-black/50 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    borderColor: isCur ? realm.metalHex : realm.metalLineCss,
                    color: realm.metalHex,
                  }}
                >
                  <ZodiacGlyph sign={sign.id} className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <span className="font-editorial block truncate text-[19px] italic leading-tight text-[var(--ink-primary)] transition-transform duration-300 group-hover:translate-x-1.5">
                    {proj.title}
                  </span>
                  <span
                    className="font-coords mt-0.5 block text-[8.5px]"
                    style={{ color: realm.metalHex }}
                  >
                    {proj.code} · {sign.viName} ({sign.latinName})
                  </span>
                </div>
              </div>

              <span
                className="font-coords shrink-0 text-[9.5px] transition-transform duration-300 group-hover:translate-x-1"
                style={{ color: isCur ? realm.metalHex : "var(--ink-muted)" }}
              >
                {proj.longitudeLabel} →
              </span>
            </AstrolabeLink>
          );
        })}
      </div>
    </div>
  );
}
