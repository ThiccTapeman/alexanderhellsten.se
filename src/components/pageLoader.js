// The order also determines where the items end up while floating.
const groups = [
  ["label", ".eyebrow", 250],
  ["title", "h1", 430],
  ["intro", ".hero p", 365],
  ["action", ".actions > *, .btn, .out, .textLink, .filter, .techPicker > button", 120],
  ["image", "img", 240],
  ["heading", "h2, h3", 210],
  ["text", "p, li, figcaption, .entry b, .resume .hero h1 + div, .resume .hero p + div, .projects .hero p + div, .resume .hero .mb-2", 340],
  ["detail", ".caption, .pr, .meta, .tags, .entry .date, .detail, .contents a, dl > div, form label, .brand, small, .resume .cursor-grab", 185],
];
const selector = groups.map(([, items]) => items).join(", ");

function getMain() {
  return Array.from(document.querySelectorAll("main.portfolio")).find((page) => page.getClientRects().length);
}

function getTargets() {
  const main = getMain();
  if (!main) return null;

  const targets = [];
  const footer = document.querySelector("footer.siteFooter");
  const elements = [...main.querySelectorAll(selector)];
  if (footer) elements.push(...footer.querySelectorAll(selector));
  for (const source of elements) {
    if (source.parentElement.closest(selector)) continue;
    const index = groups.findIndex(([, selectors]) => source.matches(selectors));
    const [type, , width] = groups[index];
    const trim = source.matches("h1, h2, h3, .eyebrow");
    const light = type !== "image" && !source.closest(".hero, .dark, footer, .btn");
    targets.push({ source, type, index, width, light, trim });
  }
  return targets;
}

function getBackground(layer) {
  const main = getMain();
  const background = document.createElement("div");
  background.className = "loaderBackground";
  const bounds = main.getBoundingClientRect();
  const top = Math.max(0, bounds.top);
  background.style.top = top + "px";
  background.style.height = Math.min(bounds.bottom, window.innerHeight) - top + "px";
  background.style.opacity = 0;

  for (const section of main.querySelectorAll(".hero, .dark")) {
    const rect = section.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue;
    const band = document.createElement("div");
    const start = Math.max(rect.top, top);
    band.style.top = start - top + "px";
    band.style.height = Math.min(rect.bottom, window.innerHeight) - start + "px";
    background.appendChild(band);
  }
  layer.prepend(background);
  return background;
}

export const pageLoader = {
  getTargets,
  getBackground,
  top: () => document.querySelector(".siteHeader")?.getBoundingClientRect().bottom || 0,
  background: "var(--night)",
};
