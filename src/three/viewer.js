// Renders the turntable. Loaded on demand, so three.js is only downloaded on the home page.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildStage } from './models.js';

const START = -.2, LOOK_DOWN = 19 * Math.PI / 180, FOV = 24;

export function createStage(host, { keep = false, pixels = 1500, shadows = 1024 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: keep }); // throws without WebGL
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), group = buildStage(), pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  const env = pmrem.fromScene(room, .03);
  scene.environment = env.texture; scene.environmentIntensity = .48; scene.add(group);

  group.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(group, true), R = bb.getSize(new THREE.Vector3()).length() / 2 + 1, mid = bb.getCenter(new THREE.Vector3()).y;
  const light = (color, power, x, y, z) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x * R, y * R, z * R); l.target.position.set(0, mid, 0); scene.add(l, l.target); return l; };
  const key = light('#fff3e2', 2.4, .6, 1.9, 1.1);
  key.castShadow = true; key.shadow.mapSize.set(shadows, shadows); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 3;
  Object.assign(key.shadow.camera, { left: -R * 1.2, right: R * 1.2, top: R * 1.2, bottom: -R * 1.2, near: .1, far: R * 6 });
  light('#ffae1a', 4.6, -1.6, .8, -.9); light('#5f8dff', 2.4, 1.6, .7, -1); light('#dfe9ff', .7, -1.2, .6, 1.2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 8, R * 8), new THREE.ShadowMaterial({ opacity: .45 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // distance from the turning axis and height of the outermost points: the camera must fit them at every angle
  const reach = [], v = new THREE.Vector3();
  group.traverse((o) => {
    if (!o.isMesh || o.userData.flat) return;
    const a = o.geometry.attributes.position;
    for (let i = 0; i < a.count; i += Math.max(1, Math.floor(a.count / 60))) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); reach.push([Math.hypot(v.x, v.z), v.y]); }
  });
  const ring = [];
  for (const [r, y] of reach) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; ring.push(new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a))); }

  const camera = new THREE.PerspectiveCamera(FOV, 15 / 11, .1, 500);
  function frame(aspect) {
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const dir = new THREE.Vector3(0, Math.sin(LOOK_DOWN), Math.cos(LOOK_DOWN)), target = new THREE.Vector3(0, mid, 0), tan = Math.tan(FOV / 2 * Math.PI / 180);
    let d = R * 6;
    for (let k = 0; k < 7; k++) {
      camera.position.copy(target).addScaledVector(dir, d); camera.lookAt(target); camera.updateMatrixWorld(true);
      let wide = 0, low = 9, high = -9;
      for (const p of ring) { v.copy(p).project(camera); wide = Math.max(wide, Math.abs(v.x)); low = Math.min(low, v.y); high = Math.max(high, v.y); }
      target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1), (low + high) / 2 * tan * d);
      d *= Math.max(wide, (high - low) / 2) / .98;
    }
    camera.position.copy(target).addScaledVector(dir, d); camera.lookAt(target);
  }

  host.appendChild(renderer.domElement);
  return {
    canvas: renderer.domElement,
    resize(width, height) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, pixels / width));
      renderer.setSize(width, height, false); frame(width / height);
    },
    draw(angle) { group.rotation.y = START + angle; renderer.render(scene, camera); },
    dispose() {
      scene.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); } });
      room.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    },
  };
}
