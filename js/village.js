// What stands around the tree: the platform where people sit, painted mud houses, a domed
// pavilion, a well, stacks of straw, and a peacock. Built from simple shapes, no downloads.
import * as THREE from '../vendor/three.js';
import { rng } from './layout.js';

const canvas = (w, h, draw, repeat) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const diamond = (x, cx, cy, w, h, color) => { x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy - h); x.lineTo(cx + w, cy); x.lineTo(cx, cy + h); x.lineTo(cx - w, cy); x.fill(); };
const speckle = (x, w, h, n, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '60,30,10' : '255,240,210'},${r() * 0.1})`; x.beginPath(); x.arc(r() * w, r() * h, r() * 4, 0, 7); x.fill(); } };
const GERU = '#a63a1e', LIME = '#fbf3e2', MUSTARD = '#f0b51c', LEAF = '#2f6b46';

// A band of diamonds and triangles, as painted on walls and woven in khes
function frieze(x, y, w, h, n) {
  x.fillStyle = GERU; x.fillRect(0, y, w, h);
  x.fillStyle = LIME; x.fillRect(0, y, w, h * 0.07); x.fillRect(0, y + h * 0.93, w, h * 0.07);
  const s = w / n;
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * s, cy = y + h / 2;
    diamond(x, cx, cy, s * 0.4, h * 0.36, i % 2 ? MUSTARD : LIME);
    diamond(x, cx, cy, s * 0.22, h * 0.2, i % 2 ? LEAF : GERU);
    diamond(x, i * s, cy, s * 0.08, h * 0.1, LIME); if (!i) diamond(x, w, cy, s * 0.08, h * 0.1, LIME);
  }
}

export function village(scene, drop, small) {
  const M = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
  const wood = M(0x7a4a2a), clay = M(0xb65a34), dark = M(0x3b2618), brass = M(0xd9a441), lime = M(0xf6ecd8), straw = M(0xd9b45c), stone = M(0xc9b79a);
  const put = (g, geo, m, x, y, z) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; g.add(e); return e; };
  const V = (...p) => p.map(([a, b]) => new THREE.Vector2(a, b));
  const yard = new THREE.Group(), far = new THREE.Group();
  scene.add(yard, far);

  // ---------- the chabutra: a round platform with a painted wall and a step ----------
  const R = 8.6, base = new THREE.Group();
  const wall = canvas(1024, 128, (x, w, h) => { x.fillStyle = LIME; x.fillRect(0, 0, w, h); frieze(x, h * 0.2, w, h * 0.62, 16); speckle(x, w, h, 500, 0.3); }, [3, 1]);
  const paving = canvas(1024, 1024, (x) => {
    x.fillStyle = '#d8c6a4'; x.fillRect(0, 0, 1024, 1024);
    const r = rng(0.44);
    for (let ring = 0; ring < 9; ring++) {
      const r0 = 512 - ring * 46, n = Math.max(10, 44 - ring * 4);
      for (let i = 0; i < n; i++) {
        const a = ((i + (ring % 2) / 2) / n) * 6.2832, b = a + 6.2832 / n, v = 188 + r() * 34;
        x.fillStyle = `rgb(${v + 14},${v - 2},${v - 34})`;
        x.beginPath(); x.arc(512, 512, r0 - 2, a + 0.006, b - 0.006); x.arc(512, 512, Math.max(0, r0 - 43), b - 0.006, a + 0.006, true); x.fill();
      }
    }
    x.strokeStyle = GERU; x.lineWidth = 9; x.beginPath(); x.arc(512, 512, 503, 0, 7); x.stroke();
    x.fillStyle = 'rgba(150,112,66,.92)'; x.beginPath(); x.arc(512, 512, 215, 0, 7); x.fill();
    speckle(x, 1024, 1024, 2600, 0.9);
  });
  put(base, new THREE.CylinderGeometry(R, R, drop, 96, 1, true), new THREE.MeshLambertMaterial({ map: wall }), 0, -drop / 2, 0);
  put(base, new THREE.CylinderGeometry(R + 0.16, R + 0.16, 0.14, 96, 1, true), lime, 0, -0.07, 0);
  put(base, new THREE.CircleGeometry(R + 0.16, 96).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: paving }), 0, 0, 0).castShadow = false;
  put(base, new THREE.BoxGeometry(3.4, drop * 0.5, 1.1), stone, 0, -drop * 0.75, R + 0.35);
  yard.add(base);

  // ---------- on the platform ----------
  const seat = new THREE.Group();
  yard.add(seat);
  const net = canvas(64, 64, (x) => { x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#d8c49a' : '#f3ead4'; x.fillRect(i * 8, j * 8, 7, 7); } }, [4, 2]);
  const khes = canvas(256, 128, (x, w, h) => { x.fillStyle = LEAF; x.fillRect(0, 0, w, h); frieze(x, 0, w, 40, 6); frieze(x, 88, w, 40, 6); for (let i = 0; i < 8; i++) diamond(x, 16 + i * 32, 64, 11, 14, i % 2 ? MUSTARD : LIME); });
  const charpai = (px, pz, ry, cover) => {
    const g = new THREE.Group();
    put(g, new THREE.BoxGeometry(2.7, 0.05, 1.3), new THREE.MeshLambertMaterial({ map: net }), 0, 0.72, 0);
    if (cover) put(g, new THREE.BoxGeometry(1.7, 0.07, 1.42), new THREE.MeshLambertMaterial({ map: khes }), -0.35, 0.76, 0);
    if (cover) put(g, new THREE.CylinderGeometry(0.17, 0.17, 1.05, 12).rotateX(Math.PI / 2), M(0xc8452a), 1.02, 0.9, 0);
    for (const d of [-0.68, 0.68]) put(g, new THREE.CylinderGeometry(0.06, 0.06, 2.9, 8).rotateZ(Math.PI / 2), wood, 0, 0.72, d);
    for (const a of [-1.42, 1.42]) {
      put(g, new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8).rotateX(Math.PI / 2), wood, a, 0.72, 0);
      for (const d of [-0.68, 0.68]) put(g, new THREE.CylinderGeometry(0.1, 0.06, 0.92, 8), clay, a, 0.46, d);
    }
    g.position.set(px, 0, pz); g.rotation.y = ry;
    seat.add(g);
  };
  charpai(5.1, 4.1, -0.5, true);
  charpai(-5.3, 3.7, 0.7, true);

  // hookah between the cots
  const hookah = new THREE.Group();
  put(hookah, new THREE.LatheGeometry(V([0, 0], [0.26, 0], [0.32, 0.14], [0.2, 0.32], [0.08, 0.42], [0.06, 0.95], [0.03, 0.96]), 16), brass, 0, 0, 0);
  put(hookah, new THREE.LatheGeometry(V([0.04, 0], [0.06, 0.1], [0.17, 0.26], [0.13, 0.26], [0, 0.14]), 14), clay, 0, 0.94, 0);
  put(hookah, new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6).rotateZ(-1.0), wood, 0.55, 0.72, 0);
  hookah.position.set(-3.1, 0, 5.4);
  seat.add(hookah);

  // water pots on a stand
  const pots = new THREE.Group(), pot = new THREE.LatheGeometry(V([0, 0], [0.18, 0.02], [0.36, 0.26], [0.34, 0.44], [0.16, 0.6], [0.15, 0.68], [0.21, 0.74]), 18);
  const potArt = canvas(256, 64, (x, w, h) => { x.fillStyle = '#b65a34'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) diamond(x, i * 21.33 + 10, 30, 7, 8, LIME); });
  put(pots, new THREE.BoxGeometry(2, 0.5, 0.75), stone, 0, 0.25, 0);
  [-0.62, 0.05, 0.68].forEach((x, i) => { put(pots, pot, i === 1 ? clay : new THREE.MeshLambertMaterial({ map: potArt }), x, 0.5, 0).scale.setScalar(0.85 + (i % 2) * 0.12); });
  pots.position.set(3, 0, 6.6); pots.rotation.y = -0.35;
  seat.add(pots);

  // ---------- the village behind ----------
  const face = (seed) => canvas(512, 320, (x, w, h) => {
    const r = rng(seed), body = ['#e7c79a', '#f0dcba', '#dcae7c', '#efe2c8'][Math.floor(r() * 4)];
    x.fillStyle = body; x.fillRect(0, 0, w, h);
    speckle(x, w, h, 900, seed);
    frieze(x, 14, w, 46, 14);
    x.fillStyle = GERU; x.fillRect(0, h - 44, w, 44);
    for (let i = 0; i < 17; i++) { x.fillStyle = LIME; x.beginPath(); x.moveTo(i * 32, h - 44); x.lineTo(i * 32 + 16, h - 22); x.lineTo(i * 32 + 32, h - 44); x.fill(); }
    // door with a painted arch
    x.fillStyle = LIME; x.beginPath(); x.roundRect(200, 106, 112, 214, [56, 56, 0, 0]); x.fill();
    x.fillStyle = GERU; x.beginPath(); x.roundRect(209, 116, 94, 204, [47, 47, 0, 0]); x.fill();
    x.fillStyle = ['#1f5d7a', '#2f6b46', '#7a4a2a'][Math.floor(r() * 3)]; x.fillRect(218, 156, 76, 164);
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; x.strokeRect(218, 156, 38, 164); x.strokeRect(256, 156, 38, 164);
    for (const cx of [104, 408]) {
      // flowers in a ring, painted by hand on either side
      for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; x.fillStyle = k % 2 ? GERU : LEAF; x.beginPath(); x.ellipse(cx + Math.cos(a) * 30, 168 + Math.sin(a) * 30, 15, 7, a, 0, 7); x.fill(); }
      x.fillStyle = MUSTARD; x.beginPath(); x.arc(cx, 168, 13, 0, 7); x.fill();
      x.strokeStyle = LIME; x.lineWidth = 5; x.beginPath(); x.arc(cx, 168, 54, 0, 7); x.stroke();
    }
  });
  const house = (px, pz, w, h, d, ry, seed, upper) => {
    const g = new THREE.Group(), front = new THREE.MeshLambertMaterial({ map: face(seed) }), side = M([0xd9b78a, 0xe6cfa9][seed > 0.5 ? 1 : 0]);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, front, side]);
    b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    put(g, new THREE.BoxGeometry(w + 0.5, 0.3, d + 0.5), lime, 0, h + 0.05, 0);
    for (const a of [-1, 1]) put(g, new THREE.BoxGeometry(0.22, 0.6, d + 0.4), side, (a * (w + 0.2)) / 2, h + 0.45, 0);
    if (upper) { const u = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, h * 0.62, d * 0.8), [side, side, side, side, new THREE.MeshLambertMaterial({ map: face(seed + 0.21) }), side]); u.position.set(-w * 0.24, h * 1.31 + 0.2, 0); u.castShadow = true; g.add(u); put(g, new THREE.BoxGeometry(w * 0.45 + 0.4, 0.24, d * 0.8 + 0.4), lime, -w * 0.24, h * 1.62 + 0.2, 0); }
    g.position.set(px, 0, pz); g.rotation.y = ry;
    far.add(g);
  };
  house(-23, -15, 9, 4.6, 6, 0.5, 0.12, true);
  house(-35, -21, 8, 4.2, 6, 0.62, 0.72);
  house(-13.500, -25, 8, 4.4, 6, 0.2, 0.41);
  house(27, -20, 9, 4.6, 6, -0.55, 0.63);
  house(38, -14, 8, 4.3, 6, -0.75, 0.27, true);

  // a chhatri: a dome on eight pillars
  const chhatri = new THREE.Group();
  put(chhatri, new THREE.CylinderGeometry(3.5, 3.8, 0.9, 8), stone, 0, 0.45, 0);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39; put(chhatri, new THREE.CylinderGeometry(0.17, 0.22, 3.3, 8), lime, Math.cos(a) * 2.7, 2.5, Math.sin(a) * 2.7); }
  put(chhatri, new THREE.CylinderGeometry(3.7, 3.3, 0.32, 8), lime, 0, 4.25, 0);
  put(chhatri, new THREE.CylinderGeometry(3.05, 3.05, 0.4, 32), M(0xa63a1e), 0, 4.6, 0);
  put(chhatri, new THREE.LatheGeometry(V([2.8, 0], [2.95, 0.5], [2.75, 1.2], [2.1, 1.9], [1.1, 2.4], [0.3, 2.65], [0.14, 2.9], [0.22, 3.1], [0.05, 3.5], [0, 3.52]), 32), lime, 0, 4.75, 0);
  chhatri.position.set(16, 0, -27);
  far.add(chhatri);

  // the village well
  const well = new THREE.Group();
  put(well, new THREE.LatheGeometry(V([1.35, 0.9], [1.35, 1], [1.75, 1], [1.8, 0]), 28), stone, 0, 0, 0);
  put(well, new THREE.CircleGeometry(1.35, 24).rotateX(-Math.PI / 2), dark, 0, 0.6, 0).castShadow = false;
  for (const a of [-1.55, 1.55]) put(well, new THREE.CylinderGeometry(0.09, 0.12, 2.9, 8), wood, a, 1.6, 0);
  put(well, new THREE.CylinderGeometry(0.08, 0.08, 3.5, 8).rotateZ(Math.PI / 2), wood, 0, 2.95, 0);
  put(well, new THREE.TorusGeometry(0.34, 0.07, 6, 18), dark, 0, 2.95, 0);
  put(well, new THREE.CylinderGeometry(0.012, 0.012, 1.5, 4), dark, 0.34, 2.2, 0);
  put(well, pot, clay, 0.34, 0.95, 0).scale.setScalar(0.75);
  well.position.set(19.500, 0, -4);
  far.add(well);

  // straw stacks, thatched to a point
  for (const [x, z, k] of [[-18.500, -5, 1], [-21.800, -3.600, 0.8], [32, -7, 1.05]]) {
    const s = new THREE.Group();
    put(s, new THREE.CylinderGeometry(1.5, 1.3, 2.2, 18), straw, 0, 1.1, 0);
    put(s, new THREE.ConeGeometry(1.85, 2.3, 18), M(0xc79a45), 0, 3.3, 0);
    for (const y of [0.7, 1.6]) put(s, new THREE.TorusGeometry(1.44, 0.05, 5, 22).rotateX(Math.PI / 2), wood, 0, y, 0);
    s.position.set(x, 0, z); s.scale.setScalar(k);
    far.add(s);
  }

  // smaller trees between the houses
  const r = rng(0.52), crown = new THREE.SphereGeometry(1, 10, 8), trees = [[-29, -27], [-17, -31], [6, -36], [23, -31], [34, -25], [45, -24], [-44, -20], [-6, -34]];
  const leaf = new THREE.InstancedMesh(crown, M(0xffffff), trees.length * 4), o = new THREE.Object3D(), col = new THREE.Color();
  trees.forEach(([x, z], i) => {
    const h = 2.6 + r() * 1.6;
    put(far, new THREE.CylinderGeometry(0.16, 0.26, h, 7), wood, x, h / 2, z);
    for (let k = 0; k < 4; k++) {
      o.position.set(x + (r() - 0.5) * 2.6, h + 0.5 + r() * 1.5, z + (r() - 0.5) * 2); o.scale.set(1.5 + r(), 1.1 + r() * 0.6, 1.5 + r()); o.updateMatrix();
      leaf.setMatrixAt(i * 4 + k, o.matrix); leaf.setColorAt(i * 4 + k, col.setHSL(0.24 + r() * 0.07, 0.4, 0.27 + r() * 0.09));
    }
  });
  leaf.castShadow = true; leaf.computeBoundingSphere();
  far.add(leaf);

  // ---------- peacocks ----------
  const blue = M(0x1552a8), teal = M(0x138a86), fan = canvas(256, 256, (x) => {
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + (i / 14) * Math.PI;
      for (const [len, w] of [[118, 9], [84, 7]]) {
        const ex = 128 + Math.cos(a) * len, ey = 168 + Math.sin(a) * len;
        x.strokeStyle = i % 2 ? '#2c7a4b' : '#3f8f3c'; x.lineWidth = w; x.beginPath(); x.moveTo(128, 168); x.lineTo(ex, ey); x.stroke();
        for (const [c, k] of [['#b8862b', 11], ['#1fa3a0', 8], ['#12337d', 4.500]]) { x.fillStyle = c; x.beginPath(); x.arc(ex, ey, k, 0, 7); x.fill(); }
      }
    }
  });
  const peacock = (px, py, pz, ry, open, parent) => {
    const g = new THREE.Group();
    put(g, new THREE.SphereGeometry(0.3, 14, 10), blue, 0, 0.62, 0).scale.set(0.8, 0.85, 1.35);
    put(g, new THREE.CylinderGeometry(0.06, 0.13, 0.62, 10).rotateX(0.25), blue, 0, 1, 0.36);
    put(g, new THREE.SphereGeometry(0.1, 10, 8), blue, 0, 1.33, 0.46);
    put(g, new THREE.ConeGeometry(0.035, 0.16, 6).rotateX(Math.PI / 2), brass, 0, 1.32, 0.6);
    for (const a of [-0.05, 0, 0.05]) put(g, new THREE.CylinderGeometry(0.008, 0.008, 0.18, 4), teal, a, 1.48, 0.44);
    for (const a of [-0.1, 0.1]) put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5), dark, a, 0.2, 0);
    if (open) { const f = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshLambertMaterial({ map: fan, alphaTest: 0.4, side: THREE.DoubleSide })); f.position.set(0, 1.35, -0.3); f.rotation.x = -0.12; g.add(f); }
    else put(g, new THREE.ConeGeometry(0.26, 2, 10).rotateX(-Math.PI / 2 - 0.12), teal, 0, 0.5, -1.2).scale.set(1, 0.4, 1);
    g.position.set(px, py, pz); g.rotation.y = ry;
    parent.add(g);
  };
  peacock(-9.800, 0, 9.600, 0.35, true, far);
  peacock(11.500, 0, 8.500, -0.9, false, far);

  far.position.y = -drop;
  if (small) far.traverse((m) => { if (m.isMesh && m.geometry.type === 'TorusGeometry') m.castShadow = false; });
  return {
    // A thicker trunk needs a wider platform; a wider land pushes the village out with it.
    fit(girth, k) {
      const g = Math.max(1, girth);
      base.scale.set(g, 1, g);
      seat.children.forEach((c) => { c.userData.at ||= c.position.clone(); c.position.x = c.userData.at.x * g; c.position.z = c.userData.at.z * g; });
      far.scale.set(Math.max(k, g), Math.max(1, g * 0.75), Math.max(k, g));
    },
  };
}
