/* atlas-landing-relief.js */
import { copperSheet } from "/CopperScroll/atlas-site/assets/ui-5b13b59c27b5/app/atlas-copper.js.js";
import { layout, LETTERS, SCRIPTS } from "/CopperScroll/atlas-site/assets/ui-5b13b59c27b5/app/atlas-landing-metal.js.js";
function plainSheet(canvas) {
  const pen = canvas.getContext("2d");
  let view;
  return { live: false, fit(next) {
    view = next;
  }, dispose() {
  }, draw({ down, lamp, word, glow, range, level }) {
    const k = canvas.width / view.W;
    pen.setTransform(k, 0, 0, k, 0, 0);
    pen.clearRect(0, 0, view.W, view.H);
    const light = pen.createRadialGradient(lamp[0], lamp[1], 0, lamp[0], lamp[1], view.W * 0.62);
    light.addColorStop(0, "rgba(255,212,158,.30)");
    light.addColorStop(0.42, "rgba(70,34,16,.12)");
    light.addColorStop(1, "rgba(20,9,4,.56)");
    pen.fillStyle = light;
    pen.fillRect(0, 0, view.W, view.H);
    pen.font = view.font;
    pen.direction = "rtl";
    pen.textAlign = "right";
    pen.textBaseline = "alphabetic";
    pen.lineJoin = "round";
    pen.lineWidth = view.stroke * 0.7;
    const from = Math.max(0, Math.floor((down - view.first) / view.pitch));
    const to = Math.min(view.rows.length - 1, Math.floor((down + view.H - view.first) / view.pitch));
    for (let i = from; i <= to; i++) {
      const y = view.first + i * view.pitch + view.base - down, middle = view.first + (i + 0.5) * view.pitch;
      for (const { text, x, width } of view.rows[i]?.words ?? []) {
        const at = x - width / 2;
        const held = range && middle > range[1] - 9 && middle < range[3] + 9 && (middle > range[1] + 9 || at <= range[0]) && (middle < range[3] - 9 || at >= range[2]);
        const over = word && Math.abs(word.y - middle) < 9 && at > word.left && at < word.right;
        const on = Math.max(held ? level : 0, over ? glow : 0);
        pen.fillStyle = "rgba(255,206,160,.42)";
        pen.fillText(text, x + 0.8, y + 1.3, width);
        pen.fillStyle = pen.strokeStyle = "#2b140a";
        pen.strokeText(text, x, y, width);
        pen.fillText(text, x, y, width);
        if (on > 0) {
          pen.globalAlpha = on;
          pen.fillStyle = "#ffcf8a";
          pen.shadowColor = "#ff9d3c";
          pen.shadowBlur = 14 * k;
          pen.fillText(text, x, y, width);
          pen.shadowBlur = 0;
          pen.globalAlpha = 1;
        }
      }
    }
  } };
}
export function mountCopperPlate(canvas, lines, on) {
  const host = canvas.parentElement, nav = document.querySelector(".atlas-site-nav");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)");
  const upright = matchMedia("(max-width:699.98px) and (max-aspect-ratio:115/100)");
  let surface = canvas, renderer = null;
  function plain(reason) {
    console.warn("The copper is drawn without WebGL.", reason);
    surface = document.createElement("canvas");
    surface.className = "metal flat";
    surface.setAttribute("aria-hidden", "true");
    canvas.classList.add("failed");
    canvas.after(surface);
    renderer = plainSheet(surface);
  }
  try {
    renderer = copperSheet(canvas) ?? plainSheet(canvas);
  } catch (error) {
    plain(error);
  }
  let view, scale = 1, roll = 0, offset = 0, budget = coarse.matches ? 21e5 : 33e5;
  let animation = 0, previous = 0, elapsed = 0, painted = 0, dirty = true, lost = false, gone = false, lettered = false;
  let takeover = 0, patience = 0, pointer = null, focus = -1, lx = 0.62, ly = 0.34, column = 0, slow = 0;
  let touch = null, gesture = null, ignoreClick = false, active = null, card = null, left;
  const light = { word: null, glow: 0, was: null, ember: 0, range: null, level: 0 };
  function resolution() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const density = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(budget / (w * h)));
    surface.width = Math.round(w * density);
    surface.height = Math.round(h * density);
    renderer.fit(view, surface.width / view.W);
    dirty = true;
  }
  function measure() {
    const w = canvas.clientWidth, h = canvas.clientHeight, top = nav ? nav.offsetHeight : 0;
    if (!w || !h || !lettered) return;
    if (view && view.width === w && view.height === h && view.top === top) return;
    const place = view && offset > view.pitch ? view.targets.find((t) => t.y > offset + roll)?.index : null;
    if (active) close();
    view = layout(lines, { width: w, height: h, roll: top, phone: upright.matches });
    Object.assign(view, { width: w, height: h, top });
    scale = w / view.W;
    roll = top / scale;
    host.style.height = Math.ceil(view.length * scale) + "px";
    if (focus >= view.targets.length) focus = -1;
    resolution();
    if (place != null) window.scrollTo({ top: page(view.targets[place].y - view.pitch * 0.6) - top, behavior: "instant" });
    refresh();
  }
  const page = (y) => host.getBoundingClientRect().top + scrollY + y * scale;
  const foot = () => Math.min(view.height, innerHeight);
  function settle() {
    const now = Math.max(0, -host.getBoundingClientRect().top / scale);
    if (now !== offset) {
      offset = now;
      dirty = true;
    }
  }
  function draw(time) {
    animation = 0;
    if (gone || lost || document.hidden || !view) return;
    const still = motion.matches, dt = previous ? Math.min(80, time - previous) : 16;
    previous = time;
    if (!still) elapsed += dt;
    settle();
    const word = gesture?.drag ? null : view.targets[focus] || pointer && hit(pointer.x, pointer.y) || null;
    canvas.style.cursor = word && focus < 0 ? "pointer" : "";
    if (word !== light.word) {
      if (light.glow > light.ember) {
        light.was = light.word;
        light.ember = light.glow;
      }
      light.word = word;
      light.glow = 0;
      dirty = true;
    }
    if (active) {
      const a = view.targets[active.start], b = view.targets[active.end];
      light.range = [a.right, a.y, b.left, b.y];
    }
    const ease = (value, goal, time_) => {
      if (value === goal) return goal;
      dirty = true;
      const next = value + (goal - value) * (still ? 1 : 1 - Math.exp(-dt / time_));
      return Math.abs(goal - next) < 0.012 ? goal : next;
    };
    light.glow = ease(light.glow, word ? 1 : 0, 75);
    light.ember = ease(light.ember, 0, 170);
    light.level = ease(light.level, active ? 1 : 0, active ? 90 : 170);
    const aimX = pointer ? pointer.x / view.width : 0.55 + 0.25 * Math.sin(elapsed / 7500 + 0.35);
    const aimY = pointer ? pointer.y / view.height : (view.phone ? 0.46 : 0.42) + 0.2 * Math.sin(elapsed / (view.phone ? 5200 : 10400) - 0.4);
    if (still) {
      lx = 0.62;
      ly = 0.36;
    } else {
      const pull = 1 - Math.exp(-dt / (pointer ? 120 : 700));
      lx += (aimX - lx) * pull;
      ly += (aimY - ly) * pull;
    }
    const moving = !still && Math.abs(lx - aimX) + Math.abs(ly - aimY) > 5e-4;
    if (dirty || moving && time - painted >= (pointer ? 14 : 38)) {
      if (time - painted < 120 && pointer && dt > 34) {
        if (++slow > 18 && budget > 9e5) {
          slow = 0;
          budget *= 0.66;
          resolution();
        }
      } else slow = Math.max(0, slow - 0.5);
      renderer.draw({ down: offset, turn: offset, roll: renderer.live === false ? 0 : roll, lamp: [lx * view.W, ly * view.H], ...light });
      if (!painted) {
        canvas.dataset.ready = "";
        if (renderer.live !== false) takeover = setTimeout(() => document.documentElement.classList.add("live-roll"), still ? 0 : 520);
      }
      painted = time;
      dirty = false;
      follow();
      let at = 0;
      while (at < view.columns.length - 1 && view.columns[at + 1].y <= offset + view.H * 0.5) at++;
      if (view.columns[at].column !== column) {
        column = view.columns[at].column;
        on.column(column);
      }
      host.toggleAttribute("data-midway", offset * scale > 40 && offset < view.length - view.H * 1.2);
    }
    if (!still || light.glow !== (word ? 1 : 0) || light.ember || light.level !== (active ? 1 : 0)) animation = requestAnimationFrame(draw);
  }
  function refresh() {
    dirty = true;
    if (!animation) animation = requestAnimationFrame(draw);
  }
  function hit(x, y) {
    const px = x / scale, py = y / scale + offset;
    return view.targets.find((w) => px >= w.left && px <= w.right && Math.abs(py - w.y) < view.pitch * 0.46);
  }
  function present(el, index, start2, end) {
    card = el;
    active = { index, start: start2, end, anchor: active?.anchor };
    settle();
    const word = view.targets[index], half = view.reach;
    const top = (view.targets[start2].y - half - offset) * scale, bottom = (view.targets[end].y + half - offset) * scale;
    const low = view.top + 10, high = foot() - 14;
    el.style.maxHeight = el.style.maxWidth = "";
    if (view.phone) {
      el.dataset.at = "edge";
      el.style.transform = "";
      const room = foot() - el.offsetHeight - (el.classList.contains("complete") ? 14 : 62);
      host.style.setProperty("--dock", el.offsetHeight + "px");
      const by = Math.min(bottom - room, top - low);
      if (by > 24) window.scrollBy({ top: by, behavior: motion.matches ? "instant" : "smooth" });
    } else {
      const text = el.querySelector(".english"), actions = el.querySelector(".translation-actions");
      el.classList.remove("stacked");
      if (text) el.classList.toggle("stacked", actions.offsetTop > text.offsetTop + text.offsetHeight / 2 + 8);
      const under = high - bottom, above = top - low;
      let side = el.offsetHeight <= under ? "under" : el.offsetHeight <= above ? "above" : under >= above ? "under" : "above";
      let room = side === "under" ? under : above;
      const rail = host.querySelector(".copper-columns")?.offsetWidth || 0;
      const bare = Math.min(...view.targets.slice(start2, end + 1).map((t) => t.left)) * scale - rail - 32;
      if (room < el.offsetHeight) {
        side = bare >= 240 ? "beside" : "edge";
        room = high - low;
      }
      el.style.maxHeight = Math.floor(room) + "px";
      el.style.maxWidth = side === "beside" ? Math.floor(bare) + "px" : "";
      el.dataset.at = side;
      const w = el.offsetWidth, h = el.offsetHeight, middle = (word.left + word.right) / 2 * scale;
      const x = side === "beside" ? rail + 16 : Math.max(74, Math.min(view.width - w - 20, middle - w / 2));
      el.style.setProperty("--point", Math.max(18, Math.min(w - 18, middle - x)) + "px");
      el.toggleAttribute("data-point", start2 === end && (side === "under" || side === "above"));
      active.spot = { x, y: side === "under" ? offset * scale + bottom : side === "above" ? offset * scale + top - h : side === "beside" ? offset * scale + Math.max(low, Math.min(high - h, top)) : null };
    }
    refresh();
    follow();
  }
  function follow() {
    if (!active) return;
    const half = view.reach;
    const first = (view.targets[active.start].y - half - offset) * scale, last = (view.targets[active.end].y + half - offset) * scale;
    if (!gesture?.drag && (last < view.top || first > view.height)) {
      close();
      return;
    }
    if (card && active.spot) {
      const { x, y } = active.spot;
      card.style.transform = `translate(${Math.round(x)}px,${Math.round(y == null ? foot() - 14 - card.offsetHeight : y - offset * scale)}px)`;
    }
  }
  function close(restore = false) {
    left = active?.index;
    active = null;
    gesture = null;
    card = null;
    host.style.removeProperty("--dock");
    on.select(null);
    if (restore) canvas.focus({ preventScroll: true });
    left = void 0;
    refresh();
  }
  function choose(index, mode = "word", anchor = index) {
    active = { index, start: Math.min(index, anchor), end: Math.max(index, anchor), anchor };
    on.select({ index, mode, anchor });
    refresh();
  }
  function point(e) {
    if (e.pointerType === "touch" && touch === null) return;
    pointer = { x: e.clientX, y: e.clientY };
    focus = -1;
    if (gesture && gesture.id === e.pointerId) {
      const distance = Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y);
      const next = hit(e.clientX, e.clientY);
      if (next && distance > 7 && gesture.index !== next.index) {
        if (!gesture.drag) {
          on.select(null);
          card = null;
          gesture.drag = ignoreClick = true;
          host.style.removeProperty("--dock");
        }
        gesture.index = next.index;
        active = { index: next.index, start: Math.min(gesture.start, next.index), end: Math.max(gesture.start, next.index) };
      }
    }
    refresh();
  }
  function start(e) {
    if (!e.isPrimary || e.button !== 0 || !view) return;
    if (e.pointerType === "touch") touch = e.pointerId;
    ignoreClick = false;
    const word = hit(e.clientX, e.clientY);
    if (word) {
      gesture = { id: e.pointerId, start: word.index, index: word.index, x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    }
    point(e);
  }
  function release(e) {
    if (gesture?.id === e.pointerId) {
      const { start: start2, index, drag } = gesture;
      gesture = null;
      if (drag) choose(index, index === start2 ? "word" : "range", start2);
    }
    if (e.pointerType === "touch") leave();
  }
  function click(e) {
    if (ignoreClick || !view) {
      ignoreClick = false;
      return;
    }
    const word = hit(e.clientX, e.clientY);
    if (!word) {
      close();
      return;
    }
    choose(word.index, e.detail > 1 && active?.index === word.index ? "sentence" : "word");
  }
  function leave() {
    pointer = null;
    touch = null;
    refresh();
  }
  function cancel() {
    if (gesture?.drag) close();
    gesture = null;
    ignoreClick = true;
    leave();
  }
  const height = (word) => (word.y - offset) * scale;
  const visible = () => Math.max(0, view.targets.findIndex((w) => height(w) - view.pitch * 0.4 * scale > view.top));
  function focused() {
    if (!view || focus >= 0 || active || !canvas.matches(":focus-visible")) return;
    settle();
    pointer = null;
    focus = left ?? visible();
    on.focus(focus);
    refresh();
  }
  function blur() {
    focus = -1;
    refresh();
  }
  function scroll() {
    if (view && focus >= 0) {
      settle();
      const y = height(view.targets[focus]);
      if (y < view.top || y > innerHeight) focus = -1;
    }
    refresh();
  }
  function key(e) {
    if (e.altKey || e.metaKey || e.ctrlKey || !view) return;
    if (!["ArrowLeft", "ArrowRight", "Enter", " "].includes(e.key)) return;
    e.preventDefault();
    pointer = null;
    settle();
    const from = focus < 0 ? active?.index : focus;
    focus = from ?? visible();
    if (e.key === "Enter" || e.key === " ") {
      choose(focus, e.shiftKey ? "sentence" : "word");
      return;
    }
    const anchor = active?.anchor ?? from ?? focus;
    if (from != null) focus = Math.max(0, Math.min(view.targets.length - 1, focus + (e.key === "ArrowLeft" ? 1 : -1)));
    if (e.shiftKey) {
      choose(focus, focus === anchor ? "word" : "range", anchor);
      active.anchor = anchor;
    } else {
      if (active) close();
      on.focus(focus);
    }
    const y = height(view.targets[focus]), edge = view.pitch * 0.5 * scale;
    if (y + edge > foot() || y - edge < view.top) window.scrollBy({ top: y - foot() * 0.45, behavior: "instant" });
    refresh();
  }
  function outside(e) {
    if (active && !host.contains(e.target)) close();
  }
  function escape(e) {
    if (e.key !== "Escape") return;
    if (active) {
      e.preventDefault();
      close(host.contains(document.activeElement));
    } else blur();
  }
  function copy() {
    if (!active) return "";
    const tokens = view.targets.slice(active.start, active.end + 1);
    return tokens.map((word, i) => {
      const prev = tokens[i - 1];
      return (prev ? word.line === prev.line && word.column === prev.column ? " " : "\n" : "") + word.shown;
    }).join("");
  }
  function clipboard(e) {
    if (active && host.contains(document.activeElement) && window.getSelection().isCollapsed) {
      e.clipboardData.setData("text/plain", copy());
      e.preventDefault();
      on.copied();
    }
  }
  function go(to, byKey = false) {
    const target = view?.columns.find((c) => c.column === to);
    if (!target) return;
    if (active) close();
    window.scrollTo({ top: page(target.y) - view.top - 14 * scale, behavior: byKey || motion.matches ? "instant" : "smooth" });
    if (!byKey) return;
    pointer = null;
    focus = view.targets.findIndex((word) => word.column === to);
    canvas.focus({ preventScroll: true });
    on.focus(focus);
    refresh();
  }
  function contextLost(e) {
    e.preventDefault();
    lost = true;
    bide();
  }
  function bide() {
    clearTimeout(patience);
    if (lost && !document.hidden) patience = setTimeout(() => resume("The graphics context was lost."), 2e3);
  }
  function resume(reason) {
    clearTimeout(patience);
    if (!lost) return;
    if (!reason) try {
      if (!(renderer = copperSheet(canvas))) reason = "There is no graphics context.";
    } catch (error) {
      reason = error;
    }
    if (reason) {
      plain(reason);
      clearTimeout(takeover);
      document.documentElement.classList.remove("live-roll");
    }
    lost = false;
    if (view) resolution();
    refresh();
  }
  function contextBack() {
    resume();
  }
  function seen() {
    if (lost) bide();
    refresh();
  }
  const events = [
    [canvas, "pointerdown", start],
    [canvas, "pointermove", point],
    [canvas, "pointerup", release],
    [canvas, "pointerleave", leave],
    [canvas, "pointercancel", cancel],
    [canvas, "keydown", key],
    [canvas, "click", click],
    [canvas, "focus", focused],
    [canvas, "blur", blur],
    [canvas, "webglcontextlost", contextLost],
    [canvas, "webglcontextrestored", contextBack],
    [document, "pointerdown", outside],
    [document, "keydown", escape],
    [document, "copy", clipboard],
    [document, "visibilitychange", seen],
    [window, "scroll", scroll],
    [motion, "change", refresh]
  ];
  for (const [el, name, fn] of events) el.addEventListener(name, fn, { passive: !["keydown", "copy", "webglcontextlost"].includes(name) });
  const observer = new ResizeObserver(measure);
  observer.observe(canvas);
  if (nav) observer.observe(nav);
  const face = document.fonts.load(LETTERS, SCRIPTS).catch(() => {
  });
  Promise.race([face, new Promise((done) => setTimeout(done, 2500))]).then(() => {
    if (gone) return;
    lettered = true;
    measure();
    on.ready();
    const drawnWith = document.fonts.check(LETTERS, SCRIPTS);
    if (!drawnWith) face.then(() => {
      if (!gone && document.fonts.check(LETTERS, SCRIPTS)) {
        view.width = 0;
        measure();
      }
    });
  });
  return { present, close, copy, go, open: (index) => {
    if (view && !active) choose(index);
  }, dispose() {
    gone = true;
    observer.disconnect();
    cancelAnimationFrame(animation);
    clearTimeout(takeover);
    clearTimeout(patience);
    for (const [el, name, fn] of events) el.removeEventListener(name, fn);
    document.documentElement.classList.remove("live-roll");
    if (surface !== canvas) {
      surface.remove();
      canvas.classList.remove("failed");
    }
    renderer.dispose();
  } };
}
