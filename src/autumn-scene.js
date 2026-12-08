import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const PAPER = 0xfaf6ea;
const INK = 0x2a3a32;
const PINK = 0xf2a6b8;
const BLUE = 0xa6d9ec;
const YELLOW = 0xe9d86b;
const PURPLE = 0xb7a5de;
const CREAM = 0xf7eedc;
const GREEN = 0xa8c28e;

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
camera.position.set(24, 26, 30);

const hemi = new THREE.HemisphereLight(0xfff8e3, 0xd6c59a, 1.08);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe7b0, 1.95);
sun.position.set(10, 20, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -18;
sun.shadow.camera.right = 18;
sun.shadow.camera.top = 16;
sun.shadow.camera.bottom = -16;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.bias = -0.0018;
sun.shadow.normalBias = 0.08;
sun.shadow.radius = 3;
scene.add(sun);
scene.add(new THREE.AmbientLight(0xffffff, 0.28));

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.88, metalness: 0, ...opts });
const glass = new THREE.MeshStandardMaterial({ color: 0xdff2ee, roughness: 0.35, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });

// ---- island base ----
const boundary = [];
for (let i = 0; i < 48; i++) {
  const a = (i / 48) * Math.PI * 2;
  const r = 1 + Math.sin(a * 3) * 0.018 + Math.cos(a * 5 + 0.4) * 0.012;
  boundary.push(new THREE.Vector2(Math.cos(a) * 13.2 * r, Math.sin(a) * 8.9 * r));
}
const shape = new THREE.Shape(boundary);
const base = new THREE.Mesh(
  new THREE.ExtrudeGeometry(shape, { depth: 1.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }),
  mat(0xdac5aa)
);
base.rotation.x = -Math.PI / 2;
base.position.y = -1.47;
base.receiveShadow = true;
base.castShadow = true;
scene.add(base);

const top = new THREE.Mesh(new THREE.ShapeGeometry(shape, 48), mat(0xd6daa8));
top.rotation.x = -Math.PI / 2;
top.position.y = 0.02;
top.receiveShadow = true;
scene.add(top);

const catcher = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: 0x3a4a34, opacity: 0.12 }));
catcher.rotation.x = -Math.PI / 2;
catcher.position.y = -1.58;
catcher.receiveShadow = true;
scene.add(catcher);

// floating rock underside — the garden reads as an island, not a board
const under = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 2.0, 2.7, 56), mat(0xcbb18d));
under.scale.set(1.1, 1, 0.76);
under.position.y = -2.7;
under.castShadow = true;
under.receiveShadow = true;
scene.add(under);

// water: a soft radial disc over the CSS sky gradient
function waterTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(512, 512, 70, 512, 512, 512);
  g.addColorStop(0, 'rgba(166,217,236,.95)');
  g.addColorStop(0.55, 'rgba(166,217,236,.72)');
  g.addColorStop(0.82, 'rgba(166,217,236,.22)');
  g.addColorStop(1, 'rgba(166,217,236,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(512, 512, 300 + i * 52, 220 + i * 38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(95, 95),
  new THREE.MeshStandardMaterial({ map: waterTexture(), transparent: true, depthWrite: false, roughness: 0.65, metalness: 0 })
);
water.rotation.x = -Math.PI / 2;
water.position.y = -2.72;
water.receiveShadow = true;
water.renderOrder = -1;
scene.add(water);

const shoreline = new THREE.Mesh(
  new THREE.RingGeometry(12.8, 13.15, 96),
  new THREE.MeshBasicMaterial({ color: 0xfff8e8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
);
shoreline.rotation.x = -Math.PI / 2;
shoreline.scale.set(1.1, 0.78, 1);
shoreline.position.y = -1.44;
scene.add(shoreline);

// soft contact shadow + two water rings: the island has to float, not sit on a gradient
function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  g.addColorStop(0, 'rgba(28,54,54,.22)');
  g.addColorStop(0.55, 'rgba(28,54,54,.10)');
  g.addColorStop(1, 'rgba(28,54,54,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}
const islandShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(34, 24),
  new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 1.4 })
);
islandShadow.rotation.x = -Math.PI / 2;
islandShadow.position.y = -2.64;
islandShadow.renderOrder = 1;
scene.add(islandShadow);

for (const [radius, opacity] of [[13.8, 0.16], [14.8, 0.08]]) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius, radius + 0.16, 96),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.scale.set(1.1, 0.78, 1);
  ring.position.y = -2.62;
  ring.renderOrder = 2;
  scene.add(ring);
}

function box(w, h, d, color, x, y, z, rotY = 0, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  m.castShadow = cast;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
function cyl(rt, rb, h, color, x, y, z, seg = 12, cast = true) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
function sphere(r, color, x, y, z, sx = 1, sy = 1, sz = 1, cast = true) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(color));
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

// soft green rooms, summer
function zone(x, z, rx, rz, color) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), mat(color));
  m.scale.set(rx, rz, 1);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.045, z);
  m.receiveShadow = true;
  scene.add(m);
}
zone(-6.9, -2.8, 6.1, 4.4, 0xe0dcb0);
zone(6.6, -2.6, 6.0, 4.1, 0xd9d9a5);
zone(6.4, 4.6, 5.9, 4.0, 0xe8dfb8);
zone(-6.8, 4.4, 6.2, 3.9, 0xdcdcab);

