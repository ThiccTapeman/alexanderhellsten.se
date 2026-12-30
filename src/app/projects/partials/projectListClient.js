"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import { filterProjects } from "@/lib/project-list.mjs";
import { skipImageOptimization } from "@/lib/image-config.mjs";
import ActionButton from "@/components/ActionButton";
import { Calendar, SquareArrowOutUpRight, Github } from "lucide-react";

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

  function badgeColors(name) {
    return techMap.get(name) || { color: "bg-gray-200", text: "text-black" };
  }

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
      {/* Controls */}
      {
        showFilters && (
          <div className="flex flex-col gap-2 text-black mb-2 container mx-auto p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold">Filter by project type</span>
              <div className="flex flex-wrap gap-2">
                {["", ...projectTypes].map((type) => (
                  <button
                    key={type || "all"}
                    onClick={() => {
                      setSelectedType(type);
                      trackEvent("project_filter", { filter: "type", value: type || "all" });
                    }}
                    className={`rounded-full bg-gray-200 px-3 py-1 text-sm ${selectedType === type ? "ring-2 ring-black" : ""}`}
                    aria-pressed={selectedType === type}>
                    {type || "All"}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold">Filter by tech</span>
              {allTech.length === 0 ? (
                <span className="text-sm text-gray-500">
                  No technologies found
                </span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {allTech.map((t) => {
                    const active = selectedTech.has(t);
                    const colorData = badgeColors(t);
                    return (
                      <button
                        key={t}
                        onClick={() => toggleTech(t)}
                        className={`rounded-full px-3 py-1 text-sm ${colorData.color
                          } ${colorData.text} ${active ? "ring-2 ring-black" : ""}`}
                        aria-pressed={active}>
                        {t}
                      </button>
                    );
                  })}

                  <button
                    onClick={clearFilters}
                    className="rounded-full border border-gray-300 px-3 py-1 text-sm">
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      }

      {/* List */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 p-4">
        {limitedProjects.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-gray-500">
            No projects match your filters
          </div>
        ) : (
          limitedProjects.map((p, idx) => {
            const hasArticle = Boolean(p.id && p.hasArticle);
            return (
            <article
              key={p.id}
              className="group relative rounded-2xl border overflow-hidden transition hover:shadow-md border-black/10">
              <div className="relative w-full h-60 bg-gray-100">
                {p.projectImage && <Image fill
                  className="object-center object-cover"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  unoptimized={skipImageOptimization(p.projectImage)}
                  alt={p.projectName} src={p.projectImage} />}
              </div>
              <div className="flex justify-between w-full top-0 absolute p-4">
                <div className="w-12 aspect-square flex font-bold justify-center items-center text-black bg-yellow-300  rounded-full">
                  {idx + 1}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition duration-200">
                  {(p.projectHomepage && showLinks) && (
                    <ActionButton
                      href={p.projectHomepage}
                      secondaryInverted
                      target={"_blank"}
                      additionalClasses="h-max rounded-xl"
                      p="px-3 py-3">
                      <SquareArrowOutUpRight size={15}></SquareArrowOutUpRight>
                    </ActionButton>
                  )}
                  {(p.projectGithub && showLinks) && (
                    <ActionButton
                      href={p.projectGithub}
                      transparent
                      additionalClasses="h-max rounded-xl"
                      target={"_blank"}
                      p="px-3 py-3">
                      <Github size={15}></Github>
                    </ActionButton>
                  )}
                </div>
              </div>
              <div className="p-4">
                <header className="mb-2">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg text-black font-semibold">
                      {hasArticle ? <Link href={`/projects/view/${p.id}`} className="focus-visible:outline-2 focus-visible:outline-offset-4">{p.projectName || "Untitled project"}</Link> : (p.projectName || "Untitled project")}
                    </h3>
                    <div className="flex text-gray-500 gap-2">
                      <Calendar size={15}></Calendar>
                      <p className="text-xs text-gray-500">{p.projectDate}</p>
                    </div>
                  </div>
                </header>
                {showDescription && (
                  <p className="mb-3 text-sm text-gray-700">
                    {p.projectDescription || "No description provided."}
                  </p>
                )}
                {!showLinks && (p.projectHomepage || p.projectGithub) && (
                  <div className="mb-3 text-xs text-gray-500">
                    {p.projectHomepage && (
                      <a
                        href={p.projectHomepage}
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-gray-700">
                        {p.projectHomepage}
                      </a>
                    )}
                  </div>
                )}
                <div className="mb-4 flex flex-wrap gap-2">
                  {p.projectType && (
                    <span className="rounded-full bg-black px-2 py-1 text-xs text-white">
                      {p.projectType}
                    </span>
                  )}
                  {p.projectTechnologies.map((t, i) => {
                      const colorData = badgeColors(t);
                      return (
                        <span
                          key={`${t}-${i}`}
                          className={`rounded-full px-2 py-1 text-xs ${colorData.color} ${colorData.text}`}>
                          {t}
                        </span>
                      );
                    })}
                </div>
                {showLinks && (
                  <div className="flex gap-3 w-full mt-auto">
                    {hasArticle && (
                      <ActionButton
                        href={`/projects/view/${p.id}`}
                        w="flex-[3] min-w-0"
                        p="px-2 py-3"
                        additionalClasses="justify-center">
                        Read Article
                      </ActionButton>
                    )}
                    {p.projectHomepage && (
                      <ActionButton
                        href={p.projectHomepage}
                        target="_blank"
                        rel="noreferrer"
                        w={hasArticle ? "flex-1 min-w-0" : "w-full"}
                        p={hasArticle ? "px-2 py-3" : "px-8 py-3"}
                        additionalClasses="justify-center"
                        secondaryInverted={hasArticle}>
                        <SquareArrowOutUpRight
                          size={15} className={hasArticle ? "hidden sm:block shrink-0" : "shrink-0"}></SquareArrowOutUpRight>
                        Visit
                      </ActionButton>
                    )}
                    {p.projectGithub && (
                      <ActionButton
                        href={p.projectGithub}
                        target="_blank"
                        rel="noreferrer"
                        secondary
                        w={hasArticle ? "flex-1 min-w-0" : p.projectHomepage ? "" : "w-full justify-center"}
                        p={hasArticle ? "px-2 py-3" : "px-8 py-3"}
                        additionalClasses={hasArticle ? "justify-center" : "py-0 px-1"}>
                        <Github size={15} className={hasArticle ? "hidden sm:block shrink-0" : "shrink-0"}></Github>
                        Code
                      </ActionButton>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
          })
        )}
      </div>
    </>
  );
}
