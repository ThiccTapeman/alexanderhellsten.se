import { demoContent, demoProjects } from "@/lib/demos.mjs";
import { withDownloads } from "@/lib/modrinth";
import DelayedLink from "@/components/DelayedLink";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import { getContent, getProject } from "@/lib/content";
import ProjectSections from "./project-sections";

// Keep redirects reliable when article sections are added or removed.
// Project and technology database reads still use the shared 12-hour cache.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const project = await getProject((await params).id);
  if (!project) return { title: "Project not found" };
  if (!project.sections?.length) return { robots: { index: false, follow: true } };
  return { title: `${project.projectName} | Alexander Hellstén`, description: project.projectDescription.slice(0, 160),
    alternates: { canonical: `https://alexanderhellsten.se/projects/view/${project.id}` },
    robots: { index: true, follow: true } };
}

export default async function ProjectPage({ params }) {
  const project = await getProject((await params).id);
  if (!project) notFound();
  if (!project.sections?.length) redirect("/projects");
  const technologies = await getContent("technologies");
  const sections = (await withDownloads(project.sections)).map(demoContent);
  const hasDemo = sections.some(section => section.type === "demo");
  const projects = hasDemo ? demoProjects(await getContent("projects")) : [];

  return <main className="portfolio article">
    <section className="hero">
      <div className="wrap">
        <DelayedLink href="/projects" className="out"><ArrowLeft size={16} />All projects</DelayedLink>
        <div className="meta">
          {project.projectType} <b>/</b> {project.projectDate}
          {project.independent && <span>Independent project</span>}
        </div>
        <h1>{project.projectName}</h1>
        <p className="whitespace-pre-line">{project.projectDescription}</p>
        {!!project.projectTechnologies.length && (
          <div className="tags mt-5">
            <strong className="text-sm mr-2">Built with</strong>
            {project.projectTechnologies.map((name, index) => {
              const technology = technologies.find((item) => item.title === name);
              return <span key={index} className={`rounded px-3 py-1 text-xs ${technology?.color || "bg-gray-800"} ${technology?.text || "text-white"}`}>{name}</span>;
            })}
          </div>
        )}
        <div className="actions">
          {project.projectHomepage && <a className="btn" href={project.projectHomepage} target="_blank" rel="noreferrer">Visit project<ArrowUpRight size={16} /></a>}
          {project.projectGithub && <a className="btn line" href={project.projectGithub} target="_blank" rel="noreferrer">Source code<Github size={16} /></a>}
        </div>
        {project.projectImage && (
          <div className="cover">
            <Image src={project.projectImage} alt={`${project.projectName} project preview`}
              width={1024} height={480} unoptimized priority className="storyPic" />
          </div>
        )}
      </div>
    </section>
    <nav aria-label="Project sections" className="wrap contents">
      {sections.map((section, index) => (
        <a key={section.id} href={`#section-${section.id}`}>
          <span className="text-gray-500 mr-2">{String(index + 1).padStart(2, "0")}</span>
          {section.title}
        </a>
      ))}
    </nav>
    <ProjectSections sections={sections} projects={projects} />
    <div className="wrap pad flex flex-wrap gap-4 items-center justify-between border-t border-black/10">
      <div><h2>Explore more work</h2><p>More projects, ideas, and experiments.</p></div>
      <DelayedLink href="/projects" className="btn">All projects<ArrowUpRight size={16} /></DelayedLink>
    </div>
  </main>;
}
