import * as T from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/three.js';
import { siteStyle } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-materials.ts.js';

// Site models built in a Minecraft Java Edition server and read back from its saved
// world (scripts/minecraft/build-world.mjs). The files hold block faces and the sky
// light Minecraft computed for them; nothing else from the game is used. Block
// textures below are original pixel art in each site's photo-derived colours.

const base = () => {
  var _env$BASE_URL, _env;
  return (_env$BASE_URL = (_env = {"BASE_URL":"/CopperScroll/atlas-site/","VITE_WSRP_PHOTO_SITE":"","PROD":true}) === null || _env === void 0 ? void 0 : _env.BASE_URL) !== null && _env$BASE_URL !== void 0 ? _env$BASE_URL : '/';
};
let index;
export function minecraftIndex() {
  return index !== null && index !== void 0 ? index : index = fetch(`${base()}minecraft/index.json`).then(r => r.ok ? r.json() : null).catch(() => null);
}

// A traced plan's reconstruction layers are separate builds, keyed `<plan>@<layer>`.
export const buildKey = (planId, layer) => layer && layer !== 'remains' ? `${planId}@${layer}` : planId;
// The Ancient ground view has its own builds, keyed `<build>.bare`: the same blocks without today's
// mapped features, paving or green ground, and with the view's published pads (atlas-ancient-ground.ts).
export const bareKey = key => `${key}.bare`;
// A bare build carries the pads it was built with (null for none).
export async function loadMinecraftBuild(planId, placeId, layer, bare = false) {
  var _site$readback$mismat, _site$readback, _site$pads, _site$surroundings;
  const list = await minecraftIndex(),
    key = buildKey(planId, layer),
    site = list === null || list === void 0 ? void 0 : list.sites[bare ? bareKey(key) : key];
  if (!(site !== null && site !== void 0 && site.file) || site.terrainPlace && site.terrainPlace !== placeId) return null;
  const build = await loadBuildFile(site.file, list, (_site$readback$mismat = (_site$readback = site.readback) === null || _site$readback === void 0 ? void 0 : _site$readback.mismatches) !== null && _site$readback$mismat !== void 0 ? _site$readback$mismat : null);
  if (build && bare) build.pads = (_site$pads = site.pads) !== null && _site$pads !== void 0 ? _site$pads : null;
  // Coarser terrain rings around a plan with the wide terrain patch.
  if (build && (_site$surroundings = site.surroundings) !== null && _site$surroundings !== void 0 && _site$surroundings.length) build.rings = (await Promise.all(site.surroundings.map(key => {
    var _ring$readback$mismat, _ring$readback;
    const ring = list.sites[key];
    return ring !== null && ring !== void 0 && ring.file ? loadBuildFile(ring.file, list, (_ring$readback$mismat = (_ring$readback = ring.readback) === null || _ring$readback === void 0 ? void 0 : _ring$readback.mismatches) !== null && _ring$readback$mismat !== void 0 ? _ring$readback$mismat : null) : null;
  }))).filter(b => !!b);
  return build;
}
async function loadBuildFile(file, list, mismatches) {
  const response = await fetch(`${base()}minecraft/${file}`);
  if (!response.ok) return null;
  let bytes = new Uint8Array(await response.arrayBuffer());
  // A host may already have removed the gzip layer through Content-Encoding.
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    length = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)));
  let offset = 4 + length;
  const groups = header.groups.map(g => {
    const quads = new Uint16Array(buffer, offset, g.quads * 6);
    offset += g.quads * 12;
    return {
      material: g.material,
      feature: g.feature,
      quads
    };
  });
  return {
    header,
    groups,
    edition: list.minecraft.edition,
    version: list.minecraft.version,
    mismatches
  };
}

// The mapped surroundings of a plan placed in its setting (atlas/public/context), or null.
export async function loadSiteContext(planId) {
  const {
      siteContext
    } = await import('/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-model-context.ts.js'),
    entry = siteContext(planId);
  if (!entry) return null;
  const response = await fetch(`${base()}${entry.features}`);
  if (!response.ok) return null;
  return (await response.json()).features;
}

