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

const hemi = new THREE.HemisphereLight(0xdde4e6, 0x8faecb, 1.32);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0da, 1.55);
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
  mat(0xc9d6e0)
);
base.rotation.x = -Math.PI / 2;
base.position.y = -1.47;
base.receiveShadow = true;
base.castShadow = true;
scene.add(base);

const top = new THREE.Mesh(new THREE.ShapeGeometry(shape, 48), mat(0xe6eef2));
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
const under = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 2.0, 2.7, 56), mat(0xb9c7d4));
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

// soft green rooms, all spring
function zone(x, z, rx, rz, color) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), mat(color));
  m.scale.set(rx, rz, 1);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.045, z);
  m.receiveShadow = true;
  scene.add(m);
}
zone(-6.9, -2.8, 6.1, 4.4, 0xedf3f6);
zone(6.6, -2.6, 6.0, 4.1, 0xe5eef3);
zone(6.4, 4.6, 5.9, 4.0, 0xf0f5f7);
zone(-6.8, 4.4, 6.2, 3.9, 0xe2ebf1);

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
  ribbon(points, 1.0, 0xb8c8d6, 0.09, closed);
  ribbon(points, 0.84, 0xf4f7f9, 0.115, closed);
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
cyl(1.95, 1.95, 0.12, 0xe8eef2, 0, 0.08, 0, 48);
cyl(2.08, 2.08, 0.06, 0xc9d7e3, 0, 0.03, 0, 48);
cyl(1.0, 1.0, 0.28, 0xeef3f5, 0, 0.24, 0, 32);
cyl(0.74, 0.74, 0.32, 0xc8d6e2, 0, 0.26, 0, 32);
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2;
  sphere(0.11, i % 2 ? 0xdde4e6 : 0xe8b88a, Math.cos(a) * 0.55, 0.5, Math.sin(a) * 0.55, 1, 1.1, 1);
}
cyl(0.04, 0.04, 2.3, 0x7a5f49, 0, 1.15, 0, 6);
const flag = box(0.86, 0.44, 0.03, 0xc8a99d, 0.44, 1.95, 0, 0, true);
flag.rotation.y = 0.15;

// stream
ribbon([[-10.0, -0.8], [-9.6, -2.3], [-8.7, -3.7], [-7.6, -4.9], [-5.8, -5.5]], 0.9, 0x6991c1, 0.1);
ribbon([[-10.0, -0.8], [-9.6, -2.3], [-8.7, -3.7], [-7.6, -4.9], [-5.8, -5.5]], 0.6, 0x9bb8d7, 0.12);

// soil beds
function bed(x, z, w, d, color = 0xdec3a4) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), mat(color));
  m.position.set(x, 0.04, z);
  m.receiveShadow = true;
  scene.add(m);
}
bed(-7.6, -3.3, 5.4, 3.1, 0xedf3f6);
bed(-4.25, -2.1, 3.05, 3.05, 0xeef4f6);
bed(7.2, 4.1, 3.7, 2.7, 0xe4edf2);
bed(4.0, 6.1, 3.3, 2.0, 0xedf3f6);

// trees
function tree(x, z, s = 1, color = 0xdde4e6) {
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
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7 - i * 0.16, 1.0, 7), mat(0xb9cbd8));
    cone.position.y = 0.9 + i * 0.55; cone.castShadow = true; g.add(cone);
  }
  scene.add(g);
  return g;
}

