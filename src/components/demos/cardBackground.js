// Give the package the card shapes before and after the layout changes.
// It fades the two layers while the images and text move independently.
export function cardBackground(layer) {
  const element = document.createElement("div");
  const cards = layer.parentElement.querySelectorAll('[data-ft-root="list"] > [data-ft]');
  const panels = [];

  for (const card of cards) {
    const panel = document.createElement("div");
    panel.className = "demoSurface";
    element.appendChild(panel);
    panels.push({ card, panel });
  }

  function update() {
    const area = layer.getBoundingClientRect();

    for (const { card, panel } of panels) {
      const bounds = card.getBoundingClientRect();
      panel.style.left = bounds.left - area.left + "px";
      panel.style.top = bounds.top - area.top + "px";
      panel.style.width = bounds.width + "px";
      panel.style.height = bounds.height + "px";
    }
  }

  update();
  layer.prepend(element);
  return { element, update };
}
