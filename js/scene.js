// The 3D world: tree, foliage, mustard field, hills, and the camera.
import * as THREE from '../vendor/three.js';
import { layout, rng } from './layout.js';
import { village } from './village.js';

const Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
const small = Math.min(innerWidth, innerHeight) < 620;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const HAZE = 0xe6e3d2;
const DROP = 1.1; // the platform under the tree stands this much above the fields

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    this.ratio = Math.min(devicePixelRatio || 1, small ? 1.75 : 2);
    r.setPixelRatio(this.ratio);
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(HAZE, 60, 210);
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.5, 600);
    this.controls = new THREE.OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.55, zoomSpeed: 0.8, minDistance: 5, maxPolarAngle: 1.62, minPolarAngle: 0.8, minAzimuthAngle: -1, maxAzimuthAngle: 1, zoomToCursor: true });
    this.controls.addEventListener('start', () => { this.flight = null; this.touched = true; });
    this.u = { time: { value: 0 }, grow: { value: 0 }, wind: { value: calm.matches ? 0 : 1 }, C: { value: new THREE.Vector3() } };
    calm.addEventListener('change', () => (this.u.wind.value = calm.matches ? 0 : 1));
    this.pad = { left: 0, right: 0, top: 0, bottom: 0 };
    this.clock = new THREE.Timer();
    this.surroundings();
    this.tree = new THREE.Group();
    this.scene.add(this.tree);
    this.ray = new THREE.Raycaster();
    this.onFrame = () => {};
    this.vines = [];
    this.running = true;
    this.resize();
    addEventListener('resize', () => this.resize());
    r.setAnimationLoop(() => this.frame());
  }

  // ---------- setting ----------
  surroundings() {
    const s = (this.land = new THREE.Group());
    this.scene.add(s);
    const sun = (this.sun = new THREE.DirectionalLight(0xffeccb, 3.1));
    sun.position.set(-24, 38, 26);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -24, near: 1, far: 110 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.05;
    this.scene.add(sun, sun.target, new THREE.HemisphereLight(0xcfe6f2, 0x9a8a4a, 1.55));

    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(400, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader: `varying vec3 p;
          float hash(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
          float noise(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f);
            return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
          float fbm(vec2 q){ float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(q); q = q * 2.1 + 7.; a *= .5; } return v; }
          void main(){
            float h = max(p.y, 0.);
            vec3 low = vec3(1.,.86,.68), mid = vec3(.86,.90,.90), high = vec3(.30,.60,.84);
            vec3 c = mix(low, mid, smoothstep(0., .17, h)); c = mix(c, high, smoothstep(.10, .62, h));
            vec2 q = p.xz / (h + .16);
            float w = smoothstep(.50, .82, fbm(q * vec2(1.1, 2.0) + 3.)) * smoothstep(.02, .14, h);
            c = mix(c, vec3(1.,.975,.94), w * .75);
            float g = max(dot(p, normalize(vec3(-26.,9.,-30.))), 0.);
            c += vec3(1.,.72,.36) * (pow(g, 7.) * .10 + pow(g, 70.) * .22);
            gl_FragColor = vec4(c, 1.);
          }`,
      }),
    );
    sky.renderOrder = -1;
    s.add(sky);

    // Aravalli-like ridges fading into the haze
    [[210, 26, 0xb3c6d8, 3], [165, 17, 0x93b3bd, 7], [125, 9, 0x86b08c, 13]].forEach(([rad, h, color, seed]) => {
      const n = 160, pos = [], idx = [], rnd = rng(seed / 20);
      const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const y = h * (0.45 + 0.28 * Math.sin(a * 5 + ph[0]) + 0.17 * Math.sin(a * 11 + ph[1]) + 0.08 * Math.sin(a * 27 + ph[2]));
        pos.push(Math.cos(a) * rad, -70, Math.sin(a) * rad, Math.cos(a) * rad, Math.max(h * 0.34, y), Math.sin(a) * rad);
        if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false })));
    });

    // Ground: packed earth under the tree, green verge, then mustard
    const gc = document.createElement('canvas');
    gc.width = gc.height = 1024;
    const x = gc.getContext('2d'), rnd = rng(0.37);
    const grad = x.createRadialGradient(512, 512, 0, 512, 512, 512);
    [[0, '#b08d5c'], [0.05, '#b99c6a'], [0.085, '#93a758'], [0.13, '#74a04c'], [0.3, '#7fae55'], [0.42, '#a9b850'], [0.6, '#cdbf55'], [1, '#cfd3a0']].forEach(([o, c]) => grad.addColorStop(o, c));
    x.fillStyle = grad;
    x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = `rgba(${rnd() < 0.5 ? '70,80,20' : '255,240,170'},${rnd() * 0.12})`;
      x.beginPath(); x.arc(rnd() * 1024, rnd() * 1024, rnd() * 3, 0, 7); x.fill();
    }
    const gt = new THREE.CanvasTexture(gc);
    gt.colorSpace = THREE.SRGBColorSpace;
    gt.anisotropy = 8;
    const ground = new THREE.Mesh(new THREE.CircleGeometry(127, 96).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: gt }));
    ground.receiveShadow = true;
    s.add(ground);

    // Mustard plants
    const fc = document.createElement('canvas');
    fc.width = fc.height = 128;
    const f = fc.getContext('2d');
    f.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const bx = 64 + (rnd() - 0.5) * 34, tx = 64 + (rnd() - 0.5) * 100, ty = 14 + rnd() * 42;
      f.strokeStyle = ['#5f7f2c', '#74913a'][i % 2];
      f.beginPath(); f.moveTo(bx, 128); f.quadraticCurveTo(bx, 80, tx, ty); f.stroke();
      for (let k = 0; k < 9; k++) {
        f.fillStyle = ['#f6c915', '#ffdc3a', '#e8b10b'][k % 3];
        f.beginPath(); f.arc(tx + (rnd() - 0.5) * 20, ty + rnd() * 20 - 6, 3 + rnd() * 3, 0, 7); f.fill();
      }
    }
    const ft = new THREE.CanvasTexture(fc);
    ft.colorSpace = THREE.SRGBColorSpace;
    const q = new THREE.PlaneGeometry(1.5, 1.3).translate(0, 0.62, 0);
    const nrm = q.attributes.normal;
    for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
    const fm = new THREE.MeshLambertMaterial({ map: ft, alphaTest: 0.35, side: THREE.DoubleSide });
    this.sway(fm, 0.09, true);
    const N = small ? 3600 : 7500;
    const field = new THREE.InstancedMesh(q, fm, N);
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const a = rnd() * 6.2832, d = 36 + rnd() ** 1.3 * 62 + Math.sin(a * 5) * 3;
      o.position.set(Math.cos(a) * d, -0.05, Math.sin(a) * d);
      o.rotation.y = rnd() * 3.14;
      o.scale.setScalar(0.75 + rnd() * 0.6 + d * 0.006);
      o.updateMatrix();
      field.setMatrixAt(i, o.matrix);
    }
    field.receiveShadow = true;
    field.frustumCulled = false;
    s.add(field);
    s.position.y = -DROP;
    this.yard = village(this.scene, DROP, small);
  }

  // Wind, growth and rounded lighting for instanced leaves
  sway(mat, amount, always) {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uT: this.u.time, uG: this.u.grow, uW: this.u.wind, uC: this.u.C });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nuniform float uT,uG,uW; uniform vec3 uC; ${always ? '' : 'attribute float aT; attribute vec3 aN;'}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 ip = instanceMatrix[3].xyz;
          ${always ? '' : 'transformed *= smoothstep(aT, aT + .13, uG);'}
          float sw = sin(uT * 1.3 + ip.x * .35 + ip.z * .3) + .4 * sin(uT * 3.1 + ip.y * 2. + ip.x);
          transformed.x += sw * uW * ${amount.toFixed(3)} * position.y;
          transformed.z += sw * uW * ${(amount * 0.6).toFixed(3)} * position.y;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
      if (!always) {
        sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
          transformedNormal = normalize(normalMatrix * aN);`);
      }
    };
    mat.customProgramCacheKey = () => `sway${amount}${always}`;
  }

  barkMaterial() {
    if (this.bark) return this.bark;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    const x = c.getContext('2d'), rnd = rng(0.61);
    x.fillStyle = '#8b6b4f'; x.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 900; i++) {
      const px = rnd() * 256, py = rnd() * 512, l = 20 + rnd() * 90;
      x.strokeStyle = `rgba(${rnd() < 0.55 ? '48,32,22' : '196,164,128'},${0.1 + rnd() * 0.28})`;
      x.lineWidth = 1 + rnd() * 3.5;
      for (const ox of [0, 256, -256]) { x.beginPath(); x.moveTo(px + ox, py); x.bezierCurveTo(px + ox + 7, py + l * 0.3, px + ox - 7, py + l * 0.6, px + ox + (rnd() - 0.5) * 12, py + l); x.stroke(); }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    const m = (this.bark = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, bumpMap: tex, bumpScale: 2.2, roughness: 0.95 }));
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uG = this.u.grow;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uG; attribute float aT; attribute vec3 aMid;')
        .replace('#include <begin_vertex>', 'vec3 transformed = mix(aMid, position, smoothstep(aT, aT + .16, uG));');
    };
    return m;
  }

  // ---------- the tree ----------
  build(store, { animate = false } = {}) {
    this.store = store;
    for (const c of [...this.tree.children]) { this.tree.remove(c); c.geometry.dispose(); }
    this.vines = [];
    const L = (this.L = layout(store, this.portrait));
    this.u.C.value.set(0, L.top - 2, 0);

    const buf = { pos: [], nor: [], uv: [], mid: [], t: [], idx: [], col: [] };
    const plain = new THREE.Color(1, 1, 1);
    let tint = plain;
    const tube = (pts, radii, times, sides, lumps = 0) => {
      const base = buf.t.length;
      let len = 0;
      const around = Math.max(1, Math.min(3, Math.round(radii[0] * 2.4)));
      const rings = pts.map((p, i) => {
        const tan = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
        const n = new THREE.Vector3().crossVectors(tan, Math.abs(tan.z) > 0.95 ? Y : Z).normalize();
        const b = new THREE.Vector3().crossVectors(tan, n);
        if (i) len += p.distanceTo(pts[i - 1]);
        for (let s = 0; s <= sides; s++) {
          const a = (s / sides) * Math.PI * 2;
          const k = 1 + lumps * (0.5 * Math.sin(a * 5 + i * 0.12) + 0.3 * Math.sin(a * 3 - i * 0.2));
          const d = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a));
          buf.pos.push(p.x + d.x * radii[i] * k, p.y + d.y * radii[i] * k, p.z + d.z * radii[i] * k);
          buf.nor.push(d.x, d.y, d.z);
          buf.uv.push((s / sides) * around, len * 0.16);
          buf.mid.push(p.x, p.y, p.z);
          buf.t.push(times[i]);
          buf.col.push(tint.r, tint.g, tint.b);
        }
        return { p, n, b, r: radii[i] };
      });
      for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < sides; s++) {
        const a = base + i * (sides + 1) + s, c = a + sides + 1;
        buf.idx.push(a, a + 1, c, a + 1, c + 1, c);
      }
      return rings;
    };
    const span = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

    // trunk and surface roots
    this.trunkRings = tube(span(30, (k) => L.trunkAt(k * L.top - 0.1)), span(30, (k) => L.trunkR(k * L.top)), span(30, (k) => k * 0.18), 28, 0.09);
    const rr = rng(0.21);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 6.283 + rr() * 0.35, l = 3.2 + rr() * 2.6, bend = (rr() - 0.5) * 1.3;
      const at = (k) => new THREE.Vector3(Math.cos(a + bend * k * k) * (0.7 + k * l) * L.girth, 0.62 * (1 - k) ** 2.2 - 0.05 - k * 0.1 + 0.1 * Math.sin(k * 9) * (1 - k), Math.sin(a + bend * k * k) * (0.7 + k * l) * L.girth);
      tube(span(14, at), span(14, (k) => L.girth * (0.42 * (1 - k) ** 0.8 + 0.03)), span(14, (k) => k * 0.2), 8, 0.05);
    }

    // branches, with twigs that carry the foliage
    const lush = L.grow ** 0.45, leaves = [];
    const bloom = (h) => (h.color ||= new THREE.Color(h.bloom));
    this.rings = new Map();
    for (const e of L.edges.values()) {
      const seg = Math.max(10, Math.round(e.L * 2.2));
      const at = (k) => {
        const p = e.curve.getPoint(k), w = Math.sin(k * Math.PI) * 0.07;
        return p.add(new THREE.Vector3(Math.sin(k * 7 + e.seed * 6) * w, Math.cos(k * 6 + e.seed * 6) * w, Math.sin(k * 5 + e.seed * 12) * w * 1.6));
      };
      const time = (k) => e.t0 + k * (e.t1 - e.t0);
      const rad = (k) => e.r1 + (e.r0 - e.r1) * (1 - k) ** 1.4;
      tint = plain.clone().lerp(bloom(L.nodes.get(e.id).hue), 0.5);
      this.rings.set(e.id, tube(span(seg, at), span(seg, rad), span(seg, time), e.r0 > 0.25 ? 12 : 7, 0.03));
      const rnd = rng(e.seed);
      // Foliage sits in round puffs behind each name, so the branch itself stays readable.
      const node = L.nodes.get(e.id), hue = bloom(node.hue), out = node.out;
      const puffs = e.end ? (node.named ? 7 : 3) : 4, across = new THREE.Vector3(out.y, -out.x, 0);
      for (let i = 0; i < puffs; i++) {
        const side = ((i + 0.5) / puffs - 0.5) * 2, k1 = e.end ? 0.72 + 0.28 * (1 - Math.abs(side)) : 0.62 + 0.3 * rnd();
        const from = at(k1), size = lush * (node.named ? 0.86 + rnd() * 0.34 : 0.62 + rnd() * 0.2) * (e.end ? 1 : 0.72);
        const c = from.clone().addScaledVector(across, side * lush * (e.end ? 1.75 : 1.15)).addScaledVector(out, lush * (e.end ? 0.75 * (1 - side * side) - 0.25 + rnd() * 0.3 : rnd() * 0.5 - 0.35));
        c.z -= lush * (0.55 + rnd() * 0.75);
        const tt = Math.min(0.82, time(k1)), bend = from.clone().lerp(c, 0.5).addScaledVector(out, -0.15);
        tube(span(6, (q) => from.clone().multiplyScalar((1 - q) ** 2).addScaledVector(bend, 2 * q * (1 - q)).addScaledVector(c, q * q)), span(6, (q) => (0.06 * (1 - q) + 0.02) * lush), span(6, (q) => tt + q * 0.05), 5);
        const count = Math.round((small ? 46 : 74) * (node.named ? 1 : 0.7));
        for (let m = 0; m < count; m++) {
          // spread evenly over a slightly flattened ball, with a few leaves further in
          const y = 1 - (2 * (m + 0.5)) / count, a = m * 2.39996 + e.seed * 6, h = Math.sqrt(1 - y * y);
          const n = new THREE.Vector3(Math.cos(a) * h, y, Math.sin(a) * h), deep = 0.74 + 0.26 * rnd();
          const p = n.clone().multiply(new THREE.Vector3(1.12, 0.86, 0.95)).multiplyScalar(size * deep).add(c);
          leaves.push({ p, n: n.clone().addScaledVector(Y, 0.25).normalize(), t: Math.min(0.86, tt + 0.03 + rnd() * 0.05), s: size * (0.84 + rnd() * 0.3), spin: rnd() * 6.283, tip: (rnd() - 0.5) * 0.9, lit: 0.5 + 0.5 * n.y, deep, c: rnd(), hue });
        }
      }
    }
    const g = new THREE.BufferGeometry();
    for (const [k, v, n] of [['position', buf.pos, 3], ['normal', buf.nor, 3], ['uv', buf.uv, 2], ['aMid', buf.mid, 3], ['aT', buf.t, 1], ['color', buf.col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
    g.setIndex(buf.idx);
    const wood = new THREE.Mesh(g, this.barkMaterial());
    wood.castShadow = wood.receiveShadow = true;
    this.tree.add(wood);

    // foliage: green underneath and inside, the family's blossom colour where the light falls
    this.leafGeo ||= new THREE.PlaneGeometry(1.5, 1.5);
    if (!this.leafMat) { this.leafMat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: sprig(), alphaTest: 0.45 }); this.sway(this.leafMat, 0.05); }
    const leafy = new THREE.Color(), deepGreen = new THREE.Color(0x3c6b2c), green = new THREE.Color(0x7fa83c);
    this.foliage = this.instances(leaves, this.leafMat, this.leafGeo, (l) => {
      leafy.copy(deepGreen).lerp(green, l.lit * 0.8 + l.c * 0.2);
      const k = THREE.MathUtils.smoothstep(l.lit + (l.c - 0.5) * 0.35, 0.12, 0.62);
      return leafy.lerp(l.hue, k * 0.86).multiplyScalar(0.72 + 0.34 * l.lit * l.deep);
    });

    // an open flower for each person, a second beside it for a husband or wife, a pale one
    // for a child whose name is still missing
    const big = [];
    for (const n of L.nodes.values()) {
      if (n.onTrunk) continue;
      const t = L.edges.get(n.id).t1 - 0.03, person = store.get(n.id), sp = store.spouses(n.id);
      const turn = hashTurn(n.id), side = sp.length ? 0.34 * lush : 0;
      big.push({ id: n.id, p: n.pos.clone().add(new THREE.Vector3(-side, 0.34 * lush, 0.3)), t, s: lush * (person.name ? 0.56 : 0.36), face: turn, named: !!person.name, hue: bloom(n.hue) });
      sp.forEach((s, i) => big.push({ id: s.id, p: n.pos.clone().add(new THREE.Vector3(side * (1 + i), 0.4 * lush + i * 0.1, 0.22 - i * 0.08)), t, s: lush * 0.46, face: turn + 0.5, named: true, spouse: true, hue: bloom(n.hue) }));
    }
    this.bigGeo ||= flowerShape();
    this.heartGeo ||= new THREE.SphereGeometry(0.2, 12, 8).scale(1, 1, 0.6).translate(0, 0, 0.1);
    if (!this.bigMat) {
      this.bigMat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: petals(), emissive: 0x3a342c, emissiveIntensity: 0.8 });
      this.heartMat = new THREE.MeshLambertMaterial({ emissive: 0x4a3000, emissiveIntensity: 0.6 });
      this.sway(this.bigMat, 0.02); this.sway(this.heartMat, 0.02);
    }
    this.big = this.instances(big, this.bigMat, this.bigGeo, (l) => l.hue.clone().lerp(plain, !l.named ? 0.78 : l.spouse ? 0.55 : 0.22));
    this.instances(big, this.heartMat, this.heartGeo, (l) => new THREE.Color(l.named ? 0xffc21a : 0xe9dcae));
    this.bigIds = big.map((b) => b.id);

    // a pale arc for each generation
    this.arcMat ||= new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
    for (const pts of L.arcs) this.tree.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.035, 5), this.arcMat));

    this.sun.shadow.autoUpdate = false;
    this.sun.shadow.needsUpdate = true;
    if (animate && !calm.matches) { this.u.grow.value = 0; this.growing = true; } else { this.u.grow.value = 1; this.growing = false; }
    this.sun.shadow.intensity = this.growing ? 0 : 1;
    this.setLimits();
    if (this.selected) this.highlight(this.selected);
  }

  instances(list, mat, shape, color) {
    const geo = shape.clone();
    geo.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(list.map((l) => l.t)), 1));
    geo.setAttribute('aN', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((l) => (l.n ? l.n.toArray() : [-0.15, 0.45, 0.88]))), 3));
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    m.count = list.length;
    const o = new THREE.Object3D();
    list.forEach((l, i) => {
      o.position.copy(l.p);
      o.rotation.set(0, 0, 0);
      if (l.face !== undefined) o.rotation.set(-0.12, 0, l.face);
      else {
        // cards lean half outwards from their puff and half towards the viewer
        o.up.set(0, 1, 0);
        o.lookAt(l.p.x + l.n.x * 0.75, l.p.y + l.n.y * 0.55, l.p.z + Math.abs(l.n.z) * 0.6 + 0.55);
        o.rotateX(l.tip); o.rotateZ(l.spin);
      }
      o.scale.setScalar(l.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, color(l));
    });
    m.castShadow = true;
    m.receiveShadow = l0(list);
    m.computeBoundingSphere();
    this.tree.add(m);
    return m;
    function l0(a) { return a[0]?.face === undefined; }
  }

  // A golden vine that winds from a person down the branches to the oldest ancestor
  highlight(who) {
    for (const v of this.vines || []) { this.tree.remove(v); v.geometry.dispose(); }
    this.vines = [];
    this.selected = who;
    for (const id of who ? [who].flat() : []) this.climb(id);
  }
  climb(id) {
    const line = this.store.line(id).map((p) => p.id);
    if (!line.length || !this.L.nodes.has(line[0])) return;
    const path = [];
    for (const pid of line) {
      const n = this.L.nodes.get(pid);
      if (!n || n.onTrunk) break;
      path.push(...[...this.rings.get(pid)].reverse());
    }
    const root = this.L.nodes.get(line.at(-1));
    const startY = path.length ? path.at(-1).p.y : this.L.nodes.get(line[0]).y;
    path.push(...this.trunkRings.filter((r) => r.p.y < startY - 0.3 && r.p.y > root.y - 0.5).reverse());
    if (path.length < 4) return;
    let a = 1.2;
    const pts = path.map((r, i) => {
      if (i) a += Math.min(1.1, (path[i - 1].p.distanceTo(r.p) * 0.75) / Math.max(0.35, r.r));
      const d = r.r * 1.1 + 0.05;
      return r.p.clone().addScaledVector(r.n, Math.cos(a) * d).addScaledVector(r.b, Math.sin(a) * d);
    }).filter((p, i, all) => !i || p.distanceTo(all[i - 1]) > 0.02);
    const curve = new THREE.CatmullRomCurve3(pts);
    const len = curve.getLength();
    const geo = new THREE.TubeGeometry(curve, Math.min(900, Math.round(len * 14)), 0.075, 6);
    this.vineMat ||= new THREE.ShaderMaterial({
      uniforms: { uT: this.u.time, uLen: { value: 1 }, uOn: { value: 0 }, uW: this.u.wind, uA: { value: 1 } },
      vertexShader: 'varying vec2 vUv; varying vec3 n; void main(){ vUv = uv; n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float uT,uLen,uOn,uW,uA; varying vec2 vUv; varying vec3 n;
        void main(){
          if (vUv.x > uOn) discard;
          float w = pow(.5 + .5 * sin((vUv.x * uLen * .55 - uT * 1.5 * uW) * 3.), 6.);
          vec3 c = mix(vec3(.84,.36,0.), vec3(1.,.68,.05), w);
          gl_FragColor = vec4(c * (.72 + .38 * max(n.y * .6 + n.z * .6, 0.)), uA);
          #include <colorspace_fragment>
        }`,
    });
    this.vineMat.uniforms.uLen.value = len;
    this.vineMat.uniforms.uOn.value = calm.matches ? 1 : 0;
    const vine = new THREE.Mesh(geo, this.vineMat);
    this.tree.add(vine);
    this.vines.push(vine);
    // the same vine, faint, wherever leaves or wood stand in front of it
    if (!this.ghostMat) {
      this.ghostMat = this.vineMat.clone();
      Object.assign(this.ghostMat, { transparent: true, depthTest: false, depthWrite: false });
      this.ghostMat.uniforms = { ...this.vineMat.uniforms, uA: { value: 0.5 } };
    }
    vine.add(new THREE.Mesh(geo, this.ghostMat));
  }

  // ---------- camera ----------
  setPad(p) { this.pad = { left: 0, right: 0, top: 0, bottom: 0, ...p }; this.applyPad(); }
  applyPad() {
    const w = this.w, h = this.h, p = this.pad;
    this.camera.setViewOffset(w, h, (p.right - p.left) / 2, (p.bottom - p.top) / 2, w, h);
  }

  overview() {
    const b = this.L.box, cx = (b.minX + b.maxX) / 2, bottom = -2.3, top = b.maxY + 1.4;
    const freeW = Math.max(200, this.w - this.pad.left - this.pad.right), freeH = Math.max(200, this.h - this.pad.top - this.pad.bottom);
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const needH = ((top - bottom) / 2 / tan) * (this.h / freeH), needW = ((b.maxX - b.minX + 3.4) / 2 / tan) * (this.h / freeW);
    const d = Math.max(needH, needW) + 2;
    return { target: new THREE.Vector3(cx, (top + bottom) / 2, 0), pos: new THREE.Vector3(cx + d * 0.1, (top + bottom) / 2 + d * 0.03, d) };
  }
  setLimits() {
    const o = this.overview(), d = o.pos.distanceTo(o.target);
    this.controls.maxDistance = d * 1.2;
    // A much larger family needs a wider landscape and a wider shadow.
    const k = Math.max(1, (d * 1.2) / 88), reach = Math.max(30, this.L.box.maxX + 4), cam = this.sun.shadow.camera;
    this.land.scale.set(k, 1 + (k - 1) * 0.6, k);
    this.yard.fit(this.L.girth, k);
    Object.assign(this.scene.fog, { near: 60 * k, far: 210 * k });
    this.camera.far = 600 * k;
    this.sun.position.set(-24, 38, 26).multiplyScalar(reach / 30);
    Object.assign(cam, { left: -reach, right: reach, top: reach, bottom: -reach, far: 110 * (reach / 30) });
    cam.updateProjectionMatrix();
    this.camera.updateProjectionMatrix();
    this.sun.shadow.needsUpdate = true;
  }

  home(ms = 1500) { const o = this.overview(); this.fly(o.pos, o.target, ms); }

  // Bring a person, their parent and their children into view together
  focus(id) {
    const n = this.L.nodes.get(this.store.anchor(id));
    if (!n) return;
    const set = [n, !(this.portrait && n.kids.length) && this.L.nodes.get(this.store.parentOf(n.id)), ...n.kids.map((k) => this.L.nodes.get(k))].filter(Boolean);
    const xs = set.map((q) => q.pos.x), ys = set.map((q) => q.pos.y);
    const x0 = Math.min(...xs) - 2.6, x1 = Math.max(...xs) + 2.6, y0 = Math.min(...ys) - 1.8, y1 = Math.max(...ys) + 2.4;
    const freeW = Math.max(200, this.w - this.pad.left - this.pad.right), freeH = Math.max(160, this.h - this.pad.top - this.pad.bottom);
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const d = Math.max(((y1 - y0) / 2 / tan) * (this.h / freeH), ((x1 - x0) / 2 / tan) * (this.h / freeW), 15) + 1;
    const at = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, n.pos.z);
    this.fly(at.clone().add(new THREE.Vector3(at.x * 0.012 * d, 0.6, d)), at, 1400);
  }

  zoom(k) {
    const t = this.controls.target, v = this.camera.position.clone().sub(t);
    v.setLength(THREE.MathUtils.clamp(v.length() * k, this.controls.minDistance, this.controls.maxDistance));
    this.fly(t.clone().add(v), t.clone(), 350);
  }

  fly(pos, target, ms) {
    if (calm.matches || !ms) { this.camera.position.copy(pos); this.controls.target.copy(target); this.controls.update(); this.flight = null; return; }
    this.flight = { p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: pos, t1: target, at: 0, ms: ms / 1000 };
  }

  resize() {
    this.w = this.canvas.clientWidth || innerWidth;
    this.h = this.canvas.clientHeight || innerHeight;
    const was = this.portrait;
    this.portrait = this.w / this.h < 0.8;
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.applyPad();
    this.camera.updateProjectionMatrix();
    if (!this.store) return;
    if (was !== this.portrait) this.build(this.store);
    this.setLimits();
    if (!this.selected && !this.touched) this.home(0);
  }

  pickAt(cx, cy) {
    const v = new THREE.Vector2((cx / this.w) * 2 - 1, -(cy / this.h) * 2 + 1);
    this.ray.setFromCamera(v, this.camera);
    const hit = this.ray.intersectObject(this.big)[0];
    return hit ? this.bigIds[hit.instanceId] : null;
  }

  // Screen position of a node, or null when behind the camera
  project(pos, out) {
    out.copy(pos).project(this.camera);
    if (out.z > 1) return null;
    out.x = (out.x * 0.5 + 0.5) * this.w;
    out.y = (-out.y * 0.5 + 0.5) * this.h;
    return out;
  }

  setRunning(on) { this.running = on; }

  frame() {
    this.clock.update();
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.running || document.hidden) return;
    this.u.time.value += dt;
    if (this.growing) {
      const g = (this.u.grow.value = Math.min(1, this.u.grow.value + dt / 3.4));
      this.sun.shadow.intensity = THREE.MathUtils.smoothstep(g, 0.35, 0.95);
      if (g >= 1) this.growing = false;
    }
    this.arcMat.opacity = 0.5 * THREE.MathUtils.smoothstep(this.u.grow.value, 0.7, 1);
    if (this.vines.length) { const on = this.vineMat.uniforms.uOn; on.value = Math.min(1, on.value + dt / 1.6); }
    if (this.flight) {
      const f = this.flight;
      f.at = Math.min(1, f.at + dt / f.ms);
      const k = ease(f.at);
      this.camera.position.lerpVectors(f.p0, f.p1, k);
      this.controls.target.lerpVectors(f.t0, f.t1, k);
      if (f.at >= 1) this.flight = null;
    }
    this.controls.update(dt);
    if (this.camera.position.y < 0.7) this.camera.position.y = 0.7;
    this.renderer.render(this.scene, this.camera);
    this.onFrame();
    this.adapt(dt);
  }

  // Slower phones get fewer pixels instead of a stutter
  adapt(dt) {
    this.slow = (this.slow || 0) * 0.97 + (dt > 0.036 ? 1 : 0) * 0.03;
    if (this.slow > 0.75 && this.ratio > 1) { this.ratio = Math.max(1, this.ratio - 0.35); this.slow = 0; this.renderer.setPixelRatio(this.ratio); }
  }
}

