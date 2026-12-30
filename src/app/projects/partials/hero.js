import { getContent } from "@/lib/content";

export default async function Hero() {
  const [projects, technologies] = await Promise.all([getContent("projects"), getContent("technologies")]);
  const count = projects.filter((project) => project.showInProjects).length;

  return (
    <section className="hero">
      <div className="wrap">
        <div className="eyebrow">Alexander Hellstén</div>
        <h1>Projects</h1>
        <p>
          A showcase of my creative and technical work, featuring web
          applications, mobile apps, and innovative digital solutions built with
          modern technologies.
        </p>
        <div className="mt-5 text-sm text-neutral-300">{count} projects · {technologies.length} technologies</div>
      </div>
    </section>
  );
}
