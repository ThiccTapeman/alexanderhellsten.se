import { withCardResults } from "@/lib/modrinth";
import { getContent } from "@/lib/content";
import { projectSummaries } from "@/lib/project-list.mjs";
import ProjectListClient from "./projectListClient";

export default async function ProjectList(props) {
  const [portfolioItems, technologies] = await Promise.all([getContent("projects"), getContent("technologies")]);
  const summaries = projectSummaries(await withCardResults(portfolioItems.filter(project => project.showInProjects)));
  return <ProjectListClient {...props} portfolioItems={summaries} technologies={technologies} />;
}
