// Keep the original line breaks while removing and typing the text.
function getLetters(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.data.trim() && !node.parentElement.closest("svg, textarea, .sr-only")) nodes.push(node);
  }

  if (!nodes.length) return null;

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

// Copy the parent classes for styles inherited from the original layout.
// Only the visible element itself needs a position and size.
function copyElement(source, layer, bounds, container) {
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
  for (let parent = source.parentElement; parent && parent !== document.body && parent !== container; parent = parent.parentElement) {
    const container = document.createElement("div");
    container.className = parent.className;
    container.style.display = "contents";
    container.appendChild(copy);
    copy = container;
  }
  layer.appendChild(copy);
  return element;
}

function getBounds(source, trim) {
  const bounds = source.getBoundingClientRect();
  // Block headings can be a lot wider than their text.
  if (trim && bounds.width) {
    const range = document.createRange();
    range.selectNodeContents(source);
    const text = range.getBoundingClientRect();
    const period = parseFloat(getComputedStyle(source).fontSize) * .32;
    bounds.width = Math.min(bounds.width, Math.ceil(text.right - bounds.left + period));
  }
  return bounds;
}

function getChildren(container) {
  return Array.from(container.children, (source) => ({ source }));
}

/** Get a copy of what's on screen without changing anything on the page. */
export function getPage(loader) {
  const { layer, container, options, top, width, height } = loader;
  const getTargets = options.getTargets || getChildren;
  const targets = getTargets(container || document.body);
  if (!targets) return null;

  const items = [];
  const background = options.getBackground?.(layer);
  const area = layer.getBoundingClientRect();
  const copies = document.createDocumentFragment();
  for (const target of targets) {
    const { source, trim, light, key, index = 0 } = target;
    if (layer.contains(source) || source.closest(".pageLoader")) continue;

    const bounds = getBounds(source, trim);
    if (!bounds.width || !bounds.height) continue;
    if (!target.include) {
      if (bounds.bottom <= Math.max(0, area.top + top)) continue;
      if (bounds.top >= Math.min(window.innerHeight, area.bottom)) continue;
      if (bounds.right <= Math.max(0, area.left) || bounds.left >= Math.min(window.innerWidth, area.right)) continue;
    }

    bounds.x -= area.left;
    bounds.y -= area.top;
    const element = copyElement(source, copies, bounds, container);
    const type = target.type || (source.matches("img") ? "image" : "text");
    const image = type === "image";
    const maxHeight = image ? 135 : 95;
    const maxWidth = Math.min(target.width || 340, width * (image ? .39 : .78));
    const scale = container ? 1 : Math.min(.85, maxWidth / bounds.width, maxHeight / bounds.height);

    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    items.push({
      type, index, element, light, image, scale, frame: {}, group: target.group ?? 0,
      source, trim, key, x, y, originX: x, originY: y,
      cropTop: Math.max(0, top - bounds.top),
      cropBottom: Math.max(0, bounds.bottom - height),
      width: bounds.width * scale,
      height: bounds.height * scale,
      write: image || target.typeText === false ? null : getLetters(element),
    });
  }
  layer.appendChild(copies);
  return { background, items };
}

// The copies stay on the overlay. Their destinations can still move underneath.
export function measurePage(page, area, top) {
  page.background?.update();
  for (const item of page.items) {
    if (!item.source.isConnected) continue;
    const bounds = getBounds(item.source, item.trim);
    if (!bounds.width || !bounds.height) continue;
    const left = bounds.left - area.left;
    const localTop = bounds.top - area.top;
    if (bounds.width * item.scale !== item.width || bounds.height * item.scale !== item.height) {
      item.originX += (bounds.width - item.width / item.scale) / 2;
      item.originY += (bounds.height - item.height / item.scale) / 2;
      item.element.style.width = bounds.width + "px";
      item.element.style.height = bounds.height + "px";
      item.width = bounds.width * item.scale;
      item.height = bounds.height * item.scale;
    }

    item.x = left + bounds.width / 2;
    item.y = localTop + bounds.height / 2;
    item.cropTop = Math.max(0, top - localTop);
    item.cropBottom = Math.max(0, localTop + bounds.height - area.height);
  }
}
