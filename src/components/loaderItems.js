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

// Keep the original line breaks while removing and typing the text.
function getLetters(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.data.trim() && !node.parentElement.closest("svg, textarea, .sr-only")) nodes.push(node);
  }

  let length = 0;
  const parts = [];
  for (const node of nodes) {
    // Keep both halves in the same flex item so the gap doesn't change.
    const span = document.createElement("span");
    span.className = "loaderLetters";
    node.before(span);
    const suffix = document.createElement("span");
    suffix.className = "loaderSuffix";
    span.append(node, suffix);

    const letters = Array.from(node.data);
    parts.push({ node, suffix, letters, start: length });
    length += letters.length;
  }

  let previous = length;
  return (progress) => {
    const count = Math.floor(length * progress);
    if (previous === count) return;

    element.classList.toggle("typing", count < length);
    for (const part of parts) {
      if (Math.max(previous, count) < part.start) continue;
      if (Math.min(previous, count) > part.start + part.letters.length) continue;

      const cut = Math.max(0, count - part.start);
      part.node.data = part.letters.slice(0, cut).join("");
      part.suffix.textContent = part.letters.slice(cut).join("");
    }
    previous = count;
  };
}

// Copy the parent classes for selectors like .project h3 and .hero p.
// Only the visible element itself needs a position and size.
function copyElement(source, layer, bounds) {
  const element = source.cloneNode(true);
  for (const child of [element, ...element.querySelectorAll("[id], input, textarea")]) {
    child.removeAttribute("id");
    if (child.matches("input, textarea")) {
      child.removeAttribute("name");
      child.value = "";
      child.defaultValue = "";
      child.disabled = true;
    }
  }

  element.inert = true;
  element.dataset.floating = "";
  Object.assign(element.style, {
    left: bounds.left + "px", top: bounds.top + "px",
    width: bounds.width + "px", height: bounds.height + "px",
    opacity: 0,
  });

  let copy = element;
  for (let parent = source.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const container = document.createElement("div");
    container.className = parent.className;
    container.style.display = "contents";
    container.appendChild(copy);
    copy = container;
  }
  layer.appendChild(copy);
  return element;
}

function getBounds(source) {
  const bounds = source.getBoundingClientRect();
  // Block headings can be a lot wider than their text.
  if (source.matches("h1, h2, h3, .eyebrow") && bounds.width) {
    const range = document.createRange();
    range.selectNodeContents(source);
    const text = range.getBoundingClientRect();
    const period = parseFloat(getComputedStyle(source).fontSize) * .32;
    bounds.width = Math.min(bounds.width, Math.ceil(text.right - bounds.left + period));
  }
  return bounds;
}

function getBackground(main, layer) {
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

/** Get a copy of what's on screen without changing anything on the page. */
export function getPage(layer, top) {
  const main = Array.from(document.querySelectorAll("main.portfolio")).find((page) => page.getClientRects().length);
  if (!main) return null;

  const items = [];
  const background = getBackground(main, layer);
  const footer = document.querySelector("footer.siteFooter");
  const elements = [...main.querySelectorAll(selector)];
  if (footer) elements.push(...footer.querySelectorAll(selector));
  for (const source of elements) {
    if (source.parentElement.closest(selector)) continue;
    const bounds = getBounds(source);
    if (!bounds.width || !bounds.height || bounds.bottom <= top || bounds.top >= window.innerHeight) continue;
    if (bounds.right <= 0 || bounds.left >= window.innerWidth) continue;

    const index = groups.findIndex(([, selectors]) => source.matches(selectors));
    const [type, , width] = groups[index];
    const element = copyElement(source, layer, bounds);
    const image = type === "image";
    const light = !image && !source.closest(".hero, .dark, footer, .btn");
    const maxHeight = image ? 135 : 95;
    const maxWidth = Math.min(width, window.innerWidth * (image ? .39 : .78));
    const scale = Math.min(.85, maxWidth / bounds.width, maxHeight / bounds.height);

    items.push({
      type, index, element, light, image, scale,
      x: bounds.left + bounds.width / 2,
      y: bounds.top + bounds.height / 2,
      cropTop: Math.max(0, top - bounds.top),
      cropBottom: Math.max(0, bounds.bottom - window.innerHeight),
      width: bounds.width * scale,
      height: bounds.height * scale,
      write: image ? null : getLetters(element),
    });
  }
  return { background, items };
}
