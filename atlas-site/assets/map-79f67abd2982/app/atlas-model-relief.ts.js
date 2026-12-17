import * as T from '/CopperScroll/atlas-site/assets/map-79f67abd2982/deps/three.js';
import { cloneSiteMaterial } from '/CopperScroll/atlas-site/assets/map-79f67abd2982/app/atlas-site-materials.ts.js';
const mix = (a, b, t) => a + (b - a) * t;
const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => t * t * (3 - 2 * t);
const step = (a, b, x) => ease(clamp((x - a) / (b - a)));

// Keep the procedural variations independent of plan and masonry placement.
function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ n >>> 13, 1274126177);
  return ((n ^ n >>> 16) >>> 0) / 2147483648 - 1;
}
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = ease(x - i),
    v = ease(y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export function blendBench(x, z, w, d) {
  // Retain the level floor and pads. Round just the outer transition of a compact bench.
  const u = Math.max(0, Math.abs(x) * 2 / w - 1),
    v = Math.max(0, Math.abs(z) * 2 / d - 1);
  const width = 1.34 + .22 * noise(x * .075, z * .067) + .11 * noise(x * .24, z * .21);
  return 1 - ease(clamp(Math.hypot(u, v) / width));
}
function texture(bytes, size, repeat = false) {
  const tex = new T.DataTexture(bytes, size, size);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  if (repeat) tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// Small, tileable noise field in world space. The two texture scales share
// a soft wash with the relief and use mipmaps for high frequencies.
let noisePixels;
function grain() {
  const size = 512;
  if (!noisePixels) {
    noisePixels = new Uint8Array(size * size * 4);
    for (let j = 0, p = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const sample = (n, s) => {
        const x = i * n / size,
          y = j * n / size,
          a = Math.floor(x),
          b = Math.floor(y);
        const u = ease(x - a),
          v = ease(y - b),
          c = (a + 1) % n,
          d = (b + 1) % n;
        return mix(mix(hash(a + s, b), hash(c + s, b), u), mix(hash(a + s, d), hash(c + s, d), u), v);
      };
      const a = sample(5, 16),
        b = sample(13, 44),
        c = sample(29, 77),
        d = sample(81, 135);
      const grit = hash(i, j);
      noisePixels[p++] = 127 + 112 * (.57 * a + .26 * b + .12 * c + .05 * d);
      noisePixels[p++] = 127 + 118 * (.39 * c + .34 * d + .27 * grit);
      noisePixels[p++] = 127 + 123 * grit;
      noisePixels[p++] = 255;
    }
  }
  return texture(noisePixels, size, true);
}

// A soft contact shadow under the existing scatter, baked once per build.
// Only the central 128 metres need these close-range details.
function contacts(source) {
  const size = 512,
    pixels = new Uint8Array(size * size * 4);
  const m = new T.Matrix4();
  for (let i = 0; i < source.count; i++) {
    source.getMatrixAt(i, m);
    const a = m.elements;
    const x = a[12] * 4 + size / 2,
      z = a[14] * 4 + size / 2;
    const rx = Math.hypot(a[0], a[2]) * 2.5,
      rz = Math.hypot(a[8], a[10]) * 2.5;
    if (rx < .35 || rz < .35) continue;
    const r = Math.ceil(1.75 * Math.max(rx, rz));
    const u = a[0] * 2.5 / rx,
      v = a[2] * 2.5 / rx;
    for (let j = Math.max(0, Math.floor(z - r)); j < Math.min(size, z + r); j++) {
      for (let k = Math.max(0, Math.floor(x - r)); k < Math.min(size, x + r); k++) {
        const dx = k + .5 - x,
          dz = j + .5 - z;
        const d2 = ((dx * u + dz * v) / rx) ** 2 + ((dx * v - dz * u) / rz) ** 2;
        const p = 4 * (j * size + k);
        pixels[p] = Math.max(pixels[p], 255 * Math.exp(-d2 * 1.6));
      }
    }
  }
  return texture(pixels, size);
}

// Fracture irregular pebbles by clipping along tilted planes. Duplicate
// vertices use the same displacement. Partly smooth each chipped facet.
function cobble(seed, bounds, detail) {
  const geo = new T.IcosahedronGeometry(1, detail);
  const p = geo.getAttribute('position'),
    shades = [];
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const {
      x,
      y,
      z
    } = v.fromBufferAttribute(p, i);
    const radius = 1 + .24 * noise(x * 1.6 + seed, z * 1.6 + y) + .12 * noise(z * 2.7 - seed, x + y * 3);
    v.multiplyScalar(radius);
    v.y = Math.min(v.y, .63 + .17 * hash(seed, 4) + v.x * .23 - v.z * .14);
    v.y = Math.max(v.y, -.71 + v.z * .16);
    v.x = Math.min(v.x, .75 - .21 * v.y + .13 * v.z);
    v.z = Math.max(v.z, -.78 + .16 * v.x);
    p.setXYZ(i, v.x, v.y, v.z);
    const shade = .63 + .43 * step(-.4, .45, v.y) + .05 * noise(seed + v.x * 5, v.z * 5);
    shades.push(shade, shade, shade);
  }
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const ratio = bounds.getSize(new T.Vector3()).divide(b.getSize(new T.Vector3()));
  const offset = bounds.getCenter(new T.Vector3()).sub(b.getCenter(new T.Vector3()).multiply(ratio));
  geo.scale(ratio.x, ratio.y, ratio.z);
  geo.translate(offset.x, offset.y, offset.z);
  geo.computeVertexNormals();
  const normals = geo.getAttribute('normal');
  const round = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    round.fromBufferAttribute(p, i).divide(ratio).normalize();
    v.fromBufferAttribute(normals, i).lerp(round, .45).normalize();
    normals.setXYZ(i, v.x, v.y, v.z);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(shades, 3));
  geo.computeBoundingSphere();
  return geo;
}

