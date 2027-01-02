"use client";

import { useRef } from "react";
import { FloatingPage, Item } from "floating-transitions/react";
import { cardBackground } from "./cardBackground";

export default function LoaderDemo({ projects, step, openProject, controls, options }) {
  const stage = useRef(null);
  const selected = projects[step - 1];
  const visible = selected ? [selected] : projects;

  // Keep the page transition inside the demo.
  function background(layer) {
    if (layer.parentElement !== stage.current) {
      layer.style.position = "absolute";
      stage.current.appendChild(layer);
    }

    return cardBackground(layer);
  }

  return (
    <div className="demoStage" ref={stage} aria-live="polite">
      <FloatingPage {...options} controls={controls} pageKey={step} splitChildren
        getBackground={background} background="#f6f6f4">
        {visible.map((project, index) => {
          const Card = selected ? "div" : "button";
          const props = selected ? {} : { type: "button", onClick: () => openProject(index + 1) };

          return (
            <Item key={project.id} id={project.id}>
              <Card {...props} className={selected ? "demoArticle" : "demoRow"}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.image} alt="" />
                <strong>{project.name}</strong>
                <span className="demoDescription">{project.description}</span>
                {selected && project.body && <span className="demoBody">{project.body}</span>}
              </Card>
            </Item>
          );
        })}
      </FloatingPage>
    </div>
  );
}
