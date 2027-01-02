// The order also determines where the items end up while floating.
const groups = [
  ["card", ".demoCard", 340],
  ["control", ".interactiveDemo :is(button:not(.demoRow), label, summary)", 150],
  ["caption", ".demoBar b, .demoRow strong, .demoTile strong, .demoArticle strong, .demoDescription, .demoBody", 175],
  ["label", ".eyebrow", 250],
  ["title", "h1", 430],
  ["intro", ".hero p", 365],
  ["action", ".actions > *, .btn, .out, .textLink, .filter, .techPicker > button", 120],
  ["image", ".cover, img", 240],
  ["heading", "h2, h3", 210],
  ["text", "p, li, figcaption, .entry b, .resume .hero h1 + div, .resume .hero p + div, .projects .hero p + div, .resume .hero .mb-2", 340],
  ["detail", ".caption, .pr, .meta, .tags, .entry .date, .detail, .contents a, dl > div, form label, .brand, small, .resume .cursor-grab", 185],
];
const selector = groups.map(([, items]) => items).join(", ");

function getMain() {
  return Array.from(document.querySelectorAll("main.portfolio")).find((page) => page.getClientRects().length);
}

const pageIds = new WeakMap();
let nextPageId = 0;

// Reuse the positions of moving demo parts when the page takes over.
export function capturePage(controls) {
  const positions = new Map();
  for (const demo of getMain()?.querySelectorAll(".interactiveDemo") || []) {
    demo.dispatchEvent(new CustomEvent("capture-demo", { detail: positions }));
  }

  const run = controls.owner?.capture();
  if (!positions.size || !run?.current) return run;

  const starts = new Map();
  for (const item of run.current.items) {
    const position = positions.get(item.source);
    if (position) starts.set(item.key, position);
  }

  run.redirect(starts);
  return run;
}

function getTargets() {
  const main = getMain();
  if (!main) return null;

  // Only resume a position when the same page is still on screen.
  if (!pageIds.has(main)) pageIds.set(main, nextPageId++);
  const pageId = pageIds.get(main);

  const targets = [];
  const footer = document.querySelector("footer.siteFooter");
  const elements = [...main.querySelectorAll(selector)];
  if (footer) elements.push(...footer.querySelectorAll(selector));
  for (const source of elements) {
    if (source.parentElement.closest(selector)) continue;
    const index = groups.findIndex(([, selectors]) => source.matches(selectors));
    const [type, , width] = groups[index];
    const trim = source.matches("h1, h2, h3, .eyebrow");
    const demo = source.closest(".interactiveDemo");
    const light = type !== "image" && !source.closest(".hero, .dark, footer, .btn");
    const invert = demo ? type === "caption" || source.matches("summary, label") : light;
    const key = pageId + ":" + targets.length;

    targets.push({ source, key, type, index, width, light: invert, trim, typeText: demo ? type === "caption" : undefined });
  }
  return targets;
}

function getBackground(layer) {
  const main = getMain();
  const background = document.createElement("div");
  background.className = "loaderBackground";
  background.style.opacity = 0;
  const bands = [];
  for (const section of main.querySelectorAll(".hero, .dark")) {
    const band = document.createElement("div");
    background.appendChild(band);
    bands.push({ section, band });
  }

  function update() {
    if (!main.isConnected) return;
    const bounds = main.getBoundingClientRect();
    background.style.top = bounds.top + "px";
    background.style.height = bounds.height + "px";

    for (const { section, band } of bands) {
      const rect = section.getBoundingClientRect();
      band.style.top = rect.top - bounds.top + "px";
      band.style.height = rect.height + "px";
    }
  }

  update();
  layer.prepend(background);
  return { element: background, update };
}

export const pageLoader = {
  strength: .85,
  getFollowers: () => document.querySelectorAll(".siteHeader :is(.brand > span, nav > a > span, .menu > span)"),
  getTargets,
  getBackground,
  top: () => document.querySelector(".siteHeader")?.getBoundingClientRect().bottom || 0,
  background: "var(--night)",
};
