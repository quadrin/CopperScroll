import {warmAtlasMap} from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-map-runtime.ts.js';

// Native links and the router own navigation. The cue never gates the route.
function section(hash) {
  if (!hash || hash === '#home') return 'home';
  if (hash === '#what-is-the-copper-scroll') return 'intro';
  if (hash === '#changelog' || hash === '#field-notes') return 'notes';
  if (/^#(?:entry-[\da-z]+\/)?scroll\b/.test(hash)) return 'scroll';
  if (/^#(?:entry-[\da-z]+\/)?(?:2d|3d|site|history)\b/.test(hash) ||
      /^#entry-[\da-z]+$/.test(hash)) return 'map';
  return null;
}

export function installPageTurns() {
  // Pages provides #root. The hosted app renders directly into body.
  const root = document.getElementById('root') || document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = (node, type, fn, options = {}) =>
    node.addEventListener(type, fn, {...options, signal: events.signal});
  const progress = document.createElement('div');
  progress.id = 'page-progress';
  progress.setAttribute('role', 'status');
  progress.setAttribute('aria-atomic', 'true');
  progress.hidden = true;
  const paper = document.createElement('i'), label = document.createElement('span');
  paper.setAttribute('aria-hidden', 'true');
  progress.append(paper, label);
  document.body.append(progress);

  // Restore the page-sound setting from the original Atlas. Use the user's
  // activation to unlock audio, but play only when the page is actually ready.
  const key = 'atlas-paper-sound';
  let preference, audio, playing, generation = 0;
  try { preference = localStorage.getItem(key); } catch {}
  const audible = () => preference === 'on' || (preference !== 'off' && !reduced.matches);
  const control = document.createElement('button');
  const state = document.createElement('span');
  control.type = 'button';
  control.id = 'paper-sound';
  control.setAttribute('aria-label', 'Page sound');
  control.append('Page sound', state);
  function updateControl() {
    state.textContent = audible() ? 'On' : 'Off';
    control.setAttribute('aria-pressed', String(audible()));
  }
  updateControl();
  // The router can replace the entire header. Reuse one control across menus.
  listen(document, 'toggle', event => {
    const menu = event.target;
    if (menu.open && menu.matches?.('.atlas-site-nav .atlas-research-menu')) {
      const list = menu.querySelector(':scope > div');
      if (list && control.parentNode !== list) list.append(control);
    }
  }, {capture:true});
  listen(control, 'click', () => {
    preference = audible() ? 'off' : 'on';
    try { localStorage.setItem(key, preference); } catch {}
    updateControl();
  });
  function prepareAudio() {
    if (!audible()) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      audio ??= new Context();
      if (audio.state !== 'running') return audio.resume().catch(() => {});
    } catch {} // Muted or unavailable audio never prevents navigation.
  }
  function silence() {
    generation++;
    if (playing) {
      try { playing.stop(); } catch {}
      playing = null;
    }
  }
  function rustle(unlocked) {
    if (!audio || !audible()) return;
    const ticket = generation, start = performance.now();
    Promise.resolve(unlocked).then(() => {
      if (ticket !== generation || !audible() || document.hidden ||
          audio.state !== 'running' || performance.now() - start > 120) return;
      // The original 190 ms filtered noise sweep, timed to the 220 ms curl.
      const length = .19, now = audio.currentTime;
      const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
      const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2500, now);
      filter.frequency.exponentialRampToValueAtTime(750, now+length);
      gain.gain.setValueAtTime(.001, now);
      gain.gain.exponentialRampToValueAtTime(.065, now+.04);
      gain.gain.exponentialRampToValueAtTime(.001, now+length);
      source.buffer = buffer;
      source.connect(filter).connect(gain).connect(audio.destination);
      source.onended = () => {
        source.disconnect(); filter.disconnect(); gain.disconnect();
        if (playing === source) playing = null;
      };
      playing = source;
      source.start();
    }).catch(() => {}); // Audio output can change while the route loads.
  }

  let pending, frame, expiry, turningTo;
  const observer = new MutationObserver(check);
  const visibleMap = () => root.querySelector('.map-canvas:not([aria-hidden="true"])');

  function show(text) {
    if (label.textContent !== text) label.textContent = text;
    progress.hidden = false;
    document.body.classList.add('atlas-loading');
  }
  function stopTurn() {
    turningTo = null;
    root.classList.remove('paper-turn');
  }
  function finish(ready = false) {
    const turn = ready && pending?.turn && !document.hidden;
    const unlocked = pending?.unlocked;
    observer.disconnect();
    clearTimeout(expiry);
    cancelAnimationFrame(frame);
    pending = null;
    progress.hidden = true;
    document.body.classList.remove('atlas-loading');
    if (turn) rustle(unlocked);
    if (turn && !reduced.matches) {
      turningTo = location.hash;
      root.classList.add('paper-turn');
    }
  }
  function check() {
    // The router may canonicalize a site hash with replaceState.
    if (!pending || pending.kind !== section(location.hash)) return;
    if (root.querySelector('.atlas-startup[role=alert], .atlas-route-error')) return finish();
    if (root.querySelector('.atlas-startup')) return;
    switch (pending.kind) {
      case 'map': {
        // Scroll can keep the same map mounted but hidden.
        const map = visibleMap();
        if (!map) return;
        if (map.dataset.mapFrame === 'unavailable' || root.querySelector('.map-status button')) return finish();
        if (map.dataset.mapFrame !== 'ready') return;
        if (map.closest('.map-surface')?.dataset.siteState === 'loading') {
          show('Loading 3D site…');
          return;
        }
        break;
      }
      case 'home': if (!root.querySelector('.manuscript canvas')) return; break;
      case 'scroll': if (!root.querySelector('.reading-desk')) return; break;
      // Both the full introduction and the shorter reviewed edition use this link.
      case 'intro': if (!root.querySelector('.atlas-intro-link[aria-current="page"]')) return; break;
      case 'notes': if (!root.querySelector('.fa-title')) return; break;
    }
    finish(true);
  }
  function begin(kind, turn) {
    if (pending) finish();
    stopTurn();
    pending = {kind, turn, unlocked:turn ? prepareAudio() : undefined};
    observer.observe(root, {subtree: true, childList: true, attributes: true,
      attributeFilter: ['data-map-frame', 'data-site-state', 'aria-hidden', 'aria-current']});
    progress.dataset.kind = kind;
    show(kind === 'map' ? 'Loading map…' : kind === 'scroll' ? 'Opening Scroll…' : 'Opening page…');
    frame = requestAnimationFrame(check);
    // Safety cleanup only. A stalled request never earns a success animation.
    expiry = setTimeout(() => finish(), 30000);
    check();
  }

  listen(document, 'click', event => {
    const link = event.target.closest?.('.atlas-site-nav a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || link.hasAttribute('download') ||
        (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname ||
        url.search !== location.search || !url.hash || url.hash === location.hash) return;
    const kind = section(url.hash);
    // Same-section inspector changes, inventory and external links stay native.
    if (!kind || kind === section(location.hash) || new URLSearchParams(url.hash.split('?')[1]).has('inspect')) return;
    if (kind === 'map' && !root.querySelector('.map-canvas')) warmAtlasMap();
    begin(kind, true);
  });
  function routeChanged() {
    const kind = section(location.hash);
    if (pending?.kind === kind) return check();
    // Cached routes can commit during popstate, before hashchange arrives.
    if (turningTo === location.hash) return;
    if (pending) finish();
    stopTurn();
    if (kind === 'map' && !visibleMap()) {
      if (!root.querySelector('.map-canvas')) warmAtlasMap();
      begin(kind, false);
    }
  }
  listen(window, 'hashchange', routeChanged);
  // Some in-app actions use pushState and do not fire hashchange.
  listen(window, 'atlas:modechange', routeChanged);
  function interrupt() {
    silence();
    stopTurn();
    if (pending) pending.turn = false;
  }
  for (const type of ['pointerdown', 'wheel', 'keydown']) {
    listen(window, type, interrupt, {capture: true, passive: true});
  }
  for (const type of ['animationend', 'animationcancel']) {
    listen(root, type, e => {if (e.target === root && e.animationName === 'turn-sheet') stopTurn()});
  }
  listen(reduced, 'change', () => { updateControl(); if (reduced.matches) interrupt(); });
  listen(window, 'pagehide', () => {finish(); interrupt()});
  // Requests from the 3D view, Walk and Retry get feedback without a page turn.
  const mapObserver = new MutationObserver(() => {
    if (pending || section(location.hash) !== 'map') return;
    const map = visibleMap();
    if (map && (map.dataset.mapFrame === 'loading' ||
        map.closest('.map-surface')?.dataset.siteState === 'loading')) begin('map', false);
  });
  mapObserver.observe(root, {subtree: true, attributes: true,
    attributeFilter: ['data-site-state', 'data-map-frame', 'aria-hidden']});
  routeChanged();
  return () => {
    finish();
    stopTurn();
    mapObserver.disconnect();
    events.abort();
    silence();
    control.remove();
    if (audio) audio.close().catch(() => {});
    progress.remove();
  };
}

installPageTurns();