function ribbon(points, width, color, y = 0.08, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], y, p[1])), closed, 'catmullrom', 0.3);
  const n = closed ? 130 : 90;
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t);
    let nx = -tan.z, nz = tan.x;
    const l = Math.hypot(nx, nz) || 1;
    nx /= l; nz /= l;
    pos.push(p.x + nx * width / 2, y, p.z + nz * width / 2);
    pos.push(p.x - nx * width / 2, y, p.z - nz * width / 2);
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat(color, { side: THREE.DoubleSide }));
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
const pathSamples = [];
function nearPath(x, z, pad = 0.9) {
  for (const p of pathSamples) {
    if (Math.hypot(x - p[0], z - p[1]) < pad) return true;
  }
  return false;
}
function path(points, closed = false) {
  ribbon(points, 1.0, 0xd8c5a9, 0.09, closed);
  ribbon(points, 0.84, 0xfbf1df, 0.115, closed);
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], 0.1, p[1])), closed, 'catmullrom', 0.3);
  for (const p of curve.getPoints(70)) pathSamples.push([p.x, p.z]);
}

path([[-6.4, -1.2], [-3.4, -4.6], [2.2, -5.2], [7.0, -3.4], [9.5, -0.4], [9.1, 3.6], [5.5, 6.4], [0.2, 6.9], [-5.0, 5.9], [-8.8, 2.4], [-8.7, -0.5], [-6.4, -1.2]], true);
path([[0, 0], [-2.4, -1.0], [-4.3, -2.2], [-6.2, -3.0]]);
path([[-4.2, -2.2], [-7.2, -4.4]]);
path([[-2.2, -1.0], [-8.8, -2.0]]);
path([[0, 0], [2.8, -1.6], [5.0, -3.1]]);
path([[2.8, -1.6], [8.3, 0.6]]);
path([[0, 0], [3.0, 2.2], [6.7, 4.0]]);
path([[3.0, 2.2], [4.0, 6.0]]);
path([[0, 0], [-3.0, 2.3], [-6.2, 4.8]]);
path([[-3.0, 2.3], [-9.8, 4.0]]);

// honor plaza
cyl(1.95, 1.95, 0.12, 0xefe2c8, 0, 0.08, 0, 48);
cyl(2.08, 2.08, 0.06, 0xd8c3a7, 0, 0.03, 0, 48);
cyl(1.0, 1.0, 0.28, 0xf1e4ca, 0, 0.24, 0, 32);
cyl(0.74, 0.74, 0.32, 0xe0cbae, 0, 0.26, 0, 32);
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2;
  sphere(0.11, i % 2 ? PINK : YELLOW, Math.cos(a) * 0.55, 0.5, Math.sin(a) * 0.55, 1, 1.1, 1);
}
cyl(0.04, 0.04, 2.3, 0x7a5f49, 0, 1.15, 0, 6);
const flag = box(0.86, 0.44, 0.03, 0xd9a441, 0.44, 1.95, 0, 0, true);
flag.rotation.y = 0.15;

// stream
ribbon([[-10.0, -0.8], [-9.6, -2.3], [-8.7, -3.7], [-7.6, -4.9], [-5.8, -5.5]], 0.9, 0x86c8d4, 0.1);
ribbon([[-10.0, -0.8], [-9.6, -2.3], [-8.7, -3.7], [-7.6, -4.9], [-5.8, -5.5]], 0.6, BLUE, 0.12);

// soil beds
function bed(x, z, w, d, color = 0xdec3a4) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), mat(color));
  m.position.set(x, 0.04, z);
  m.receiveShadow = true;
  scene.add(m);
}
bed(-7.6, -3.3, 5.4, 3.1);
bed(-4.25, -2.1, 3.05, 3.05, 0xe2c7a8);
bed(7.2, 4.1, 4.8, 3.2);
bed(4.0, 6.1, 4.0, 2.4);

// trees
function tree(x, z, s = 1, color = 0xefc35a) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.9, 6), mat(0x94745a));
  trunk.position.y = 0.45;
  trunk.castShadow = true;
  g.add(trunk);
  const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), mat(color));
  c1.position.y = 1.1; c1.scale.set(1.1, 0.9, 1); c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.44, 1), mat(color));
  c2.position.set(0.36, 1.35, 0.12); c2.castShadow = true; g.add(c2);
  const c3 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), mat(color));
  c3.position.set(-0.38, 1.25, -0.1); c3.castShadow = true; g.add(c3);
  scene.add(g);
  return g;
}
function cherry(x, z, s = 1) {
  const g = tree(x, z, s, PINK);
  return g;
}
function fir(x, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.7, 6), mat(0x7c6048));
  trunk.position.y = 0.35; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7 - i * 0.16, 1.0, 7), mat(0x8daa7d));
    cone.position.y = 0.9 + i * 0.55; cone.castShadow = true; g.add(cone);
  }
  scene.add(g);
  return g;
}

