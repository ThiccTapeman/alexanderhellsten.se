"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useMotion } from "../Motion";
import { demos, demoOverrides, findDemo, presets } from "@/lib/demos.mjs";
import { copyExample } from "./example";
import "./demo.css";

const previews = new Map(demos.map(demo => [demo.id, lazy(demo.load)]));

function Control({ control, value, change }) {
  const { type, label, min, max, step, choices } = control;

  const [draft, setDraft] = useState(null);

  function update(event) {
    const input = event.target;
    if (type === "checkbox") return change(input.checked);
    if (type === "select" || type === "color") return change(input.value);

    if (type === "number") setDraft(input.value);

    if (input.validity.valid && Number.isFinite(input.valueAsNumber)) {
      change(input.valueAsNumber);
    }
  }

  return (
    <label>
      <span>{label}{type === "range" && " · " + value}</span>
      {type === "select" ? (
        <select value={value} onChange={update}>
          {choices.map(choice => <option key={choice}>{choice}</option>)}
        </select>
      ) : type === "checkbox" ? (
        <input type={type} checked={value} onChange={update} />
      ) : (
        <input type={type} min={min} max={max} step={step} value={draft ?? value}
          onBlur={() => setDraft(null)} onChange={update} />
      )}
    </label>
  );
}

export default function Demo({ section, projects, onChange }) {
  const demo = findDemo(section.demoId);
  if (!demo) return <p role="status">This demo is unavailable.</p>;
  if (projects.length < 4) return <p role="status">This demo needs four projects.</p>;

  const result = demoOverrides.get(demo.id).safeParse(section.overrides);
  const overrides = result.success ? result.data : {};

  return (
    <Playground key={demo.id} demo={demo} Preview={previews.get(demo.id)}
      projects={projects} overrides={overrides} onChange={onChange} />
  );
}

function Playground({ Preview, demo, projects, overrides, onChange }) {
  const motion = useMotion();
  const frame = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [changes, setChanges] = useState({});
  const [step, setStep] = useState(0);
  const [reset, setReset] = useState(0);
  const [message, setMessage] = useState("");

  const { accent, ...options } = { ...demo.defaults, ...overrides, ...changes };

  useEffect(() => {
    function update() {
      setExpanded(document.fullscreenElement === frame.current);
    }

    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  async function fullscreen() {
    try {
      if (expanded) await document.exitFullscreen();
      else await frame.current.requestFullscreen();
    } catch {
      setMessage("Fullscreen isn’t available here.");
    }
  }

  function change(key, value) {
    const next = { ...overrides, ...changes, [key]: value };
    if (key === "preset") Object.assign(next, presets[value]);
    setMessage("");

    if (onChange) onChange(next);
    else setChanges(next);
  }

  function restore() {
    setChanges({});
    onChange?.({});
    setStep(0);
    setReset(reset + 1);
    setMessage("");
  }

  function replay() {
    const end = step || 1;

    // Mount the starting layout before triggering a single forward transition.
    flushSync(() => {
      setReset(reset + 1);
      setStep(end - 1);
    });

    setStep(end);
  }

  async function copy() {
    try {
      await copyExample(demo, projects, options, accent);
      setMessage("JSX copied");
    } catch {
      setMessage("Couldn’t copy the example.");
    }
  }

  return (
    <div ref={frame} className="interactiveDemo" style={{ "--accent": accent }}>
      <div className="demoPanel">
        <div className="demoActions">
          <b>Preview</b>
          <button type="button" onClick={fullscreen}>{expanded ? "Exit fullscreen" : "Fullscreen"}</button>
        </div>
        <Suspense fallback={<span>Loading preview…</span>}>
          <Preview key={reset + "-" + motion?.reduced} projects={projects} step={step}
            options={{ ...options, enabled: motion ? !motion.reduced : undefined }} />
        </Suspense>
        <div className="demoActions">
          <button type="button" className="demoPlay" onClick={() => setStep(step + 1)}>{demo.action}</button>
          <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={!step}>Previous</button>
        </div>
      </div>
      <div className="demoPanel">
        <b>Controls</b>
        {demo.controls.map(control => (
          <Control key={control.key} control={control} value={control.key === "accent" ? accent : options[control.key]}
            change={value => change(control.key, value)} />
        ))}
        <div className="demoActions">
          <button type="button" onClick={restore}>Reset</button>
          <button type="button" onClick={replay}>Replay</button>
          <button type="button" onClick={copy}>Copy JSX</button>
        </div>
        <span role="status">{message}</span>
      </div>
    </div>
  );
}
