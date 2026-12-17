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
    const turn = ready && pending?.turn && !reduced.matches && !document.hidden;
    observer.disconnect();
    clearTimeout(expiry);
    cancelAnimationFrame(frame);
    pending = null;
    progress.hidden = true;
    document.body.classList.remove('atlas-loading');
    if (turn) {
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
    pending = {kind, turn};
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
    // A book has already opened. Preserve loading feedback without a second roll.
    begin(kind, !link.hasAttribute('data-shelf-transition'));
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
    stopTurn();
    if (pending) pending.turn = false;
  }
  for (const type of ['pointerdown', 'wheel', 'keydown']) {
    listen(window, type, interrupt, {capture: true, passive: true});
  }
  for (const type of ['animationend', 'animationcancel']) {
    listen(root, type, e => {if (e.target === root && e.animationName === 'turn-sheet') stopTurn()});
  }
  listen(reduced, 'change', () => { if (reduced.matches) interrupt(); });
  listen(window, 'pagehide', () => {finish(); stopTurn()});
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
    progress.remove();
  };
}

installPageTurns();
