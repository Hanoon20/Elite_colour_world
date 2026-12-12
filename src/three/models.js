// Procedural models for the 3D hero. The pail and helmet are artwork only; the two spray cans wear photos of real stock.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const PI = Math.PI;
const std = (color, roughness = 0.5, metalness = 0, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...extra });
const M = {
  red: std('#f2a100', .36, 0, { clearcoat: .55, clearcoatRoughness: .3 }), rubber: std('#17181a', .82), dark: std('#2b2e32', .48, .25),
  grey: std('#8b9096', .42, .7), steel: std('#cdd1d6', .27, 1), chrome: std('#eef1f4', .09, 1), brass: std('#c9993f', .28, 1),
  white: std('#e9e7e2', .42, 0, { clearcoat: .3 }), yellow: std('#f2b30f', .36, 0, { clearcoat: .5, clearcoatRoughness: .3 }),
  gold: std('#d9a93f', .3, .9), pvc: std('#c3c9ce', .46), alu: std('#c3c7cb', .34, 1), brick: std('#a8472f', .92),
};
const add = (g, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const mesh = (geo, m) => new THREE.Mesh(geo, m);
const box = (w, h, d, m, r = .06) => mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const cyl = (a, b, h, m, seg = 72) => mesh(new THREE.CylinderGeometry(a, b, h, seg), m);
const torus = (R, r, m, arc = PI * 2) => mesh(new THREE.TorusGeometry(R, r, 24, 96, arc), m);
const V = (p) => new THREE.Vector3(...p);
const tube = (pts, r, m, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V), closed, 'centripetal'), 140, r, 20, closed), m);
const lathe = (pts, m) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 80), m);
function shape(c) {
  const s = new THREE.Shape();
  for (const [k, ...n] of c) k === 'M' ? s.moveTo(...n) : k === 'L' ? s.lineTo(...n) : k === 'Q' ? s.quadraticCurveTo(...n) : s.closePath();
  return s;
}
function ext(c, depth, m, bevel = .08) {
  const geo = new THREE.ExtrudeGeometry(shape(c), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 7, curveSegments: 40 });
  geo.translate(0, 0, -depth / 2); return mesh(geo, m);
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const text = (x, str, px, y, color, cx, weight = 900) => { x.fillStyle = color; x.font = `${weight} ${px}px Arial, Helvetica, sans-serif`; x.textAlign = 'center'; x.fillText(str, cx, y); };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const DISC = 3.9, TOP = .5;

