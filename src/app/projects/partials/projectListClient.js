"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import Image from "next/image";
import { useMotion } from "@/components/Motion";
import Loader from "floating-transitions";
import { ResultLinks } from "@/components/ProjectResults";
import DelayedLink from "@/components/DelayedLink";
import { trackEvent } from "@/lib/analytics";
import { filterProjects } from "@/lib/project-list.mjs";
import { skipImageOptimization } from "@/lib/image-config.mjs";
import { ArrowRight, ArrowUpRight, ChevronDown, Github } from "lucide-react";

function getProjectItems(grid) {
  const items = [];
  const cards = grid.querySelectorAll(":scope > .project, :scope > [role=status]");
  for (const [group, card] of cards.entries()) {
    const bounds = card.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > window.innerHeight + 32) continue;

    // Keep the whole card together even when only the top is visible.
    const key = card.dataset.project;
    const parts = key ? Array.from(card.children) : [card];
    for (const [index, source] of parts.entries()) {
      let type = source.className || source.localName;
      if (source.matches(".cover, img")) type = "image";
      const typeText = source.matches("h3, p");
      items.push({ source, type, key, group, index, typeText, include: true });
    }
  }
  return items;
}

export default function ProjectList({ portfolioItems, technologies, showFilters = true, maxView = -1, showLinks = true, showDescription = true }) {
  const { reduced } = useMotion();
  const grid = useRef(null);
  const transition = useRef(null);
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

  const filtered = showFilters ? filterProjects(portfolioItems, selectedType, selectedTech) : portfolioItems;
  const limitedProjects = maxView > 0 ? filtered.slice(0, maxView) : filtered;

  useLayoutEffect(() => {
    transition.current?.changePage();
  }, [selectedType, selectedTech]);

  useLayoutEffect(() => () => transition.current?.stop(), [reduced]);

  function changeFilters(type, technologies) {
    if (type === selectedType && technologies === selectedTech) return;
    transition.current?.stop();

    const results = filterProjects(portfolioItems, type, technologies);
    const next = maxView > 0 ? results.slice(0, maxView) : results;
    const changed = next.length !== limitedProjects.length || next.some((project, i) => project.id !== limitedProjects[i].id);
    if (changed && !reduced) {
      transition.current = new Loader({
        enabled: !reduced,
        container: grid.current,
        getTargets: getProjectItems,
        background: "transparent",
        liftTime: .3,
        swapTime: .41,
        returnTime: .4,
        stagger: .061,
        onStop: () => { transition.current = null; },
      });
      transition.current.start();
    }

    setSelectedTech(technologies);
    setSelectedType(type);
  }

  const toggleTech = (tech) => {
    trackEvent("project_filter", { filter: "technology", value: tech, enabled: !selectedTech.has(tech) });
    const next = new Set(selectedTech);
    if (next.has(tech)) next.delete(tech);
    else next.add(tech);
    changeFilters(selectedType, next);
  };

  const clearFilters = () => {
    trackEvent("project_filters_clear");
    changeFilters("", new Set());
  };

  return (
    <>
      {showFilters && (
        <div className="filters">
          <div className="types" role="group" aria-label="Filter by project type">
            {["", ...projectTypes].map((type) => (
              <button key={type} className="filter" aria-pressed={selectedType === type}
                onClick={() => {
                  changeFilters(type, selectedTech);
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

      <div className="projectGrid" ref={grid}>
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
    <article className="project" data-project={project.id}>
      {image && article ? <DelayedLink className="cover" href={article}>{image}</DelayedLink> : image && <div className="cover">{image}</div>}
      <div className="meta">
        {project.projectType}
        <span className="date">{project.projectDate}</span>
      </div>
      <div className="projectTitle">
        <h3>{article ? <DelayedLink href={article}>{name}</DelayedLink> : name}</h3>
        <ResultLinks results={project.results} href={article} />
      </div>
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
