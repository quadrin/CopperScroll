/* atlas-landing-relief.js */
import { copperSheet } from "/CopperScroll/atlas-site/assets/ui-32533e589544/app/atlas-copper.js.js";
import { cracks, gaps, ghosts, inscribe, inside, layout, LETTERS, parted, reach, SCRIPTS, words } from "/CopperScroll/atlas-site/assets/ui-32533e589544/app/atlas-landing-metal.js.js";
function plainSheet(canvas) {
  const pen = canvas.getContext("2d");
  let view;
  return { fit(next) {
    view = next;
  }, dispose() {
  }, draw({ down, lamp, word, glow, range, level: shown, filled = [] }) {
    const k = canvas.width / view.W;
    pen.setTransform(k, 0, 0, k, 0, 0);
    pen.clearRect(0, 0, view.W, view.H);
    const light = pen.createRadialGradient(lamp[0], lamp[1], 0, lamp[0], lamp[1], view.W * 0.62);
    light.addColorStop(0, "rgba(255,212,158,.30)");
    light.addColorStop(0.42, "rgba(70,34,16,.12)");
    light.addColorStop(1, "rgba(20,9,4,.56)");
    pen.fillStyle = light;
    pen.fillRect(0, 0, view.W, view.H);
    pen.setTransform(k, 0, 0, k, 0, -down * k);
    const from = down, to = down + view.H;
    pen.save();
    pen.translate(0.8, 1.3);
    pen.strokeStyle = "rgba(255,206,160,.42)";
    inscribe(pen, view, from, to);
    pen.restore();
    pen.strokeStyle = "rgba(30,14,8,.6)";
    cracks(pen, view, from, to);
    pen.strokeStyle = "#2b140a";
    inscribe(pen, view, from, to);
    pen.save();
    pen.translate(0.5, 0.8);
    pen.strokeStyle = "rgba(255,214,170,.4)";
    ghosts(pen, view, from, to);
    pen.restore();
    pen.strokeStyle = "rgba(43,20,10,.8)";
    ghosts(pen, view, from, to);
    pen.fillStyle = "#120b07";
    gaps(pen, view, from, to);
    pen.strokeStyle = "rgba(255,226,190,.6)";
    inside(pen, view, from, to, () => ghosts(pen, view, from, to));
    const lit = () => {
      pen.strokeStyle = "#ffcf8a";
      pen.shadowColor = "#ff9d3c";
      pen.shadowBlur = 14 * k;
    };
    for (const [start, end, on] of [word && [word.index, word.index, glow], range && [...range, shown]].filter(Boolean)) if (on > 0) {
      pen.globalAlpha = on;
      lit();
      words(pen, view, start, end, view.stroke);
      ghosts(pen, view, from, to, start, end);
    }
    for (const { start, end, level } of filled) if (level > 0) {
      pen.globalAlpha = level;
      lit();
      words(pen, view, start, end, view.stroke, view.lost);
      pen.shadowBlur = 0;
      const bright = Math.max(level, range && range[0] === start && range[1] === end ? shown : 0, word && word.index >= start && word.index <= end ? glow : 0);
      for (const [letters, on] of [[view.filled, level], [view.apart, bright]]) parted(
        pen,
        view,
        start,
        end,
        () => {
          pen.globalAlpha = level;
          pen.strokeStyle = "#4a2210";
        },
        () => {
          pen.globalAlpha = on;
          pen.strokeStyle = "#ffcf8a";
        },
        letters
      );
    }
    pen.shadowBlur = 0;
    pen.globalAlpha = 1;
    return true;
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
  let patience = 0, pointer = null, focus = -1, lx = 0.62, ly = 0.34, column = 0, slow = 0;
  let touch = null, gesture = null, ignoreClick = false, active = null, card = null, left;
  const light = { word: null, glow: 0, was: null, ember: 0, range: null, level: 0, filled: [] };
  const MELT = 340;
  let cut = false;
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
    light.filled = [];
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
    const still = motion.matches, dt = previous ? Math.max(0, Math.min(80, time - previous)) : 16;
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
      light.range = [active.start, active.end];
      if (!light.filled.some((f) => f.start === active.start && f.end === active.end)) {
        light.filled = [...light.filled.filter((f) => f.level > 0).slice(-3), { start: active.start, end: active.end, part: 0, level: 0 }];
        cut = false;
        dirty = true;
      }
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
    let melting = false;
    for (const f of light.filled) {
      const goal = active && f.start === active.start && f.end === active.end ? 1 : 0;
      if (f.part === goal) continue;
      melting = dirty = true;
      if (goal && !cut) continue;
      f.part = still ? goal : Math.max(0, Math.min(1, f.part + (goal ? 1 : -1) * dt / MELT));
      f.level = f.part * f.part * (3 - 2 * f.part);
    }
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
      cut = renderer.draw({ down: offset, lamp: [lx * view.W, ly * view.H], ...light });
      if (!painted) canvas.dataset.ready = "";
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
    if (!still || melting || light.glow !== (word ? 1 : 0) || light.ember || light.level !== (active ? 1 : 0)) animation = requestAnimationFrame(draw);
  }
  function refresh() {
    dirty = true;
    if (!animation) animation = requestAnimationFrame(draw);
  }
  function hit(x, y) {
    const px = x / scale, py = y / scale + offset;
    let best = null, near = Math.max(view.pitch * 0.42, (touch === null ? 16 : 24) / scale);
    for (const w of view.targets) if (Math.abs(w.y - py) < view.pitch * 1.6 && px > w.from - near && px < w.to + near) {
      const far = reach(w, px, py, view);
      if (far < near) {
        near = far;
        best = w;
      }
    }
    return best;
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
      if (next && distance > (e.pointerType === "touch" ? 24 : 16) && gesture.index !== next.index) {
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
    on.struck();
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
  const visible = () => {
    const i = view.targets.findIndex((w) => height(w) - view.pitch * 0.4 * scale > view.top);
    return i < 0 ? view.targets.length - 1 : i;
  };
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
      const y2 = height(view.targets[focus]);
      if (y2 < view.top || y2 > foot()) {
        window.scrollBy({ top: y2 - foot() * 0.45, behavior: "instant" });
        settle();
      }
      if (!e.repeat) on.struck();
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
    if (reason) plain(reason);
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
    clearTimeout(patience);
    for (const [el, name, fn] of events) el.removeEventListener(name, fn);
    if (surface !== canvas) {
      surface.remove();
      canvas.classList.remove("failed");
    }
    renderer.dispose();
  } };
}
