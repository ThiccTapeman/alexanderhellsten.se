import { ResultLinks } from "@/components/ProjectResults";
import { withCardResults } from "@/lib/modrinth";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import DelayedLink from "@/components/DelayedLink";
import { getContent } from "@/lib/content";
import { skipImageOptimization } from "@/lib/image-config.mjs";
import { featuredProjects } from "@/lib/featured-work.mjs";

function Evidence({ label, title, url, status }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      className="pr">
      <span>
        {label && <small>{label}</small>}
        <b>{title}</b>
      </span>
      {status && <span className="text-sm font-semibold">{status}</span>}
      <ArrowUpRight size={18} />
    </a>
  );
}

function Project({ project }) {
  const hasCaption = !project.results?.length && (project.highlight || project.highlightCaption);
  const secondary = project.secondaryUrl && project.secondaryUrl !== project.primaryUrl && (
    <a href={project.secondaryUrl} target="_blank" rel="noopener noreferrer" className="out">
      {project.secondaryLabel} <ArrowUpRight size={16} />
    </a>
  );
  const image = project.projectImage && (
    <Image src={project.projectImage} alt={project.title} width={980} height={470}
      sizes="(min-width: 741px) 480px, 100vw" unoptimized={skipImageOptimization(project.projectImage)} />
  );

  return (
    <article className="work">
      <div>
        <div className="meta">
          {project.label}
          {project.label && project.technologies.length > 0 && <b>/</b>}
          {project.technologies.join(" / ")}
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="actions">
          {project.articleUrl && (
            <DelayedLink href={project.articleUrl} className="btn">Read article <ArrowRight size={17} /></DelayedLink>
          )}
          {project.primaryUrl && (
            <a href={project.primaryUrl} target="_blank" rel="noopener noreferrer" className="textLink">
              {project.primaryLabel} <ArrowUpRight size={17} />
            </a>
          )}
          {!hasCaption && secondary}
        </div>
      </div>
      <div>
        {image && project.articleUrl ? <DelayedLink className="cover" href={project.articleUrl}>{image}</DelayedLink> : image && <div className="cover">{image}</div>}
        <ResultLinks results={project.results} href={project.articleUrl} />
        {hasCaption && (
          <div className="caption">
            <strong>{project.highlight}</strong>
            {project.highlightCaption}
            {secondary}
          </div>
        )}
        {project.evidence.map((evidence, index) => <Evidence key={index} {...evidence} />)}
      </div>
    </article>
  );
}

export default async function FeaturedWork() {
  const [entries, projects] = await Promise.all([getContent("featured_work"), getContent("projects")]);
  const linked = projects.filter(project => entries.some(entry => entry.projectId === project.id));
  const featured = featuredProjects(entries, await withCardResults(linked));
  return (
    <section id="work">
      <div className="wrap pad">
        <div className="heading">
          <h2>Selected work</h2>
          <DelayedLink href="/projects" className="textLink">All projects <ArrowRight size={16} /></DelayedLink>
        </div>
        {featured.map((project) => <Project key={project.id} project={project} />)}
      </div>
    </section>
  );
}
