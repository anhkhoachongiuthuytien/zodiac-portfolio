"use client";

import Image from "next/image";
import { useEffect } from "react";
import { type ProjectEntry } from "@/data/portfolio";
import { COSMIC_THEMES } from "@/data/cosmicThemes";
import { ZODIAC_BY_ID } from "@/data/zodiac";
import { useAstrolabeStore } from "@/store/astrolabeStore";
import { ZodiacGlyph } from "@/components/celestial/ZodiacGlyph";
import { ConstellationSvg } from "@/components/celestial/ConstellationSvg";
import { AstrolabeLink } from "./AstrolabeLink";
import {
  ApertureMaskReveal,
  ConstellationNodeTitle,
  ReticleCoordinateReadout,
} from "./AstrolabeTypography";

interface ObservatoryDeskClientProps {
  project: ProjectEntry;
  prevProject: ProjectEntry | null;
  nextProject: ProjectEntry | null;
}

/**
 * `/projects/[slug]` — Hồ Sơ Thiên Thể (Museum-Grade Split Observatory Desk 35% / 65%).
 * Styled dynamically in the project's OWN unique cosmic color realm.
 */
export function ObservatoryDeskClient({
  project,
  prevProject,
  nextProject,
}: ObservatoryDeskClientProps) {
  const sign = ZODIAC_BY_ID[project.zodiacId];
  const realm = COSMIC_THEMES[sign.id];
  const setAstrolabe = useAstrolabeStore((s) => s.setAstrolabe);

  useEffect(() => {
    setAstrolabe({
      cameraMode: "detail",
      targetLongitude: project.longitude,
      activeZodiac: project.zodiacId,
      compassReadout: `${project.longitudeLabel} · ${sign.viName}`,
    });
  }, [
    project.longitude,
    project.longitudeLabel,
    project.zodiacId,
    setAstrolabe,
    sign.viName,
  ]);

  const hasEmbed = project.embedUrl.trim().length > 0;

  return (
    <article className="relative mx-auto flex min-h-[calc(100vh-60px)] w-full max-w-[1480px] flex-col lg:flex-row">
      {/* LEFT STICKY OBSERVATORY DESK (35%) */}
      <aside className="relative z-20 flex w-full flex-col justify-between border-b border-[var(--gold-line)] bg-[var(--obs-glass-strong)] px-6 pt-7 pb-8 backdrop-blur-md sm:px-9 lg:sticky lg:top-15 lg:h-[calc(100vh-60px)] lg:w-[36%] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0 obs-scroll">
        <div>
          <AstrolabeLink
            href="/projects"
            className="astrolabe-focus inline-flex items-center gap-2 font-coords text-[11px] text-[var(--ink-muted)] transition-colors hover:text-[var(--gold)]"
          >
            <span aria-hidden="true" className="text-[var(--gold)]">
              ←
            </span>
            <span>Quay lại Tinh đồ 360°</span>
          </AstrolabeLink>

          <div className="mt-6 flex items-center gap-5">
            <div className="relative flex h-22 w-22 shrink-0 items-center justify-center rounded-full border border-[var(--gold-line-strong)] bg-black/50 p-2.5">
              <span
                aria-hidden="true"
                className="animate-astrolabe-slow pointer-events-none absolute inset-1 rounded-full border border-dashed border-[var(--gold-line)]"
              />
              <ConstellationSvg
                zodiacId={sign.id}
                strokeColor={realm.metalHex}
                starColor="#f5f0e2"
                className="h-full w-full"
              />
            </div>

            <div className="min-w-0">
              <span
                className="font-coords inline-flex items-center gap-1.5 text-[10px]"
                style={{ color: realm.metalHex }}
              >
                <ZodiacGlyph sign={sign.id} className="h-3.5 w-3.5" />
                {sign.viName} ({sign.latinName})
              </span>
              <div className="mt-1">
                <ReticleCoordinateReadout
                  longitude={project.longitude}
                  raDec={sign.raDec}
                  className="block text-[10px] text-[var(--ink-muted)]"
                />
              </div>
              <span className="font-coords mt-1 block text-[10px] text-[var(--gold)]">
                {project.code} · {realm.realmNameVi}
              </span>
            </div>
          </div>

          <ApertureMaskReveal triggerKey={project.slug} className="mt-6">
            <h1 className="font-engraved text-[clamp(1.7rem,2.9vw,2.5rem)] font-semibold text-[var(--ink-primary)]">
              <ConstellationNodeTitle accentColor={realm.metalHex}>
                {project.title}
              </ConstellationNodeTitle>
            </h1>
          </ApertureMaskReveal>

          <p
            className="font-display mt-2 text-xl italic"
            style={{ color: realm.metalHex }}
          >
            {project.constellationSubtitle}
          </p>

          <p className="mt-5 text-[15.5px] leading-[1.74] text-[var(--ink-secondary)]">
            {project.summary}
          </p>

          <dl className="mt-6 space-y-2.5 border-y border-[var(--gold-line)] py-4 text-[13.5px]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="font-coords text-[10px] text-[var(--ink-muted)]">
                Kinh độ
              </dt>
              <dd className="font-coords text-[var(--gold)]">
                {project.longitudeLabel} ({sign.longitudeRangeLabel})
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="font-coords text-[10px] text-[var(--ink-muted)]">
                Nguyên tố
              </dt>
              <dd className="text-[var(--ink-primary)]">{sign.element}</dd>
            </div>
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="flex items-baseline justify-between gap-4"
              >
                <dt className="font-coords text-[10px] text-[var(--ink-muted)]">
                  {m.label}
                </dt>
                <dd className="text-[var(--ink-secondary)]">{m.value}</dd>
              </div>
            ))}
            <div className="pt-1.5">
              <dt className="font-coords text-[10px] text-[var(--ink-muted)]">
                Từ khóa
              </dt>
              <dd className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-[var(--ink-secondary)]">
                {project.keywords.map((kw) => (
                  <span key={kw}>{kw}</span>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        {/* Previous / Next Constellation Switch */}
        <div className="mt-6 grid grid-cols-2 gap-4 pt-2">
          {prevProject && (
            <AstrolabeLink
              href={`/projects/${prevProject.slug}`}
              className="astrolabe-focus group block text-left"
            >
              <span className="font-coords block text-[10px] text-[var(--ink-muted)]">
                ← {prevProject.longitudeLabel}
              </span>
              <span className="font-display mt-1 block truncate text-base text-[var(--ink-primary)] transition-colors group-hover:text-[var(--gold)]">
                {prevProject.title}
              </span>
            </AstrolabeLink>
          )}
          {nextProject && (
            <AstrolabeLink
              href={`/projects/${nextProject.slug}`}
              className="astrolabe-focus group block text-right"
            >
              <span className="font-coords block text-[10px] text-[var(--ink-muted)]">
                {nextProject.longitudeLabel} →
              </span>
              <span className="font-display mt-1 block truncate text-base text-[var(--ink-primary)] transition-colors group-hover:text-[var(--gold)]">
                {nextProject.title}
              </span>
            </AstrolabeLink>
          )}
        </div>
      </aside>

      {/* RIGHT INDEPENDENTLY SCROLLABLE SPECIMEN & DOCUMENT STAGE (65%) */}
      <section className="relative z-10 w-full px-6 pt-8 pb-20 sm:px-10 lg:w-[64%] lg:px-12 lg:pt-10">
        <figure className="relative overflow-hidden border border-[var(--gold-line)] bg-black/50">
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={project.plateImage}
              alt={project.plateAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 64vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--gold-line)] px-4 py-3">
            <span className="font-coords text-[10px] text-[var(--gold)]">
              BẢN KHẮC MẪU VẬT · {sign.viName.toUpperCase()} ({project.longitudeLabel})
            </span>
            <span className="font-coords text-[10px] text-[var(--ink-muted)]">
              {realm.realmNameVi}
            </span>
          </figcaption>
        </figure>

        <div className="mt-8 border-l border-[var(--gold-line-strong)] pl-5">
          <span className="font-coords text-[10px] text-[var(--gold)]">
            GHI CHÉP QUAN SÁT & BÀI HỌC
          </span>
          <p className="mt-3 text-[16px] leading-[1.76] text-[var(--ink-secondary)]">
            {project.extendedNotes}
          </p>
          <p className="font-display mt-3 text-lg italic text-[var(--ink-primary)]">
            {project.lesson}
          </p>
        </div>

        <div className="mt-10">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--gold-line)] pb-3">
            <div>
              <span className="font-coords text-[10px] text-[var(--gold)]">
                KHUNG TÀI LIỆU GỐC
              </span>
              <h2 className="font-display mt-1 text-2xl text-[var(--ink-primary)]">
                {project.deliverableType}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {hasEmbed && (
                <a
                  href={project.embedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="astrolabe-focus font-coords text-[10.5px] text-[var(--ink-secondary)] hover:text-[var(--gold)]"
                >
                  Đọc toàn màn hình ↗
                </a>
              )}
              {project.externalUrl.trim().length > 0 &&
                project.externalUrl !== project.embedUrl && (
                  <a
                    href={project.externalUrl}
                    download
                    className="astrolabe-focus border border-[var(--gold-line-strong)] px-3 py-1 font-coords text-[10.5px] text-[var(--gold)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--gold)]/15"
                  >
                    {project.externalLabel ?? "Tải tài liệu gốc ↓"}
                  </a>
                )}
            </div>
          </div>

          <div
            data-lenis-prevent
            className="relative overflow-hidden border border-[var(--gold-line)] bg-white shadow-[0_18px_56px_rgba(0,0,0,0.45)]"
          >
            {hasEmbed ? (
              <iframe
                src={project.embedUrl}
                title={`Tài liệu gốc — ${project.title}`}
                className="h-[74vh] min-h-[560px] w-full border-0 bg-white"
                allow="autoplay; fullscreen"
                loading="lazy"
              />
            ) : (
              <div className="flex min-h-[400px] flex-col items-center justify-center px-6 py-14 text-center">
                <div className="h-24 w-24 opacity-70">
                  <ConstellationSvg
                    zodiacId={sign.id}
                    strokeColor={realm.metalHex}
                    starColor="#f5f0e2"
                    showReticle
                  />
                </div>
                <p className="font-coords mt-6 text-[11px] text-[var(--gold)]">
                  SẴN SÀNG NHÚNG GOOGLE DRIVE /PREVIEW HOẶC URL SẢN PHẨM
                </p>
                <p className="font-display mt-2 max-w-lg text-2xl italic text-[var(--ink-primary)]">
                  Chưa điền link nhúng cho {project.code} ({sign.viName})
                </p>
                <p className="mt-3 max-w-md text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
                  Dán đường dẫn nhúng vào trường{" "}
                  <code className="font-mono text-[13px] text-[var(--gold)]">
                    embedUrl
                  </code>{" "}
                  của{" "}
                  <code className="font-mono text-[13px] text-[var(--ink-primary)]">
                    {project.slug}
                  </code>{" "}
                  trong{" "}
                  <code className="font-mono text-[13px] text-[var(--ink-primary)]">
                    src/data/portfolio.ts
                  </code>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