for (const [x, z, s] of [[9.6, 0.3, 1.15], [10.8, -0.6, 0.85], [9.9, 1.8, 0.95], [11.2, 1.4, 0.7], [3.2, -0.8, 0.65]]) tree(x, z, s);
for (const [x, z, s] of [[-1.8, -7.4, 1.0], [2.2, -7.6, 0.85], [5.6, -7.2, 0.7], [9.6, -6.0, 0.8], [11.9, -3.6, 0.65], [12.2, 0.2, 0.75], [11.2, 4.8, 0.7], [8.3, 7.0, 0.85], [4.6, 8.0, 0.68], [-1.0, 8.1, 0.78], [-5.2, 7.6, 0.66], [-9.4, 7.1, 0.8], [-12.1, 2.0, 0.68], [-12.4, -1.8, 0.75], [-11.6, -5.2, 0.65]]) tree(x, z, s);
tree(-9.9, -1.6, 0.95, 0xcfdce8);
tree(-8.4, -5.2, 0.82, 0xe8b88a);
tree(-11.3, -3.4, 0.72, 0xdde4e6);
tree(-2.0, -1.4, 0.62, 0xe8b88a);
tree(2.2, -2.2, 0.58, 0xcfdce8);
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
  const frame = 0x9bb8d7;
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
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.7, 0.06), mat(0xdde4e6));
  b.position.y = 0.85;
  b.castShadow = true;
  pivot.add(b);
  const spar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.55, 0.05), mat(0xc8a99d));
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
const flowerPalette = [PINK, YELLOW, PURPLE, CREAM, 0xe98fa8, 0xf5c7a8];
let flowerTotal = flowerDrifts.reduce((n, d) => n + d[4], 0) + 90;
const flowerGeo = new THREE.SphereGeometry(0.07, 5, 4);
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
flowerCarpet.visible = false;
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
grass.visible = false;
scene.add(grass);

// taller tulip clumps in the open lawn, for real size contrast
const tulipClumps = [
  [2.9, 3.8], [-3.6, 4.7], [9.8, 1.8], [-1.7, 2.2],
  [3.1, 0.9], [10.2, 5.1], [-9.8, 2.5], [5.0, 5.0],
  [-4.6, 0.6], [4.6, 1.1]
];
for (const [cx, cz] of tulipClumps) {
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4;
    tulip(cx + Math.cos(a) * 0.3, cz + Math.sin(a) * 0.3, tulipColors[(i + Math.round(cx)) % 4], 0.78 + (i % 3) * 0.1);
  }
}

// petals on the stream
for (let i = 0; i < 28; i++) {
  const t = i / 28;
  const x = -9.8 + Math.sin(t * 8) * 0.6 + t * 4.0;
  const z = -1.2 - t * 4.2;
  const petal = new THREE.Mesh(new THREE.CircleGeometry(0.06, 8), mat(PINK, { side: THREE.DoubleSide }));
  petal.rotation.x = -Math.PI / 2;
  petal.position.set(x, 0.15, z);
  scene.add(petal);
}

// snow drifts across the lawn
function snowDrift(x, z, rx, rz) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), mat(0xeef3f5, { roughness: 0.98 }));
  m.scale.set(rx, 0.08, rz);
  m.position.set(x, 0.035, z);
  m.receiveShadow = true;
  scene.add(m);
}
for (const [x, z, rx, rz] of [
  [-2.6, 4.1, 2.2, 1.1], [2.5, 5.6, 1.8, 0.9], [-4.3, -1.2, 1.2, 0.7],
  [8.8, 4.9, 1.5, 0.8], [-9.1, 1.7, 1.2, 0.7], [10.6, -1.2, 1.3, 0.7],
  [0.8, -6.1, 1.7, 0.7], [4.8, 7.4, 1.0, 0.6], [-6.8, 6.7, 1.1, 0.6]
]) {
  if (!nearPath(x, z, 1.0)) snowDrift(x, z, rx, rz);
}
snowDrift(0, 0.3, 2.0, 1.8);
// snow blanket on shed roof
box(2.7, 0.06, 2.1, 0xeef3f5, -10.2, 1.99, 4.2, 0, false);

