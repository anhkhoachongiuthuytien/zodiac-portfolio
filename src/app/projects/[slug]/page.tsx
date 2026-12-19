import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdjacentProjects,
  getProjectBySlug,
  PROJECTS,
} from "@/data/portfolio";
import { ZODIAC_BY_ID } from "@/data/zodiac";
import { ObservatoryDeskClient } from "@/components/astrolabe/ObservatoryDeskClient";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return { title: "Không tìm thấy hồ sơ thiên thể" };
  }
  const sign = ZODIAC_BY_ID[project.zodiacId];
  return {
    title: `${project.code} · ${sign.viName} (${project.longitudeLabel}) — ${project.title}`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { prev, next } = getAdjacentProjects(project.slug);

  return (
    <ObservatoryDeskClient
      project={project}
      prevProject={prev}
      nextProject={next}
    />
  );
}
