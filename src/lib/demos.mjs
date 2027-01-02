import { z } from "zod";

/**
 * @typedef {{key: string, label: string, type: "select"|"range"|"number"|"checkbox"|"color",
 *   min?: number, max?: number, step?: number, choices?: string[]}} Control
 * @typedef {{id: number, name: string, image: string, body: string, description: string}} Project
 * @typedef {Record<string, string|number|boolean>} Settings
 * @typedef {import("floating-transitions/react").TransitionControls} Controls
 * @typedef {{projects: Project[], step: number, options: Settings, controls: Controls,
 *   openProject: (step: number) => void}} PreviewProps
 * @typedef {{id: string, name: string, description: string, action: string,
 *   controls: Control[], defaults: Settings,
 *   load: () => Promise<{default: import("react").ComponentType<PreviewProps>}>}} Demo
 */

export const presets = {
  default: { duration: 2.684, strength: .85 },
  gentle: { duration: 1.9, strength: .55 },
  snappy: { duration: .65, strength: .65 },
  playful: { duration: 1.6, strength: 1.6 },
  minimal: { duration: .35, strength: 0 },
};

/** @type {Control[]} */
const controls = [
  { key: "preset", label: "Preset", type: "select", choices: Object.keys(presets) },
  { key: "duration", label: "Seconds", type: "number", min: .3, max: 6, step: .001 },
  { key: "strength", label: "Float strength", type: "range", min: 0, max: 2, step: .05 },
];

/** @type {Control} */
const typing = { key: "typing", label: "Type and erase text", type: "checkbox" };
const defaults = { preset: "default", ...presets.default };

/** @type {Demo[]} */
export const demos = [
  {
    id: "floating-loader",
    name: "The page loader",
    description: "Pick a project or let me choose one for you. I use the same transition when you switch pages on this site.",
    action: "Swap page",
    controls: [...controls, typing, { key: "imageDelay", label: "Image delay", type: "range", min: .05, max: .6, step: .01 }],
    defaults: { ...defaults, typing: true, imageDelay: .34 },
    load: () => import("../components/demos/LoaderDemo.js"),
  },
  {
    id: "project-cards",
    name: "Typing and erasing",
    description: "Keep an eye on the last card. Its text disappears as the next project slides in from the top.",
    action: "Next project",
    controls: [...controls, typing],
    defaults: { ...defaults, duration: 1.6, typing: true },
    load: () => import("../components/demos/CardDemo.js"),
  },
  {
    id: "project-layouts",
    name: "Same projects, different layouts",
    description: "Switch between the list and the grid. Each image and description follows its project.",
    action: "Switch layout",
    controls,
    defaults: { ...defaults, duration: 1.11 },
    load: () => import("../components/demos/LayoutDemo.js"),
  },
];

export function findDemo(id) {
  return demos.find(demo => demo.id === id);
}

function controlSchema(control) {
  if (control.type === "checkbox") return z.boolean();
  if (control.type === "color") return z.string().regex(/^#[0-9a-f]{6}$/i);
  if (control.type === "select") return z.enum(control.choices);

  return z.number().min(control.min).max(control.max);
}

export const demoOverrides = new Map(demos.map(demo => {
  // Older sections can still have a saved accent colour.
  const fields = { accent: z.string().regex(/^#[0-9a-f]{6}$/i).optional() };
  for (const control of demo.controls) {
    fields[control.key] = controlSchema(control).optional();
  }

  return [demo.id, z.object(fields).strict().transform(values => {
    delete values.accent;
    return values;
  })];
}));

export function demoContent(section) {
  if (section.type !== "demo") return section;

  const demo = findDemo(section.demoId);
  return {
    ...section,
    title: section.title || demo?.name || "Interactive demo",
    body: section.body || demo?.description,
  };
}

export function demoProjects(projects) {
  const names = ["Backpack Keybinds", "Mea Culpa", "Twilight Veil", "Lego Game"];

  return names.flatMap(name => {
    const project = projects.find(item => item.showInProjects && item.projectName === name);
    if (!project) return [];

    const { id, projectImage, projectDescription } = project;
    const description = projectDescription.split(/(?<=\.)\s/)[0];

    const body = projectDescription.slice(description.length).trim();

    return [{ id, name, description, body, image: projectImage }];
  });
}