// bougainvillea: papery bracts in red and pink inside the warm greenhouse
function bractCluster(x, y, z, color) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.399;
    const bract = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.03, 3), mat(color, { side: THREE.DoubleSide }));
    bract.position.set(Math.cos(a) * 0.17, (i % 3) * 0.055, Math.sin(a) * 0.17);
    bract.rotation.set(Math.PI / 2 + (i % 2) * 0.28, a, 0);
    bract.castShadow = true;
    g.add(bract);
  }
  scene.add(g);
}
function bougainvillea(x, z, color, s = 1, pot = true) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  if (pot) {
    const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 10), mat(0xc8a99d));
    potMesh.position.y = 0.15;
    potMesh.castShadow = true;
    g.add(potMesh);
  }
  for (let i = 0; i < 3; i++) {
    const a = i * 2.2;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 1.0, 5), mat(0x8f7562));
    branch.position.set(Math.cos(a) * 0.12, 0.65, Math.sin(a) * 0.12);
    branch.rotation.z = Math.cos(a) * 0.2;
    branch.rotation.x = Math.sin(a) * 0.2;
    g.add(branch);
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), mat(0x6f9361));
    leaf.position.set(Math.cos(a) * 0.18, 0.55 + i * 0.18, Math.sin(a) * 0.18);
    leaf.scale.set(1.2, 0.3, 0.7);
    g.add(leaf);
  }
  scene.add(g);
  for (let i = 0; i < 4; i++) {
    const a = i * 2.1;
    bractCluster(x + Math.cos(a) * 0.22 * s, (0.85 + i * 0.16) * s, z + Math.sin(a) * 0.22 * s, color);
  }
}
bougainvillea(6.2, -3.1, 0xc8425a, 1.45, true);
bougainvillea(7.5, -4.2, 0xe39aae, 1.3, true);
bougainvillea(5.2, -2.0, 0xd76b7e, 1.35, true);
bougainvillea(7.8, -2.0, 0xc8425a, 1.25, true);
bougainvillea(-6.8, 4.6, 0xe39aae, 1.05, true);
bougainvillea(-9.2, 4.0, 0xc8425a, 1.0, true);
// simple wood trellis across the greenhouse front
for (const x of [4.7, 8.7]) box(0.07, 2.0, 0.07, 0x9b7d62, x, 1.0, -2.0, 0, true);
box(4.05, 0.06, 0.06, 0x9b7d62, 6.7, 1.9, -2.0);
box(4.05, 0.06, 0.06, 0x9b7d62, 6.7, 1.25, -2.0);

// winter workshop props: bench, tools, pots, chimney and pale steam
box(1.6, 0.1, 0.55, 0xb89b78, -9.0, 0.55, 4.8);
box(0.1, 0.55, 0.45, 0x8a7156, -9.7, 0.28, 4.8);
box(0.1, 0.55, 0.45, 0x8a7156, -8.3, 0.28, 4.8);
for (let i = 0; i < 3; i++) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 8), mat(0xc8a99d));
  pot.position.set(-9.1 + i * 0.42, 0.16, 4.3);
  pot.castShadow = true;
  scene.add(pot);
}
box(0.32, 1.0, 0.32, 0xb9a08d, -10.7, 2.1, 4.8);
for (let i = 0; i < 4; i++) {
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.2 + i * 0.05, 8, 6), mat(0xe8edef, { transparent: true, opacity: 0.38 }));
  puff.position.set(-10.7 + i * 0.08, 2.8 + i * 0.28, 4.8);
  scene.add(puff);
}

// stations: winter
const STATIONS = [
  { id: 'start', no: '00', x: 0.0, z: 0.0, label: '荣誉广场' },
  { id: 'winter-greenhouse', no: '07', x: 4.4, z: -2.6, label: '温室花事' },
  { id: 'winter-workshop', no: '08', x: -10.2, z: 5.3, label: '冬季工坊' }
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
    sphere(0.1, PINK, s.x, 1.05, s.z, 1, 1, 1);
    cyl(0.2, 0.2, 0.02, PINK, s.x, 0.13, s.z, 16, false);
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