const hashTurn = (id) => ([...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 12) / 10;

// A five-petalled flower, gently cupped
function flowerShape() {
  const pos = [0, 0, 0], uv = [0.5, 0.5], idx = [], around = 60, rings = 4;
  for (let r = 1; r <= rings; r++) for (let i = 0; i < around; i++) {
    const a = (i / around) * Math.PI * 2, k = r / rings, edge = 0.62 + 0.38 * Math.abs(Math.cos(a * 2.5)) ** 0.55, d = k * (k < 0.5 ? 1 : 1 + (edge - 1) * (k - 0.5) * 2);
    pos.push(Math.cos(a) * d, Math.sin(a) * d, 0.2 * k * k - 0.02);
    uv.push(0.5 + Math.cos(a) * d * 0.5, 0.5 + Math.sin(a) * d * 0.5);
  }
  const at = (r, i) => 1 + (r - 1) * around + (i % around);
  for (let i = 0; i < around; i++) {
    idx.push(0, at(1, i), at(1, i + 1));
    for (let r = 1; r < rings; r++) idx.push(at(r, i), at(r + 1, i), at(r + 1, i + 1), at(r, i), at(r + 1, i + 1), at(r, i + 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const picture = (size, draw) => {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

// Petals: paler towards the rim, a soft line between each pair
const petals = () => picture(256, (x) => {
  const g = x.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, '#c9a9a0'); g.addColorStop(0.4, '#f2e6e0'); g.addColorStop(1, '#ffffff');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = -((i + 0.5) / 5) * 6.2832;
    x.strokeStyle = 'rgba(60,20,30,.3)'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82); x.stroke();
    for (const d of [-0.16, 0, 0.16]) { const b = -(i / 5) * 6.2832 + d; x.strokeStyle = 'rgba(120,50,60,.16)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(128 + Math.cos(b) * 34, 128 + Math.sin(b) * 34); x.lineTo(128 + Math.cos(b) * 92, 128 + Math.sin(b) * 92); x.stroke(); }
  }
});

// A sprig of broad, rounded leaves. One card carries many, so the crown looks soft and full.
const sprig = () => picture(512, (x) => {
  const r = rng(0.73);
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996, d = 205 * Math.sqrt(1 - i / 46), cx = 256 + Math.cos(a) * d * 0.86, cy = 256 + Math.sin(a) * d * 0.86, l = 46 + r() * 16, w = l * 0.62, v = 176 + Math.round(r() * 79);
    x.save(); x.translate(cx, cy); x.rotate(a + (r() - 0.5) * 1.3);
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.beginPath(); x.moveTo(-l, 0); x.bezierCurveTo(-l * 0.55, -w, l * 0.35, -w * 0.95, l, 0); x.bezierCurveTo(l * 0.35, w * 0.95, -l * 0.55, w, -l, 0); x.fill();
    x.strokeStyle = 'rgba(0,0,0,.13)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-l * 0.9, 0); x.lineTo(l * 0.8, 0); x.stroke();
    x.restore();
  }
});
