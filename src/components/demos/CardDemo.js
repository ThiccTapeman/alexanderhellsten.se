"use client";

import { FloatingList, Item, TransitionFade, TransitionType } from "floating-transitions/react";
import { floatProjects } from "./floatProjects";

const enter = { slide: "top", distance: 120 };
const exit = { slide: "bottom", distance: 120 };

export default function CardDemo({ projects, step, controls, options }) {
  const offset = step % projects.length;
  const start = (projects.length - offset) % projects.length;
  const cards = projects.slice(start).concat(projects.slice(0, start));

  return (
    <FloatingList {...options} controls={controls} onStart={() => floatProjects(controls.owner.run)}
      rootProps={{ className: "demoStack", "aria-live": "polite" }}>
      {cards.slice(0, 3).map(project => {
        const title = <strong>{project.name}</strong>;
        const description = <span>{project.description}</span>;

        return (
          <Item key={project.id} id={project.id} enter={enter} exit={exit}>
            <TransitionFade from={.6}>
              <div className="demoCard">
                {options.typing ? <TransitionType eraseOnExit>{title}</TransitionType> : title}
                {options.typing ? <TransitionType eraseOnExit>{description}</TransitionType> : description}
              </div>
            </TransitionFade>
          </Item>
        );
      })}
    </FloatingList>
  );
}
