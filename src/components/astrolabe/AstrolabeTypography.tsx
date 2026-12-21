"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function isReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/* ============================================================================
 * 1. ORBITAL CIRCULAR TEXT (`SVG <textPath>`)
 * ============================================================================ */
interface OrbitalCircularTextProps {
  id: string;
  text: string;
  radius: number;
  size?: number;
  className?: string;
  textClassName?: string;
}

export function OrbitalCircularText({
  id,
  text,
  radius,
  size = 520,
  className = "",
  textClassName = "fill-[var(--gold)] opacity-75 uppercase",
}: OrbitalCircularTextProps) {
  const c = size / 2;
  const pathD = `M ${c}, ${c - radius} A ${radius},${radius} 0 1,1 ${c - 0.01}, ${c - radius}`;
  const scaledFontPx = Number(((radius / 238) * 9.2).toFixed(2));
  const scaledTracking = Number(((radius / 238) * 2.5).toFixed(2));

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <defs>
        <path id={id} d={pathD} fill="none" />
      </defs>
      <text
        className={`font-mono ${textClassName}`}
        style={{
          fontSize: `${scaledFontPx}px`,
          letterSpacing: `${scaledTracking}px`,
        }}
      >
        <textPath href={`#${id}`} startOffset="0%">
          {text}
        </textPath>
      </text>
    </svg>
  );
}

/* ============================================================================
 * 2. APERTURE CIRCLE MASK REVEAL (`clip-path: circle(0% -> 140%)`)
 * ============================================================================ */
interface ApertureMaskRevealProps {
  children: React.ReactNode;
  className?: string;
  triggerKey?: string | number;
  delay?: number;
}

export function ApertureMaskReveal({
  children,
  className = "",
  triggerKey = "static",
  delay = 0,
}: ApertureMaskRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          clipPath: "circle(0% at 50% 50%)",
          opacity: 0.2,
          scale: 0.97,
        },
        {
          clipPath: "circle(140% at 50% 50%)",
          opacity: 1,
          scale: 1,
          duration: 0.62,
          delay,
          ease: "power3.out",
          clearProps: "clipPath,transform",
        }
      );
    }, el);

    return () => ctx.revert();
  }, [triggerKey, delay]);

  return (
    <div ref={ref} className={`diacritic-pad ${className}`}>
      {children}
    </div>
  );
}

/* ============================================================================
 * 3. KINETIC WORD SWEEP (Scroll-Triggered Diacritic-Safe Word Reveal + Shimmer)
 * ============================================================================ */
interface KineticWordSweepProps {
  text: string;
  className?: string;
  scrollTriggered?: boolean;
  delay?: number;
}

