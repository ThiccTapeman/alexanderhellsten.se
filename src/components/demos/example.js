const examples = {
  "floating-loader": `
  const list = useTransitionControls(true);
  const page = useTransitionControls(true);
  const [reverse, setReverse] = useState(false);
  const [games, setGames] = useState(false);
  const start = (step * 2) % projects.length;
  const items = projects.slice(start).concat(projects.slice(0, start));
  if (reverse) items.reverse();

  function switchPage() {
    list.cancel();
    page.owner.run.matchByKey = true;
  }

  return <>
    <style>{backgrounds}</style>
    <button onClick={advance}>Switch page</button>
    <button onClick={() => setReverse(!reverse)}>Reverse order</button>
    <button onClick={() => setGames(!games)}>Games only</button>
    <FloatingPage pageKey={step + ":" + games} {...options} controls={page} background="#f6f6f4" onStart={switchPage}
      getBackground={layer => cardBackground(layer, root.current)}
      getTargets={() => Array.from(root.current.querySelectorAll("article > *"), source => ({
        source, typeText: options.typing, include: true,
        key: source.parentElement.dataset.project + ":" + source.tagName
      }))}>
      <FloatingList ref={root} controls={list} onStart={page.cancel} getBackground={cardBackground} splitChildren {...options} duration={options.duration * (1.11 / 2.684)}>
        {items.filter(p => !games || p.type === "Game").slice(0, 3).map(p =>
          <Item id={p.id} key={p.id} enter={{slide:"top",distance:300}}>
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
    <style>{backgrounds}</style>
    <button onClick={advance}>Next project</button>
    <FloatingList {...options} getBackground={cardBackground}>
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
    <style>{backgrounds}</style>
    <button onClick={advance}>Switch layout</button>
    <FloatingList {...options} getBackground={cardBackground} splitChildren rootProps={{style}}>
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
const backgrounds = ".projectSurface, [data-ft-root=list]:not(:has(.pageLoader)) > article {background:white;border-radius:10px;box-shadow:0 3px #0001} .projectSurface {position:absolute}";
const accent = { borderBottom: "2px solid ${color}" };

function cardBackground(layer, list = layer.parentElement) {
  const element = document.createElement("div");
  const cards = list.querySelectorAll(":scope > article");
  const panels = Array.from(cards, () => {
    const panel = document.createElement("div");
    panel.className = "projectSurface";
    element.appendChild(panel);
    return panel;
  });

  function update() {
    const area = layer.getBoundingClientRect();
    cards.forEach((card, i) => {
      const bounds = card.getBoundingClientRect();
      const style = panels[i].style;
      style.left = bounds.left - area.left + "px";
      style.top = bounds.top - area.top + "px";
      style.width = bounds.width + "px";
      style.height = bounds.height + "px";
    });
  }

  update();
  layer.prepend(element);
  return { element, update };
}

export default function Example() {
  const [step, setStep] = useState(0);
  const advance = () => setStep(step + 1);
${loader ? "  const root = useRef(null);" : ""}
${examples[demo.id]}
}`;

  return navigator.clipboard.writeText(example);
}
