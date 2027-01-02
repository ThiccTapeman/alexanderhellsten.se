// v2 normally pairs custom targets by type if it can't find a matching key.
// Keep the new projects separate so their images can fall in from above.
export function floatProjects(run) {
  if (run.mode === "page") run.matchByKey = true;

  // onStart runs before React has committed the new layout.
  queueMicrotask(() => {
    if (run.stopped || !run.strength) return;

    const duration = (run.release + run.returnTime) * 1000;
    const lift = Math.min(32, run.height * .08) * run.strength;

    for (const { from, to, shared } of run.items) {
      if (!to && run.mode === "page" && from.image) {
        const bottom = "0px " + run.height + "px";
        from.element.animate([{ translate: "0px 0px" }, { translate: bottom }], {
          duration: duration * .4, easing: "ease-in", fill: "forwards",
        });
      }

      if (!shared) continue;

      // Bend the path in opposite directions when two projects swap places.
      const down = to.y > from.y;
      const room = (run.width - from.width) / 2;
      const sideways = Math.abs(to.x - from.x) > 40;
      let direction = down ? 1 : -1;
      if (sideways) direction = Math.sign(to.x - from.x);

      const drift = Math.min(lift, room) * direction;
      const height = from.y - from.height / 2;
      const rise = down ? lift * .5 : -Math.min(height, lift);
      const offset = drift + "px " + rise + "px";

      from.element.animate([
        { translate: "0px 0px" },
        { translate: offset, offset: .45 },
        { translate: "0px 0px" },
      ], { duration, easing: "ease-in-out" });
    }
  });
}
