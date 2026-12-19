"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { OWNER_PROFILE } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { ZODIAC_BY_ID } from "@/data/zodiac";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";
import { withBasePath } from "@/lib/assetPath";
import { AstrolabeLink } from "./AstrolabeLink";

const NAV_ITEMS = [
  { href: "/", label: "Khởi nguyên", match: (p: string) => p === "/" },
  {
    href: "/projects",
    label: "Tinh đồ · 07",
    match: (p: string) => p === "/projects" || p.startsWith("/projects/"),
  },
  {
    href: "/reflection",
    label: "Hội tụ",
    match: (p: string) => p === "/reflection",
  },
];

/**
 * Refined Museum-Grade Astrolabe Top Bar:
 * Razor-sharp 1px alloy hairline (NO chunky SaaS pills), live cosmic realm readout,
 * and unmistakable 3-destination navigation always visible at the top of the screen.
 */
export function AstrolabeTopBar() {
  const pathname = usePathname() || "/";
  const activeZodiac = useAstrolabeStore((s) => s.activeZodiac);
  const targetLongitude = useAstrolabeStore((s) => s.targetLongitude);

  const theme = COSMIC_THEMES[activeZodiac];
  const sign = ZODIAC_BY_ID[activeZodiac];
  const degLabel = `${(((targetLongitude % 360) + 360) % 360).toFixed(0).padStart(3, "0")}°`;

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-500"
      style={{
        backgroundColor: theme.glassStrongCss,
        borderColor: theme.metalLineCss,
      }}
    >
      <div className="mx-auto flex h-15 max-w-[1440px] items-center justify-between gap-2 px-3.5 sm:gap-4 sm:px-10">
        {/* Left: Official USSH Seal + Engraved Observatory Identity & Live Cosmic Realm */}
        <AstrolabeLink
          href="/"
          className="astrolabe-focus flex min-w-0 shrink items-center gap-2.5 text-[var(--ink-primary)] transition-opacity hover:opacity-85 sm:shrink-0 sm:gap-3"
        >
          <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-[var(--gold)]/75 bg-white/95 p-[1.5px] shadow-[0_0_14px_var(--gold-line)] sm:h-8.5 sm:w-8.5">
            <Image
              src={withBasePath("/images/logo-ussh.png")}
              alt="Logo Trường Đại học Khoa học Xã hội và Nhân văn (VNU-USSH)"
              fill
              priority
              sizes="36px"
              className="object-contain p-[1px]"
            />
          </span>
          <div className="flex min-w-0 flex-col leading-none">
            <span className="font-engraved truncate whitespace-nowrap text-[10.5px] font-semibold text-[var(--ink-primary)] sm:text-[13px]">
              {OWNER_PROFILE.fullName}
            </span>
            <span
              className="font-coords mt-1 hidden items-center gap-1.5 whitespace-nowrap text-[9.5px] sm:inline-flex"
              style={{ color: theme.metalHex }}
            >
              <ZodiacGlyph sign={sign.id} className="h-3 w-3 shrink-0" />
              {degLabel} · {sign.viName} · {theme.realmNameVi}
            </span>
          </div>
        </AstrolabeLink>

        {/* Right: Crystal-Clear Hairline Navigation */}
        <nav aria-label="Điều hướng Thiên Cầu" className="flex shrink-0 items-center gap-3 sm:gap-9">
          {NAV_ITEMS.map((item) => {
            const isActive = item.match(pathname);
            return (
              <AstrolabeLink
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`astrolabe-focus relative whitespace-nowrap py-1.5 font-coords text-[9.5px] tracking-[0.12em] transition-colors duration-300 sm:text-[11px] sm:tracking-[0.2em] ${
                  isActive
                    ? "text-[var(--gold)] font-bold"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-px transition-transform duration-300"
                  style={{
                    backgroundColor: theme.metalHex,
                    transform: isActive ? "scaleX(1)" : "scaleX(0)",
                  }}
                />
              </AstrolabeLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