// summer forest: larger overlapping canopies around 04, not scattered small trees
for (const [x, z, s, c] of [
  [7.6, -0.1, 1.5, 0xf1c45c], [8.7, 0.8, 1.65, 0xf6d47c],
  [9.8, 0.2, 1.5, 0xeca23a], [8.4, 1.9, 1.45, 0xf0b34e],
  [10.3, 1.8, 1.35, 0xe88c32], [10.9, 0.8, 1.2, 0xc96a4a]
]) tree(x, z, s, c);
for (const [x, z, s] of [[-1.8, -7.4, 1.0], [2.2, -7.6, 0.85], [5.6, -7.2, 0.7], [9.6, -6.0, 0.8], [11.9, -3.6, 0.7], [12.2, 0.2, 0.8], [11.2, 4.8, 0.75], [8.3, 7.0, 0.9], [4.6, 8.0, 0.7], [-1.0, 8.1, 0.8], [-5.2, 7.6, 0.7], [-9.4, 7.1, 0.8], [-12.1, 2.0, 0.7], [-12.4, -1.8, 0.78], [-11.6, -5.2, 0.68]]) tree(x, z, s);
tree(-9.9, -1.6, 1.15, 0xf0cb68);
tree(-8.4, -5.2, 0.98, 0xf4d37a);
tree(-11.3, -3.4, 0.85, 0xe9b957);
tree(-2.0, -1.4, 0.8, 0xf4d37a);
tree(2.2, -2.2, 0.75, 0xf0cb68);
fir(-11.4, 6.4, 0.85);
fir(-3.9, 7.4, 0.7);
fir(-1.6, 5.1, 0.6);
fir(-11.6, 3.7, 0.55);

// tulips
function tulip(x, z, color, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.46, 5), mat(0x71905f));
  stem.position.y = 0.23; stem.castShadow = true; g.add(stem);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.06), mat(0x83a16e));
  leaf.position.set(0.07, 0.18, 0); leaf.rotation.z = -0.5; g.add(leaf);
  for (let i = -1; i <= 1; i++) {
    const petal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 1), mat(color));
    petal.position.set(i * 0.045, 0.5 - Math.abs(i) * 0.02, 0);
    petal.scale.set(0.7, 1.2, 0.65);
    petal.rotation.z = i * 0.28;
    petal.castShadow = true;
    g.add(petal);
  }
  scene.add(g);
}
const tulipColors = [PINK, YELLOW, PURPLE, CREAM];

// parterre
function parterreTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 1024);
  const cx = 512, cy = 505, k = 4.2;
  const tulipPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - 42 * k, cy - 20 * k);
    ctx.bezierCurveTo(cx - 45 * k, cy - 48 * k, cx - 38 * k, cy - 72 * k, cx - 30 * k, cy - 92 * k);
    ctx.lineTo(cx - 15 * k, cy - 72 * k);
    ctx.lineTo(cx, cy - 96 * k);
    ctx.lineTo(cx + 15 * k, cy - 72 * k);
    ctx.lineTo(cx + 30 * k, cy - 92 * k);
    ctx.bezierCurveTo(cx + 38 * k, cy - 72 * k, cx + 45 * k, cy - 48 * k, cx + 42 * k, cy - 20 * k);
    ctx.bezierCurveTo(cx + 40 * k, cy + 4 * k, cx + 22 * k, cy + 18 * k, cx, cy + 18 * k);
    ctx.bezierCurveTo(cx - 22 * k, cy + 18 * k, cx - 40 * k, cy + 4 * k, cx - 42 * k, cy - 20 * k);
    ctx.closePath();
  };
  ctx.save();
  tulipPath();
  ctx.clip();
  const bands = [PINK, YELLOW, 0xe58fa8, PURPLE];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#' + bands[i].toString(16).padStart(6, '0');
    ctx.fillRect(0, cy - 100 * k + i * 30 * k, 1024, 30 * k);
  }
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(255,252,245,.9)';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 96 * k); ctx.lineTo(cx, cy + 18 * k);
  ctx.moveTo(cx - 30 * k, cy - 92 * k); ctx.bezierCurveTo(cx - 24 * k, cy - 50 * k, cx - 24 * k, cy - 16 * k, cx - 14 * k, cy + 18 * k);
  ctx.moveTo(cx + 30 * k, cy - 92 * k); ctx.bezierCurveTo(cx + 24 * k, cy - 50 * k, cx + 24 * k, cy - 16 * k, cx + 14 * k, cy + 18 * k);
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#fdf8ec';
  tulipPath(); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(42,58,50,.3)';
  tulipPath(); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
const parterre = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.5), new THREE.MeshStandardMaterial({
  map: parterreTexture(), transparent: true, alphaTest: 0.2, roughness: 0.9, side: THREE.DoubleSide
}));
parterre.rotation.x = -Math.PI / 2;
parterre.position.set(-4.25, 0.14, -2.1);
parterre.receiveShadow = true;
parterre.visible = false;
scene.add(parterre);

