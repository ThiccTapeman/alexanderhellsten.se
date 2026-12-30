import DelayedLink from "@/components/DelayedLink";
import SocialButtons from "@/components/SocialButtons";

const Skills = [
  { title: "Frontend", skills: "React, Next.js, TypeScript, Tailwind CSS" },
  { title: "Backend", skills: "Node.js, Express, .NET, PostgreSQL" },
  { title: "Game development", skills: "Unity, C#, Java, C++" },
];

export default function AboutMe() {
  return (
    <section id="about" className="dark">
      <div className="wrap pad about">
        <div>
          <h2>A bit about me</h2>
          <p>
            I&apos;m a self-taught developer working across the frontend,
            backend and game development. I&apos;m looking for my first paid
            developer role and a team where I can contribute and keep learning.
          </p>
          <div className="actions">
            <DelayedLink href="/contact" className="btn">
              Get in touch
            </DelayedLink>
            <SocialButtons />
          </div>
        </div>
        <dl className="w-full">
          {Skills.map(({ title, skills }) => (
            <div key={title} className="border-b border-neutral-700 py-4 first:pt-0">
              <dt className="font-semibold text-white">{title}</dt>
              <dd className="text-sm text-gray-300 mt-1">{skills}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
