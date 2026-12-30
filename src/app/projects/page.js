/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

// "/projects"

import Hero from "./partials/hero";
import ProjectList from "./partials/projectList";

export const revalidate = 43200;

export default function Projects() {
  return (
    <main className="portfolio projects">
      <Hero></Hero>
      <section className="w-full bg-white text-black">
        <div className="wrap pad">
          <ProjectList></ProjectList>
        </div>
      </section>
    </main>
  );
}

export const metadata = {
  title: "Projects | Alexander Hellstén",
  description:
    "Explore Alexander Hellstén’s software projects, including development details, technologies, and source code",
  alternates: {
    canonical: "https://alexanderhellsten.se/projects",
  },
};
