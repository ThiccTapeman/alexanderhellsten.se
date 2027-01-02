"use client";

import { useRef } from "react";
import { FloatingList, FloatingPage, Item } from "floating-transitions/react";
import { cardBackground } from "./cardBackground";

const enter = { slide: "top", distance: 300 };
const listRatio = 1.11 / 2.684;

// Custom targets in v2 otherwise pair unrelated images by their type.
function matchProjects(run) {
  run.matchByKey = true;
}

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

    return cardBackground(layer);
  }

  function targets() {
    const rows = stage.current.querySelectorAll("[data-project]");
    const parts = [];

    for (const row of rows) {
      if (row.closest(".pageLoader")) continue;

      for (const source of row.children) {
        const type = source.matches("img") ? "image" : "title";
        const key = row.dataset.project + ":" + type;

        parts.push({ source, type, key, index: parts.length, include: true, typeText: options.typing });
      }
    }

    return parts;
  }

  function switchPage() {
    controls.cancel();
    matchProjects(page.owner.run);
  }

  return (
    <div className="demoStage" ref={stage}>
      <FloatingPage {...options} pageKey={step + ":" + games} controls={page} background="#f6f6f4"
        getBackground={background} getTargets={targets} onStart={switchPage}>
        <FloatingList {...options} controls={controls} onStart={page.cancel} getBackground={cardBackground}
          duration={options.duration * listRatio} splitChildren>
          {filtered.slice(0, 3).map(project => (
            <Item key={project.id} id={project.id} enter={enter}>
              <div className="demoRow" data-project={project.id}>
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
