/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import { getPage, measurePage } from "./loaderItems";
import "./loader.css";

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
 *
 * // Slide an open container into view. Reverse with panel.setOpen(false).
 * const panel = new Loader({ container: menu, background: "Canvas" });
 * panel.setOpen(true);
 */
export default class Loader {
  constructor(options = {}) {
    this.options = options;
    this.container = options.container;
    this.onStop = options.onStop;
    this.strength = options.strength ?? 1;

    // Times in seconds
    this.liftTime = options.liftTime ?? .744;
    this.swapTime = options.swapTime ?? 1.35;
    this.returnTime = options.returnTime ?? .59;
    this.imageDelay = options.imageDelay ?? .34;
    this.stagger = options.stagger ?? .09;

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
    this.onKey = (event) => {
      if (event.key === "Escape" && this.open === undefined) this.stop();
    };
    this.onScroll = () => {
      if (this.next) this.next.scrolled = true;
      this.moved = true;
      this.pointer = null;
    };
  }

  /** Capture the content before changing it. */
  start() {
    if (this.current || this.stopped) return;
    // Without a site preference, follow the device setting.
    if (this.options.enabled === undefined) this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (this.options.enabled === false || this.reducedMotion?.matches) return this.stop();

    if (this.container) {
      this.layer.style.position = "absolute";
      if (getComputedStyle(this.container).position === "static") {
        this.position = this.container.style.position;
        this.container.style.position = "relative";
      }
    }
    (this.container || document.body).appendChild(this.layer);
    this.measure();
    this.current = getPage(this);
    if (!this.current) return this.stop();

    this.items = this.current.items.map((from) => ({ from, type: from.type }));
    if (this.open === undefined) {
      this.arrange();
      if (this.container) {
        const visible = window.innerHeight - this.layer.getBoundingClientRect().top + 34;
        this.startHeight = Math.min(this.height, Math.max(0, visible));
        this.minHeight = this.container.style.minHeight;
        this.layer.style.pointerEvents = "none";
      } else {
        this.listenForTap();
      }
      if (this.options.getFollowers) this.captureFollowers();
    } else {
      this.slide = this.open ? 0 : 1;
      this.typed = this.slide;
      this.layer.style.pointerEvents = "none";
      this.transform = this.container.style.transform;
      this.clip = this.container.style.clipPath;
      this.staggerText(this.current.items.filter((item) => item.write));
    }

    // Don't leave the loader over the page if navigation is cancelled.
    this.timeout = setTimeout(this.stop, 8000);
    this.reducedMotion?.addEventListener("change", this.stop);
    window.addEventListener("pagehide", this.stop);
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("scroll", this.onScroll, true);
    this.started = performance.now();
    this.update(this.started);
  }

  /** Call again while moving to reverse direction without starting over. */
  setOpen(open) {
    if (!this.container || this.stopped || (this.current && this.open === undefined)) return;
    this.open = open;
    if (!this.current) this.start();
  }

  listenForTap() {
    this.layer.onpointerdown = (event) => {
      this.pointer = event.isPrimary && event.button === 0 ? event : null;
    };
    this.layer.onpointercancel = () => { this.pointer = null; };
    this.layer.onclick = (event) => {
      if (!this.pointer) return;
      const dx = event.clientX - this.pointer.clientX;
      const dy = event.clientY - this.pointer.clientY;
      if (Math.hypot(dx, dy) < 8) this.stop();
    };
  }

