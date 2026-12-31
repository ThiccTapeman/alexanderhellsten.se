/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import { getPage } from "./loaderItems";
import "./loader.css";

// Times in seconds
const liftTime = .74;
const swapTime = 1.35;
const returnTime = .59;
const imageDelay = .34;

function progress(time, start, duration) {
  return Math.max(0, Math.min(1, (time - start) / duration));
}

function smooth(value) {
  return value * value * (3 - 2 * value);
}

function lerp(from, to, amount) {
  return from + (to - from) * amount;
}

/**
 * Floats visible items while their content changes.
 * By default each direct child of the container is an item.
 * @example
 * const loader = new Loader({ container: list, background: "Canvas" });
 * loader.start();
 * list.replaceChildren(...results);
 * loader.changePage();
 */
export default class Loader {
  constructor(options = {}) {
    this.options = options;
    this.container = options.container;
    this.onStop = options.onStop;
    this.layer = document.createElement("div");
    this.layer.className = "pageLoader";
    this.layer.setAttribute("aria-hidden", "true");
    this.layer.style.background = options.background || "Canvas";
    this.images = [];

    this.time = 0;
    this.swap = Infinity;
    this.release = Infinity;
    this.update = this.update.bind(this);
    this.stop = this.stop.bind(this);
  }

  /** Called before navigation, while the old page is still visible. */
  start() {
    if (this.options.enabled === false) return this.stop();
    if (this.container) {
      this.layer.style.position = "absolute";
      if (getComputedStyle(this.container).position === "static") {
        this.position = this.container.style.position;
        this.container.style.position = "relative";
      }
    }
    (this.container || document.body).appendChild(this.layer);
    this.width = this.layer.clientWidth;
    this.height = this.layer.clientHeight;
    this.top = this.options.top?.() || 0;
    this.centerX = this.width / 2;
    this.centerY = (this.height + this.top) / 2;

    this.current = getPage(this);
    if (!this.current) return this.stop();

    this.items = this.current.items.map((from) => ({ from, type: from.type }));
    this.arrange();
    this.started = performance.now();

    // Don't leave the loader over the page if navigation is cancelled.
    this.timeout = setTimeout(this.stop, 8000);
    window.addEventListener("keydown", this.stop);
    window.addEventListener("wheel", this.stop);
    window.addEventListener("touchmove", this.stop);
    this.layer.addEventListener("pointerdown", this.stop);
    this.update(this.started);
  }

  /** Match each item with the same type of content on the new page. */
  changePage() {
    if (this.stopped) return;
    if (this.next) return this.stop();

    if (!this.layer.isConnected) (this.container || document.body).appendChild(this.layer);
    this.next = getPage(this);
    if (!this.next) return this.stop();

    this.swap = Math.max(liftTime, this.time);
    this.release = this.swap + swapTime;
    this.nextImage = this.swap + .1;

    for (const to of this.next.items) {
      let item = this.items.find((item) => !item.to && item.type === to.type);
      if (!item) {
        item = { type: to.type };
        this.items.push(item);
      }
      item.to = to;
      item.sameText = item.from?.element.textContent === to.element.textContent;

      if (to.image) {
        this.images.push(item);
        to.element.loading = "eager";
        to.element.decode().then(() => {
          item.ready = true;
        }).catch(() => {
          // Let the other images finish if this one failed to load.
          item.to.element.remove();
          item.ready = true;
        });
      }
    }
    this.arrange();
  }

  // ------------------------------------ //
  // Positioning                          //
  // ------------------------------------ //

  // Fit the items around the center of the screen, keeping space for both
  // the old and new content so they don't overlap when the text changes.
  arrange() {
    const rows = [];
    const width = Math.min(this.centerX * 1.72, 685);
    const gap = Math.min(22, width * .045);
    let height = 0;

    this.items.sort((a, b) => (a.from || a.to).index - (b.from || b.to).index);
    for (const item of this.items) {
      const { from, to, type } = item;
      item.width = Math.max(from?.width || 0, to?.width || 0);
      const itemHeight = Math.max(from?.height || 0, to?.height || 0);
      const separate = type === "title" || type === "label";
      const image = type === "image";
      let row = rows.at(-1);

      if (!row || separate || row.separate || image !== row.image || row.width + gap + item.width > width) {
        row = { items: [], height: 0, width: 0, separate, image };
        rows.push(row);
      }

      if (row.items.length) row.width += gap;
      row.width += item.width;
      row.height = Math.max(row.height, itemHeight);
      row.items.push(item);
    }

    for (const row of rows) height += row.height + gap;
    if (!rows.length) return;
    const scale = Math.min(1, (this.height - this.top) * .82 / height);
    let y = this.centerY - (height - gap) * scale / 2;

    for (const row of rows) {
      let x = this.centerX - row.width * scale / 2;
      for (const item of row.items) {
        // The route can finish loading after the items have settled.
        if (this.time > .12) item.previous = item.position;
        item.position = { x: x + item.width * scale / 2, y: y + row.height * scale / 2, scale };
        x += (item.width + gap) * scale;
      }
      y += (row.height + gap) * scale;
    }
  }

  move(item, frame) {
    const { x, y, scale, angle, opacity, invert, crop } = frame;
    const style = item.element.style;
    style.opacity = opacity;
    style.transform = `translate3d(${x - item.x}px, ${y - item.y}px, 0) rotate(${angle}deg) scale(${scale})`;
    if (item.cropTop || item.cropBottom) {
      style.clipPath = crop ? `inset(${item.cropTop * crop}px -6px ${item.cropBottom * crop}px -6px)` : "";
    }
    if (item.light) style.filter = invert ? "invert(1) hue-rotate(180deg)" : "";
  }