// greenhouse
function gableRoof(w, d, h, color, x, y, z, glassRoof = false) {
  const m = mat(glassRoof ? 0xdff2ee : color, glassRoof ? { transparent: true, opacity: 0.5, roughness: 0.3, side: THREE.DoubleSide } : {});
  const l = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, Math.hypot(d / 2, h) + 0.05), m);
  l.position.set(x, y + h / 2, z - d / 4);
  l.rotation.x = -Math.atan2(h, d / 2);
  l.castShadow = true;
  scene.add(l);
  const r = l.clone();
  r.position.z = z + d / 4;
  r.rotation.x = Math.atan2(h, d / 2);
  scene.add(r);
}
function greenhouse(x, z, w = 4.0, d = 2.9, h = 1.9) {
  box(w + 0.2, 0.14, d + 0.2, 0xdfcbae, x, 0.1, z);
  box(w + 0.05, 0.38, d + 0.05, 0xf1e8d7, x, 0.36, z);
  box(w, h, d, 0x000000, x, h / 2 + 0.16, z, 0, false).material = glass;
  const frame = 0x7f9f8b;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, h, 0.06, frame, x + sx * w / 2, h / 2 + 0.16, z + sz * d / 2);
  for (const yy of [0.16, h + 0.16]) {
    box(w, 0.06, 0.06, frame, x, yy, z - d / 2);
    box(w, 0.06, 0.06, frame, x, yy, z + d / 2);
  }
  gableRoof(w + 0.2, d + 0.2, 0.95, frame, x, h + 0.16, z, true);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.06, 0.06), mat(frame));
  ridge.position.set(x, h + 1.03, z);
  ridge.castShadow = true;
  scene.add(ridge);
  for (let i = 0; i < 6; i++) {
    const px = x - w * 0.32 + (i % 3) * w * 0.28;
    const pz = z - d * 0.18 + Math.floor(i / 3) * d * 0.34;
    cyl(0.12, 0.16, 0.22, 0xc99c82, px, 0.27, pz, 8);
    const plant = new THREE.Mesh(new THREE.IcosahedronGeometry(0.23, 1), mat(0x8fb47a));
    plant.position.set(px, 0.55, pz);
    plant.castShadow = true;
    scene.add(plant);
  }
}
greenhouse(6.7, -3.8);
greenhouse(-6.2, 5.1, 3.3, 2.4, 1.6);

// shed
box(2.5, 1.35, 1.9, 0xbfa17c, -10.2, 0.68, 4.2);
box(0.9, 1.1, 0.06, 0x846b51, -10.2, 0.56, 5.18, 0, false);
gableRoof(2.8, 2.2, 0.75, 0x846b51, -10.2, 1.36, 4.2, false);
box(2.8, 0.06, 0.06, 0x6e5945, -10.2, 2.11, 4.2);

// windmill
const windmill = new THREE.Group();
windmill.position.set(-9.6, 0, -5.9);
windmill.rotation.y = 0.2;
const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.78, 2.5, 8), mat(0xf1e4ce));
tower.position.y = 1.25; tower.castShadow = true; windmill.add(tower);
const cap = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.62, 8), mat(0xc97e68));
cap.position.y = 2.76; cap.castShadow = true; windmill.add(cap);
const blades = new THREE.Group();
blades.position.set(0, 3.3, 0.92);
for (let i = 0; i < 4; i++) {
  const pivot = new THREE.Group();
  pivot.rotation.z = (i / 4) * Math.PI * 2;
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.7, 0.06), mat(0xf2a6b8));
  b.position.y = 0.85;
  b.castShadow = true;
  pivot.add(b);
  const spar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.55, 0.05), mat(0xb4552f));
  spar.position.y = 0.79;
  spar.position.z = 0.045;
  pivot.add(spar);
  blades.add(pivot);
}
blades.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(PINK)));
windmill.add(blades);
scene.add(windmill);

// benches
function bench(x, z, rot = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.34), mat(0xd7b98d));
  seat.position.y = 0.42; seat.castShadow = true; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.06), mat(0xd7b98d));
  back.position.set(0, 0.63, 0.16); back.castShadow = true; g.add(back);
  for (const sx of [-0.46, 0.46]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.4, 0.3), mat(0x947a5e));
    leg.position.set(sx, 0.2, 0); leg.castShadow = true; g.add(leg);
  }
  scene.add(g);
}
bench(-3.4, -1.5, 0.2);
bench(4.2, 2.8, -0.5);

// flower meadows
function flowerPatch(cx, cz, rx, rz, n, colors) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2.399) % (Math.PI * 2);
    const r = Math.sqrt((i + 0.5) / n);
    const x = cx + Math.cos(a) * rx * r;
    const z = cz + Math.sin(a) * rz * r;
    if (nearPath(x, z, 0.9)) continue;
    sphere(0.06, colors[i % colors.length], x, 0.1, z, 1, 0.65, 1, false);
  }
}
flowerPatch(-2.4, 4.3, 1.5, 1.2, 32, [YELLOW, PURPLE, CREAM, 0xd9a441]);
flowerPatch(2.2, 1.6, 1.1, 0.9, 24, [PURPLE, YELLOW, CREAM, 0xc97a4a]);
flowerPatch(-1.3, -6.3, 1.8, 0.8, 26, [YELLOW, 0xd9a441, CREAM]);
flowerPatch(10.3, 4.6, 1.1, 0.8, 22, [YELLOW, 0xc97a4a, 0xd9a441]);

