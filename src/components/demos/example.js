const examples = {
  "floating-loader": `
  const page = useTransitionControls(true);
  const [reverse, setReverse] = useState(false);
  const [games, setGames] = useState(false);
  const start = (step * 2) % projects.length;
  const items = projects.slice(start).concat(projects.slice(0, start));
  if (reverse) items.reverse();

  function switchPage() {
    list.cancel();
    floatProjects(page.owner.run);
  }

  function sortProjects() {
    page.cancel();
    floatProjects(list.owner.run);
  }

  return <>
    <button onClick={advance}>Switch page</button>
    <button onClick={() => setReverse(!reverse)}>Reverse order</button>
    <button onClick={() => setGames(!games)}>Games only</button>
    <FloatingPage pageKey={step} {...options} controls={page} background="#f6f6f4" onStart={switchPage}
      getTargets={() => Array.from(root.current.querySelectorAll("article > *"), source => ({
        source, typeText: options.typing, include: true,
        key: source.parentElement.dataset.project + ":" + source.tagName
      }))}>
      <FloatingList ref={root} controls={list} onStart={sortProjects} splitChildren {...options} duration={options.duration * (1.11 / 2.684)}>
        {items.filter(p => !games || p.type === "Game").slice(0, 3).map(p =>
          <Item id={p.id} key={p.id} enter={{slide:"top",distance:300}} exit={{slide:"bottom",distance:300}}>
            <article data-project={p.id}><img width="130" src={p.image} alt="" /><strong style={accent}>{p.name}</strong></article>
          </Item>
        )}
      </FloatingList>
    </FloatingPage>
  </>;`,
  "project-cards": `
  const start = (projects.length - step % projects.length) % projects.length;
  const cards = projects.slice(start).concat(projects.slice(0, start));
  const Text = options.typing ? TransitionType : "div";

  return <>
    <button onClick={advance}>Next project</button>
    <FloatingList {...options} controls={list} onStart={() => floatProjects(list.owner.run)}>
      {cards.slice(0, 3).map(p =>
        <Item key={p.id} id={p.id} enter={{slide:"top",distance:120}} exit={{slide:"bottom",distance:120}}>
          <TransitionFade from={0.6}>
            <article>
              <Text><strong style={accent}>{p.name}</strong></Text>
              <Text><p>{p.description}</p></Text>
            </article>
          </TransitionFade>
        </Item>
      )}
    </FloatingList>
  </>;`,
  "project-layouts": `
  const grid = step % 2 === 1;
  const style = { display: "grid", gridTemplateColumns: grid ? "1fr 1fr" : "1fr" };

  return <>
    <button onClick={advance}>Switch layout</button>
    <FloatingList {...options} controls={list} onStart={() => floatProjects(list.owner.run)} splitChildren rootProps={{style}}>
      {projects.map(p =>
        <Item key={p.id} id={p.id}>
          <article style={{display: "flex", flexDirection: grid ? "column" : "row", alignItems: "center"}}>
            <TransitionImage><img src={p.image} alt="" width="120" /></TransitionImage>
            <TransitionFade><strong style={accent}>{p.name}</strong></TransitionFade>
          </article>
        </Item>
      )}
    </FloatingList>
  </>;`,
};

export function copyExample(demo, projects, options, color) {
  const data = projects.map(project => ({
    ...project, image: new URL(project.image, "https://alexanderhellsten.se").href,
  }));
  const loader = demo.id === "floating-loader";
  const imports = {
    "floating-loader": "FloatingPage, FloatingList, Item",
    "project-cards": "FloatingList, Item, TransitionType, TransitionFade",
    "project-layouts": "FloatingList, Item, TransitionImage, TransitionFade",
  };

  const example = `"use client";

import { useState${loader ? ", useRef" : ""} } from "react";
import { useTransitionControls, ${imports[demo.id]} } from "floating-transitions/react";

const projects = ${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")};
const options = ${JSON.stringify(options, null, 2)};
const accent = { borderBottom: "2px solid ${color}" };

function floatProjects(run) {
  if (run.mode === "page") run.matchByKey = true;

  queueMicrotask(() => {
    if (run.stopped || !run.strength) return;

    const duration = (run.release + run.returnTime) * 1000;
    const lift = Math.min(32, run.height * .08) * run.strength;

    for (const { from, to, shared } of run.items) {
      if (!to && run.mode === "page" && from.image) {
        const bottom = "0px " + run.height + "px";
        from.element.animate([{ translate: "0px 0px" }, { translate: bottom }], {
          duration: duration * .4, easing: "ease-in", fill: "forwards",
        });
      }

      if (!shared) continue;

      const down = to.y > from.y;
      const room = (run.width - from.width) / 2;
      const sideways = Math.abs(to.x - from.x) > 40;
      let direction = down ? 1 : -1;
      if (sideways) direction = Math.sign(to.x - from.x);

      const drift = Math.min(lift, room) * direction;
      const height = from.y - from.height / 2;
      const rise = down ? lift * .5 : -Math.min(height, lift);

      from.element.animate([
        { translate: "0px 0px" },
        { translate: drift + "px " + rise + "px", offset: .45 },
        { translate: "0px 0px" },
      ], { duration, easing: "ease-in-out" });
    }
  });
}

export default function Example() {
  const list = useTransitionControls(true);
  const [step, setStep] = useState(0);
  const advance = () => setStep(step + 1);
${loader ? "  const root = useRef(null);" : ""}
${examples[demo.id]}
}`;

  return navigator.clipboard.writeText(example);
}