// Minecraft-style brightness for sky light 0–15, with a floor of 40 % so the walls of caves,
// chambers and tunnels keep their detail; the light still falls off into them.
export const skyBrightness = level => {
  const f = level / 15;
  return .4 + .6 * f / (4 - 3 * f);
};
function random(seed) {
  let n = seed >>> 0;
  return () => {
    n = Math.imul(n, 1664525) + 1013904223 >>> 0;
    return n / 4294967296;
  };
}
// One 16 × 16 tile per block face. The mean colour is the site's photo-derived base.
function pixelTexture(material, planId, masonry) {
  var _setting$material;
  const style = siteStyle(planId),
    n = 16,
    tone = new Float32Array(n * n),
    rand = random(material * 977 + planId.length * 31);
  // Codes 8–11 are the modern setting of a registered site: leaves, wood, green ground and asphalt.
  const setting = {
    8: '#6f7a4c',
    9: '#6b5a43',
    10: '#8a8a5c',
    11: '#5d5b56'
  };
  const colour = material === 7 ? new T.Color(style.stone).lerp(new T.Color('#f4efe3'), .62) : new T.Color((_setting$material = setting[material]) !== null && _setting$material !== void 0 ? _setting$material : material === 1 ? style.soil : material === 2 ? style.rock : material === 5 ? style.plaster : material === 6 ? '#b56b42' : style.stone);
  for (let i = 0; i < n * n; i++) tone[i] = 1 + (rand() - .5) * (material === 5 || material === 7 ? .05 : material === 3 ? .07 : material === 8 ? .34 : material === 11 ? .06 : .16);
  const set = (x, y, f) => {
    tone[(y + n) % n * n + (x + n) % n] *= f;
  };
  if (material === 1) {
    for (let k = 0; k < 9; k++) {
      const x = Math.floor(rand() * n),
        y = Math.floor(rand() * n),
        f = rand() < .5 ? .78 : 1.18;
      set(x, y, f);
      set(x + 1, y, f);
    }
  } else if (material === 9) {
    for (let x = 0; x < n; x += 3) for (let y = 0; y < n; y++) set(x, y, .82);
  } else if (material === 2) {
    for (let y = 0; y < n; y += 5 + Math.floor(rand() * 2)) for (let x = 0; x < n; x++) if (rand() < .8) set(x, y + Math.round(Math.sin(x * .7) * .6), .86);
  } else if (material === 3) {
    for (let k = 0; k < n; k++) {
      set(k, 0, .93);
      set(0, k, .93);
      set(k, n - 1, .9);
      set(n - 1, k, .9);
    }
  }
  // Restored (drawn only by a published reconstruction): pale, with a dashed outline.
  else if (material === 7) {
    for (let k = 0; k < n; k++) if (k % 4 < 2) {
      set(k, 0, .78);
      set(0, k, .78);
    }
  } else if (material === 6) {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const a = x % 8,
        b = y % 8;
      if (a === 0 || b === 0) set(x, y, 1.12);
      if (a === 7 || b === 7) set(x, y, .82);
    }
  } else if (material === 4) {
    if (masonry === 'rubble') {
      // Irregular fieldstones: nearest-seed cells with dark joints between them.
      const seeds = Array.from({
        length: 7
      }, () => [rand() * n, rand() * n, .84 + rand() * .3]);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        let first = 99,
          second = 99,
          owner = 0;
        seeds.forEach(([sx, sy], i) => {
          for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) {
            const d = Math.hypot(x + .5 - sx - ox, y + .5 - sy - oy);
            if (d < first) {
              second = first;
              first = d;
              owner = i;
            } else if (d < second) second = d;
          }
        });
        set(x, y, seeds[owner][2] * (second - first < 1.1 ? .68 : 1));
      }
    } else {
      const rows = masonry === 'ashlar' ? 1 : masonry === 'mudbrick' ? 4 : 2,
        width = masonry === 'ashlar' ? 16 : masonry === 'mudbrick' ? 8 : 16,
        h = n / rows;
      for (let r = 0; r < rows; r++) {
        const shift = r % 2 * width / 2,
          block = .9 + rand() * .2;
        for (let y = r * h; y < (r + 1) * h; y++) for (let x = 0; x < n; x++) {
          const joint = y === r * h || (x + shift) % width === 0;
          set(x, y, joint ? .74 : block);
        }
      }
    }
  }
  const data = new Uint8Array(n * n * 4);
  let mean = 0;
  for (const t of tone) mean += t / (n * n);
  const srgb = colour.clone().convertLinearToSRGB();
  for (let i = 0; i < n * n; i++) {
    const f = tone[i] / mean;
    data.set([Math.min(255, srgb.r * 255 * f), Math.min(255, srgb.g * 255 * f), Math.min(255, srgb.b * 255 * f), 255], i * 4);
  }
  const texture = new T.DataTexture(data, n, n);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.NearestFilter;
  texture.minFilter = T.NearestMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
