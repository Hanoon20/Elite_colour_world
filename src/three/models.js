// Procedural models for the 3D hero. Artwork only: these are not photos of real stock.
import * as THREE from 'three';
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

const models = {
  'cordless-drill'() {
    const g = new THREE.Group();
    add(g, ext([['M', -1.45, 1.55], ['Q', -1.72, 2.4, -.95, 2.46], ['L', .75, 2.38], ['Q', 1.1, 2.32, 1.1, 2.02], ['L', 1.1, 1.66], ['Q', 1.04, 1.4, .72, 1.4], ['L', -.05, 1.34], ['L', -1.1, 1.3], ['Q', -1.4, 1.32, -1.45, 1.55]], .6, M.red, .2));
    add(g, ext([['M', -1.5, 1.58], ['Q', -1.76, 2.34, -1.12, 2.43], ['L', -1.08, 1.34], ['Q', -1.42, 1.36, -1.5, 1.58]], .7, M.rubber, .18));
    add(g, ext([['M', -1.0, 1.45], ['L', -.18, 1.45], ['Q', -.38, 1.0, -.55, .55], ['L', -.6, .3], ['L', -1.32, .3], ['Q', -1.3, .75, -1.0, 1.45]], .34, M.rubber, .16));
    add(g, box(1.38, .5, .96, M.dark, .14), -.9, .08, 0); add(g, box(1.42, .08, 1, M.red, .03), -.9, .3, 0); add(g, box(1.2, .14, .86, M.rubber, .05), -.9, -.22, 0);
    add(g, ext([['M', -.36, 1.36], ['L', -.1, 1.36], ['Q', -.2, 1.15, -.17, .98], ['Q', -.36, .92, -.4, 1.05], ['Z']], .2, M.steel, .05));
    add(g, ext([['M', -.55, 2.14], ['L', .7, 2.1], ['L', .55, 1.72], ['L', -.72, 1.68], ['Z']], .96, M.dark, .05));
    add(g, box(.85, .07, 1.02, M.gold, .02), -.05, 1.9, 0, 0, 0, -.03);
    for (let i = 0; i < 4; i++) add(g, box(.07, .42, 1.02, M.rubber, .02), -1.0 + i * .13, 1.88, 0, 0, 0, -.25);
    add(g, cyl(.47, .47, .3, M.dark), 1.24, 1.9, 0, 0, 0, PI / 2); add(g, cyl(.41, .41, .3, M.rubber), 1.52, 1.9, 0, 0, 0, PI / 2);
    for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; add(g, box(.24, .05, .055, M.rubber, .02), 1.52, 1.9 + Math.cos(a) * .41, Math.sin(a) * .41, a); }
    add(g, cyl(.25, .33, .34, M.steel), 1.83, 1.9, 0, 0, 0, -PI / 2); add(g, cyl(.15, .23, .22, M.chrome), 2.1, 1.9, 0, 0, 0, -PI / 2);
    add(g, cyl(.055, .055, .62, M.steel, 6), 2.5, 1.9, 0, 0, 0, -PI / 2); add(g, cyl(0, .055, .12, M.steel, 6), 2.87, 1.9, 0, 0, 0, -PI / 2);
    return g;
  },
  'angle-grinder'() {
    const g = new THREE.Group();
    add(g, cyl(.5, .47, 1.7, M.red), -.15, 1.0, 0, 0, 0, -PI / 2);
    add(g, cyl(.42, .36, .9, M.rubber), -1.43, 1.0, 0, 0, 0, PI / 2); add(g, mesh(new THREE.SphereGeometry(.42, 48, 24), M.rubber), -1.86, 1.0, 0).scale.set(.45, 1, 1);
    for (let i = 0; i < 5; i++) add(g, torus(.495, .022, M.rubber), -.82 + i * .12, 1.0, 0, 0, PI / 2);
    add(g, torus(.505, .035, M.gold), .45, 1.0, 0, 0, PI / 2);
    add(g, box(.8, .92, .96, M.grey, .28), 1.0, .98, 0); add(g, box(.6, .14, .34, M.dark, .06), -.05, 1.52, 0);
    add(g, cyl(.36, .38, .34, M.grey), 1.02, .44, 0);
    add(g, mesh(new THREE.CylinderGeometry(1.04, 1.04, .24, 80, 1, true, PI * .75, PI * 1.1), std('#232629', .5, .5, { side: 2 })), 1.02, .24, 0);
    add(g, mesh(new THREE.RingGeometry(.36, 1.04, 80, 1, PI * .75 - PI / 2, PI * 1.1), std('#232629', .5, .5, { side: 2 })), 1.02, .36, 0, -PI / 2);
    const disc = canvasTex(512, 512, (x) => { x.fillStyle = '#4a4038'; x.fillRect(0, 0, 512, 512); for (let r = 30; r < 256; r += 7) { x.strokeStyle = r % 14 < 7 ? '#5a4f45' : '#3b332d'; x.lineWidth = 3; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); } text(x, 'SAMPLE DISC', 34, 400, '#d9a93f', 256); });
    add(g, cyl(.96, .96, .055, std('#ffffff', .85, .1, { map: disc })), 1.02, .16, 0); add(g, cyl(.22, .22, .1, M.steel), 1.02, .1, 0); add(g, cyl(.09, .09, .14, M.chrome, 6), 1.02, .06, 0);
    add(g, cyl(.13, .13, .24, M.steel), 1.0, 1.05, .56, PI / 2); add(g, cyl(.2, .17, .95, M.rubber), 1.0, 1.05, 1.12, PI / 2); add(g, torus(.19, .035, M.red), 1.0, 1.05, .78);
    return g;
  },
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
    const can = (bg, band, x, z, ry) => { const c = new THREE.Group(); const t = canvasTex(1024, 640, (q, w, h) => { q.fillStyle = bg; q.fillRect(0, 0, w, h); q.fillStyle = band; q.beginPath(); q.moveTo(0, 470); q.lineTo(w, 360); q.lineTo(w, 450); q.lineTo(0, 560); q.fill(); for (const cx of [0, w / 2, w]) { text(q, 'SPRAY', 108, 180, '#fff', cx); text(q, 'PAINT', 108, 285, '#fff', cx); text(q, 'SAMPLE', 42, 608, '#fff', cx, 700); } });
      add(c, mesh(new THREE.CylinderGeometry(.5, .5, 2.1, 80, 1, true, -PI), std('#ffffff', .26, .45, { map: t, clearcoat: .6 })), 0, 1.1, 0);
      add(c, torus(.5, .035, M.steel), 0, .06, 0, PI / 2); add(c, torus(.5, .035, M.steel), 0, 2.15, 0, PI / 2);
      add(c, lathe([[.5, 2.15], [.47, 2.22], [.34, 2.35], [.2, 2.38], [.2, 2.44], [0, 2.44]], M.steel)); add(c, cyl(.09, .12, .18, M.white), 0, 2.52, 0); add(c, cyl(.025, .025, .03, M.rubber), 0, 2.55, .1, PI / 2); add(g, c, x, 0, z, 0, ry); };
    can('#d98c00', '#12161e', .35, .25, 0); can('#1c2433', '#eda000', -.65, -.45, .3); return g;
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
  ['emulsion-paint', .05, -.35, 0, 1.3], ['cordless-drill', -2.15, 1.7, -26, .74], ['spray-paint-can', 2.4, .9, 2, .98],
  ['safety-helmet', -1.75, -1.85, -140, .84], ['angle-grinder', 1.15, -2.4, 160, .8],
];
export function buildStage() {
  seed = 7;
  const group = new THREE.Group();
  group.add(models.turntable());
  const shadow = canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.55, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  for (const [name, x, z, turn, scale] of ITEMS) {
    const holder = new THREE.Group(); holder.add(models[name]()); holder.scale.setScalar(scale); holder.rotation.y = turn * PI / 180; holder.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(holder, true), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    holder.position.set(x - c.x, TOP - b.min.y, z - c.z); group.add(holder);
    const blob = mesh(new THREE.PlaneGeometry(s.x * 1.12, s.z * 1.4), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false }));
    blob.userData.flat = true; add(group, blob, x, TOP + .004, z, -PI / 2);
  }
  group.traverse((o) => { if (o.isMesh && !o.userData.flat) { o.castShadow = true; o.receiveShadow = true; } });
  return group;
}