// flower carpet: hundreds of small heads in large and small drifts, instanced in one draw call
const flowerDrifts = [
  [-2.6, 4.2, 2.5, 1.5, 78], [2.3, 2.5, 1.5, 1.0, 44],
  [-2.6, -2.9, 1.4, 0.9, 34], [10.6, 4.1, 1.6, 1.0, 44],
  [10.9, -1.3, 1.3, 0.9, 34], [-10.8, 1.3, 1.5, 0.9, 36],
  [4.7, 7.2, 1.4, 0.8, 34], [-4.1, -6.7, 1.3, 0.8, 34],
  [7.7, 1.4, 1.0, 0.7, 22], [-9.7, 6.2, 1.0, 0.7, 24],
  [2.0, 7.3, 1.3, 0.7, 28], [12.1, 5.8, 1.0, 0.7, 22],
  [3.3, -5.6, 1.0, 0.7, 20], [-3.6, 1.6, 0.9, 0.7, 18],
  [-4.6, 0.5, 1.7, 1.0, 42], [4.7, 0.7, 1.2, 0.8, 28],
  [8.1, -4.8, 1.4, 0.8, 30], [-6.2, -0.7, 1.1, 0.7, 22],
  [1.7, 4.9, 1.2, 0.8, 26]
];
const flowerPalette = [0xf2c05a, 0xe18430, 0xb65b45, 0xccd7e5, CREAM];
let flowerTotal = flowerDrifts.reduce((n, d) => n + d[4], 0) + 90;
const flowerGeo = new THREE.SphereGeometry(0.088, 5, 4);
const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
const flowerCarpet = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerTotal);
flowerCarpet.frustumCulled = false;
const flowerDummy = new THREE.Object3D();
let fi = 0;
for (const [cx, cz, rx, rz, n] of flowerDrifts) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + cx * 1.7 + cz;
    const r = Math.sqrt((i + 0.5) / n);
    const x = cx + Math.cos(a) * rx * r;
    const z = cz + Math.sin(a) * rz * r;
    if (nearPath(x, z, 0.9)) continue;
    const s = 0.55 + ((i * 13 + Math.abs(cx * 7 + cz * 11)) % 100) / 100 * 1.15;
    flowerDummy.position.set(x, 0.1 + (i % 4) * 0.015, z);
    flowerDummy.rotation.set(0, a, 0);
    flowerDummy.scale.set(s, 0.8 + (i % 3) * 0.15, s);
    flowerDummy.updateMatrix();
    flowerCarpet.setMatrixAt(fi, flowerDummy.matrix);
    flowerCarpet.setColorAt(fi, new THREE.Color(flowerPalette[(i + Math.floor(cx)) % flowerPalette.length]));
    fi++;
  }
}
// a brighter ring of flowers along the outer garden edge
for (let i = 0; i < 90; i++) {
  const a = (i / 90) * Math.PI * 2;
  const x = Math.cos(a) * (11.7 + (i % 5) * 0.12);
  const z = Math.sin(a) * (7.9 + (i % 4) * 0.1);
  if (nearPath(x, z, 0.9)) continue;
  const s = 0.6 + (i % 4) * 0.18;
  flowerDummy.position.set(x, 0.11, z);
  flowerDummy.rotation.set(0, a, 0);
  flowerDummy.scale.set(s, 0.9, s);
  flowerDummy.updateMatrix();
  flowerCarpet.setMatrixAt(fi, flowerDummy.matrix);
  flowerCarpet.setColorAt(fi, new THREE.Color(flowerPalette[i % 4]));
  fi++;
}
const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
for (; fi < flowerTotal; fi++) {
  flowerCarpet.setMatrixAt(fi, hidden);
  flowerCarpet.setColorAt(fi, new THREE.Color(0xffffff));
}
flowerCarpet.instanceMatrix.needsUpdate = true;
flowerCarpet.instanceColor.needsUpdate = true;
flowerCarpet.receiveShadow = true;
scene.add(flowerCarpet);

// grass tufts break up the remaining lawn
const grassPatches = [
  [-3.8, 3.2, 2.0, 1.3], [5.6, 3.4, 1.4, 1.0], [-8.8, 0.6, 1.2, 0.8],
  [0.8, -5.8, 1.5, 0.7], [8.8, 6.2, 1.3, 0.8], [-6.8, 6.6, 1.2, 0.7]
];
const grassCount = 258;
const grassGeo = new THREE.ConeGeometry(0.055, 0.24, 4);
const grassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
grass.frustumCulled = false;
let gi = 0;
for (const [cx, cz, rx, rz] of grassPatches) {
  for (let i = 0; i < grassCount / grassPatches.length; i++) {
    const a = i * 2.2 + cx;
    const r = Math.sqrt((i + 0.5) / (grassCount / grassPatches.length));
    const x = cx + Math.cos(a) * rx * r;
    const z = cz + Math.sin(a) * rz * r;
    if (nearPath(x, z, 0.7)) continue;
    const s = 0.6 + ((i * 7 + Math.abs(cx)) % 10) / 10;
    flowerDummy.position.set(x, 0.12, z);
    flowerDummy.rotation.set(0, a, 0);
    flowerDummy.scale.set(s, 0.7 + (i % 3) * 0.2, s);
    flowerDummy.updateMatrix();
    grass.setMatrixAt(gi, flowerDummy.matrix);
    grass.setColorAt(gi, new THREE.Color(i % 3 === 0 ? 0x8fae78 : 0x9dba84));
    gi++;
  }
}
for (; gi < grassCount; gi++) {
  grass.setMatrixAt(gi, hidden);
  grass.setColorAt(gi, new THREE.Color(0x9dba84));
}
grass.instanceMatrix.needsUpdate = true;
grass.instanceColor.needsUpdate = true;
scene.add(grass);