export function KineticWordSweep({
  text,
  className = "",
  scrollTriggered = true,
  delay = 0,
}: KineticWordSweepProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el || isReducedMotion()) return;

    const nodes = el.querySelectorAll<HTMLElement>("[data-kw]");
    if (!nodes.length) return;

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      gsap.fromTo(
        nodes,
        { yPercent: 95, opacity: 0, rotateX: -22, filter: "blur(5px)" },
        {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          filter: "blur(0px)",
          duration: 0.78,
          stagger: 0.045,
          delay,
          ease: "power3.out",
          clearProps: "transform,filter,opacity",
        }
      );
    };

    if (!scrollTriggered) {
      play();
      return;
    }

    // Set gentle pre-reveal state, then trigger reliably via browser-native IntersectionObserver
    gsap.set(nodes, { yPercent: 75, opacity: 0.08 });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          play();
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.05 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(nodes);
    };
  }, [delay, scrollTriggered, text]);

  return (
    <span ref={ref} className={`inline-block [perspective:700px] ${className}`}>
      {words.map((w, idx) => (
        <span
          key={`${w}-${idx}`}
          className="inline-block overflow-hidden align-bottom pt-[0.14em] pb-[0.16em] -mt-[0.14em] -mb-[0.16em]"
        >
          <span data-kw className="inline-block will-change-transform">
            {w}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

/* ============================================================================
 * 4. CONSTELLATION NODE HIGHLIGHT
 * ============================================================================ */
interface ConstellationNodeTitleProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: string;
}

export function ConstellationNodeTitle({
  children,
  className = "",
  accentColor = "var(--gold)",
}: ConstellationNodeTitleProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative inline-flex max-w-full items-center gap-2.5 diacritic-pad ${className}`}
    >
      <span
        aria-hidden="true"
        className="relative inline-flex h-2 w-2 shrink-0 items-center justify-center"
      >
        <span
          className="h-1.5 w-1.5 rounded-full transition-all duration-300"
          style={{
            backgroundColor: accentColor,
            boxShadow: hovered ? `0 0 12px ${accentColor}` : "none",
            transform: hovered ? "scale(1.45)" : "scale(1)",
          }}
        />
      </span>

      <span className="relative min-w-0">
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 -bottom-1 left-0 h-px origin-left transition-transform duration-500 ease-out"
          style={{
            background: `linear-gradient(90deg, ${accentColor}, transparent 95%)`,
            transform: hovered ? "scaleX(1)" : "scaleX(0)",
            opacity: hovered ? 0.85 : 0,
          }}
        />
      </span>

      <span
        aria-hidden="true"
        className="relative inline-flex h-2 w-2 shrink-0 items-center justify-center"
      >
        <span
          className="h-1.5 w-1.5 rounded-full transition-all duration-300"
          style={{
            backgroundColor: accentColor,
            boxShadow: hovered ? `0 0 12px ${accentColor}` : "none",
            transform: hovered ? "scale(1.45)" : "scale(0.8)",
            opacity: hovered ? 1 : 0.45,
          }}
        />
      </span>
    </span>
  );
}

/* ============================================================================
 * 5. RETICLE COORDINATE SCRAMBLE
 * ============================================================================ */
interface ReticleCoordinateReadoutProps {
  longitude: number;
  raDec: string;
  className?: string;
}

export function ReticleCoordinateReadout({
  longitude,
  raDec,
  className = "",
}: ReticleCoordinateReadoutProps) {
  const [displayDeg, setDisplayDeg] = useState(longitude);
  const currentRef = useRef(longitude);

  useEffect(() => {
    if (isReducedMotion()) {
      currentRef.current = longitude;
      return;
    }

    const from = currentRef.current;
    const to = longitude;
    const delta = ((to - from + 540) % 360) - 180;
    if (Math.abs(delta) < 0.05) {
      currentRef.current = to;
      return;
    }

    const proxy = { val: 0 };
    const tween = gsap.to(proxy, {
      val: 1,
      duration: 0.42,
      ease: "power2.out",
      onUpdate: () => {
        const next = (((from + delta * proxy.val) % 360) + 360) % 360;
        currentRef.current = next;
        setDisplayDeg(next);
      },
      onComplete: () => {
        currentRef.current = to;
        setDisplayDeg(to);
      },
    });

    return () => {
      tween.kill();
    };
  }, [longitude]);

  const formattedDeg = `${displayDeg.toFixed(1).padStart(5, "0")}°`;

  return (
    <span className={`font-coords ${className}`}>
      {formattedDeg} &nbsp;·&nbsp; {raDec}
    </span>
  );
}

/* ============================================================================
 * 6. STARLIGHT EPHEMERIS SCRAMBLE (Astronomical glyph decode on change)
 * ============================================================================ */
const STAR_GLYPHS = "0123456789°·αβγδ✦✧";

export function StarlightScrambleText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [scrambled, setScrambled] = useState<string | null>(null);

  useEffect(() => {
    if (isReducedMotion()) return;
    const start = performance.now();
    const duration = 380;
    let rafId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      if (ratio >= 1) {
        setScrambled(null);
        return;
      }
      const locked = Math.floor(ratio * text.length);
      const step = Math.floor((now - start) / 36);
      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < locked || ch === " " || ch === "·" || ch === "—") {
          next += ch;
        } else {
          next += STAR_GLYPHS[(i * 7 + step * 3) % STAR_GLYPHS.length];
        }
      }
      setScrambled(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [text]);

  return <span className={`font-coords ${className}`}>{scrambled ?? text}</span>;
}

/* ============================================================================
 * 7. CELESTIAL METALLIC SHIMMER HEADING (Space Grotesk / Cormorant shimmer)
 * ============================================================================ */
export function CelestialShimmerTitle({
  children,
  accentHex = "#d4af6a",
  className = "",
}: {
  children: React.ReactNode;
  accentHex?: string;
  className?: string;
}) {
  return (
    <span
      className={`celestial-shimmer diacritic-pad inline-block ${className}`}
      style={{ "--shimmer-accent": accentHex } as React.CSSProperties}
    >
      {children}
    </span>
  );
}

/* ============================================================================
 * 8. ORBITAL ARC UNDERLINE (Curved celestial SVG stroke on hover)
 * ============================================================================ */
export function OrbitalArcUnderline({
  children,
  accentColor = "var(--gold)",
  className = "",
}: {
  children: React.ReactNode;
  accentColor?: string;
  className?: string;
}) {
  return (
    <span className={`group/arc relative inline-block pb-1 ${className}`}>
      <span>{children}</span>
      <svg
        viewBox="0 0 180 12"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -bottom-0.5 left-0 h-2.5 w-full overflow-visible"
      >
        <path
          d="M 2 9 Q 90 1, 178 9"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="195"
          className="[stroke-dashoffset:195] transition-[stroke-dashoffset] duration-500 ease-out group-hover/arc:[stroke-dashoffset:0]"
        />
      </svg>
    </span>
  );
}
