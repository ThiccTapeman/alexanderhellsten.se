import { getContent } from "@/lib/content";
import { projectSummaries } from "@/lib/project-list.mjs";
import HeaderNavigation from "./HeaderNavigation";

export default async function Header() {
  const projects = await getContent("projects").catch(() => []);
  const articles = [];
  for (const project of projectSummaries(projects)) {
    if (!project.hasArticle) continue;

    articles.push({
      href: `/projects/view/${project.id}`,
      title: project.projectName,
      image: project.projectImage,
    });
    if (articles.length === 4) break;
  }

  return <HeaderNavigation articles={articles} />;
}
