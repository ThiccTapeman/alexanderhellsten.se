const examples = {
  "floating-loader": `
  const selected = projects[step - 1];
  const visible = selected ? [selected] : projects;

  function swap() {
    const index = Math.floor(Math.random() * projects.length);
    setStep(selected ? 0 : index + 1);
  }

  return <>
    <style>{backgrounds}</style>
    <button onClick={swap}>{selected ? "Back to projects" : "Swap page"}</button>
    <FloatingPage pageKey={step} {...options} splitChildren background="#f6f6f4"
      ref={root} getBackground={layer => cardBackground(layer, root.current)}>
      {visible.map((p, index) => {
        const Card = selected ? "article" : "button";
        const props = selected ? {} : { type: "button", onClick: () => setStep(index + 1) };

        return <Item id={p.id} key={p.id}>
          <Card {...props} className="projectCard">
            <img width={selected ? 320 : 120} src={p.image} alt="" />
            <strong style={{width: "fit-content"}}>{p.name}</strong>
            <span style={{whiteSpace: "pre-line"}}>{selected ? p.article : p.description}</span>
          </Card>
        </Item>;
      })}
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
            <article className="projectCard">
              <Text><strong>{p.name}</strong></Text>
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
          <article className="projectCard" style={{display: "flex", flexDirection: grid ? "column" : "row", alignItems: "center"}}>
            <TransitionImage><img src={p.image} alt="" width="120" /></TransitionImage>
            <TransitionFade><strong>{p.name}</strong></TransitionFade>
            <TransitionFade><span>{p.description}</span></TransitionFade>
          </article>
        </Item>
      )}
    </FloatingList>
  </>;`,
};

export function copyExample(demo, projects, options) {
  const data = projects.map(project => ({
    ...project, image: new URL(project.image, "https://alexanderhellsten.se").href,
  }));
  const loader = demo.id === "floating-loader";
  const imports = {
    "floating-loader": "FloatingPage, Item",
    "project-cards": "FloatingList, Item, TransitionType, TransitionFade",
    "project-layouts": "FloatingList, Item, TransitionImage, TransitionFade",
  };

  const example = `"use client";

import { useState${loader ? ", useRef" : ""} } from "react";
import { ${imports[demo.id]} } from "floating-transitions/react";

const projects = ${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")};
const options = ${JSON.stringify(options, null, 2)};
const backgrounds = ".projectCard {display:grid;gap:8px;padding:12px;margin:8px;text-align:left} .projectSurface, [data-ft-root]:not(:has(.pageLoader)) > .projectCard {background:white;border-radius:10px;box-shadow:0 3px #0001} .projectSurface {position:absolute}";

function cardBackground(layer, list = layer.parentElement) {
  const element = document.createElement("div");
  const cards = list.querySelectorAll(":scope > .projectCard");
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