// The two real cans. Their labels are flattened from the shop's own photos (public/images/hero/label-*.webp).
const loader = new THREE.TextureLoader();
const [PYLOX, WURTH] = await Promise.all(['pylox', 'wurth'].map((n) => loader.loadAsync(`/images/hero/label-${n}.webp`)));
// The drill and chainsaw are 3D files supplied by the shop (public/models/*.glb).
const gltf = new GLTFLoader();
const [DRILL, SAW] = await Promise.all(['drill', 'chainsaw'].map(async (n) => (await gltf.loadAsync(`/models/${n}.glb`)).scene));
const LABEL = 2.15; // label height for a can 1 wide
/** Printed body. \`front\` is where the middle of the front panel sits across the picture (0 to 1). */
function body(map, front) {
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.wrapS = THREE.RepeatWrapping; map.offset.x = front - .5;
  return mesh(new THREE.CylinderGeometry(.5, .5, LABEL, 96, 1, true, -PI), std('#ffffff', .34, 0, { map, clearcoat: .5, clearcoatRoughness: .2 }));
}
function base(c, map, front) {
  add(c, body(map, front), 0, .04 + LABEL / 2, 0); add(c, torus(.485, .025, M.steel), 0, .035, 0, PI / 2);
  add(c, mesh(new THREE.CircleGeometry(.485, 64), M.steel), 0, .03, 0, PI / 2);
  return .04 + LABEL; // top of the label
}
/** Nippon Paint Pylox Lazer: ribbed blue cap. */
export function pyloxCan() {
  const c = new THREE.Group(); c.name = 'pylox-lazer';
  const top = base(c, PYLOX, .2), blue = std('#0a2fae', .28, 0, { clearcoat: .7, clearcoatRoughness: .18 });
  add(c, cyl(.505, .505, .36, blue, 96), 0, top + .18, 0);
  const ribbed = new THREE.CylinderGeometry(.488, .496, .46, 288, 1, true), p = ribbed.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + .007 * Math.sign(Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 72)); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); }
  ribbed.computeVertexNormals();
  add(c, mesh(ribbed, blue), 0, top + .59, 0);
  add(c, lathe([[.49, 0], [.475, .035], [.44, .05], [0, .05]], blue), 0, top + .82, 0);
  return c;
}
/** W\u00fcrth paint spray: clear cap over the silver dome and black nozzle. */
export function wurthCan() {
  const c = new THREE.Group(); c.name = 'wurth-paint-spray';
  const top = base(c, WURTH, .227), black = std('#111214', .38);
  add(c, torus(.485, .028, M.steel), 0, top, 0, PI / 2);
  add(c, lathe([[.49, 0], [.47, .06], [.4, .14], [.3, .2], [.2, .22], [.2, .27], [.17, .29], [0, .29]], M.steel), 0, top, 0);
  add(c, torus(.19, .024, M.chrome), 0, top + .275, 0, PI / 2);
  add(c, cyl(.135, .15, .25, black), 0, top + .41, 0); add(c, box(.22, .12, .3, black, .04), 0, top + .57, .02);
  add(c, cyl(.028, .028, .02, std('#c4141c', .3)), 0, top + .57, .175, PI / 2);
  const clear = std('#dfeaf5', .04, 0, { transparent: true, opacity: .17, depthWrite: false, clearcoat: 1, envMapIntensity: 2 });
  const rim = std('#eef5ff', .1, 0, { transparent: true, opacity: .5, depthWrite: false });
  const glass = [add(c, lathe([[.512, -.05], [.512, .73], [.49, .77], [0, .775]], clear), 0, top, 0),
    add(c, torus(.512, .012, rim), 0, top - .04, 0, PI / 2), add(c, torus(.505, .012, rim), 0, top + .735, 0, PI / 2)];
  for (const o of glass) o.userData.clear = true;
  return c;
}