// summer hydrangeas: large, soft blue/pink heads against the lawn
function hydrangea(x, z, color, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.2;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.55, 5), mat(0x6f9361));
    stem.position.set(Math.cos(a) * 0.12, 0.28, Math.sin(a) * 0.12);
    stem.castShadow = true;
    g.add(stem);
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), mat(0x79a068));
    leaf.position.set(Math.cos(a) * 0.28, 0.34, Math.sin(a) * 0.28);
    leaf.scale.set(1.2, 0.28, 0.75);
    leaf.rotation.y = a;
    leaf.castShadow = true;
    g.add(leaf);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 2.399;
    const r = i === 0 ? 0 : 0.15 + (i % 3) * 0.035;
    const petal = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), mat(color));
    petal.position.set(Math.cos(a) * r, 0.62 + (i % 3) * 0.045, Math.sin(a) * r);
    petal.scale.set(1, 0.85, 1);
    petal.castShadow = true;
    g.add(petal);
  }
  scene.add(g);
}
// autumn asters in the beds where summer hydrangeas were
function aster(x, z, color, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.5, 4), mat(0x78875a));
    stem.position.set(Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.12);
    g.add(stem);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 1), mat(color));
    head.position.set(Math.cos(a) * 0.12, 0.55, Math.sin(a) * 0.12);
    head.castShadow = true;
    g.add(head);
  }
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), mat(0x8b995e));
  leaf.position.y = 0.2;
  leaf.scale.set(1.2, 0.2, 0.7);
  g.add(leaf);
  scene.add(g);
}
const asterBeds = [
  [-8.0, -3.6, 0xf2c05a], [-7.2, -2.9, 0xe18430], [-6.3, -3.5, 0xb65b45],
  [-4.5, -2.1, 0xf2c05a], [-3.7, -2.5, 0xe18430], [-3.3, -1.7, 0xb65b45],
  [2.2, 2.4, 0xf2c05a], [4.7, 1.4, 0xe18430], [-9.8, 2.2, 0xb65b45]
];
asterBeds.forEach(([x, z, c], i) => aster(x, z, c, 0.8 + (i % 3) * 0.12));

// sunflower field — the autumn main event
function sunflower(x, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1.2, 5), mat(0x6f7f45));
  stem.position.y = 0.6;
  stem.castShadow = true;
  g.add(stem);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.12), mat(0x849558));
  leaf.position.set(0.14, 0.62, 0);
  leaf.rotation.z = -0.35;
  g.add(leaf);
  const head = new THREE.Group();
  head.position.set(0, 1.24, 0);
  head.rotation.x = -0.32;
  const center = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), mat(0xb87830));
  center.rotation.x = Math.PI / 2;
  head.add(center);
  for (let i = 0; i < 10; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.24, 0.03), mat(0xf1b04a));
    p.position.set(Math.sin((i / 10) * Math.PI * 2) * 0.23, Math.cos((i / 10) * Math.PI * 2) * 0.23, 0);
    p.rotation.z = -(i / 10) * Math.PI * 2;
    p.castShadow = true;
    head.add(p);
  }
  g.add(head);
  scene.add(g);
}
for (let ix = 0; ix < 6; ix++) {
  for (let iz = 0; iz < 5; iz++) {
    sunflower(5.2 + ix * 0.72, 3.0 + iz * 0.55, 0.85 + ((ix + iz) % 3) * 0.08);
  }
}
for (let i = 0; i < 8; i++) {
  sunflower(3.2 + (i % 4) * 0.46, 6.0 + Math.floor(i / 4) * 0.42, 0.72);
}

// farm rows, compost bins and hay bales
for (let i = 0; i < 5; i++) {
  box(3.5, 0.04, 0.035, 0xc4a875, 4.0, 0.08, 5.3 + i * 0.36, 0, false);
  for (let j = 0; j < 5; j++) {
    sphere(0.08, 0x8b995e, 2.5 + j * 0.72, 0.13, 5.3 + i * 0.36, 1, 0.8, 1, false);
  }
}
function hay(x, z, rot = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.9, 12), mat(0xf0cf82));
  m.rotation.z = Math.PI / 2;
  m.rotation.y = rot;
  m.position.set(x, 0.38, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
}
hay(2.2, 7.2, 0.2);
hay(3.2, 7.6, -0.4);
hay(5.8, 7.0, 0.6);
for (const [x, z] of [[2.4, 6.5], [3.0, 6.9]]) {
  box(0.65, 0.5, 0.55, 0x9a7b55, x, 0.28, z);
  box(0.55, 0.04, 0.45, 0xc0a06a, x, 0.54, z);
}

