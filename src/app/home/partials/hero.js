import { ArrowDown, Github } from "lucide-react";
import DelayedLink from "@/components/DelayedLink";

export default function Hero() {
  return (
    <section className="hero">
      <div className="wrap">
        <div className="eyebrow">Self-taught developer from Sweden</div>
        <h1>Alexander Hellstén</h1>
        <p>
          I build web applications, games and tools. I like getting into how
          things work, writing code with other developers, and solving problems
          in existing projects.
        </p>
        <div className="actions">
          <a className="btn" href="#work">See my work <ArrowDown size={17} /></a>
          <DelayedLink className="btn line" href="/resume">Résumé</DelayedLink>
          <a className="out" href="https://github.com/ThiccTapeman" target="_blank" rel="noopener noreferrer">
            <Github size={17} /> GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
