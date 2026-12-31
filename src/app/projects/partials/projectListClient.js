"use client";

import { useState } from "react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import Image from "next/image";
import DelayedLink from "@/components/DelayedLink";
import { trackEvent } from "@/lib/analytics";
import { filterProjects } from "@/lib/project-list.mjs";
import { skipImageOptimization } from "@/lib/image-config.mjs";
import { ArrowRight, ArrowUpRight, ChevronDown, Github } from "lucide-react";

export default function ProjectList({ portfolioItems, technologies, showFilters = true, maxView = -1, showLinks = true, showDescription = true }) {
  const [selectedTech, setSelectedTech] = useState(new Set());
  const [selectedType, setSelectedType] = useState("");

  const techMap = new Map(technologies.map((tech) => [tech.title, tech]));
  const projectTypes = [...new Set(portfolioItems.map((project) => project.projectType).filter(Boolean))].sort();
  const allTech = [...new Set(portfolioItems.flatMap((project) => project.projectTechnologies))];
  allTech.sort((a, b) => {
    const aMain = Boolean(techMap.get(a)?.main);
    const bMain = Boolean(techMap.get(b)?.main);
    if (aMain !== bMain) return aMain ? -1 : 1;
    return a.localeCompare(b);
  });

  const toggleTech = (tech) => {
    trackEvent("project_filter", { filter: "technology", value: tech, enabled: !selectedTech.has(tech) });
    setSelectedTech((prev) => {
      const next = new Set(prev);
      if (next.has(tech)) next.delete(tech);
      else next.add(tech);
      return next;
    });
  };

  const clearFilters = () => {
    trackEvent("project_filters_clear");
    setSelectedTech(new Set());
    setSelectedType("");
  };

  const filtered = showFilters ? filterProjects(portfolioItems, selectedType, selectedTech) : portfolioItems;
  const limitedProjects = maxView > 0 ? filtered.slice(0, maxView) : filtered;

  return (
    <>
      {showFilters && (
        <div className="filters">
          <div className="types" role="group" aria-label="Filter by project type">
            {["", ...projectTypes].map((type) => (
              <button key={type} className="filter" aria-pressed={selectedType === type}
                onClick={() => {
                  setSelectedType(type);
                  trackEvent("project_filter", { filter: "type", value: type || "all" });
                }}>
                {type || "All"}
              </button>
            ))}
          </div>
          {(selectedType || selectedTech.size > 0) && <button className="textLink" onClick={clearFilters}>Clear filters</button>}
          <Popover className="techPicker">
            <PopoverButton>{selectedTech.size ? `Technologies (${selectedTech.size})` : "All technologies"}<ChevronDown size={16} /></PopoverButton>
            <PopoverPanel className="technologies" focus>
              {!allTech.length && <span>No technologies found</span>}
              {allTech.map((tech) => (
                <label key={tech}>
                  <input type="checkbox" checked={selectedTech.has(tech)} onChange={() => toggleTech(tech)} />
                  {tech}
                </label>
              ))}
            </PopoverPanel>
          </Popover>
        </div>
      )}

      <div className="projectGrid">
        {!limitedProjects.length && <p role="status">No projects match your filters</p>}
        {limitedProjects.map((project) => (
          <Project key={project.id} project={project} showLinks={showLinks} showDescription={showDescription} />
        ))}
      </div>
    </>
  );
}

function Project({ project, showLinks, showDescription }) {
  const name = project.projectName || "Untitled project";
  const article = project.id && project.hasArticle ? `/projects/view/${project.id}` : "";
  const image = project.projectImage && (
    <Image src={project.projectImage} alt={name} width={988} height={494}
      sizes="(min-width: 741px) 494px, 100vw" unoptimized={skipImageOptimization(project.projectImage)} />
  );

  return (
    <article className="project">
      {image && article ? <DelayedLink className="cover" href={article}>{image}</DelayedLink> : image}
      <div className="meta">
        {project.projectType}
        <span className="date">{project.projectDate}</span>
      </div>
      <h3>{article ? <DelayedLink href={article}>{name}</DelayedLink> : name}</h3>
      {showDescription && <p>{project.projectDescription || "No description provided."}</p>}
      {!showLinks && project.projectHomepage && (
        <a href={project.projectHomepage} target="_blank" rel="noreferrer" className="underline">{project.projectHomepage}</a>
      )}
      <div className="tags">
        {project.projectTechnologies.map((name, index) => <span key={index}>{name}</span>)}
      </div>
      {showLinks && (
        <div className="actions">
          {article && <DelayedLink href={article} className="btn">Read article <ArrowRight size={16} /></DelayedLink>}
          {project.projectHomepage && (
            <a className="textLink" href={project.projectHomepage} target="_blank" rel="noreferrer">
              Visit <ArrowUpRight size={16} />
            </a>
          )}
          {project.projectGithub && (
            <a className="out" href={project.projectGithub} target="_blank" rel="noreferrer"><Github size={16} /> Code</a>
          )}
        </div>
      )}
    </article>
  );
}