  /** Match each item with the same type of content on the new page. */
  changePage() {
    if (this.stopped || !this.current || this.open !== undefined) return;
    if (this.next) return this.stop();

    if (!this.layer.isConnected) (this.container || document.body).appendChild(this.layer);
    this.measure();
    if (this.container) {
      this.endHeight = Math.min(this.height, this.startHeight);
      this.container.style.minHeight = this.startHeight + "px";
      this.measure();
    }
    this.next = getPage(this);
    if (!this.next) return this.stop();

    // Leave anything scrolled into view outside the captured area visible.
    if (this.container && this.options.background === "transparent") {
      for (const item of this.next.items) {
        item.opacity = item.source.style.opacity;
        item.source.style.opacity = 0;
      }
    }

    this.swap = Math.max(this.liftTime, this.time);
    this.release = this.swap + this.swapTime;
    this.nextImage = this.swap + .1;

    // Keep matching items together even if they switched places.
    for (const to of this.next.items) {
      if (to.key === undefined) continue;
      const match = this.items.find((item) => !item.to && item.type === to.type && item.from.key === to.key);
      if (match) {
        match.to = to;
        match.retained = true;
      }
    }

    const texts = [];
    for (const to of this.next.items) {
      let item = this.items.find((item) => item.to === to);
      item ??= this.items.find((item) => !item.to && item.type === to.type);
      if (!item) {
        item = { type: to.type };
        this.items.push(item);
      }
      item.to = to;
      item.sameText = item.from?.element.textContent === to.element.textContent;
      if (!item.sameText && (item.from?.write || to.write)) texts.push(item);

      if (to.image && !item.retained) {
        const image = to.element.matches("img") ? to.element : to.element.querySelector("img");
        this.images.push(item);
        if (!image?.decode) {
          item.ready = true;
          continue;
        }
        image.loading = "eager";
        image.decode().then(() => {
          item.ready = true;
        }).catch(() => {
          // Let the other images finish if this one failed to load.
          to.element.remove();
          item.ready = true;
        });
      }
    }
    for (const item of this.items) {
      if (!item.to && item.from.write) texts.push(item);
    }
    this.staggerText(texts);
    this.arrange(true);
  }

  staggerText(texts) {
    // More text should mean more overlap, not a longer wait.
    const budget = this.open === undefined ? Math.min(.35, this.swapTime * .3) : .29;
    const spacing = Math.min(this.stagger, budget / Math.max(1, texts.length - 1));
    texts.forEach((item, index) => { item.textDelay = index * spacing; });
  }

  // ------------------------------------ //
  // Positioning                          //
  // ------------------------------------ //

  measure() {
    if (this.container) {
      const { scrollLeft, scrollTop } = this.container;
      this.layer.style.transform = `translate(${scrollLeft}px, ${scrollTop}px)`;
    }
    this.width = this.layer.clientWidth;
    this.height = this.layer.clientHeight;
    this.top = this.options.top?.() || 0;
    this.centerX = this.width / 2;
    this.centerY = (this.height + this.top) / 2;

    this.moved = false;
  }