// Only replace the illustrative loose stones. Keep their horizontal locations,
// source box dimensions and individual tints. Each batch shares one shape.
function settleStones(source, floor, pilot = false) {
  const stone = cloneSiteMaterial(source.material);
  stone.vertexColors = true;
  stone.bumpScale = .049;
  const matrix = new T.Matrix4(),
    tint = new T.Color();
  const groups = Array.from({
    length: 10
  }, () => []);
  for (let i = 0; i < source.count; i++) groups[(i < 160 ? 0 : 6) + i % (i < 160 ? 6 : 4)].push(i);
  source.geometry.computeBoundingBox();
  groups.forEach((list, key) => {
    const mesh = new T.InstancedMesh(cobble(3 + key * 7, source.geometry.boundingBox, key < 6 ? 2 : 1), stone, list.length);
    mesh.name = 'site-scree';
    mesh.userData = {
      ...source.userData
    };
    mesh.castShadow = mesh.receiveShadow = true;
    list.forEach((i, j) => {
      source.getMatrixAt(i, matrix);
      const a = matrix.elements;
      const size = Math.hypot(a[4], a[5], a[6]);
      a[13] = floor(a[12], a[14]) + size * (.074 + .083 * hash(i, 22));
      mesh.setMatrixAt(j, matrix);
      source.getColorAt(i, tint);
      tint.multiplyScalar((pilot ? 1.52 : 1.19) + .23 * hash(i, 53));
      if (pilot) tint.b *= .9;
      mesh.setColorAt(j, tint);
    });
    // The pilot reapplies terrain to the original transform on each change.
    if (pilot) mesh.userData.sourceMatrices = Float32Array.from(mesh.instanceMatrix.array);
    source.parent.add(mesh);
  });
  source.removeFromParent();
  source.geometry.dispose();
  source.dispose();
}

