"use client";

import { useRef } from "react";
import { FloatingList, FloatingPage, Item } from "floating-transitions/react";

const listRatio = 1.11 / 2.684;

export default function LoaderDemo({ projects, step, controls, options, page, reverse, games }) {
  const stage = useRef(null);

  const start = (step * 2) % projects.length;
  const ordered = projects.slice(start).concat(projects.slice(0, start));
  const filtered = games ? ordered.filter(project => project.type === "Game") : ordered;
  if (reverse) filtered.reverse();

  // FloatingPage normally covers the window. Keep its layer inside the preview.
  function background(layer) {
    if (layer.parentElement !== stage.current) {
      layer.style.position = "absolute";
      stage.current.appendChild(layer);
    }

    return null;
  }

  function targets() {
    const parts = stage.current.querySelectorAll(".demoRow > *");
    return Array.from(parts, (source, index) => ({
      source, index, include: true, typeText: options.typing,
      type: source.matches("img") ? "image" : "title",
    }));
  }

  return (
    <div className="demoStage" ref={stage}>
      <FloatingPage {...options} pageKey={step} controls={page} background="#f6f6f4"
        getBackground={background} getTargets={targets} onStart={controls.cancel}>
        <FloatingList {...options} controls={controls} onStart={page.cancel} duration={options.duration * listRatio} splitChildren>
          {filtered.slice(0, 3).map(project => (
            <Item key={project.id} id={project.id}>
              <div className="demoRow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.image} alt="" />
                <strong>{project.name}</strong>
              </div>
            </Item>
          ))}
        </FloatingList>
      </FloatingPage>
    </div>
  );
}
