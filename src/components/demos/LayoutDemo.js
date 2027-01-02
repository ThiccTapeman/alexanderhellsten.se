"use client";

import { FloatingList, Item, TransitionImage, TransitionFade } from "floating-transitions/react";
import { cardBackground } from "./cardBackground";

export default function LayoutDemo({ projects, step, controls, options }) {
  const grid = step % 2 === 1;

  return (
    <FloatingList {...options} controls={controls} getBackground={cardBackground}
      splitChildren rootProps={{ className: "demoLayout" }}>
      {projects.map(project => (
        <Item key={project.id} id={project.id}>
          <div className={grid ? "demoTile" : "demoRow"}>
            <TransitionImage>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.image} alt="" />
            </TransitionImage>
            <TransitionFade><strong>{project.name}</strong></TransitionFade>
            <TransitionFade><span className="demoDescription">{project.description}</span></TransitionFade>
          </div>
        </Item>
      ))}
    </FloatingList>
  );
}