export function minecraftMeshes(build, planId) {
  const {
      size: s,
      half: h,
      origin: [x0, y0, z0],
      dims: [nx,, nz],
      masonry,
      features
    } = build.header,
    group = new T.Group(),
    textures = new Map();
  const c = [0, 0, 0],
    corner = (axis, plane, ua, va, u, v) => {
      c[axis] = plane;
      c[ua] = u;
      c[va] = v;
      return [x0 + c[0] * s, y0 + c[1] * h, z0 + c[2] * s, c[0], c[1], c[2]];
    };
  for (const g of build.groups) {
    const count = g.quads.length / 6,
      position = new Float32Array(count * 12),
      normal = new Float32Array(count * 12),
      uv = new Float32Array(count * 8),
      colour = new Float32Array(count * 12),
      index = new Uint32Array(count * 6);
    for (let q = 0; q < count; q++) {
      const o = q * 6,
        dir = g.quads[o] & 7,
        light = g.quads[o] >> 3,
        plane = g.quads[o + 1],
        u0 = g.quads[o + 2],
        v0 = g.quads[o + 3],
        u1 = g.quads[o + 4],
        v1 = g.quads[o + 5];
      const axis = dir >> 1,
        sign = dir & 1 ? -1 : 1,
        [ua, va] = axis === 0 ? [2, 1] : axis === 1 ? [0, 2] : [0, 1];
      let corners = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => corner(axis, plane, ua, va, u, v));
      // Wind each face so that it looks outward along its direction.
      const a = corners[0],
        b = corners[1],
        d = corners[3],
        cross = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])];
      if (cross[axis] * sign < 0) corners = [corners[0], corners[3], corners[2], corners[1]];
      const shade = skyBrightness(light);
      corners.forEach((p, k) => {
        position.set([p[0], p[1], p[2]], q * 12 + k * 3);
        const nrm = [0, 0, 0];
        nrm[axis] = sign;
        normal.set(nrm, q * 12 + k * 3);
        colour.set([shade, shade, shade], q * 12 + k * 3);
        // Texture coordinates in blocks: one tile per block, half a tile on a slab's side.
        uv.set(axis === 0 ? [p[5], p[4] / 2] : axis === 1 ? [p[3], p[5]] : [p[3], p[4] / 2], q * 8 + k * 2);
      });
      index.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(position, 3));
    geometry.setAttribute('normal', new T.BufferAttribute(normal, 3));
    geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geometry.setAttribute('color', new T.BufferAttribute(colour, 3));
    geometry.setIndex(new T.BufferAttribute(index, 1));
    geometry.computeBoundingSphere();
    let map = textures.get(g.material);
    if (!map) {
      map = pixelTexture(g.material, planId, masonry);
      textures.set(g.material, map);
    }
    const material = new T.MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 1,
      metalness: 0
    });
    material.name = `${planId}-minecraft-${build.header.materials[g.material]}`;
    const mesh = new T.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.walkSurface = true;
    mesh.userData.minecraft = true;
    if (g.feature) mesh.userData.featureId = features[g.feature - 1];
    group.add(mesh);
  }
  return {
    group,
    domain: {
      minX: x0,
      maxX: x0 + nx * s,
      minZ: z0,
      maxZ: z0 + nz * s
    }
  };
}
const PILOT_GROUND = new Set(['qumran-ground', 'qumran-ridge-back', 'connected-limestone-bed']);
// Replace the model's architecture with the blocks. Outside the block area the smooth
// terrain and its scattered stones stay, so the view keeps its landscape context.
export function applyMinecraftBuild(model, build, planId) {
  var _build$rings, _build$version, _build$rings2;
  const near = minecraftMeshes(build, planId),
    rings = ((_build$rings = build.rings) !== null && _build$rings !== void 0 ? _build$rings : []).map(ring => minecraftMeshes(ring, planId)),
    group = near.group;
  for (const ring of rings) {
    ring.group.children.forEach(m => m.userData.minecraftRing = true);
    group.add(...ring.group.children);
  }
  // The smooth terrain stays only outside the outermost block area.
  const domain = [near, ...rings].reduce((a, b) => ({
    minX: Math.min(a.minX, b.domain.minX),
    maxX: Math.max(a.maxX, b.domain.maxX),
    minZ: Math.min(a.minZ, b.domain.minZ),
    maxZ: Math.max(a.maxZ, b.domain.maxZ)
  }), near.domain);
  const root = model.root,
    inside = (x, z) => x > domain.minX && x < domain.maxX && z > domain.minZ && z < domain.maxZ;
  root.updateMatrixWorld(true);
  const p = new T.Vector3(),
    m = new T.Matrix4(),
    hidden = new T.Matrix4().makeScale(0, 0, 0),
    remove = [];
  for (const child of root.children) {
    const ground = child.userData.siteContext === 'ground' || PILOT_GROUND.has(child.name);
    if (ground && child instanceof T.Mesh) {
      const position = child.geometry.getAttribute('position'),
        old = child.geometry.getIndex(),
        kept = [];
      for (let t = 0; t < ((_old$count = old === null || old === void 0 ? void 0 : old.count) !== null && _old$count !== void 0 ? _old$count : position.count); t += 3) {
        var _old$count;
        const ids = [0, 1, 2].map(k => old ? old.getX(t + k) : t + k);
        let x = 0,
          z = 0;
        for (const id of ids) {
          p.fromBufferAttribute(position, id).applyMatrix4(child.matrixWorld);
          x += p.x / 3;
          z += p.z / 3;
        }
        if (!inside(x, z)) kept.push(...ids);
      }
      child.geometry.setIndex(kept);
      continue;
    }
    const details = child.userData.siteContext === 'details' ? child.children : child instanceof T.InstancedMesh && child.userData.walkDetail ? [child] : null;
    if (details) {
      for (const mesh of details) if (mesh instanceof T.InstancedMesh) {
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, m);
          p.setFromMatrixPosition(m).applyMatrix4(mesh.matrixWorld);
          if (inside(p.x, p.z)) mesh.setMatrixAt(i, hidden);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
      continue;
    }
    remove.push(child);
  }
  for (const child of remove) {
    root.remove(child);
    child.traverse(o => {
      var _mesh$geometry;
      const mesh = o;
      (_mesh$geometry = mesh.geometry) === null || _mesh$geometry === void 0 || _mesh$geometry.dispose();
    });
  }
  // The blocks are in the source model's world frame; the root carries the centring offset.
  group.position.copy(root.position).negate();
  group.name = 'minecraft-build';
  root.add(group);
  model.selectable.length = 0;
  group.children.forEach(mesh => {
    if (mesh.userData.featureId) model.selectable.push(mesh);
  });
  model.note = `Minecraft build · ${model.note}`;
  model.assumptions.unshift(`Minecraft build: this source model was converted to blocks of ${build.header.size} ${model.units === 'metres' ? 'm' : 'model units'} (half blocks ${build.header.half}), placed by a Minecraft ${build.edition} ${(_build$version = build.version) !== null && _build$version !== void 0 ? _build$version : ''} server, saved, and read back from the world’s region files${build.mismatches === 0 ? ' with every block as placed' : ''}. Each face is shaded by the sky light Minecraft computed for it, so covered tunnels, cisterns and caves are darker. Rounding to the block size can move an edge or a height by up to half a block; the blocks add no detail to the source model. Block textures are original pixel art in the site’s photo-derived colours, not the game’s textures. Outside the block area the smooth terrain is shown.${build.header.bare ? ' These blocks were built for the Ancient ground view, without today’s mapped features.' : ''}${(_build$rings2 = build.rings) !== null && _build$rings2 !== void 0 && _build$rings2.length ? ` Around the site, modern terrain is built in coarser blocks (${build.rings.map(r => `${r.header.size} m`).join(', then ')}) out to the edge of the wider elevation patch; it is today's ground, not the ancient surface.` : ''}`);
  return model;
}
