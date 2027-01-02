"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Maximize, Minimize, RotateCcw, ArrowRight } from "lucide-react";
import { useTransitionControls } from "floating-transitions/react";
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

function Slider({ label, value, min, max, change }) {
  const percent = (value - min) / (max - min) * 100;
  const display = Number(value.toFixed(2)) + "×";

  return (
    <label className="demoSlider">
      <span>{label}</span><span>{display}</span>
      <input type="range" min={min} max={max} step="any" value={value}
        aria-label={label} aria-valuetext={display} style={{ "--fill": percent + "%" }}
        onChange={event => change(event.target.valueAsNumber)} />
    </label>
  );
}

function Playground({ Preview, demo, projects, overrides, onChange }) {
  const motion = useMotion();
  const controls = useTransitionControls(true);
  const page = useTransitionControls(true);
  const [games, setGames] = useState(false);
  const [reverse, setReverse] = useState(false);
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

    const element = frame.current;
    function finish(event) {
      for (const boundary of [controls, page]) {
        if (boundary.state === "idle") continue;

        // The pinned v2 boundary keeps the moving copies separate from
        // their real elements. Capture their centers before removing them.
        for (const { from, to } of boundary.owner.run.items) {
          if (!to) continue;

          const visible = !from || to.frame.opacity > .5 ? to : from;
          const bounds = visible.element.getBoundingClientRect();
          const x = bounds.left + bounds.width / 2;
          const y = bounds.top + bounds.height / 2;

          event.detail.set(to.source, { x, y });
        }

        boundary.skip();
      }
    }

    element.addEventListener("capture-demo", finish);
    document.addEventListener("fullscreenchange", update);
    return () => {
      element.removeEventListener("capture-demo", finish);
      document.removeEventListener("fullscreenchange", update);
    };
  }, [controls, page]);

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
    setGames(false);
    setReverse(false);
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

  const Fullscreen = expanded ? Minimize : Maximize;
  const speed = demo.defaults.duration / options.duration;
  const advanced = demo.controls.filter(control => control.key !== "strength");

  function changeSpeed(value) {
    const duration = demo.defaults.duration / value;
    change("duration", Math.round(duration * 1000) / 1000);
  }

  return (
    <div ref={frame} className="interactiveDemo" style={{ "--accent": accent }}>
      <div className="demoBar">
        <b>{demo.name}</b>
        <button type="button" onClick={restore}><RotateCcw size={15} />Reset</button>
        <button type="button" onClick={fullscreen} aria-label={expanded ? "Exit fullscreen" : "Fullscreen"}>
          <Fullscreen size={17} />
        </button>
      </div>
      <div className="demoCanvas">
        <Suspense fallback={<span>Loading preview…</span>}>
          <Preview key={reset + "-" + motion?.reduced} projects={projects} step={step}
            reverse={reverse} games={games} page={page} controls={controls}
            options={{ ...options, enabled: motion ? !motion.reduced : undefined }} />
        </Suspense>
      </div>
      <div className="demoFooter">
        <div className="demoSliders">
          <Slider label="Strength" min={0} max={2} value={options.strength}
            change={value => change("strength", Number(value.toFixed(2)))} />
          <Slider label="Speed" min={Math.min(.5, speed)} max={Math.max(2, speed)}
            value={speed} change={changeSpeed} />
        </div>
        <button type="button" className="demoPlay" onClick={() => setStep(step + 1)}>
          <ArrowRight size={17} />{demo.action}
        </button>
        <details>
          <summary>More options</summary>
          <div className="demoSettings">
            {advanced.map(control => (
              <Control key={control.key} control={control} value={control.key === "accent" ? accent : options[control.key]}
                change={value => change(control.key, value)} />
            ))}
          </div>
          <div className="demoActions">
            {demo.id === "floating-loader" && <>
              <button type="button" onClick={() => setReverse(!reverse)}>Reverse order</button>
              <button type="button" aria-pressed={games} onClick={() => setGames(!games)}>Games only</button>
            </>}
            <button type="button" onClick={() => setStep(step - 1)} disabled={!step}>Previous</button>
            <button type="button" onClick={replay}>Replay</button>
            <button type="button" onClick={copy}>Copy JSX</button>
          </div>
        </details>
        <span role="status">{message}</span>
      </div>
    </div>
  );
}
