"use client";

import { useRef, useState } from "react";
import { FloatingList, FloatingPage, Item, useTransitionControls } from "floating-transitions/react";

const listRatio = 1.11 / 2.684;

export default function LoaderDemo({ projects, step, options }) {
  const stage = useRef(null);
  const page = useTransitionControls(true);
  const list = useTransitionControls(true);
  const [reverse, setReverse] = useState(false);
  const [games, setGames] = useState(false);

  const start = (step * 2) % projects.length;
  const ordered = projects.slice(start).concat(projects.slice(0, start));
  const filtered = games ? ordered.filter(project => project.type === "Game") : ordered;
  if (reverse) filtered.reverse();

  function sort() {
    page.cancel();
    setReverse(!reverse);
  }

  function filter() {
    page.cancel();
    setGames(!games);
  }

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

  return <>
    <div className="demoActions">
      <button type="button" onClick={sort}>Reverse order</button>
      <button type="button" aria-pressed={games} onClick={filter}>Games only</button>
    </div>
    <div className="demoStage" ref={stage}>
      <FloatingPage {...options} pageKey={step} controls={page} background="#101013"
        getBackground={background} getTargets={targets} onStart={list.cancel}>
        <FloatingList {...options} controls={list} duration={options.duration * listRatio} splitChildren>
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
  </>;
}
