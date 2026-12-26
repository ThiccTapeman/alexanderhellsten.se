// Resolve referenced projects at read time so edits in Projects are reflected
// on the homepage without copying the project record.
export function featuredProjects(entries, projects) {
  const byId = new Map(projects.map((project) => [project.id, project]));
  return entries.flatMap((entry) => {
    const project = byId.get(entry.projectId);
    if (entry.projectId !== null && !project) return [];
    return [{
      ...entry,
      title: entry.title || project?.projectName || "",
      description: entry.description || project?.projectDescription || "",
      label: entry.label || project?.projectType || "",
      technologies: entry.technologies.length ? entry.technologies : project?.projectTechnologies || [],
      projectImage: entry.projectImage || project?.projectImage || "",
      primaryUrl: entry.primaryUrl || project?.projectHomepage || project?.projectGithub || "",
      primaryLabel: entry.primaryLabel || (entry.primaryUrl || project?.projectHomepage ? "Visit project" : "View repository"),
      secondaryUrl: entry.secondaryUrl || (project?.projectHomepage ? project.projectGithub : "") || "",
      secondaryLabel: entry.secondaryLabel || "View code",
      articleUrl: project?.sections?.length ? `/projects/view/${project.id}` : "",
    }];
  });
}
