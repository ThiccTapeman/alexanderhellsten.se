import ActionButton from "@/components/ActionButton";

export default function Hero() {
  return (
    <section className="bg-black text-white px-4">
      <div className="container mx-auto max-w-5xl pt-28 pb-12 md:pt-36 md:pb-20">
        <p className="flex items-center gap-2 text-xs font-bold tracking-wider text-gray-300 mb-5">
          <span className="w-2 h-2 rounded-full bg-yellow-300"></span>
          SELF-TAUGHT DEVELOPER FROM SWEDEN
        </p>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
          Alexander Hellstén<span className="text-orange-400">.</span>
        </h1>
        <p className="text-lg md:text-xl leading-relaxed text-gray-300 max-w-2xl mt-5 mb-8">
          I build web applications, games and tools. I like getting into how
          things work, writing code with other developers, and solving problems
          in existing projects.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <ActionButton href="/#work" delay={0} p="px-5 py-3">
            See my work
          </ActionButton>
          <ActionButton href="/resume" secondary p="px-5 py-3">
            Resumé
          </ActionButton>
          <a
            href="https://github.com/ThiccTapeman"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm md:text-base font-semibold px-2 py-3 hover:text-yellow-300">
            GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
