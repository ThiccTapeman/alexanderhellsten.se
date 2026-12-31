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
          Some of these took a weekend. Others I still work on years later.
          I’ve written a bit about how they work, what I did on the team
          and what I’d do differently if I started over.
        </p>
        <div className="mt-5 text-sm text-neutral-300">{count} projects · {technologies.length} technologies</div>
      </div>
    </section>
  );
}