// a shaded clearing for station 04: log seats and a low table under the grove
function log(x, z, rot = 0, len = 1.25) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, len, 8), mat(0x94775a));
  m.rotation.z = Math.PI / 2;
  m.rotation.y = rot;
  m.position.set(x, 0.18, z);
  m.castShadow = true;
  m.receiveShadow = true;
  scene.add(m);
}
log(8.2, 1.2, 0.2);
log(9.7, 1.9, -0.4);
log(9.3, 2.3, 1.1);
cyl(0.42, 0.46, 0.32, 0xd8bb90, 9.3, 0.3, 1.45, 12);
cyl(0.06, 0.06, 0.4, 0x866b4f, 9.3, 0.55, 1.45, 8);
// nursery trays at the greenhouse door
for (let i = 0; i < 4; i++) {
  box(1.0, 0.09, 0.5, 0xcdb18b, 5.2 + i * 1.05, 0.22, -2.2);
  for (let j = 0; j < 4; j++) {
    sphere(0.06, 0x7fa66f, 4.8 + i * 1.05 + j * 0.18, 0.32, -2.2, 1, 1.8, 1, false);
  }
}
// rain barrel / irrigation point beside the greenhouse
cyl(0.3, 0.3, 0.8, 0xd9a441, 4.3, 0.42, -5.1, 14);
cyl(0.32, 0.32, 0.06, 0x6da7c0, 4.3, 0.85, -5.1, 14);

// reeds and water glints along the stream
for (let i = 0; i < 26; i++) {
  const t = i / 26;
  const x = -9.9 + Math.sin(t * 7) * 0.9 + t * 3.7;
  const z = -1.0 - t * 4.4;
  if (nearPath(x, z, 0.75)) continue;
  const h = 0.5 + (i % 4) * 0.12;
  cyl(0.018, 0.025, h, 0x6e8f5d, x, h / 2, z, 4);
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.25, 5), mat(0x8fae78));
  spike.position.set(x, h + 0.08, z);
  spike.castShadow = true;
  scene.add(spike);
}
for (let i = 0; i < 22; i++) {
  const t = i / 22;
  const x = -9.5 + Math.sin(t * 9) * 0.5 + t * 3.2;
  const z = -1.4 - t * 3.8;
  const glint = new THREE.Mesh(new THREE.CircleGeometry(0.045, 8), mat(0xffffff, { transparent: true, opacity: 0.45 }));
  glint.rotation.x = -Math.PI / 2;
  glint.position.set(x, 0.15, z);
  scene.add(glint);
}

// stations: autumn
const STATIONS = [
  { id: 'start', no: '00', x: 0.0, z: 0.0, label: '荣誉广场' },
  { id: 'autumn-sunflower', no: '05', x: 7.2, z: 4.0, label: '向日葵大田' },
  { id: 'autumn-farm', no: '06', x: 4.0, z: 6.1, label: '花溪农场' }
];
function numberSprite(text, accent = PINK) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = '#' + accent.toString(16).padStart(6, '0');
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 100, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2a3a32';
  ctx.font = '600 100px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 136);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false }));
  sp.scale.set(0.78, 0.78, 1);
  return sp;
}
const hits = [];
for (const s of STATIONS) {
  if (s.id !== 'start') {
    cyl(0.035, 0.035, 1.0, 0x8a6d4f, s.x, 0.5, s.z, 6);
    sphere(0.1, 0xd9a441, s.x, 1.05, s.z, 1, 1, 1);
    cyl(0.2, 0.2, 0.02, 0xd9a441, s.x, 0.13, s.z, 16, false);
  }
  if (s.id !== 'start') {
    s.sprite = numberSprite(s.no);
    s.sprite.position.set(s.x, 1.55, s.z);
    s.sprite.visible = false;
    scene.add(s.sprite);
  }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(s.x, 0.9, s.z);
  hit.userData.id = s.id;
  scene.add(hit);
  hits.push(hit);
}

// start marker: a small "START" plate in the plaza
function startSprite() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 160);
  ctx.fillStyle = '#2a3a32';
  ctx.font = '600 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('START', 256, 66);
  ctx.strokeStyle = '#f2a6b8';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(166, 112); ctx.lineTo(346, 112); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.scale.set(1.45, 0.45, 1);
  return sp;
}
const startTag = startSprite();
startTag.position.set(0, 2.65, 0);
scene.add(startTag);

// camera + controls
const DIR = new THREE.Vector3(18, 21, 20).normalize();
const homeTarget = () => new THREE.Vector3(window.innerWidth > 900 ? -7.2 : 0, 0, 0);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(homeTarget());
controls.enableDamping = true;
let introRestoreTimer = null;
let zoomResumeTimer = null;
controls.addEventListener('start', () => {
  clearTimeout(introRestoreTimer);
  document.body.classList.add('is-viewing');
});
controls.addEventListener('end', () => {
  clearTimeout(introRestoreTimer);
  introRestoreTimer = setTimeout(() => {
    document.body.classList.remove('is-viewing');
  }, 5000);
});
canvas.addEventListener('wheel', () => {
  clearTimeout(introRestoreTimer);
  document.body.classList.add('is-viewing');
  introRestoreTimer = setTimeout(() => document.body.classList.remove('is-viewing'), 5000);
}, { passive: true });
canvas.addEventListener('pointerdown', () => {
  clearTimeout(introRestoreTimer);
  document.body.classList.add('is-viewing');
});
window.addEventListener('pointerup', () => {
  clearTimeout(introRestoreTimer);
  introRestoreTimer = setTimeout(() => document.body.classList.remove('is-viewing'), 5000);
}, true);
canvas.addEventListener('touchstart', () => {
  clearTimeout(introRestoreTimer);
  document.body.classList.add('is-viewing');
}, { passive: true });
window.addEventListener('touchend', () => {
  clearTimeout(introRestoreTimer);
  introRestoreTimer = setTimeout(() => document.body.classList.remove('is-viewing'), 5000);
}, true);
controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 24;
controls.maxDistance = 92;
controls.minPolarAngle = 0.52;
controls.maxPolarAngle = 1.42;
controls.zoomSpeed = 0.65;
controls.rotateSpeed = 0.5;
let cameraTween = null;
let viewName = 'whole';