  // ------------------------------------ //
  // Animation                            //
  // ------------------------------------ //

  update(now) {
    this.time = Math.max(0, (now - this.started) / 1000);
    if (this.time >= this.release + returnTime) return this.stop();

    // Keep floating if the next image isn't ready yet.
    if (this.images.length && this.time >= this.nextImage) {
      if (this.images[0].ready) {
        const image = this.images.shift();
        image.swap = this.time;
        this.nextImage = this.time + imageDelay;
      }
      this.release = Math.max(this.release, this.time + .58);
    }

    this.layer.style.opacity = 1 - smooth(progress(this.time, this.release + .53, .06));
    const fade = smooth(progress(this.time, .12, .49));
    const reveal = smooth(progress(this.time, this.release + .05, .41));
    if (this.current.background) this.current.background.style.opacity = 1 - fade;
    if (this.next?.background) this.next.background.style.opacity = reveal;

    for (let i = 0; i < this.items.length; i++) {
      this.updateItem(this.items[i], i, fade, reveal);
    }
    this.frame = requestAnimationFrame(this.update);
  }

  updateItem(item, index, fade, reveal) {
    const { from, to, position, type } = item;
    const time = this.time;
    const delay = (index % 6) * .014;
    const lift = progress(time, delay, .22);
    const gather = smooth(progress(time, .12 + delay, .54));

    // Float around the new position as the items make room for each other.
    const previous = item.previous || position;
    const adjust = smooth(progress(time, this.swap, .38));
    const baseX = lerp(previous.x, position.x, adjust);
    const baseY = lerp(previous.y, position.y, adjust);
    const scale = lerp(previous.scale, position.scale, adjust);

    const phase = index * 2.4;
    const driftX = Math.sin(time * 2.4 + phase) * 7;
    const driftY = Math.sin(time * 3.3 + phase) * 8;
    const x = baseX + driftX;
    const y = baseY + driftY;
    const tilt = type === "title" ? 1 : 3.4;
    const angle = tilt * Math.sin(phase + 1) + Math.sin(time * 2.6 + phase);

    const image = type === "image";
    const start = this.swap + delay;
    const eraseTime = type === "title" ? .44 : .33;
    const erase = progress(time, start, eraseTime);
    const writeAt = start + (from ? eraseTime : .08);
    const imageStart = to ? item.swap ?? Infinity : start;
    let change = smooth(progress(time, writeAt - .07, .14));
    if (item.sameText) change = smooth(progress(time, start, .26));
    if (image) change = smooth(progress(time, imageStart, .31));
    const bounce = image ? Math.sin(change * Math.PI) : 0;

    if (from && change < 1) {
      if (!item.sameText) from.write?.(1 - erase);
      const frame = from.frame;
      const rise = 24 * (1 - Math.pow(1 - lift, 3));
      const arc = Math.sin(gather * Math.PI) * 14;
      const stretch = 1 + .022 * Math.sin(lift * Math.PI);
      const size = lerp(stretch, from.scale * scale, gather);
      const shrink = to ? 0 : change;
      const left = lerp(from.x, x, gather);
      const top = lerp(from.y - rise, y, gather) - arc;

      frame.x = lerp(left, this.centerX, shrink);
      frame.y = lerp(top, this.centerY, shrink) - bounce * 11;
      frame.scale = size * (1 - shrink) * (1 - bounce * .07);
      frame.angle = angle * lift - bounce * 3;
      frame.opacity = 1 - change;
      frame.invert = fade > .52;
      frame.crop = 1 - gather;
      this.move(from, frame);
    } else if (from) {
      from.element.style.opacity = 0;
    }

    if (!to || (image && !item.swap)) return;
    if (!item.sameText) {
      const duration = type === "title" ? .89 : .98;
      to.write?.(progress(time, writeAt, duration));
    }

    let left = x, top = y + bounce * 12;
    let opacity = change, rotation = angle + bounce * 3;
    if (!from) {
      // Extra items fall in from the top and bounce once before settling.
      const arrival = image ? imageStart : this.swap - .14 + (index % 7) * .057;
      const fall = progress(time, arrival, .52);
      const distance = Math.min(1, Math.pow(fall / .74, 2));
      const offset = Math.sin(phase) * this.centerX * .6;
      const rebound = 15 * Math.sin(progress(fall, .74, .26) * Math.PI);
      left = lerp(this.centerX + offset, x, distance);
      top = lerp(-to.height, y, distance) + rebound;
      rotation += 12 * Math.cos(phase) * (1 - fall);
      opacity = smooth(progress(fall, .02, .2));
    }

    const frame = to.frame;
    const drop = progress(time, this.release + delay, .49);
    const settle = 1 - Math.pow(1 - drop, 3) * (1 + 2.2 * drop);
    const arc = 13 * Math.sin(drop * Math.PI);
    frame.x = lerp(left, to.x, settle);
    frame.y = lerp(top, to.y, settle) - arc;
    frame.scale = lerp(to.scale * scale, 1, settle);
    frame.angle = rotation * (1 - settle);
    frame.opacity = opacity;
    frame.invert = reveal < .48;
    frame.crop = settle;
    this.move(to, frame);
  }

  /** Remove the copies and let the actual page take over. */
  stop() {
    if (this.stopped) return;
    this.stopped = true;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timeout);
    window.removeEventListener("keydown", this.stop);
    window.removeEventListener("wheel", this.stop);
    window.removeEventListener("touchmove", this.stop);
    this.layer.remove();
    if (this.position !== undefined) this.container.style.position = this.position;
    this.onStop?.();
  }
}
