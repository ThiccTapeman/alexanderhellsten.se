function projectTime(date) {
  const value = date.trim().replace(/\bSept\b/i, "Sep");
  const [start, end] = value.split(/\s+-\s+|[–—]/).map((part) => part.trim());
  if (end && /^present$/i.test(end)) return Infinity;

  // A range like "Jan 2026 - Feb" only includes the year once.
  let last = end || start;
  if (end && !/\b\d{4}\b/.test(end)) {
    const year = start.match(/\b\d{4}\b/);
    if (year) last += " " + year[0];
  }

  const time = Date.parse(last);
  return Number.isFinite(time) ? time : -Infinity;
}

/** Keep the full article and résumé data on the server. */
export function projectSummaries(projects) {
  const summaries = [];
  for (const project of projects) {
    if (!project.showInProjects) continue;

    const { sections, independentDetails, ...summary } = project;
    summary.hasArticle = Array.isArray(sections) && sections.length > 0;
    summary.projectTechnologies = summary.projectTechnologies.map((name) => name.trim()).filter(Boolean);
    summaries.push(summary);
  }

  return summaries.sort((a, b) => projectTime(b.projectDate) - projectTime(a.projectDate));
}

/** Match the selected project type and any of the selected technologies. */
export function filterProjects(projects, type, technologies) {
  if (!type && !technologies.size) return projects;

  return projects.filter((project) => {
    if (type && project.projectType !== type) return false;
    if (!technologies.size) return true;
    return project.projectTechnologies.some((name) => technologies.has(name));
  });
}