// Map colors are already display RGB. Apply them after tone mapping while
// preserving the model's projected soil texture, shadows and vegetation tint.
// The relief image and site share an east/south metre frame, north at row 0.
function project(material, colors, dust, shadows, radius) {
  const before = material.onBeforeCompile,
    key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '-ground-relief-v1';
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.uniforms.siteColors = {
      value: colors
    };
    shader.uniforms.siteDust = {
      value: dust
    };
    shader.uniforms.siteContact = {
      value: shadows
    };
    shader.uniforms.siteRadius = {
      value: radius
    };
    shader.fragmentShader = `
      uniform sampler2D siteColors, siteDust, siteContact;
      uniform float siteRadius;
    ` + shader.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
      vec2 ground=vSitePosition.xz;
      vec4 tint=texture2D(siteColors,ground/2400.+.5);
      float ratio=length(ground)/siteRadius;
      float rim=smoothstep(.21,.79,ratio);
      float lightness=dot(gl_FragColor.rgb,vec3(.26,.63,.11));
      float daylight=clamp(1.+(lightness-.765)*.86,.32,1.15);
      vec3 scrub=mix(vec3(1.),vec3(.72,.94,.60),clamp((vColor.g-vColor.r)*5.2,0.,1.));
      vec3 soil=mix(gl_FragColor.rgb,tint.rgb*daylight*scrub,.65);
      vec3 wash=texture2D(siteDust,ground/31.).rgb-.5;
      vec3 grit=texture2D(siteDust,ground/8.6).rgb-.5;
      vec2 uvStone=ground/128.;
      float occ=texture2D(siteContact,uvStone+.5).r*(1.-smoothstep(.48,.50,max(abs(uvStone.x),abs(uvStone.y))));
      float light=clamp(1.+.145*wash.r+.10*wash.g+.18*grit.g+.11*grit.b,.74,1.19);
      soil*=vec3(1.+.032*wash.r,.99,.953-.028*wash.r)*light*(1.-occ*.43);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(soil,tint.rgb,rim),tint.a);
      gl_FragColor.a*=1.-smoothstep(.60,.98,ratio);
    `);
  };
}
export function blendSiteGround(model, patch) {
  const ground = model.root.children.find(m => m.userData.siteContext === 'ground');
  const source = model.root.getObjectByName('landscape-rubble');
  if (!(ground !== null && ground !== void 0 && ground.userData.surfaceAt) || !(source !== null && source !== void 0 && source.isInstancedMesh) || !source.userData.walkDetail || ground.material.userData.siteSurface !== 'soil') return;
  const {
    size,
    pixels
  } = patch;
  const colors = texture(new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength), size);
  const dust = grain(),
    shadows = contacts(source);
  const paint = mat => project(mat, colors, dust, shadows, ground.userData.radius);
  paint(ground.material);
  ground.material.addEventListener('dispose', () => {
    colors.dispose();
    dust.dispose();
    shadows.dispose();
  });
  // Keep the summit slab and model floors visually above the surrounding
  // ground. Neither polygon offset nor tint changes their collision surfaces.
  ground.material.polygonOffset = true;
  ground.material.polygonOffsetFactor = 1.25;
  ground.material.polygonOffsetUnits = 4;
  const summit = model.root.getObjectByName('summit-soil');
  if (summit) {
    const count = summit.geometry.getAttribute('position').count,
      rgba = new Float32Array(4 * count);
    for (let i = 0; i < count; i++) rgba.set([.86, .86, .86, 1], i * 4);
    summit.geometry.setAttribute('color', new T.Float32BufferAttribute(rgba, 4));
    summit.material.vertexColors = true;
    paint(summit.material);
  }
  settleStones(source, ground.userData.surfaceAt);
  model.assumptions.push('The modern Mapterhorn relief supplies the ground tint. Shading, grain and loose stones are illustrative scenery. The plan, level data and alignment uncertainty are unchanged.');
}

// The apron, steeper outcrops and reverse slope share vertices. This is a
// replacement for eleven regular vertical risers and a separate back sheet.
// Indexed geometry participates in Atlas terrain fitting and walking.
export function weatheredBank(ground, toe, height, extent, portal) {
  const bell = x => Math.exp(-x * x);
  const xyz = [],
    color = [],
    layers = [],
    faces = [];
  const rise = 34,
    fall = 24,
    stride = rise + fall + 1,
    columns = 510;
  for (let i = 0; i <= columns; i++) {
    const x = i / 3 - 85;
    const distance = Math.abs(x - portal.x);
    const free = step(1.25, 6, distance);
    const taper = 1 - step(47, 82, Math.abs(x));
    const h = height(x);
    const z0 = toe(x);
    // Keep the foot and the opening at the Atlas tunnel. Elsewhere, vary
    // the exposure of the rock, with lower saddles between the shoulders.
    const mass = .98 + .29 * noise(x * .078, 17) + .145 * noise(x * .29, 6) + .054 * noise(x * .83, 1);
    const cuts = .45 * bell((x + 13) / 4.2) + .39 * bell((x - 26) / 5.4) + .38 * bell((x + 43) / 3.6);
    const peak = h * mix(.99 + .055 * noise(x * .82, 1), Math.max(.30, mass - cuts), free) * taper;
    const relief = step(0, 3, peak);
    const reach = (8.4 + 4.4 * noise(x * .069, 4) + 2.0 * noise(x * .21, 12)) * taper;
    const near = 1 - step(2, 12, distance);
    const shoulder = bell((x - 8) / 3.1) + .66 * bell((x + .8) / 3.7);
    const split = step(0, .65, noise(x * .56, 3) + .32 * noise(x * 1.75, 44));
    const toeOffset = free * (.55 + 1.1 * noise(x * .14, 7) + .44 * noise(x * .57, 13));
    const base = ground(x, z0) - .23;
    const fade = 1 - step(52, 80, Math.abs(x));
    const rear = -65 + 5 * noise(x * .07, 2);
    let crestZ = 0,
      crestY = 0,
      crestShift = 0;
    for (let j = 0; j <= rise + fall; j++) {
      let y,
        z,
        opacity = fade,
        dust,
        shade,
        shift = 0;
      if (j <= rise) {
        const t = j / rise;
        const apron = .26 + .115 * noise(x * .12, 11);
        const skirt = step(0, apron + .14, t),
          lip = step(.72, 1, t);
        const recess = .42 * skirt + .37 * t + .21 * lip;
        const aroundOpening = mix(free, 1, step(.16, .86, t));
        // The original notch narrows with height. Let the upper shoulder
        // recede, with ribs that divide and merge down the slope.
        const station = x + .75 * noise(x * .11, 3 * t) + t * .7;
        const flutes = noise(station * .36, t * 1.7 + 8) + .32 * noise(x * 1.05, t * 4 + 18);
        const grooves = Math.abs(noise(station * .24 + 19, t * 1.6));
        const ledges = step(.22, .45, t) * (1 - step(.80, .99, t));
        const folds = .18 * noise(x * .57, t * 16) + .09 * noise(x * 1.62, t * 22);
        const beds = noise(x * .31 + 8, t * 13 + 1.4 * noise(x * .38, 5));
        const rough = (1.72 * flutes - 1.08 * grooves + folds + .20 * beds * ledges) * relief;
        const toeFree = step(.90, 2.5, distance);
        const seat = step(.12, .52, t);
        const cutback = reach * recess * mix(aroundOpening, 1, .42 * seat) - rough * step(0, .39, t) * mix(aroundOpening, 1, .74 * seat);
        z = z0 - toeOffset - (1.8 + t * .9) * t - cutback;
        z += relief * aroundOpening * (.55 * noise(x * .52, t * 2) + .17 * noise(x * 2, t * 5) + .072 * noise(x * 3, t * 22));
        // Break up the shoulders from side views. Keep the sill clear.
        const buttress = shoulder * (1 - step(.04, .86, t)) * toeFree;
        shift = (x - portal.x) * bell(distance / 7) * (-.31 * step(.14, .95, t) + toeFree * (.065 + .075 * noise(x * .83, t * 5) + .048 * noise(x * 1.6, t * 11)));
        z += buttress * (1.18 + .47 * noise(x * .45, t * 2)) - split * near * seat * (.42 + .25 * noise(x * .5, 4 * t));
        y = base + peak * t + relief * aroundOpening * (.16 * noise(x * .68, t * 6) + folds * .54) + near * seat * (.30 * noise(x * .62, 2) - .22 * split);
        // Bury the foot slightly to cover the triangulated ground. Ramp
        // the soil fraction up again at the ridge, with no horizontal seam.
        y -= .10 * free * (1 - step(0, .13, t));
        opacity *= step(0, .17 + .105 * noise(x * .31, 14), t);
        dust = clamp(.93 - .90 * step(.025, apron + .11, t) + .54 * lip + .17 * noise(x * .39, 7 * t));
        shade = 1 + .17 * flutes + .095 * noise(x * .72, t * 6) - .15 * grooves - .12 * (1 - skirt) + .12 * beds * ledges;
        if (j === rise) {
          crestZ = z;
          crestY = y;
          crestShift = shift;
        }
      } else {
        const t = (j - rise) / fall;
        // The high-frequency relief of the crest dissipates within the
        // first few metres. Long extruded ridges would streak the backdrop.
        z = mix(crestZ, rear, t * (.45 + .55 * t));
        const soil = ground(x, z) * (1 - step(.55, .98, extent(x, z)));
        const apron = step(0, 5, crestZ - z);
        shift = crestShift * (1 - apron);
        const broad = h * taper * (.80 + .23 * noise(x * .068, z * .085) + .058 * noise(x * .28, z * .33));
        const end = 1 - step(-62, -29, z);
        y = mix(mix(crestY, soil + broad, apron), soil - .20, end);
        opacity *= 1 - step(.28, .94, t);
        dust = mix(.72, 1, step(0, .32, t));
        shade = .99 + .06 * noise(x * .31, z * .25);
      }
      xyz.push(x + shift, y, z);
      layers.push(dust, j / rise);
      color.push(shade, shade * .984, shade * .95, opacity);
      if (i === columns || j === rise + fall) continue;
      // Keep the pilot’s two-metre gap and low tunnel opening.
      if (j < 6 && Math.abs(x + 1 / 6 - portal.x) < 1) continue;
      const a = i * stride + j,
        b = a + stride;
      if (hash(i, j) > 0) faces.push(a, b, b + 1, a, b + 1, a + 1);else faces.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 4));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(layers, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

// The bank is illustrative scenery. Its apron and back share the soil's
// tint, with the existing bedrock texture projected on exposed slopes.
function paintBank(material, colors, dust) {
  const before = material.onBeforeCompile,
    key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '-weathered-bank-v1';
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.uniforms.siteColors = {
      value: colors
    };
    shader.uniforms.siteDust = {
      value: dust
    };
    shader.vertexShader = 'varying float slopeDust;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n slopeDust=uv.x;');
    shader.fragmentShader = 'varying float slopeDust;\n' + shader.fragmentShader.replace('return texture2D(surfaceMap,uv);', `
      vec3 weight=n*n*n;
      weight/=max(dot(weight,vec3(1.0)),.001);
      vec2 drift=vec2(.03*sin(p.x*2.4+p.z*3.1),.017*sin(2.8*p.x-1.1*p.z));
      return weight.x*texture2D(surfaceMap,p.zy+drift)
            +weight.y*texture2D(surfaceMap,p.xz+drift)
            +weight.z*texture2D(surfaceMap,p.xy+drift);`);
    shader.fragmentShader = `uniform sampler2D siteColors,siteDust;\n` + shader.fragmentShader.replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
      vec4 localTint=texture2D(siteColors,vSitePosition.xz/2400.+.5);
      vec3 paper=mix(gl_FragColor.rgb,localTint.rgb,localTint.a);
      float sun=dot(gl_FragColor.rgb,vec3(.26,.63,.11));
      vec3 chalk=mix(gl_FragColor.rgb*vec3(1.1,1.035,.94),paper,.23);
      vec3 sand=paper*clamp(.95+(sun-.79)*.91,.49,1.14);
      vec3 pos=vSitePosition;
      vec3 slopeNormal=abs(normalize(vSiteNormal));
      vec2 ledge=vec2(pos.x-.56*pos.z,pos.y+.084*pos.z);
      vec3 coarse=texture2D(siteDust,pos.xz/31.0).rgb-.50;
      vec3 fracture=texture2D(siteDust,ledge/7.3).rgb-.5;
      vec3 chips=texture2D(siteDust,vec2(ledge.x,ledge.y*4.7+fracture.r*.95+coarse.r*2.3)/5.4).rgb-.5;
      float silt=clamp(slopeDust*.82+.17*slopeNormal.y+.39*fracture.r+.3*coarse.r,0.,1.);
      vec3 flake=texture2D(siteDust,vec2(pos.z-.39*pos.x,pos.y+pos.x*.23)/2.35).rgb-.50;
      vec3 exposed=chalk*vec3(.995,.961,.937)*(.98+.25*coarse.r+.35*fracture.r+.24*chips.r+.22*chips.g+.20*flake.g+.20*flake.r);
      float veins=smoothstep(.11,.32,-chips.r-.33*fracture.r);
      exposed*=1.-veins*.25;
      vec3 sediment=sand*(1.+.16*coarse.r+.16*chips.g+.1*fracture.g);
      gl_FragColor.rgb=mix(exposed,sediment,silt);
      `);
  };
}

