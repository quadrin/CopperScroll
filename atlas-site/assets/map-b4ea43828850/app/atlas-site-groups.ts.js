// Only Atlas candidate buttons participate. Keep the finder independent.
export function groupSites(map, markers, lib) {
  var _canvas$closest;
  const canvas = map.getContainer();
  const surface = (_canvas$closest = canvas.closest('.map-surface')) !== null && _canvas$closest !== void 0 ? _canvas$closest : canvas;
  const groups = [];
  let frame = 0;
  function clear() {
    for (const {
      marker,
      button
    } of groups) {
      button.onclick = null;
      marker.remove();
    }
    groups.length = 0;
    for (const {
      marker,
      button
    } of markers) {
      marker.getElement().removeAttribute('data-grouped');
      marker.getElement().removeAttribute('data-distant');
      delete button.dataset.overviewName;
      delete button.dataset.labelSide;
    }
  }
  function refresh() {
    var _groups$find, _selected$x, _selected, _label$parentElement, _selected$y, _selected2, _groups$find$button, _groups$find2;
    frame = 0;
    const focus = (_groups$find = groups.find(g => g.button === document.activeElement)) === null || _groups$find === void 0 ? void 0 : _groups$find.sites[0];
    clear();
    if (canvas.inert || canvas.getAttribute('aria-hidden') === 'true' || (surface === null || surface === void 0 ? void 0 : surface.dataset.walking) === 'true') return;
    if (map.getZoom() >= 13) {
      // High pitches project distant markers into the strip of sky or
      // onto the model. Keep the local neighborhood and active pin.
      if (map.getPitch() > 32 && map.getZoom() > 15.5) {
        const c = map.getCenter();
        const range = Math.max(1250, canvas.clientWidth * 135000 / 2 ** map.getZoom());
        for (const {
          place,
          marker,
          button
        } of markers) {
          if (button.getAttribute('aria-pressed') !== 'true' && c.distanceTo([place.lon, place.lat]) > range) marker.getElement().dataset.distant = 'true';
        }
      }
      focus === null || focus === void 0 || focus.button.focus({
        preventScroll: true
      });
      return;
    }
    const pins = [];
    let selected;
    for (const site of markers) {
      if (site.marker.getElement().hidden) continue;
      const center = [site.place.lon, site.place.lat];
      const point = map.project(center);
      if (site.button.getAttribute('aria-pressed') === 'true') selected = point;else pins.push({
        center,
        point,
        sites: [site]
      });
    }
    // Merge nearby screen centres, recalculating after each merge to avoid
    // chaining a long line of sites into a single, distant button.
    for (let i = 0; i < pins.length; i++) {
      const pin = pins[i];
      const j = pins.findIndex((p, k) => k < i && pin.point.dist(p.point) < 38);
      if (j < 0) continue;
      const other = pins[j];
      const size = pin.sites.length + other.sites.length;
      pin.center = pin.center.map((x, k) => (x * pin.sites.length + other.center[k] * other.sites.length) / size);
      pin.point = map.project(pin.center);
      pin.sites.push(...other.sites);
      pins.splice(j, 1);
      i -= 2;
    }

    // Counts are UI, not new coordinates. Keep their targets clear of
    // individual pins, the active label, and counts already placed.
    const occupied = pins.filter(p => p.sites.length === 1).map(p => p.point);
    if (selected) occupied.push(selected);
    const label = canvas.querySelector('.site-pin.selected .pin-label');
    const above = canvas.clientWidth <= 365;
    const labelWidth = (label === null || label === void 0 ? void 0 : label.offsetWidth) || 0;
    const textX = ((_selected$x = (_selected = selected) === null || _selected === void 0 ? void 0 : _selected.x) !== null && _selected$x !== void 0 ? _selected$x : -Infinity) + (above ? -labelWidth / 2 : label !== null && label !== void 0 && (_label$parentElement = label.parentElement) !== null && _label$parentElement !== void 0 && _label$parentElement.hasAttribute('data-label-left') ? -labelWidth - 16 : 16);
    const textY = ((_selected$y = (_selected2 = selected) === null || _selected2 === void 0 ? void 0 : _selected2.y) !== null && _selected$y !== void 0 ? _selected$y : -Infinity) - (above ? 30 : 0);
    function freeOffset(point) {
      for (let r = 0; r <= 72; r += 6) {
        for (let a = 0; a < 24; a++) {
          const dx = Math.round(r * Math.cos(a * Math.PI / 12)),
            dy = Math.round(r * Math.sin(a * Math.PI / 12));
          const x = point.x + dx,
            y = point.y + dy;
          if (x > textX - 20 && x < textX + labelWidth + 20 && Math.abs(y - textY) < 34) continue;
          if (occupied.some(p => Math.hypot(x - p.x, y - p.y) < 39)) continue;
          if (point.y >= 22 && point.y < canvas.clientHeight - 22 && (y < 22 || y > canvas.clientHeight - 22)) continue;
          occupied.push({
            x,
            y
          });
          return [dx, dy];
        }
      }
      return [0, 0];
    }
    for (const {
      sites,
      center,
      point
    } of pins) {
      if (sites.length < 2) continue;
      for (const site of sites) site.marker.getElement().dataset.grouped = 'true';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'site-cluster';
      button.textContent = String(sites.length);
      button.title = 'Zoom to ' + sites.length + ' sites';
      button.setAttribute('aria-label', button.title + ': ' + sites.map(s => s.place.shortName).join(', '));
      button.onclick = event => {
        event.stopPropagation();
        map.easeTo({
          center,
          zoom: map.getZoom() + 2.4,
          duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 340
        });
      };
      const offset = freeOffset(point);
      const marker = new lib.Marker({
        element: button,
        offset
      }).setLngLat(center).addTo(map);
      groups.push({
        marker,
        button,
        sites,
        point: {
          x: point.x + offset[0],
          y: point.y + offset[1]
        }
      });
    }
    if (map.getZoom() < 12.9 && canvas.dataset.siteLabels !== 'true') {
      const reserved = occupied.map(({
        x,
        y
      }) => [x - 20, y - 20, x + 20, y + 20]);
      if (selected) reserved.push([textX - 4, textY - 17, textX + labelWidth + 4, textY + 17]);
      const box = canvas.getBoundingClientRect();
      for (const el of surface.querySelectorAll('.flow-dock,.flow-layers,.flow-zoom,.flow-back,.map-site-caption,.map-inline-panel')) {
        const b = el.getBoundingClientRect();
        reserved.push([b.left - box.left - 4, b.top - box.top - 4, b.right - box.left + 4, b.bottom - box.top + 4]);
      }
      const context = document.createElement('canvas').getContext('2d');
      context.font = '600 13px system-ui';
      function placeName(button, name, {
        x,
        y
      }) {
        const width = Math.ceil(context.measureText(name).width) + 16;
        for (const side of ['right', 'left']) {
          const a = side === 'right' ? x + 23 : x - 23 - width,
            b = a + width;
          if (a < 7 || b > canvas.clientWidth - 7 || y < 65 || y > canvas.clientHeight - 35 || b > canvas.clientWidth - 65 && y > canvas.clientHeight - 255) continue;
          if (reserved.some(([x1, y1, x2, y2]) => a <= x2 && b >= x1 && y + 15 >= y1 && y - 15 <= y2)) continue;
          button.dataset.overviewName = name;
          button.dataset.labelSide = side;
          reserved.push([a - 3, y - 15, b + 3, y + 15]);
          break;
        }
      }
      for (const {
        sites,
        button,
        point
      } of groups) {
        const inRegion = region => sites.filter(s => s.place.region === region).length / sites.length;
        if (inRegion('jerusalem') >= .85) placeName(button, 'Jerusalem area', point);else if (inRegion('jericho') >= .85 && sites.some(s => s.place.id.startsWith('jericho_'))) placeName(button, 'Jericho area', point);
      }
      for (const {
        sites,
        point
      } of pins) {
        if (sites.length !== 1) continue;
        const {
          button,
          place
        } = sites[0];
        placeName(button, place.shortName.split(/ · | \/ /)[0], point);
      }
    }
    if (focus) ((_groups$find$button = (_groups$find2 = groups.find(g => g.sites.includes(focus))) === null || _groups$find2 === void 0 ? void 0 : _groups$find2.button) !== null && _groups$find$button !== void 0 ? _groups$find$button : focus.button).focus({
      preventScroll: true
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  function zoom() {
    if (groups.length && map.getZoom() >= 13) schedule();
  }
  const observer = new MutationObserver(schedule);
  observer.observe(surface, {
    subtree: true,
    attributeFilter: ['aria-pressed', 'hidden', 'aria-hidden', 'data-walking', 'data-site-labels']
  });
  map.on('moveend', schedule);
  map.on('resize', schedule);
  map.on('zoom', zoom);
  map.once('remove', () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    map.off('moveend', schedule);
    map.off('resize', schedule);
    map.off('zoom', zoom);
    clear();
  });
  schedule();
}
