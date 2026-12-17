import { LngLat } from '/CopperScroll/atlas-site/assets/maplibre-gl-CCHJmEuA.js';
import { Vector3 } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/three.js';
import { WalkCharacter, WalkInput } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-walk-physics.ts.js';

// A fixed camera, e.g. a photo's viewpoint: eye in the site frame, bearing clockwise from north, pitch above
// the horizon, vertical field of view. While one is set, walking and looking are frozen.

export function startMapWalk(map, site, onChange, start, options = {}) {
  const before = {
    center: map.getCenter(),
    zoom: map.getZoom(),
    pitch: map.getPitch(),
    bearing: map.getBearing(),
    padding: map.getPadding(),
    elevation: map.getCenterElevation()
  };
  const maxZoom = map.getMaxZoom(),
    maxPitch = map.getMaxPitch(),
    fov = map.getVerticalFieldOfView(),
    clamped = map.getCenterClampedToGround(),
    canvas = map.getCanvas();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const input = new WalkInput();
  let bearing = 0,
    pitch = 86,
    phase = 0,
    viewFov = 70,
    bobWeight = 0,
    frame = 0,
    previous = performance.now(),
    drag = null,
    press = null,
    swings = 0,
    blockedFrames = 0,
    lastReport = 0,
    view = null,
    viewSpawn = '';
  function initial() {
    var _site$model$markers$g, _entrance$x;
    bearing = 0;
    pitch = 86;
    if (start) {
      bearing = before.bearing;
      return site.local(...start);
    }
    if (site.model.walkStart) {
      bearing = site.model.walkStart.bearing;
      pitch = site.model.walkStart.pitch;
      return site.model.walkStart.position;
    }
    const entrance = (_site$model$markers$g = site.model.markers.get('D')) !== null && _site$model$markers$g !== void 0 ? _site$model$markers$g : site.model.markers.get('north-mouth');
    return [(_entrance$x = entrance === null || entrance === void 0 ? void 0 : entrance.x) !== null && _entrance$x !== void 0 ? _entrance$x : 0, entrance ? entrance.z + 10 : site.span * .35];
  }
  const startAt = initial(),
    resume = options.resume;
  const at = resume ? [resume.eye[0], resume.eye[2]] : startAt;
  if (resume) {
    bearing = resume.bearing;
    pitch = 90 + resume.pitch;
    viewFov = resume.fov;
  }
  const body = new WalkCharacter(() => site.collisionWorld(), new Vector3(at[0], 0, at[1]));
  let walkingView,
    lastBase = NaN;
  // Only enter the walking state after a full body fits on modeled ground.
  canvas.dataset.walkPosition = body.eye.toArray().join(',');
  const regionalLayers = map.getStyle().layers.filter(layer => 'source' in layer).map(layer => {
    var _map$getLayoutPropert;
    return {
      id: layer.id,
      visibility: (_map$getLayoutPropert = map.getLayoutProperty(layer.id, 'visibility')) !== null && _map$getLayoutPropert !== void 0 ? _map$getLayoutPropert : 'visible'
    };
  });
  for (const layer of regionalLayers) map.setLayoutProperty(layer.id, 'visibility', 'none');
  const handlers = [map.dragPan, map.dragRotate, map.scrollZoom, map.doubleClickZoom, map.touchZoomRotate, map.keyboard],
    enabled = handlers.map(h => h.isEnabled());
  handlers.forEach(h => h.disable());
  map.stop();
  map.setMaxZoom(25);
  map.setMaxPitch(145);
  map.setCenterClampedToGround(false);
  map.setVerticalFieldOfView(viewFov);
  // MapLibre's terrain safety correction also runs with center clamping off.
  // A missing DEM sample is zero: below-sea-level sites can jump hundreds of
  // metres upwards. The physical character already resolves ground/ceilings;
  // its camera must be the final authority after that map correction.
  map.setTransformCameraUpdate(() => walkingView !== null && walkingView !== void 0 ? walkingView : {});
  function apply(force = false) {
    // A fixed view (a photo's viewpoint) replaces the body's eye, bearing and pitch, without head bob.
    const eye = view ? new Vector3(...view.eye) : body.eye,
      foot = body.feet,
      look = view ? view.bearing : bearing,
      tilt = view ? 90 + view.pitch : pitch,
      from = site.location(eye.x, eye.z),
      angle = look * Math.PI / 180,
      ahead = site.location(eye.x + Math.sin(angle) * 20, eye.z - Math.cos(angle) * 20),
      headBob = view ? 0 : Math.sin(phase * 2) * .025 * bobWeight * (body.crouched ? .3 : 1),
      altitude = site.baseElevation() + .2 + eye.y + headBob;
    // MapLibre's terrain calculation is singular when the view is exactly
    // horizontal. Nudge the target by under 0.35 mm at 20 m, keeping the eye fixed.
    const down = 90 - tilt;
    const angleDown = Math.abs(down) < .001 ? down < 0 ? -.001 : .001 : down;
    const options = map.calculateCameraOptionsFromTo(new LngLat(...from), altitude, new LngLat(...ahead), altitude - Math.tan(angleDown * Math.PI / 180) * 20);
    lastBase = site.baseElevation();
    walkingView = {
      center: LngLat.convert(options.center),
      zoom: options.zoom,
      pitch: options.pitch,
      bearing: options.bearing,
      elevation: options.elevation
    };
    canvas.dataset.walkPosition = eye.toArray().map(n => n.toFixed(3)).join(',');
    canvas.dataset.walkFeet = foot.toArray().map(n => n.toFixed(3)).join(',');
    canvas.dataset.walkView = view ? 'fixed' : 'walking';
    canvas.dataset.walkGrounded = String(body.grounded);
    canvas.dataset.walkFlying = String(body.flying);
    canvas.dataset.walkSprint = String(body.sprinting);
    canvas.dataset.walkCrouch = String(body.crouched);
    canvas.dataset.walkBlocked = String(body.blocked);
    canvas.dataset.walkBlockedFrames = String(blockedFrames);
    canvas.dataset.walkSpeed = Math.hypot(body.velocity.x, body.velocity.z).toFixed(3);
    canvas.dataset.walkTriangles = String(site.collisionWorld().triangles);
    map.jumpTo({
      ...options,
      padding: {
        top: 0,
        bottom: 0,
        left: 0,
        right: 0
      }
    });
    canvas.dataset.walkPitch = map.getPitch().toFixed(2);
    canvas.dataset.walkFov = (view ? view.fov : viewFov).toFixed(2);
    site.setWalker(view ? null : {
      feet: foot.toArray(),
      bearing: angle,
      crouched: body.crouched,
      phase,
      moving: !reducedMotion && body.grounded && Math.hypot(body.velocity.x, body.velocity.z) > .1,
      swings
    });
    if (force || performance.now() - lastReport > 100) {
      onChange(eye.toArray());
      lastReport = performance.now();
    }
  }
  function reset() {
    input.clear();
    const at = initial();
    body.spawn(new Vector3(at[0], 0, at[1]));
    phase = 0;
    bobWeight = 0;
    viewFov = 70;
    map.setVerticalFieldOfView(viewFov);
    apply(true);
  }
  const look = (dx, dy) => {
    if (view) return;
    bearing += dx * .23;
    pitch = Math.max(25, Math.min(145, pitch + dy * .16));
    apply(true);
  };
  // A left click with the mouse captured, or a press without a drag, swings the arm.
  // With a pick handler (the measuring tool), a click picks a point instead: at the centre while the mouse is captured.
  const pick = (x, y) => {
    var _options$onPick;
    return !!((_options$onPick = options.onPick) !== null && _options$onPick !== void 0 && _options$onPick.call(options, x, y));
  };
  const down = e => {
    if (e.button !== 0) return;
    if (document.pointerLockElement === canvas) {
      const r = canvas.getBoundingClientRect();
      if (!pick(r.left + r.width / 2, r.top + r.height / 2)) swings++;
      apply();
      return;
    }
    canvas.focus();
    canvas.setPointerCapture(e.pointerId);
    drag = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId
    };
    press = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now()
    };
  };
  const move = e => {
    if (!drag || drag.id !== e.pointerId) return;
    look(e.clientX - drag.x, e.clientY - drag.y);
    drag = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId
    };
  };
  const up = e => {
    if (press && e.type === 'pointerup' && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5 && performance.now() - press.t < 400) {
      if (!pick(e.clientX, e.clientY)) swings++;
      apply();
    }
    press = null;
    drag = null;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  };
  const lockedLook = e => {
    if (document.pointerLockElement === canvas) look(e.movementX, e.movementY);
  };
  const lock = e => {
    if (!window.matchMedia('(hover: hover)').matches || !canvas.requestPointerLock) return;
    e.preventDefault();
    void Promise.resolve(canvas.requestPointerLock()).catch(() => {});
  };
  const controls = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'control', ' '];
  const keydown = e => {
    if (e.key === 'Escape' && document.pointerLockElement === canvas) {
      e.stopPropagation();
      document.exitPointerLock();
      return;
    }
    if (view || e.target.closest('input,select,textarea,button')) return;
    const key = e.key.toLowerCase();
    if (controls.includes(key)) {
      e.preventDefault();
      if (!e.repeat) input.press(key);
    } else if (key === 'r') {
      e.preventDefault();
      reset();
    }
  };
  const keyup = e => input.release(e.key.toLowerCase()),
    blur = () => {
      input.clear();
      body.velocity.set(0, 0, 0);
      apply(true);
    };
  const resize = () => apply(true);
  map.on('resize', resize);
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('dblclick', lock);
  document.addEventListener('mousemove', lockedLook);
  document.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', blur);
  function tick(now) {
    const dt = Math.min((now - previous) / 1000, .1);
    previous = now;
    if (view) {
      if (Math.abs(site.baseElevation() - lastBase) > .001) apply();
      frame = requestAnimationFrame(tick);
      return;
    }
    const old = body.eye,
      oldStance = `${body.grounded}/${body.crouched}/${body.sprinting}/${body.flying}`,
      intent = input.read(bearing * Math.PI / 180);
    body.advance(dt, intent);
    if (body.blocked) blockedFrames++;
    const eye = body.eye,
      speed = Math.hypot(body.velocity.x, body.velocity.z);
    phase += Math.hypot(eye.x - old.x, eye.z - old.z) * 3;
    // Minecraft widens the view by a tenth while flying, and more while sprinting.
    const blend = 1 - Math.exp(-12 * dt),
      targetFov = reducedMotion ? 70 : (body.sprinting && speed > .5 && !body.blocked ? 81 : 70) * (body.flying ? 1.1 : 1);
    const nextFov = viewFov + (targetFov - viewFov) * blend,
      nextBob = bobWeight + ((!reducedMotion && body.grounded ? Math.min(speed / 4.317, 1) : 0) - bobWeight) * blend;
    const viewChanged = Math.abs(nextFov - viewFov) > .001 || Math.abs(nextBob - bobWeight) > .0001;
    viewFov = Math.abs(nextFov - targetFov) < .01 ? targetFov : nextFov;
    bobWeight = nextBob < .001 ? 0 : nextBob;
    if (viewChanged) map.setVerticalFieldOfView(viewFov);
    const stanceChanged = oldStance !== `${body.grounded}/${body.crouched}/${body.sprinting}/${body.flying}`;
    if (body.eye.distanceToSquared(old) > 1e-10 || stanceChanged || intent.forward || intent.right || intent.jump || intent.fly || viewChanged || Math.abs(site.baseElevation() - lastBase) > .001) apply(stanceChanged);
    frame = requestAnimationFrame(tick);
  }
  apply(true);
  frame = requestAnimationFrame(tick);
  canvas.focus();
  return {
    keys: input.keys,
    press: key => input.press(key),
    release: key => input.release(key),
    toggleSprint: () => {
      input.toggleSprint();
      apply(true);
    },
    toggleCrouch: () => input.toggleCrouch(),
    toggleFly: () => {
      input.toggleFly();
      canvas.focus();
    },
    reset,
    position: () => body.eye.toArray(),
    stance: () => ({
      sprinting: body.sprinting,
      sprintEnabled: input.sprintEnabled,
      crouched: body.crouched,
      grounded: body.grounded,
      flying: body.flying
    }),
    setView(next) {
      if (next) {
        input.clear();
        body.velocity.set(0, 0, 0);
        if (document.pointerLockElement === canvas) document.exitPointerLock();
        view = {
          eye: [...next.eye],
          bearing: next.bearing,
          pitch: Math.max(-65, Math.min(55, next.pitch)),
          fov: Math.max(1, Math.min(150, next.fov))
        };
        // The walker stands at the viewpoint, so leaving the view continues from there.
        const spot = `${next.eye[0].toFixed(2)},${next.eye[2].toFixed(2)}`;
        if (spot !== viewSpawn) {
          viewSpawn = spot;
          try {
            body.spawn(new Vector3(next.eye[0], 0, next.eye[2]));
          } catch {/* no standing space: the walker stays */}
        }
        map.setVerticalFieldOfView(view.fov);
      } else if (view) {
        bearing = view.bearing;
        pitch = 90 + view.pitch;
        view = null;
        viewSpawn = '';
        bobWeight = 0;
        viewFov = 70;
        map.setVerticalFieldOfView(viewFov);
      }
      apply(true);
    },
    camera: () => view ? {
      eye: [...view.eye],
      bearing: view.bearing,
      pitch: view.pitch,
      fov: view.fov
    } : {
      eye: body.eye.toArray(),
      bearing: (bearing % 360 + 360) % 360,
      pitch: pitch - 90,
      fov: viewFov
    },
    stop() {
      cancelAnimationFrame(frame);
      input.clear();
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      site.setWalker(null);
      map.off('resize', resize);
      map.setTransformCameraUpdate(null);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('dblclick', lock);
      document.removeEventListener('mousemove', lockedLook);
      document.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('blur', blur);
      handlers.forEach((h, i) => {
        if (enabled[i]) h.enable();
      });
      map.setCenterClampedToGround(clamped);
      map.setMaxZoom(maxZoom);
      map.setMaxPitch(maxPitch);
      map.setVerticalFieldOfView(fov);
      map.jumpTo(before);
      for (const layer of regionalLayers) if (map.getLayer(layer.id)) map.setLayoutProperty(layer.id, 'visibility', layer.visibility);
      for (const key of Object.keys(canvas.dataset)) if (key.startsWith('walk')) delete canvas.dataset[key];
    }
  };
}