function homeDistance() {
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect < 0.9) return 72;
  return 54;
}

function setCameraView(pos, target, up = new THREE.Vector3(0, 1, 0), duration = 0) {
  camera.up.copy(up);
  if (!duration) {
    cameraTween = null;
    controls.enabled = true;
    camera.position.copy(pos);
    controls.target.copy(target);
    camera.updateProjectionMatrix();
    controls.update();
    return;
  }
  cameraTween = {
    t: 0, duration,
    fromPos: camera.position.clone(), toPos: pos.clone(),
    fromTarget: controls.target.clone(), toTarget: target.clone()
  };
  controls.enabled = false;
}

function focusStation(id) {
  const s = STATIONS.find(x => x.id === id);
  if (!s) return;
  const t = new THREE.Vector3(s.x, 0, s.z);
  viewName = id;
  setCameraView(t.clone().add(DIR.clone().multiplyScalar(id === 'start' ? 38 : 36)), t);
  document.body.dataset.view = id;
}

function resetView() {
  viewName = 'whole';
  const home = homeTarget();
  setCameraView(home.clone().add(DIR.clone().multiplyScalar(homeDistance())), home);
  document.body.dataset.view = 'whole';
}

function topView() {
  viewName = 'parterre';
  const t = new THREE.Vector3(-4.25, 0, -2.1);
  setCameraView(new THREE.Vector3(t.x, 17, t.z + 0.01), t, new THREE.Vector3(0, 0, -1), 500);
}

function fitView(aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)) {
  camera.aspect = aspect;
  camera.fov = aspect < 0.9 ? 44 : 34;
  camera.updateProjectionMatrix();
}

// raycaster
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let down = null;

function pick(ev) {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(hits, false)[0];
  return hit ? hit.object.userData.id : null;
}
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  down = null;
  if (moved > 6) return;
  const id = pick(e);
  if (id) window.garden.select(id);
});
canvas.addEventListener('pointermove', e => {
  canvas.style.cursor = pick(e) ? 'pointer' : 'grab';
});

function publishPins() {
  if (!window.onGardenPins) return;
  const r = canvas.getBoundingClientRect();
  const items = STATIONS.map(s => {
    const v = new THREE.Vector3(s.x, s.id === 'start' ? 1.9 : 1.72, s.z).project(camera);
    const x = (v.x * 0.5 + 0.5) * r.width;
    const y = (-v.y * 0.5 + 0.5) * r.height;
    return { id: s.id, x, y, visible: v.z < 1 && x > 56 && x < r.width - 56 && y > 120 && y < r.height - 70 };
  });
  window.onGardenPins(items);
}

// animation
let time = 0;
function animate() {
  requestAnimationFrame(animate);
  time += 0.008;
  blades.rotation.z = time;
  if (cameraTween) {
    cameraTween.t += 1 / 60;
    const p = Math.min(1, cameraTween.t / (cameraTween.duration / 1000));
    const e = 1 - Math.pow(1 - p, 3);
    camera.position.lerpVectors(cameraTween.fromPos, cameraTween.toPos, e);
    controls.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, e);
    camera.updateProjectionMatrix();
    if (p >= 1) {
      cameraTween = null;
      controls.enabled = true;
    }
  }
  controls.update();
  renderer.render(scene, camera);
  publishPins();
}

function resize() {
  const w = canvas.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false);
  fitView(w / Math.max(1, h));
  if (viewName === 'whole' && !cameraTween) {
    const home = homeTarget();
    controls.target.copy(home);
    camera.position.copy(home).add(DIR.clone().multiplyScalar(homeDistance()));
    camera.updateProjectionMatrix();
    controls.update();
  }
}
window.addEventListener('resize', resize);

resize();
fitView();
camera.position.copy(controls.target).add(DIR.clone().multiplyScalar(homeDistance()));
camera.lookAt(controls.target);
controls.update();
renderer.render(scene, camera);
window.__ready = true;

window.garden = {
  select(id) {
    if (window.onGardenSelect) window.onGardenSelect(id);
    if (id !== 'start') focusStation(id);
    else focusStation('start');
  },
  suspendZoom(ms = 5000) {
    clearTimeout(zoomResumeTimer);
    controls.enableZoom = false;
    zoomResumeTimer = setTimeout(() => { controls.enableZoom = true; }, ms);
  },
  resumeZoom() {
    clearTimeout(zoomResumeTimer);
    controls.enableZoom = true;
  },
  reset: resetView,
  top: topView,
  focus: focusStation,
  view: () => viewName
};
animate();
