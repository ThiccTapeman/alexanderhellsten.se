import Image from "next/image";
import ActionButton from "@/components/ActionButton";
import DelayedLink from "@/components/DelayedLink";
import { getContent } from "@/lib/content";
import { skipImageOptimization } from "@/lib/image-config.mjs";
import { featuredProjects } from "@/lib/featured-work.mjs";

function Evidence({ label, title, url, status }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="flex items-center justify-between gap-3 py-4 border-b border-gray-200 group">
      <div className="min-w-0">
        {label && <p className="text-sm font-semibold text-gray-500 mb-1">{label}</p>}
        <h4 className="font-semibold text-black group-hover:text-orange-600">{title}</h4>
      </div>
      {status && <span className="shrink-0 text-xs font-semibold bg-yellow-100 px-2 py-1 rounded">{status}</span>}
    </a>
  );
}

function Project({ project }) {
  return (
    <article className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-16 border-b border-gray-200 py-8">
      <div>
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wide text-gray-600 uppercase">
          {project.label}
          {project.label && project.technologies.length > 0 && <span className="w-1 h-1 bg-orange-400 rounded-full"></span>}
          {project.technologies.join(" / ")}
        </p>
        <h3 className="text-3xl font-extrabold tracking-tight mt-3 mb-2">{project.title}</h3>
        <p className="text-gray-700 leading-relaxed max-w-xl">{project.description}</p>
        <div className="flex flex-wrap items-center gap-5 mt-5">
          {project.primaryUrl && <ActionButton href={project.primaryUrl} target="_blank" delay={0} p="px-4 py-2">{project.primaryLabel}</ActionButton>}
          {project.secondaryUrl && project.secondaryUrl !== project.primaryUrl && <a href={project.secondaryUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline underline-offset-4">{project.secondaryLabel}</a>}
          {project.articleUrl && <DelayedLink href={project.articleUrl} className="text-sm font-semibold underline underline-offset-4">Read article</DelayedLink>}
        </div>
      </div>
      <div className="min-w-0">
        {project.projectImage && <div className="bg-neutral-900 rounded overflow-hidden h-40 relative">
          <Image src={project.projectImage} alt={project.title} fill sizes="(min-width: 768px) 50vw, 100vw"
            unoptimized={skipImageOptimization(project.projectImage)}
            className="object-contain" />
        </div>}
        {(project.highlight || project.highlightCaption) && <div className="flex flex-wrap gap-2 items-baseline mt-2">
          <strong className="text-lg">{project.highlight}</strong>
          <span className="text-sm text-gray-600">{project.highlightCaption}</span>
        </div>}
        {project.evidence.length > 0 && <div className="border-t border-gray-200">
          {project.evidence.map((evidence, index) => <Evidence key={index} {...evidence} />)}
        </div>}
      </div>
    </article>
  );
}

export default async function FeaturedWork() {
  const [entries, projects] = await Promise.all([getContent("featured_work"), getContent("projects")]);
  const featured = featuredProjects(entries, projects);
  return (
    <section id="work" className="scroll-mt-24 px-4 bg-white text-black">
      <div className="container mx-auto max-w-5xl py-12 md:py-16">
        <div className="flex gap-4 items-baseline justify-between border-b border-black pb-4">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Selected work<span className="text-orange-500">.</span></h2>
          <DelayedLink href="/projects" className="text-sm font-semibold whitespace-nowrap underline underline-offset-4">All projects</DelayedLink>
        </div>
        {featured.map((project) => <Project key={project.id} project={project} />)}
      </div>
    </section>
  );
}