  // Fit the items around the center of the screen, keeping space for both
  // the old and new content so they don't overlap when the text changes.
  arrange(changed = false) {
    if (this.container) return;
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
        if (changed && this.time > .12) item.previous = item.position;
        item.position = { x: x + item.width * scale / 2, y: y + row.height * scale / 2, scale };
        x += (item.width + gap) * scale;
      }
      y += (row.height + gap) * scale;
    }
  }

  move(item, frame) {
    const { x, y, scale, angle, opacity, invert, crop } = frame;
    const style = item.element.style;
    const dx = x - item.originX;
    const dy = y - item.originY;
    style.opacity = opacity;
    style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${angle}deg) scale(${scale})`;
    if (item.cropTop || item.cropBottom || style.clipPath) {
      style.clipPath = crop ? `inset(${item.cropTop * crop}px -6px ${item.cropBottom * crop}px -6px)` : "";
    }
    if (item.light) style.filter = invert ? "invert(1) hue-rotate(180deg)" : "";
  }

  // ------------------------------------ //
  // Animation                            //
  // ------------------------------------ //

  update(now) {
    const previous = this.time;
    this.time = Math.max(0, (now - this.started) / 1000);
    const resized = this.width !== this.layer.clientWidth || this.height !== this.layer.clientHeight;
    // Next can restore the scroll position after we've taken the copy.
    if (resized || this.moved || this.time >= this.release) {
      this.measure();
      const page = this.next || this.current;
      measurePage(page, this.layer.getBoundingClientRect(), this.top);
    }
    if (resized) this.arrange();

    if (this.open !== undefined) {
      this.updateSlide(this.time - previous);
    } else {
      this.updateSwap();
    }
    if (!this.stopped) this.frame = requestAnimationFrame(this.update);
  }

  updateSwap() {
    // Keep floating if the next image isn't ready yet.
    if (this.container && this.images.length) {
      const waiting = this.images.some((item) => !item.ready);
      if (waiting && this.time < this.liftTime + 1.3) {
        this.swap = Math.max(this.swap, this.time);
        this.release = this.swap + this.swapTime;
      } else {
        this.images.length = 0;
      }
    } else if (this.images.length && this.time >= this.nextImage) {
      if (this.images[0].ready) {
        const image = this.images.shift();
        image.swap = this.time;
        this.nextImage = this.time + this.imageDelay;
      }
      const lastSwap = this.images.length ? this.nextImage : this.time;
      this.release = Math.max(this.release, lastSwap + .58);
    }
    if (this.time >= this.release + this.returnTime) return this.stop();

    const landing = progress(this.time, this.release, this.returnTime);
    if (this.followers) this.updateFollowers();
    if (this.container && this.next && this.endHeight < this.startHeight) {
      const height = lerp(this.startHeight, this.endHeight, smooth(landing));
      this.container.style.minHeight = height + "px";
    }
    const fade = smooth(progress(this.time, .12, .49));
    const reveal = smooth(progress(landing, .085, .695));
    // Scrolling can bring in content that wasn't in the original copy.
    const revealAt = this.next?.scrolled ? .5 : .9;
    if (!this.container) this.layer.style.opacity = 1 - smooth(progress(landing, revealAt, 1 - revealAt));
    if (this.current.background) this.current.background.element.style.opacity = 1 - fade;
    if (this.next?.background) this.next.background.element.style.opacity = reveal;

    for (let i = 0; i < this.items.length; i++) {
      this.updateItem(this.items[i], i, fade, reveal);
    }
  }

  updateSlide(elapsed) {
    const duration = this.open ? this.options.enterTime ?? .96 : this.options.exitTime ?? .435;
    const step = elapsed / duration;
    this.slide = Math.max(0, Math.min(1, this.slide + (this.open ? step : -step)));
    if (this.slide === (this.open ? 1 : 0)) return this.stop();

    const slide = progress(this.slide, 0, .4);
    const hidden = 100 * Math.pow(1 - slide, 2.2);
    this.container.style.transform = `translateY(-${hidden}%)`;
    this.container.style.clipPath = `inset(${hidden}% 0 0)`;
    const shade = smooth(progress(this.slide, 0, .36));
    const lines = smooth(progress(this.slide, .72, .28));
    this.options.onSlide?.(shade, lines);

    // Keep the letters we've already typed when reversing direction.
    this.typed = Math.max(this.slide, this.typed);
    for (const [index, item] of this.current.items.entries()) {
      const delay = progress(item.y, 0, this.height) * .1;
      const time = progress(this.slide, delay, 1 - delay);
      const fall = progress(time, .035, .685);
      const settle = smooth(progress(time, .53, .47));
      const remaining = this.height * .52 * Math.pow(1 - fall, 2);
      const frame = item.frame;
      this.float(item, index, time, 1 - settle);
      frame.x = item.x + frame.driftX;
      frame.y = item.y - remaining + frame.driftY + 5 * Math.sin(settle * Math.PI);
      frame.opacity = 1;
      if (item.write) {
        const duration = Math.min(.32, .16 + item.element.textContent.length * .014);
        item.write(progress(this.typed, .38 + item.textDelay, duration));
      }
      this.move(item, frame);
    }
  }

  float(item, index, time, air) {
    const frame = item.frame;
    const phase = index * 1.2;
    const amount = air * this.strength;
    const pull = (this.centerX - item.x) * .13;
    const driftX = Math.sin(phase + time * 6) * 5;
    const driftY = Math.sin(phase + time * 8) * 6 - 6;
    const tilt = item.image ? 1.65 : .9;
    const shrink = item.image ? .14 : .085;

    frame.driftX = (pull * .65 + driftX) * amount;
    frame.driftY = driftY * amount;
    frame.angle = Math.sin(phase + time * 3.5) * tilt * amount;
    frame.scale = 1 - shrink * amount;
  }

  // Move the labels with the page without moving their hit areas.
  captureFollowers() {
    this.followers = [];
    for (const element of this.options.getFollowers()) {
      const bounds = element.getBoundingClientRect();
      if (!bounds.width) continue;
      const x = bounds.left + bounds.width / 2;
      this.followers.push({ element, x, frame: {}, transform: element.style.transform });
    }
  }

  updateFollowers() {
    for (const [index, item] of this.followers.entries()) {
      const delay = index * .025;
      const lift = smooth(progress(this.time, delay, .42));
      const settle = smooth(progress(this.time, this.release + delay, .43));
      const air = lift * (1 - settle);
      this.float(item, index, this.time, .58 * air);

      const frame = item.frame;
      const x = Math.max(-12, Math.min(12, frame.driftX * .5));
      const y = frame.driftY - 1.5 * Math.sin(settle * Math.PI);
      item.element.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${frame.angle}deg) scale(${frame.scale})`;
    }
  }

  // Float around the new position as the items make room for each other.
  getPosition(item, index) {
    const { from, to, position } = item;
    const previous = item.previous || position;
    const frame = (from || to).frame;
    const time = this.time;
    const phase = index * 2.4;
    const adjust = smooth(progress(time, this.swap, .38));
    const tilt = item.type === "title" ? 1 : 3.4;
    const angle = tilt * Math.sin(phase + 1) + Math.sin(time * 2.6 + phase);
    frame.angle = angle * this.strength;
    frame.scale = lerp(previous.scale, position.scale, adjust);
    frame.driftX = Math.sin(time * 2.4 + phase) * 7 * this.strength;
    frame.driftY = Math.sin(time * 3.3 + phase) * 8 * this.strength;

    const baseX = lerp(previous.x, position.x, adjust);
    const baseY = lerp(previous.y, position.y, adjust);
    frame.x = baseX + frame.driftX;
    frame.y = baseY + frame.driftY;
    return frame;
  }

  // Within a container, travel between the two slots instead of gathering in rows.
  updateLocalItem(item, index) {
    const { from, to } = item;
    const first = from || to;
    const last = to || from;
    const duration = this.liftTime + this.swapTime + this.returnTime;
    const elapsed = Math.min(this.time, this.liftTime) + Math.max(0, this.time - this.swap);
    const time = elapsed / duration;
    const group = Math.min(first.group, 3);
    const delay = (first.index % 5 + group) * .012;
    const lift = smooth(progress(time, delay, .31));
    const drop = .635 + delay * .7;
    const settle = smooth(progress(time, drop, 1 - drop));
    const travel = smooth(progress(time, .18, .7));
    const air = lift * (1 - settle);

    const x = lerp(first.x, last.x, travel);
    const y = lerp(first.y, last.y, travel);
    const center = Math.min(this.centerY, window.innerHeight * .34, 330);
    const pull = (center - y) * .12 * air * this.strength;
    const bounce = 2.4 * Math.sin(settle * Math.PI);
    this.float(first, index, this.time / duration, air);
    const frame = first.frame;
    frame.x = x + frame.driftX;
    frame.y = y + pull + frame.driftY - bounce;
    frame.opacity = 1;

    if (item.retained || !this.next) {
      this.move(first, frame);
      return;
    }

    if (!to) {
      const leave = smooth(progress(time, .21 + delay, .35));
      frame.opacity = 1 - leave;
      frame.scale *= 1 - leave * .26;
      this.move(from, frame);
      return;
    }

    if (!from) {
      const enter = smooth(progress(time, .285 + delay, .395));
      frame.opacity = enter;
      frame.scale *= .82 + .18 * enter;
      to.write?.(smooth(progress(time, .35 + delay, .495)));
      this.move(to, frame);
      return;
    }

    const when = .435 + group * this.stagger + first.index * .009;
    const blend = from.write ? .015 : .076;
    const swap = smooth(progress(time, when - blend, blend * 2));
    const eraseAt = .19 + delay;
    const finish = .835 + delay;
    if (!item.sameText) {
      from.write?.(1 - smooth(progress(time, eraseAt, when - eraseAt)));
      to.write?.(smooth(progress(time, when, finish - when)));
    }

    const scale = frame.scale;
    frame.opacity = 1 - swap;
    frame.scale = scale * (1 - swap * .045);
    this.move(from, frame);
    frame.opacity = swap;
    frame.scale = scale * (1 - (1 - swap) * .045);
    this.move(to, frame);
  }

  updateItem(item, index, fade, reveal) {
    if (this.container) return this.updateLocalItem(item, index);
    const { from, to, type } = item;
    const time = this.time;
    const delay = (index % 6) * .014;
    const lift = progress(time, delay, .22);
    const gather = smooth(progress(time, .12 + delay, .54));
    const strength = this.strength;
    const { x, y, angle, scale } = this.getPosition(item, index);

    const image = type === "image";
    const textDelay = item.textDelay ?? delay;
    const start = this.swap + textDelay;
    const pace = this.swapTime / 1.35;
    const eraseTime = (type === "title" ? .44 : .33) * pace;
    const erase = progress(time, start, eraseTime);
    const writeAt = start + (from ? eraseTime : .08 * pace);
    const imageStart = to ? item.swap ?? Infinity : start;
    let change = smooth(progress(time, writeAt - .07, .14));
    if (item.sameText) change = smooth(progress(time, start, .26));
    if (image) change = smooth(progress(time, imageStart, .31));
    const bounce = image ? Math.sin(change * Math.PI) * strength : 0;

    if (from && change < 1) {
      if (!item.sameText) from.write?.(1 - erase);
      const frame = from.frame;
      const height = 24;
      const rise = height * strength * (1 - Math.pow(1 - lift, 3));
      const arc = Math.sin(gather * Math.PI) * 14 * strength;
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
      const typeTime = (type === "title" ? .89 : .98) * pace;
      const remaining = this.swap + this.swapTime - writeAt;
      const duration = Math.min(typeTime, remaining * .98);
      to.write?.(progress(time, writeAt, duration));
    }

    let left = x, top = y + bounce * 12;
    let opacity = change, rotation = angle + bounce * 3;
    if (!from) {
      // Extra items fall in from the top and bounce once before settling.
      const phase = index * 2.4;
      const arrival = image ? imageStart : this.swap - .14 + (index % 7) * .057;
      const fall = progress(time, arrival, .52);
      const distance = Math.min(1, Math.pow(fall / .74, 2));
      const offset = Math.sin(phase) * Math.min(this.centerX * .6, 243) * strength;
      const rebound = 15 * strength * Math.sin(progress(fall, .74, .26) * Math.PI);
      left = lerp(this.centerX + offset, x, distance);
      top = lerp(-to.height, y, distance) + rebound;
      rotation += 12 * Math.cos(phase) * (1 - fall);
      opacity = smooth(progress(fall, .02, .2));
    }

    const frame = to.frame;
    const paceOut = this.returnTime / .59;
    const drop = progress(time, this.release + delay * paceOut, .49 * paceOut);
    const settle = 1 - Math.pow(1 - drop, 3) * (1 + 2.2 * drop);
    const arc = 13 * strength * Math.sin(drop * Math.PI);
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
    this.reducedMotion?.removeEventListener("change", this.stop);
    window.removeEventListener("pagehide", this.stop);
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("scroll", this.onScroll, true);
    if (this.transform !== undefined) {
      this.container.style.transform = this.transform;
      this.container.style.clipPath = this.clip;
    }
    if (this.followers) {
      for (const item of this.followers) item.element.style.transform = item.transform;
    }
    if (this.next) {
      for (const item of this.next.items) {
        if (item.opacity !== undefined) item.source.style.opacity = item.opacity;
      }
    }
    if (this.minHeight !== undefined) this.container.style.minHeight = this.minHeight;
    this.layer.remove();
    if (this.position !== undefined) this.container.style.position = this.position;
    this.onStop?.(this.open);
  }
}
