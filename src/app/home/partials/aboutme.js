import ActionButton from "@/components/ActionButton";
import SocialButtons from "@/components/SocialButtons";

const Skills = [
  { title: "Frontend", skills: "React, Next.js, TypeScript, Tailwind CSS" },
  { title: "Backend", skills: "Node.js, Express, .NET, PostgreSQL" },
  { title: "Game development", skills: "Unity, C#, Java, C++" },
];

export default function AboutMe() {
  return (
    <section id="about" className="scroll-mt-24 bg-black text-white px-4">
      <div className="container mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 py-14 md:py-20">
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
            A bit about me<span className="text-yellow-300">.</span>
          </h2>
          <p className="text-gray-300 leading-relaxed mb-6">
            I&apos;m a self-taught developer working across the frontend,
            backend and game development. I&apos;m looking for my first paid
            developer role and a team where I can contribute and keep learning.
          </p>
          <ActionButton href="/contact" p="px-5 py-3">
            Get in touch
          </ActionButton>
          <div className="mt-6"><SocialButtons /></div>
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
