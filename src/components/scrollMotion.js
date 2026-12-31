// Follow the browser's scroll without changing where it takes you.
export function followScroll(update) {
  let lastY = window.scrollY;
  let previous = 0;
  let velocity = 0;
  let frame;

  function step(now) {
    const seconds = Math.max(.008, Math.min(.05, (now - previous) / 1000));
    const distance = window.scrollY - lastY;
    lastY = window.scrollY;
    previous = now;

    const speed = distance / seconds;
    velocity += (speed - velocity) * (1 - Math.exp(-seconds * 12));
    if (Math.abs(velocity) < 1) velocity = 0;
    update(velocity, seconds);
    frame = velocity ? requestAnimationFrame(step) : null;
  }

  function scroll() {
    if (frame) return;
    previous = performance.now() - 16;
    frame = requestAnimationFrame(step);
  }

  window.addEventListener("scroll", scroll);
  return () => {
    window.removeEventListener("scroll", scroll);
    cancelAnimationFrame(frame);
  };
}

export function moveImages(main) {
  let pointer;
  let frame;

  function update() {
    frame = null;
    const height = window.innerHeight;
    for (const cover of main.querySelectorAll(".cover:not([data-floating])")) {
      const bounds = cover.getBoundingClientRect();
      if (!bounds.width || !bounds.height || bounds.bottom < 0 || bounds.top > height) continue;

      const center = bounds.top + bounds.height / 2;
      const distance = (center - height / 2) / ((height + bounds.height) / 2);
      let x = 0;
      let y = distance * 2.2;
      if (pointer && cover.matches(":hover")) {
        const offsetX = (pointer.clientX - bounds.left) / bounds.width;
        const offsetY = (pointer.clientY - bounds.top) / bounds.height;
        x = (offsetX - .5) * 3;
        y += (offsetY - .5) * 3;
      }
      cover.style.setProperty("--pan", x + "%");
      cover.style.setProperty("--drift", y + "%");
    }
  }

  function refresh(event) {
    if (event.type === "pointermove") {
      if (event.pointerType !== "mouse") return;
      const overImage = event.target.closest(".cover");
      if (!overImage && !pointer) return;
      pointer = overImage ? event : null;
    }
    if (event.type === "pointerleave") pointer = null;
    if (!frame) frame = requestAnimationFrame(update);
  }

  const observer = new ResizeObserver(refresh);
  observer.observe(main);
  window.addEventListener("scroll", refresh);
  window.addEventListener("resize", refresh);
  main.addEventListener("pointermove", refresh);
  main.addEventListener("pointerleave", refresh);
  update();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", refresh);
    window.removeEventListener("resize", refresh);
    main.removeEventListener("pointermove", refresh);
    main.removeEventListener("pointerleave", refresh);
  };
}