// Sample the actual two-metre triangles used in the Atlas ground plane so
// small stones sit in the soil even where the original relief bends.
function groundAt(mesh) {
  const pos = mesh.geometry.getAttribute('position');
  const {
    width,
    height,
    widthSegments: w,
    heightSegments: h
  } = mesh.geometry.parameters;
  return (x, z) => {
    const u = (x / width + .5) * w,
      v = (z / height + .5) * h;
    const i = Math.floor(u),
      j = Math.floor(v),
      s = u - i,
      t = v - j;
    const k = j * (w + 1) + i;
    const h0 = pos.getY(k),
      h1 = pos.getY(k + 1),
      h2 = pos.getY(k + w + 1),
      h3 = pos.getY(k + w + 2);
    return s + t <= 1 ? h0 * (1 - s - t) + h1 * s + h2 * t : h3 * (s + t - 1) + h2 * (1 - s) + h1 * (1 - t);
  };
}
export function blendPilot(model, patch) {
  const ground = model.root.getObjectByName('qumran-ground');
  const bank = model.root.getObjectByName('connected-limestone-bed');
  const source = model.root.getObjectByName('landscape-rubble');
  if (!(source !== null && source !== void 0 && source.userData.walkDetail) || source.userData.evidenceId !== 'scenery' || (bank === null || bank === void 0 ? void 0 : bank.userData.evidenceId) !== 'scenery' || (ground === null || ground === void 0 ? void 0 : ground.userData.evidenceId) !== 'scenery') return;
  const {
    size,
    pixels
  } = patch;
  const colors = texture(new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength), size);
  const dust = grain(),
    shadows = contacts(source);
  ground.material.addEventListener('dispose', () => {
    colors.dispose();
    dust.dispose();
    shadows.dispose();
  });
  project(ground.material, colors, dust, shadows, 106);
  paintBank(bank.material, colors, dust);
  settleStones(source, groundAt(ground), true);
  model.assumptions.push('The weathered slope and loose stones are illustrative scenery. Ground shading uses the modern Mapterhorn relief. The display preserves the plan relationships and their alignment uncertainty.');
}
