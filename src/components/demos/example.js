const examples = {
  "floating-loader": `
  const selected = projects[step - 1];
  const visible = selected ? [selected] : projects;

  function swap() {
    const index = Math.floor(Math.random() * projects.length);
    setStep(selected ? 0 : index + 1);
  }

  return <>
    <style>{styles}</style>
    <button onClick={swap}>{selected ? "Back to projects" : "Swap page"}</button>
    <FloatingPage pageKey={step} {...options} splitChildren background="#f6f6f4">
      {visible.map((p, index) => {
        const Card = selected ? "article" : "button";
        const props = selected ? {} : { type: "button", onClick: () => setStep(index + 1) };

        return <Item id={p.id} key={p.id}>
          <Card {...props} className="projectCard">
            <img width={selected ? 320 : 120} src={p.image} alt="" />
            <strong>{p.name}</strong>
            <span>{p.description}</span>
            {selected && p.body && <span>{p.body}</span>}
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
    <style>{styles}</style>
    <button onClick={advance}>Next project</button>
    <FloatingList {...options}>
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
    <style>{styles}</style>
    <button onClick={advance}>Switch layout</button>
    <FloatingList {...options} splitChildren rootProps={{style}}>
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
  const imports = {
    "floating-loader": "FloatingPage, Item",
    "project-cards": "FloatingList, Item, TransitionType, TransitionFade",
    "project-layouts": "FloatingList, Item, TransitionImage, TransitionFade",
  };

  const example = `"use client";

import { useState } from "react";
import { ${imports[demo.id]} } from "floating-transitions/react";

const projects = ${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")};
const options = ${JSON.stringify(options, null, 2)};
const styles = ".projectCard {display:grid;gap:8px;padding:12px;margin:8px;text-align:left;background:transparent;border:0;color:inherit}";

export default function Example() {
  const [step, setStep] = useState(0);
  const advance = () => setStep(step + 1);
${examples[demo.id]}
}`;

  return navigator.clipboard.writeText(example);
}
