/** Blank fields follow the linked project. Standalone entries keep their own details. */
export function featuredProjects(entries, projects) {
  const byId = new Map(projects.map((project) => [project.id, project]));
  const featured = [];

  for (const entry of entries) {
    const project = byId.get(entry.projectId);
    if (entry.projectId !== null && !project) continue;

    const website = entry.primaryUrl || project?.projectHomepage;
    const repository = project?.projectGithub || "";
    const technologies = entry.technologies.length ? entry.technologies : project?.projectTechnologies;

    featured.push({
      ...entry,
      results: project?.results,
      title: entry.title || project?.projectName || "",
      description: entry.description || project?.projectDescription || "",
      label: entry.label || project?.projectType || "",
      technologies: technologies || [],
      projectImage: entry.projectImage || project?.projectImage || "",
      primaryUrl: website || repository,
      primaryLabel: entry.primaryLabel || (website ? "Visit project" : "View repository"),
      secondaryUrl: entry.secondaryUrl || (project?.projectHomepage ? repository : ""),
      secondaryLabel: entry.secondaryLabel || "View code",
      articleUrl: project?.sections?.length ? `/projects/view/${project.id}` : "",
    });
  }

  return featured;
}
