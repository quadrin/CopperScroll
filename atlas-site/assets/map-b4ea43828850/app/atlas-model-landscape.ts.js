import * as T from "/CopperScroll/atlas-site/assets/map-b4ea43828850/deps/three.js";
import patches from "/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-model-terrain.json.js";
import { cloneSiteMaterial, chippedBlock } from '/CopperScroll/atlas-site/assets/map-b4ea43828850/app/atlas-site-materials.ts.js';

// A pad sets the ground to a height inside a rectangle and feathers it out; `angle` turns the
// rectangle as three.js rotation.y turns an object, and `rise` makes it a ramp that climbs by that
// much from its local −z edge to its +z edge. A ground without a bench keeps the measured terrain.

// `paved` names the block a column's top takes (a mapped path or stair) in the block export.
// `focus` (model frame) centres the mesh's finest cells on the model when it is not at the anchor.
// `green` (0 to 1) tints mapped woods, orchards and grass.

const terrain = patches;
const smooth = t => {
  const v = T.MathUtils.clamp(t, 0, 1);
  return v * v * (3 - 2 * v);
};
function inside(x, z, points) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[i],
      [c, d] = points[j];
    if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) hit = !hit;
  }
  return hit;
}
export function elevationAt(patch, x, z) {
  const u = T.MathUtils.clamp((x / patch.extent + .5) * (patch.size - 1), 0, patch.size - 1),
    v = T.MathUtils.clamp((z / patch.extent + .5) * (patch.size - 1), 0, patch.size - 1),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j;
  const value = (x, y) => patch.elevations[Math.min(y, patch.size - 1) * patch.size + Math.min(x, patch.size - 1)];
  return T.MathUtils.lerp(T.MathUtils.lerp(value(i, j), value(i + 1, j), a), T.MathUtils.lerp(value(i, j + 1), value(i + 1, j + 1), a), b) - patch.centreElevation;
}
// The terrain a model at this place is built on: a wider patch when one is loaded, else the 800 m default.
export const placeTerrain = (placeId, wide) => wide !== null && wide !== void 0 ? wide : terrain[placeId];
// A wider terrain patch, when one is loaded for the place, replaces the 800 m default.
export function landscapeGround(ground, placeId, offset, surface, stone, wide, blend) {
  const patch = wide !== null && wide !== void 0 ? wide : terrain[placeId],
    radius = wide ? wide.extent / 2 * .96 : Math.min(380, Math.max(ground.w, ground.d) * 1.7),
    n = wide ? 224 : 128,
    positions = [],
    colours = [],
    indices = [],
    holes = ground.holes.map(h => h.map(([x, z]) => [x - offset[0], z - offset[1]]));
  const [fx, fz] = ground.focus ? [ground.focus[0] - offset[0], ground.focus[1] - offset[1]] : [0, 0],
    power = ground.focus ? 2 : 1.6;
  const coordinate = i => {
    const t = i / n * 2 - 1;
    return Math.sign(t) * Math.pow(Math.abs(t), power) * radius;
  };
  const height = (x, z) => {
    const source = patch ? elevationAt(patch, x, z) : Math.max(0, -z * .48) + 1.5 * Math.sin(x * .25) * Math.sin(z * .18);
    const bench = ground.bench === false ? 0 : blend ? blend(x, z, ground.w, ground.d) : 1 - smooth((Math.max(Math.abs(x) / (ground.w * .5), Math.abs(z) / (ground.d * .5)) - 1) / .6);
    let y = T.MathUtils.lerp(source, -.28, bench);
    for (const p of ground.pads) {
      var _p$angle, _p$angle2, _p$rise;
      const dx = x - (p.x - offset[0]),
        dz = z - (p.z - offset[1]),
        c = Math.cos((_p$angle = p.angle) !== null && _p$angle !== void 0 ? _p$angle : 0),
        s = Math.sin((_p$angle2 = p.angle) !== null && _p$angle2 !== void 0 ? _p$angle2 : 0),
        u = dx * c - dz * s,
        v = dx * s + dz * c,
        distance = Math.max(Math.abs(u) - p.w / 2, Math.abs(v) - p.d / 2, 0);
      y = T.MathUtils.lerp(y, p.height + ((_p$rise = p.rise) !== null && _p$rise !== void 0 ? _p$rise : 0) * T.MathUtils.clamp(v / p.d + .5, 0, 1), 1 - smooth(distance / p.feather));
    }
    return y;
  };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    var _ground$green, _ground$green2;
    const x = fx + coordinate(i),
      z = fz + coordinate(j),
      y = height(x, z);
    positions.push(x, y, z);
    const ripple = Math.sin(x * .11) * Math.cos(z * .08) * .05,
      tone = T.MathUtils.clamp(.83 + y / (radius * 3) + ripple, .65, 1.05),
      g = (_ground$green = (_ground$green2 = ground.green) === null || _ground$green2 === void 0 ? void 0 : _ground$green2.call(ground, x + offset[0], z + offset[1])) !== null && _ground$green !== void 0 ? _ground$green : 0;
    colours.push(tone * (1 - .3 * g), tone * (1 - .08 * g), tone * (1 - .42 * g), 1 - smooth((Math.hypot(x, z) / radius - .72) / .27));
  }
  function triangle(a, b, c) {
    const x = (positions[a * 3] + positions[b * 3] + positions[c * 3]) / 3,
      z = (positions[a * 3 + 2] + positions[b * 3 + 2] + positions[c * 3 + 2]) / 3;
    if ((x / radius) ** 2 + (z / radius) ** 2 > 1 || holes.some(h => inside(x, z, h))) return;
    indices.push(a, b, c);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i,
      b = a + 1,
      c = a + n + 1,
      d = c + 1;
    triangle(a, c, b);
    triangle(b, c, d);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colours, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mat = surface ? cloneSiteMaterial(surface) : new T.MeshStandardMaterial({
    color: '#b5a384',
    roughness: 1
  });
  mat.vertexColors = true;
  mat.side = T.DoubleSide;
  mat.transparent = true;
  // A wide patch has hills that must hide what lies behind them; the small disc is only a bench.
  mat.depthWrite = !!wide;
  const mesh = new T.Mesh(geometry, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.renderOrder = -3;
  // The block export fills the ground column by column from these, not from triangles that cross a pool edge.
  mesh.userData.heightAt = height;
  mesh.userData.holes = holes;
  mesh.userData.radius = radius;
  if (ground.paved) {
    const paved = ground.paved;
    mesh.userData.pavedAt = (x, z) => paved(x + offset[0], z + offset[1]);
  }
  // The drawn surface itself (its triangles, not the sampled function), so draped context sits on it.
  const cell = x => {
    const t = Math.sign(x) * Math.pow(Math.min(1, Math.abs(x) / radius), 1 / power);
    return Math.floor(T.MathUtils.clamp((t + 1) / 2 * n, 0, n - 1e-6));
  };
  const vertex = (i, j) => positions[(j * (n + 1) + i) * 3 + 1];
  mesh.userData.surfaceAt = (x, z) => {
    const i = cell(x - fx),
      j = cell(z - fz),
      x0 = fx + coordinate(i),
      x1 = fx + coordinate(i + 1),
      z0 = fz + coordinate(j),
      z1 = fz + coordinate(j + 1),
      a = (x - x0) / (x1 - x0 || 1),
      b = (z - z0) / (z1 - z0 || 1);
    const ya = vertex(i, j),
      yb = vertex(i + 1, j),
      yc = vertex(i, j + 1),
      yd = vertex(i + 1, j + 1);
    return a + b <= 1 ? ya + a * (yb - ya) + b * (yc - ya) : yd + (1 - a) * (yc - yd) + (1 - b) * (yb - yd);
  };
  const details = new T.Group();
  let seed = 7841;
  const random = () => {
    seed = seed * 1664525 + 1013904223 >>> 0;
    return seed / 4294967296;
  };
  const rubble = new T.InstancedMesh(chippedBlock(1, .65, 1, 61), stone !== null && stone !== void 0 ? stone : new T.MeshStandardMaterial({
      color: '#a6997d',
      roughness: 1
    }), 650),
    o = new T.Object3D();
  for (let i = 0; i < 650; i++) {
    let x = 0,
      z = 0;
    for (let attempt = 0; attempt < 12; attempt++) {
      x = (random() - .5) * radius * 1.3;
      z = (random() - .5) * radius * 1.3;
      if (!holes.some(h => inside(x, z, h))) break;
    }
    const size = .06 + random() * .31;
    o.position.set(x, height(x, z) + size * .2, z);
    o.scale.set(size * (1 + random()), size, size);
    o.rotation.set((random() - .5) * .4, random() * 6.28, (random() - .5) * .4);
    o.updateMatrix();
    rubble.setMatrixAt(i, o.matrix);
    rubble.setColorAt(i, new T.Color().setScalar(.78 + random() * .35));
  }
  rubble.name = 'landscape-rubble';
  rubble.castShadow = rubble.receiveShadow = true;
  rubble.userData.walkDetail = true;
  details.add(rubble);
  // Sparse dry plants are scenery, with no surveyed vegetation distribution.
  const blades = [];
  for (let k = 0; k < 7; k++) {
    const a = k * 2.399,
      h = .22 + k % 3 * .06,
      r = .12;
    blades.push(0, 0, 0, Math.cos(a) * r, h, Math.sin(a) * r, Math.cos(a + .3) * .025, 0, Math.sin(a + .3) * .025);
  }
  const tuft = new T.BufferGeometry();
  tuft.setAttribute('position', new T.Float32BufferAttribute(blades, 3));
  tuft.computeVertexNormals();
  const plants = new T.InstancedMesh(tuft, new T.MeshStandardMaterial({
    color: placeId.includes('gerizim') ? '#737756' : '#93815a',
    roughness: 1,
    side: T.DoubleSide
  }), placeId.includes('gerizim') ? 100 : 35);
  for (let i = 0; i < plants.count; i++) {
    const x = (random() - .5) * radius * 1.4,
      z = (random() - .5) * radius * 1.4;
    o.position.set(x, height(x, z), z);
    o.rotation.set(0, random() * 6.28, 0);
    o.scale.setScalar(.7 + random() * 1.2);
    o.updateMatrix();
    plants.setMatrixAt(i, o.matrix);
  }
  plants.userData.walkCollision = false;
  details.add(plants);
  return {
    mesh,
    details,
    context: patch ? `Terrain around the site anchor · ${patch.anchorPrecision}` : "Unlocated cave · illustrative rock setting",
    credit: patch ? "Mapterhorn elevation · local bench and model placement illustrative" : "Cave landscape illustrative · location unassigned",
    patch
  };
}
