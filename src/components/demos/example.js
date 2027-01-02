const examples = {
  "floating-loader": `
  const list = useTransitionControls(true);
  const [reverse, setReverse] = useState(false);
  const [games, setGames] = useState(false);
  const start = (step * 2) % projects.length;
  const items = projects.slice(start).concat(projects.slice(0, start));
  if (reverse) items.reverse();

  return <>
    <button onClick={advance}>Switch page</button>
    <button onClick={() => setReverse(!reverse)}>Reverse order</button>
    <button onClick={() => setGames(!games)}>Games only</button>
    <FloatingPage pageKey={step} {...options} background="#101013" onStart={list.cancel}
      getTargets={() => Array.from(root.current.querySelectorAll("article > *"), source => ({
        source, typeText: options.typing, include: true
      }))}>
      <FloatingList ref={root} controls={list} splitChildren {...options} duration={options.duration * (1.11 / 2.684)}>
        {items.filter(p => !games || p.type === "Game").slice(0, 3).map(p =>
          <Item id={p.id} key={p.id}>
            <article><img width="130" src={p.image} alt="" /><strong style={accent}>{p.name}</strong></article>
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
    <FloatingList {...options}>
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
    <FloatingList {...options} splitChildren rootProps={{style}}>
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
    "floating-loader": "FloatingPage, FloatingList, Item, useTransitionControls",
    "project-cards": "FloatingList, Item, TransitionType, TransitionFade",
    "project-layouts": "FloatingList, Item, TransitionImage, TransitionFade",
  };

  const example = `"use client";

import { useState${loader ? ", useRef" : ""} } from "react";
import { ${imports[demo.id]} } from "floating-transitions/react";

const projects = ${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")};
const options = ${JSON.stringify(options, null, 2)};
const accent = { borderBottom: "2px solid ${color}" };

export default function Example() {
  const [step, setStep] = useState(0);
  const advance = () => setStep(step + 1);
${loader ? "  const root = useRef(null);" : ""}
${examples[demo.id]}
}`;

  return navigator.clipboard.writeText(example);
}