const models = {
  drill: () => {
    const g = DRILL.clone(true);
    // it stands on the grip, not on the tip of its cable: the cable runs down into the turntable
    g.traverse((o) => {
      if (o.isMesh && o.material.name === 'blue') g.userData.floor = new THREE.Box3().setFromObject(o, true).min.y;
      if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), .02 - TOP)]; o.material.clipShadows = true; } // hides the cable under the deck
    });
    return g;
  },
  chainsaw: () => SAW.clone(true),
  'emulsion-paint'() {
    const g = new THREE.Group();
    add(g, cyl(.97, .86, 1.85, M.white), 0, .925, 0);
    const t = canvasTex(2048, 512, (x, w, h) => { x.fillStyle = '#eda000'; x.fillRect(0, 0, w, h); x.fillStyle = '#171717'; x.beginPath(); x.moveTo(0, 370); x.lineTo(w, 300); x.lineTo(w, h); x.lineTo(0, h); x.fill(); for (const cx of [0, w / 2, w]) { text(x, 'EMULSION', 118, 170, '#12161e', cx); text(x, 'PAINT', 118, 285, '#12161e', cx); text(x, 'SAMPLE PRODUCT', 40, 455, '#e9bb52', cx, 700); ['#f3f3f3', '#e9bb52', '#2f7f8f', '#6e8b3d', '#c9653a'].forEach((c, i) => { x.fillStyle = c; x.fillRect(cx - 404 + i * 165, 330, 130, 52); }); } });
    add(g, mesh(new THREE.CylinderGeometry(.962, .888, 1.34, 96, 1, true, -PI), std('#ffffff', .42, 0, { map: t, clearcoat: .4 })), 0, .9, 0);
    add(g, torus(.975, .045, M.white), 0, 1.84, 0, PI / 2); add(g, cyl(.99, .99, .11, M.white), 0, 1.91, 0); add(g, torus(.82, .025, M.white), 0, 1.97, 0, PI / 2); add(g, torus(.9, .03, M.white), 0, .14, 0, PI / 2);
    add(g, tube([[-1.0, 1.6, 0], [-.82, 1.8, -.7], [0, 2.3, -1.0], [.82, 1.8, -.7], [1.0, 1.6, 0]], .024, M.steel));
    add(g, cyl(.075, .075, .62, M.dark), 0, 2.3, -1.0, 0, 0, PI / 2); for (const s of [-1, 1]) add(g, cyl(.1, .1, .1, M.steel), s * .99, 1.6, 0, 0, 0, PI / 2);
    return g;
  },
  'spray-paint-can'() {
    const g = new THREE.Group();
    add(g, pyloxCan(), .46, 0, .3, 0, .17); add(g, wurthCan(), -.66, 0, -.4, 0, .35);
    return g;
  },
  'safety-helmet'() {
    const g = new THREE.Group();
    add(g, mesh(new THREE.SphereGeometry(1, 96, 48, 0, PI * 2, 0, PI / 2), M.yellow), 0, .12, 0).scale.set(1.05, 1.02, 1.18);
    add(g, lathe([[.98, .17], [1.28, .06], [1.31, .1], [1.28, .15], [1.02, .27]], M.yellow)).scale.set(1, 1, 1.2);
    add(g, ext([['M', -.78, 0], ['Q', 0, .78, .78, 0], ['Z']], .07, M.yellow, .03), 0, .15, 1.25, PI / 2 + .1);
    for (const [x, s] of [[0, 1.025], [-.38, .965], [.38, .965]]) { const r = torus(s, x ? .04 : .075, M.yellow, PI); r.scale.set(1.18, 1.015, 1); add(g, r, x, .12, 0, 0, PI / 2); }
    add(g, torus(1.04, .035, M.dark), 0, .27, 0, PI / 2).scale.set(1.01, 1.17, 1);
    return g;
  },
  turntable() {
    const g = new THREE.Group();
    const grain = canvasTex(1024, 1024, (x) => { x.fillStyle = '#1b212c'; x.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 30000; i++) { const v = rnd(); x.fillStyle = v > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.22)'; x.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 3, 1 + rnd() * 3); }
      x.strokeStyle = 'rgba(255,181,21,.35)'; x.lineWidth = 5; x.beginPath(); x.arc(512, 512, 470, 0, 7); x.stroke(); });
    add(g, cyl(DISC, DISC, .4, [std('#161b25', .55, .35), std('#ffffff', .82, .05, { map: grain }), std('#10141c', .8)], 128), 0, .3, 0);
    add(g, cyl(DISC - .22, DISC - .1, .12, std('#0c0f15', .6, .4), 128), 0, .06, 0);
    const amber = std('#eda000', .32, .8);
    add(g, torus(DISC, .035, amber), 0, .5, 0, PI / 2);
    for (let i = 0; i < 36; i++) { const a = i / 36 * PI * 2; add(g, box(.05, i % 3 ? .1 : .2, .03, amber, .01), Math.sin(a) * (DISC + .005), .3, Math.cos(a) * (DISC + .005), 0, a); }
    return g;
  },
};

/** The hero set: tools and paint arranged around a round turntable, so every side has something to see. */
const ITEMS = [ // model, x, z, turn (degrees), scale
  ['emulsion-paint', .05, -.35, 0, 1.3], ['drill', -2.3, 1.25, -24, 9.5], ['spray-paint-can', 2.4, .9, 2, .92],
  ['safety-helmet', -1.75, -1.85, -140, .84], ['chainsaw', 0, 2.35, -14, 5],
];
export function buildStage() {
  seed = 7;
  const group = new THREE.Group();
  group.add(models.turntable());
  const shadow = canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.55, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  for (const [name, x, z, turn, scale] of ITEMS) {
    const holder = new THREE.Group(), item = models[name](); holder.add(item); holder.scale.setScalar(scale); holder.rotation.y = turn * PI / 180; holder.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(holder, true), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const floor = item.userData.floor === undefined ? b.min.y : item.userData.floor * scale;
    holder.position.set(x - c.x, TOP - floor, z - c.z); group.add(holder);
    const blob = mesh(new THREE.PlaneGeometry(s.x * 1.12, s.z * 1.4), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }));
    blob.userData.flat = true; add(group, blob, x, TOP + .004, z, -PI / 2);
  }
  group.traverse((o) => { if (o.isMesh && !o.userData.flat) { o.castShadow = !o.userData.clear; o.receiveShadow = !o.userData.clear; } });
  return group;
}
