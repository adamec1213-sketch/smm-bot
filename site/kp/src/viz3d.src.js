// 3D-модель ангара для калькулятора (Three.js + Motion).
// Исходник. Собирается в site/kp/vendor/viz3d.min.js командой из site/kp/src/README.md.
// Только показ: цен и расчёта здесь нет. Входные данные — объект состояния из viz.js (readState).
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, InstancedMesh, Object3D, Color,
  BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, PlaneGeometry, Shape, Path, ShapeGeometry, DoubleSide,
  MeshStandardMaterial, HemisphereLight, DirectionalLight, Matrix4, Quaternion, Euler, Vector3,
  PCFShadowMap, SRGBColorSpace, ACESFilmicToneMapping
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { animateValue } from 'motion-dom';
import { easeOut } from 'motion-utils';

const lerp = (a, b, t) => a + (b - a) * t;
const REDUCE = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const runE = (ms, ease, onUpdate, onComplete) => { if (REDUCE) { onUpdate(1); onComplete && onComplete(); return { stop() {} }; } return animateValue({ keyframes: [0, 1], duration: ms, ease, onUpdate, onComplete }); };
const run = (ms, onUpdate, onComplete) => runE(ms, easeOut, onUpdate, onComplete);
const runLin = (ms, onUpdate, onComplete) => runE(ms, t => t, onUpdate, onComplete);

// ---------- материалы ----------
const CORE_COL = { 'минвата': 0xd8c26a, 'пенопласт': 0xf1f1ec };
function matFor(key, s) {
  const rgb = s.rgb.map(v => Math.round(v));
  const metal = (rgb[0] << 16) | (rgb[1] << 8) | rgb[2];
  const D = {
    metal:   { color: metal, roughness: .5, metalness: .25 },
    roof:    { color: new Color(metal).multiplyScalar(.9).getHex(), roughness: .45, metalness: .3 },
    inner:   { color: 0xf3f0e8, roughness: .85, metalness: 0 },
    coreM:   { color: CORE_COL['минвата'], roughness: 1, metalness: 0 },
    coreP:   { color: CORE_COL['пенопласт'], roughness: 1, metalness: 0 },
    steel:   { color: 0x4d535c, roughness: .5, metalness: .6 },
    steelL:  { color: 0x6b727c, roughness: .45, metalness: .6 },
    concrete:{ color: 0xcdc6b8, roughness: .95, metalness: 0 },
    concreteD:{ color: 0x9d9686, roughness: .95, metalness: 0 },
    soil:    { color: 0xa8967a, roughness: 1, metalness: 0 },
    glass:   { color: 0x9fcbe8, roughness: .1, metalness: .1, transparent: true, opacity: .38 },
    frame:   { color: 0xf4efe6, roughness: .6, metalness: .1 },
    gate:    { color: 0x8e949c, roughness: .45, metalness: .4 },
    slat:    { color: 0x6b727c, roughness: .5, metalness: .4 },
    door:    { color: 0x6a4b2e, roughness: .7, metalness: 0 },
    pallet:  { color: 0xb98d58, roughness: .9, metalness: 0 },
    cargo:   { color: 0xd9d2c3, roughness: .9, metalness: 0 },
    blue:    { color: 0x2f5fa8, roughness: .5, metalness: .3 },
    orange:  { color: 0xe07a22, roughness: .5, metalness: .3 },
    yellow:  { color: 0xe8b923, roughness: .5, metalness: .3 },
    red:     { color: 0xb3261e, roughness: .5, metalness: .3 },
    green:   { color: 0x3f7d4a, roughness: .6, metalness: .2 },
    dark:    { color: 0x25272b, roughness: .8, metalness: .2 },
    hay:     { color: 0xd4b45a, roughness: 1, metalness: 0 },
    car1:    { color: 0xc0392b, roughness: .35, metalness: .5 },
    car2:    { color: 0x2c6fbb, roughness: .35, metalness: .5 },
    car3:    { color: 0xe9e9e9, roughness: .35, metalness: .5 },
    skin:    { color: 0xe3b48f, roughness: .9, metalness: 0 },
    cloth:   { color: 0x2f3e55, roughness: .9, metalness: 0 }
  };
  const m = new MeshStandardMaterial(D[key]);
  if (key === 'metal' || key === 'roof') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
  else if (key === 'coreM' || key === 'coreP') { m.polygonOffset = true; m.polygonOffsetFactor = 2; m.polygonOffsetUnits = 2; }
  return m;
}

// ---------- построение геометрии ----------
const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _p = new Vector3(), _s = new Vector3(1, 1, 1);
function place(g, cx, cy, cz, rx, ry, rz) {
  _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(cx, cy, cz), _q, _s); g.applyMatrix4(_m); return g;
}

function buildModel(s, st) {
  const L = s.L, W = s.W, H = s.H;
  const t = Math.max(0.05, (+s.wallThk || 100) / 1000), rt = Math.max(0.05, (+s.roofThk || 150) / 1000), mt = 0.014;
  const buckets = {};
  const add = (cat, mat, g) => { const k = cat + '|' + mat; (buckets[k] || (buckets[k] = [])).push(g); };
  const box = (cat, mat, cx, cy, cz, sx, sy, sz, rx, ry, rz) => add(cat, mat, place(new BoxGeometry(Math.max(sx, .001), Math.max(sy, .001), Math.max(sz, .001)), cx, cy, cz, rx, ry, rz));
  const cyl = (cat, mat, cx, cy, cz, r, h, rx, ry, rz, rt2) => add(cat, mat, place(new CylinderGeometry(rt2 == null ? r : rt2, r, h, 14), cx, cy, cz, rx, ry, rz));
  const extras = new Group();   // всё, что не сливается: ворота, ферма-инстансы

  // профиль кровли по ширине (z от -W/2 до W/2), как на плоской схеме
  const rise = z => { const y = z + W / 2;
    return s.wG * (W / 2 - Math.abs(y - W / 2)) * 0.1 + s.wM * (W - y) * 0.08 + s.wA * 4 * 0.12 * W * (y / W) * (1 - y / W); };
  const prof = z => H + rise(z);

  // --- пристройка ---
  const ext = s.ext > 0.5;
  const eL = Math.min(s.extL, L - 1), eD = s.extD, eH = Math.min(s.extH, H - 0.5), hl = eH - eD * 0.1;
  const ex0 = s.extSide ? L / 2 - eL : -L / 2, ex1 = ex0 + eL;

  // --- проёмы ---
  const nF = Math.max(1, Math.round(L / 6));
  const fx = []; for (let i = 0; i <= nF; i++) fx.push(lerp(-L / 2 + t + 0.2, L / 2 - t - 0.2, i / nF));
  const front = [], back = [];   // длинные стены: z=+W/2 (передняя) и z=-W/2 (задняя)
  const hitExt = (a, b) => ext && b > ex0 - 0.2 && a < ex1 + 0.2;
  const dh = Math.min(2.1, H - 0.4);
  // двери: сначала на передней стене, не влезли — на задней
  for (let i = 0, fr = 0, bk = 0; i < s.doors; i++) {
    const w = 0.9, pf = -L / 2 + 1.4 + (ext && !s.extSide ? eL + 0.6 : 0) + fr * 1.8, pb = -L / 2 + 1.4 + bk * 1.8;
    if (pf + w <= L / 2 - 0.3 && !hitExt(pf, pf + w) && fr < 10) { front.push({ a: pf, b: pf + w, y0: 0, y1: dh, kind: 'door' }); fr++; }
    else if (pb + w <= L / 2 - 0.3) { back.push({ a: pb, b: pb + w, y0: 0, y1: dh, kind: 'door' }); bk++; }
  }
  // окна: лента вдоль обеих стен, площадь определяет размер и число
  const perWall = Math.max(1, Math.floor(L / 4)), nWin = s.win > 0 ? Math.min(Math.ceil(s.win / 3.6), 2 * perWall) : 0;
  if (nWin) {
    const nf = Math.ceil(nWin / 2), nb = nWin - nf, pa = s.win / nWin;
    const ww = Math.min(L / (nf + 1) * 0.85, Math.max(2.4, pa / 1.6)), wz0 = Math.max(dh + 0.3, Math.min(H * 0.45, H - 2));
    const wh = Math.max(0.5, Math.min(H - wz0 - 0.35, H * 0.45, pa / ww));
    const place1 = (list, n) => { for (let i = 0; i < n; i++) { const cx = -L / 2 + L * (i + 1) / (n + 1), a = cx - ww / 2, b = cx + ww / 2;
      if (list === front && hitExt(a, b)) continue;
      if (list.some(o => o.y0 === 0 && !(b < o.a - 0.2 || a > o.b + 0.2))) continue;
      list.push({ a, b, y0: wz0, y1: wz0 + wh, kind: 'win' }); } };
    place1(front, nf); place1(back, nb);
  }
  // проход в пристройку: между двумя колоннами, чтобы колонна не стояла в проёме
  let passC = 0;
  if (ext) {
    const mid = (ex0 + ex1) / 2; let bi = 0;
    for (let i = 0; i < fx.length - 1; i++) if (Math.abs((fx[i] + fx[i + 1]) / 2 - mid) < Math.abs((fx[bi] + fx[bi + 1]) / 2 - mid)) bi = i;
    passC = (fx[bi] + fx[bi + 1]) / 2; if (passC < ex0 + 1.2 || passC > ex1 - 1.2) passC = mid;
    const pw = Math.min(2.4, Math.max(1.0, (fx[Math.min(bi + 1, fx.length - 1)] - fx[bi]) - 0.9));
    front.push({ a: passC - pw / 2, b: passC + pw / 2, y0: 0, y1: Math.min(2.5, H - 0.4), kind: 'pass' });
  }
  front.sort((p, q) => p.a - q.a); back.sort((p, q) => p.a - q.a);
  const GS = ({ '2x2.5': [2, 2.5], '3x3': [3, 3], '4x4': [4, 4], '5x4.5': [5, 4.5] })[s.gateSize] || [2, 2.5];
  const gwSel = Math.min(GS[0], W - 1.5), gCap = Math.max(1, Math.floor((W - 1) / (gwSel + 0.4)));
  const gN = Math.min(s.gates, gCap), gw = gwSel, gh = Math.min(GS[1], H - 0.4);
  const endOp = [];
  for (let i = 0; i < gN; i++) { const cz = -W / 2 + W * (i + 1) / (gN + 1); endOp.push({ a: cz - gw / 2, b: cz + gw / 2, y0: 0, y1: gh, kind: 'gate', cz }); }

  // --- стена из слоёв (металл / утеплитель / металл) с проёмами ---
  const coreKeys = s.core === 'КОМБИ' ? ['coreM', 'coreP'] : [s.core === 'пенопласт' ? 'coreP' : 'coreM'];
  function layers(cat, axis, fix, out, u0, u1, y0, y1) {
    const du = u1 - u0, dh2 = y1 - y0; if (du < 0.002 || dh2 < 0.002) return;
    const um = (u0 + u1) / 2, ym = (y0 + y1) / 2, ovl = 0.008;
    const stack = [['metal', mt]];
    const ct = t - 2 * mt;
    coreKeys.forEach(k => stack.push([k, ct / coreKeys.length]));
    stack.push(['inner', mt]);
    let off = 0;
    stack.forEach(([mat, th]) => {
      const c = fix - out * (off + th / 2); off += th;
      const sk = (mat === 'metal' || mat === 'inner') ? ovl : 0;
      if (axis === 'x') box(cat, mat, um, ym, c, du + sk, dh2 + sk, th); else box(cat, mat, c, ym, um, th, dh2 + sk, du + sk);
    });
  }
  function wall(cat, axis, fix, out, u0, u1, topFn, ops, step) {
    const cuts = [u0, u1];
    for (let u = u0 + step; u < u1 - 1e-6; u += step) cuts.push(u);
    ops.forEach(o => { if (o.a > u0 && o.a < u1) cuts.push(o.a); if (o.b > u0 && o.b < u1) cuts.push(o.b); });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i++) {
      const p = cuts[i], q = cuts[i + 1]; if (q - p < 1e-4) continue;
      const top = topFn(p, q), o = ops.find(o => o.a <= p + 1e-6 && q <= o.b + 1e-6);
      if (!o) layers(cat, axis, fix, out, p, q, 0, top);
      else { if (o.y0 > 0.001) layers(cat, axis, fix, out, p, q, 0, o.y0); if (top > o.y1 + 0.001) layers(cat, axis, fix, out, p, q, o.y1, top); }
    }
  }
  const NRs = 24, stepZ = W / NRs, stepE = W / 96;
  wall('walls', 'x', W / 2, 1, -L / 2, L / 2, () => prof(W / 2), front, Math.max(2, L / 40));
  wall('walls', 'x', -W / 2, -1, -L / 2, L / 2, () => prof(-W / 2), back, Math.max(4, L / 12));
  const topEnd = (p, q) => Math.min(Math.max(prof(p), prof(q)), prof((p + q) / 2) + 0.05);
  wall('walls', 'z', L / 2, 1, -W / 2, W / 2, topEnd, endOp, stepE);
  wall('walls', 'z', -L / 2, -1, -W / 2, W / 2, topEnd, [], stepE);

  // окна, двери и ворота в проёмах
  const leaves = [];
  const mkDoor = (cat, a, b, y0, y1, zc, sd) => {   // дверь-створка с петлёй; sd = +1 наружу к +z, -1 наружу к -z
    const w = b - a, h = y1 - y0, lf = new Group(); lf.userData.cat = cat; const dm = matFor('door', s), hm = matFor('steelL', s); lf.userData.mats = [dm, hm];
    const pn = new Mesh(new BoxGeometry(w - .1, h - .04, 0.05), dm); pn.position.set(-(w - .1) / 2, h / 2, 0); pn.castShadow = true; lf.add(pn);
    const hd = new Mesh(new BoxGeometry(.1, .04, .09), hm); hd.position.set(-(w - .3), h * .47, 0); lf.add(hd);
    lf.position.set(b - .05, y0, zc); lf.userData.base = lf.position.y;
    lf.userData.apply = p => { lf.rotation.y = sd * p * 1.65; }; lf.userData.p = st.gatesOpen ? 1 : 0; lf.userData.apply(lf.userData.p);
    extras.add(lf); leaves.push(lf);
  };
  const wallObjs = (list, sd) => list.forEach(o => {
    const zc = sd * (W / 2 - t / 2), cx = (o.a + o.b) / 2, w = o.b - o.a, h = o.y1 - o.y0, cy = (o.y0 + o.y1) / 2;
    if (o.kind === 'win') {
      box('windows', 'glass', cx, cy, zc, w - .12, h - .12, 0.02);
      box('windows', 'frame', cx, o.y0 + .03, zc, w, .07, t * .9); box('windows', 'frame', cx, o.y1 - .03, zc, w, .07, t * .9);
      box('windows', 'frame', o.a + .03, cy, zc, .07, h, t * .9); box('windows', 'frame', o.b - .03, cy, zc, .07, h, t * .9);
      box('windows', 'frame', cx, cy, zc, .05, h, .04);
    } else if (o.kind === 'door') {
      box('doors', 'frame', o.a + .03, cy, zc, .06, h, t * .9); box('doors', 'frame', o.b - .03, cy, zc, .06, h, t * .9); box('doors', 'frame', cx, o.y1 - .03, zc, w, .06, t * .9);
      mkDoor('doors', o.a, o.b, o.y0, o.y1, zc, sd);
    }
  });
  wallObjs(front, 1); wallObjs(back, -1);
  const xw = L / 2 - t / 2;
  endOp.forEach(o => {
    const type = s.gateType || 'sectional', cz = o.cz, g = new Group(); g.userData.cat = 'gates';
    const gm = matFor('gate', s), sm = matFor('slat', s); g.userData.mats = [gm, sm];
    const slabs = (parent, w, h, y0, z0) => { const n = Math.max(3, Math.round(h / 0.5));
      const pn = new Mesh(new BoxGeometry(0.06, h, w), gm); pn.position.set(0, y0 + h / 2, z0); pn.castShadow = true; parent.add(pn);
      for (let k = 1; k < n; k++) { const sl = new Mesh(new BoxGeometry(0.075, 0.025, w), sm); sl.position.set(0.0, y0 + h * k / n, z0); parent.add(sl); } return pn; };
    if (type === 'sectional') {
      g.position.set(xw, gh, cz); slabs(g, gw - 0.04, gh, -gh, 0);
      g.userData.apply = p => { g.rotation.z = -p * Math.PI / 2 * 0.97; };
      [-1, 1].forEach(d => box('gates', 'steelL', xw - gh / 2, gh + 0.06, cz + d * (gw / 2 + 0.05), gh, 0.05, 0.05));
    } else if (type === 'swing') {
      const hw = (gw - 0.04) / 2; g.position.set(xw, 0, cz);
      const A = new Group(), B = new Group(); A.position.set(0, 0, gw / 2 - 0.02); B.position.set(0, 0, -gw / 2 + 0.02);
      [A, B].forEach((lf, i) => { const pn = new Mesh(new BoxGeometry(0.06, gh, hw), gm); pn.position.set(0, gh / 2, (i ? 1 : -1) * hw / 2); pn.castShadow = true; lf.add(pn);
        const br = new Mesh(new BoxGeometry(0.075, 0.08, hw), sm); br.position.set(0, gh * 0.5, (i ? 1 : -1) * hw / 2); lf.add(br); g.add(lf); });
      g.userData.apply = p => { A.rotation.y = -p * 1.75; B.rotation.y = p * 1.75; };
    } else if (type === 'slide') {
      g.position.set(xw + t / 2 + 0.07, 0, cz); const pn = slabs(g, gw + 0.3, gh, 0, 0);
      const nx = endOp.find(q => q.cz > cz + 1e-6), room = (nx ? nx.a : W / 2 - t) - (cz + gw / 2) - 0.1, trv = Math.max(0.3, Math.min(gw + 0.25, room));
      g.userData.apply = p => { g.position.z = cz + p * trv; };
      box('gates', 'steelL', xw + t / 2 + 0.1, gh + 0.12, cz + trv / 2, 0.06, 0.08, gw + 0.3 + trv);
    } else {   // рулонные
      g.position.set(xw, gh, cz); const pn = new Mesh(new BoxGeometry(0.05, gh, gw - 0.04), gm); pn.position.set(0, -gh / 2, 0); pn.castShadow = true; g.add(pn);
      const roll = new Mesh(new CylinderGeometry(0.17, 0.17, gw, 16), sm); roll.rotation.x = Math.PI / 2; roll.position.set(0.1, 0.17, 0); g.add(roll);
      g.userData.apply = p => { const f = lerp(1, 0.03, p); pn.scale.y = f; pn.position.y = -gh * f / 2; };
    }
    g.userData.p = st.gatesOpen ? 1 : 0; g.userData.apply(g.userData.p); g.userData.base = g.position.y;
    extras.add(g); leaves.push(g);
    box('gates', 'frame', xw, gh / 2, cz - gw / 2 - 0.03, t * .9, gh, .06); box('gates', 'frame', xw, gh / 2, cz + gw / 2 + 0.03, t * .9, gh, .06);
    box('gates', 'frame', xw, gh + 0.03, cz, t * .9, .06, gw + .12);
  });

  // --- кровля ---
  const ct = rt - 2 * mt, ox = L + 0.6;
  for (let i = 0; i < NRs; i++) {
    const z0 = -W / 2 + i * stepZ, z1 = z0 + stepZ, y0 = prof(z0), y1 = prof(z1);
    const a = Math.atan2(y1 - y0, z1 - z0), len = Math.hypot(z1 - z0, y1 - y0) * 1.02;
    const zm = (z0 + z1) / 2, ym = (y0 + y1) / 2, nz = -Math.sin(a), ny = Math.cos(a);
    let off = 0;
    [['inner', mt]].concat(coreKeys.map(k => [k, ct / coreKeys.length])).concat([['roof', mt]]).forEach(([mat, th]) => {
      const c = off + th / 2; off += th;
      box('roof', mat, 0, ym + ny * c, zm + nz * c, ox, th, len, -a, 0, 0);
    });
  }

  // --- каркас: колонны и фермы через каждые ~6 м ---
  const zi = W / 2 - t - 0.2;
  const parts = [];
  const pbox = (cx, cy, cz, sx, sy, sz, rx) => parts.push(place(new BoxGeometry(sx, sy, sz), cx, cy, cz, rx || 0, 0, 0));
  const pmem = (y0, z0, y1, z1, th) => { const a = Math.atan2(y1 - y0, z1 - z0), len = Math.hypot(z1 - z0, y1 - y0);
    pbox(0, (y0 + y1) / 2, (z0 + z1) / 2, th, th, len, -a); };
  [-1, 1].forEach(sd => { const z = sd * zi, top = prof(z) - 0.05;   // колонна-двутавр
    pbox(0, top / 2, z, 0.26, top, 0.04); pbox(0, top / 2, z - 0.1, 0.26, top, 0.03); pbox(0, top / 2, z + 0.1, 0.26, top, 0.03); });
  const NK = 12, ks = []; for (let k = 0; k <= NK; k++) ks.push(-zi + 2 * zi * k / NK);
  if (s.truss === 'reshetchatye') {
    const yb = H - 0.15, np = Math.max(4, Math.round(W / 2.4 / 2) * 2), nz = [];
    for (let k = 0; k <= np; k++) nz.push(-zi + 2 * zi * k / np);
    for (let k = 0; k < np; k++) { pmem(prof(nz[k]) - 0.1, nz[k], prof(nz[k + 1]) - 0.1, nz[k + 1], 0.11); pmem(yb, nz[k], yb, nz[k + 1], 0.11); }
    for (let k = 0; k <= np; k++) pmem(yb, nz[k], prof(nz[k]) - 0.1, nz[k], 0.07);
    for (let k = 0; k < np; k++) { const a = nz[k], b = nz[k + 1]; k % 2 ? pmem(prof(a) - 0.1, a, yb, b, 0.07) : pmem(yb, a, prof(b) - 0.1, b, 0.07); }
  } else {
    for (let k = 0; k < NK; k++) { const a = ks[k], b = ks[k + 1];   // сплошная стенка: балка по профилю
      const y0 = prof(a), y1 = prof(b), ang = Math.atan2(y1 - y0, b - a), len = Math.hypot(b - a, y1 - y0) * 1.02;
      const mz = (a + b) / 2, my = (y0 + y1) / 2 - 0.22 * Math.cos(ang), mzz = mz + 0.22 * Math.sin(ang);
      pbox(0, my, mzz, 0.06, 0.4, len, -ang); pbox(0, my + 0.2 * Math.cos(ang), mzz - 0.2 * Math.sin(ang), 0.2, 0.03, len, -ang); pbox(0, my - 0.2 * Math.cos(ang), mzz + 0.2 * Math.sin(ang), 0.2, 0.03, len, -ang); }
  }
  const frameGeo = mergeGeometries(parts);
  const frameMat = matFor('steel', s);
  const inst = new InstancedMesh(frameGeo, frameMat, fx.length); inst.castShadow = true; inst.receiveShadow = true;
  const o3 = new Object3D(); fx.forEach((x, i) => { o3.position.set(x, 0, 0); o3.updateMatrix(); inst.setMatrixAt(i, o3.matrix); });
  inst.userData.cat = 'truss'; extras.add(inst);
  // прогоны вдоль здания
  for (let k = 1; k < NK; k++) { const z = ks[k]; box('truss', 'steelL', 0, prof(z) - 0.04, z, L - 2 * t - 0.2, 0.1, 0.07); }

  // --- фундамент ---
  if (s.fundName === 'монолит') {
    const pw = t + 0.12, ph = 0.35, pd = 1.0;
    const gaps = (u0, u1, ops) => { const cuts = []; let c = u0; ops.filter(o => o.y0 === 0).sort((p, q) => p.a - q.a).forEach(o => { if (o.a > c) cuts.push([c, o.a]); c = Math.max(c, o.b); }); if (c < u1) cuts.push([c, u1]); return cuts; };
    gaps(-L / 2, L / 2, front).forEach(([a, b]) => box('found', 'concreteD', (a + b) / 2, (ph - pd) / 2, W / 2 - pw / 2, b - a, ph + pd, pw));
    gaps(-L / 2, L / 2, back).forEach(([a, b]) => box('found', 'concreteD', (a + b) / 2, (ph - pd) / 2, -W / 2 + pw / 2, b - a, ph + pd, pw));
    gaps(-W / 2, W / 2, endOp).forEach(([a, b]) => box('found', 'concreteD', L / 2 - pw / 2, (ph - pd) / 2, (a + b) / 2, pw, ph + pd, b - a));
    box('found', 'concreteD', -L / 2 + pw / 2, (ph - pd) / 2, 0, pw, ph + pd, W - 0.1);
    fx.forEach(x => [-1, 1].forEach(sd => box('found', 'concrete', x, -0.35, sd * zi, 0.9, 0.7, 0.9)));
  } else {
    const k = Math.max(1, Math.round(s.pilesN)), gap = 0.42;
    fx.forEach(x => [-1, 1].forEach(sd => {
      const z = sd * zi;
      box('found', 'concrete', x, 0.08, z, 0.25 + gap * k, 0.16, 0.5);
      for (let j = 0; j < k; j++) { const px = x + (j - (k - 1) / 2) * gap;
        cyl('found', 'steelL', px, -1.6, z, 0.065, 3.2);
        for (let r = 0; r < 3; r++) cyl('found', 'steelL', px, -2.0 - r * 0.35, z, 0.17, 0.05); }
    }));
  }

  // --- пол ---
  const fi = t + 0.0, fL = L - 2 * fi, fW = W - 2 * fi, T = (s.slabT || 180) / 1000;
  if (s.floorName === 'монолитная плита') {
    box('floor', 'concrete', 0, -T / 2, 0, fL, T, fW);
    box('floor', 'concrete', L / 2 + 2.6, -T / 2, 0, 5, T, Math.min(W, Math.max(5, gN * 3)));   // площадка у ворот
  } else if (s.floorName === 'плиты ПАГ') {
    const tx = 6, tz = 3, gp = 0.025;
    for (let x = -fL / 2; x < fL / 2 - 0.01; x += tx) for (let z = -fW / 2; z < fW / 2 - 0.01; z += tz) {
      const sx = Math.min(tx, fL / 2 - x) - gp, sz = Math.min(tz, fW / 2 - z) - gp;
      box('floor', 'concrete', x + sx / 2 + gp / 2, -0.07, z + sz / 2 + gp / 2, sx, 0.14, sz);
    }
  } else {
    box('floor', 'soil', 0, -0.02, 0, fL, 0.04, fW);
  }
  if (ext) {   // пол пристройки
    box('ext', 'concrete', (ex0 + ex1) / 2, -0.06, W / 2 + eD / 2, eL, 0.12, eD);
  }

  // --- пристройка ---
  if (ext) {
    const zf = W / 2 + eD;
    const exOp = [{ a: (ex0 + ex1) / 2 - 0.5, b: (ex0 + ex1) / 2 + 0.5, y0: 0, y1: Math.min(2.1, hl - 0.3) }];
    wall('ext', 'x', zf, 1, ex0, ex1, () => hl, exOp, Math.max(2, eL / 8));
    const sideTop = (p, q) => Math.max(eH - (p - W / 2) * 0.1, eH - (q - W / 2) * 0.1);
    wall('ext', 'z', ex0, -1, W / 2, zf, sideTop, [], eD / 6);
    wall('ext', 'z', ex1, 1, W / 2, zf, sideTop, [], eD / 6);
    mkDoor('ext', (ex0 + ex1) / 2 - 0.5, (ex0 + ex1) / 2 + 0.5, 0, Math.min(2.1, hl - .3), zf - t / 2, 1);
    const a = Math.atan2(hl - eH, eD), len = Math.hypot(eD, eH - hl) * 1.02, nz = -Math.sin(a), ny = Math.cos(a);
    let off = 0;
    [['inner', mt]].concat(coreKeys.map(k => [k, ct / coreKeys.length])).concat([['roof', mt]]).forEach(([mat, th]) => {
      const c = off + th / 2; off += th;
      box('ext', mat, (ex0 + ex1) / 2, (eH + hl) / 2 + ny * c, W / 2 + eD / 2 + nz * c, eL + 0.3, th, len, -a, 0, 0);
    });
  }

  // --- содержимое по назначению ---
  let aisleZ = 0;
  const ix0 = -L / 2 + t + 0.6, ix1 = L / 2 - t - 0.6, iw = W / 2 - t - 0.6;
  const usable = Math.max(1, ix1 - ix0);
  if (s.use === 'Склад') {
    const rows = Math.max(1, Math.min(5, Math.floor((W - 4) / 5.5))), lv = Math.max(1, Math.min(4, Math.floor((H - 1) / 1.8)));
    if (rows === 1) aisleZ = Math.min(iw - 1, 3); else if (rows % 2) aisleZ = (-iw + 1.2 + (-iw + 1.2 + (2 * iw - 2.4) / (rows - 1))) / 2;
    const x0 = ix0 + 1, x1 = Math.min(ix1 - 6, ix1), bays = Math.max(1, Math.min(40, Math.floor((x1 - x0) / 2.7)));
    const bl = Math.min(2.7, (x1 - x0) / bays);
    for (let r = 0; r < rows; r++) {
      const zc = rows === 1 ? 0 : -iw + 1.2 + (2 * iw - 2.4) * r / (rows - 1), rh = lv * 1.7 + 0.3;
      for (let b = 0; b <= bays; b++) [-0.5, 0.5].forEach(d => box('props', 'blue', x0 + b * bl, rh / 2, zc + d, .08, rh, .08));
      for (let l = 0; l < lv; l++) {
        const y = 0.3 + l * 1.7;
        [-0.5, 0.5].forEach(d => box('props', 'orange', x0 + bays * bl / 2, y + .1, zc + d, bays * bl, .12, .07));
        for (let b = 0; b < bays; b++) if ((b + l + r) % 4 !== 3) {
          box('props', 'pallet', x0 + (b + .5) * bl, y + .27, zc, bl - .3, .14, .95);
          box('props', 'cargo', x0 + (b + .5) * bl, y + .27 + .07 + .55, zc, bl - .45, 1.1, .85); }
      }
    }
  } else if (s.use === 'Производство / цех') {
    const n = Math.max(1, Math.min(10, Math.floor(usable / 7)));
    for (let i = 0; i < n; i++) { const x = lerp(ix0 + 3, ix1 - 6, n === 1 ? 0.5 : i / (n - 1)), z = (i % 2 ? 1 : -1) * Math.min(iw - 1.5, W * 0.22);
      box('props', 'blue', x, 0.8, z, 2.6, 1.6, 1.5); box('props', 'orange', x, 1.7, z, 2.6, .2, 1.5); box('props', 'dark', x + 0.6, 1.15, z + .78, .8, .5, .06);
      box('props', 'steelL', x - 1.1, 2.0, z, .2, 1.0, .2); }
    } else if (s.use === 'Автосервис') {
    const n = Math.max(1, Math.min(4, Math.floor(usable / 6))), cols = ['car1', 'car2', 'car3', 'car2'];
    for (let i = 0; i < n; i++) { const x = lerp(ix0 + 3, ix1 - 4, n === 1 ? 0.3 : i / (n - 1)), z = (i % 2 ? 0.28 : -0.28) * W, lift = i < 2, y = lift ? 1.0 : 0;
      const cm = cols[i];
      box('props', cm, x, y + 0.55, z, 4.3, .55, 1.8); box('props', cm, x - .2, y + 1.05, z, 2.3, .5, 1.6); box('props', 'glass', x - .2, y + 1.05, z, 2.32, .38, 1.62);
      [[-1.4, -.85], [-1.4, .85], [1.4, -.85], [1.4, .85]].forEach(([dx, dz]) => cyl('props', 'dark', x + dx, y + .33, z + dz, .33, .25, Math.PI / 2, 0, 0));
      if (lift) [-1, 1].forEach(dz => { box('props', 'yellow', x - 1.2, 1.1, z + dz * 1.3, .2, 2.2, .2); box('props', 'yellow', x + 1.2, 1.1, z + dz * 1.3, .2, 2.2, .2); box('props', 'steelL', x, .92, z + dz * .9, 3.0, .1, .22); }); }
    box('props', 'red', ix0 + .6, .5, -iw + .5, .9, 1.0, .6); box('props', 'red', ix0 + 1.6, .5, -iw + .5, .9, 1.0, .6);
  } else if (s.use === 'Торговый объект') {
    const rows = Math.max(1, Math.min(6, Math.floor((W - 6) / 4)));
    if (rows === 1) aisleZ = Math.min(iw - 1, 3); else if (rows % 2) aisleZ = (-iw + 2.5 + (-iw + 2.5 + (2 * iw - 5) / (rows - 1))) / 2;
    const len = Math.max(3, Math.min(L - 14, 24)), cols = ['red', 'blue', 'green', 'orange', 'yellow'];
    for (let r = 0; r < rows; r++) { const z = rows === 1 ? 0 : -iw + 2.5 + (2 * iw - 5) * r / (rows - 1), xc = ix0 + 2 + len / 2;
      box('props', 'frame', xc, .9, z, len, 1.8, .55);
      for (let k = 0; k < Math.floor(len / .8); k++) for (let l = 0; l < 3; l++) box('props', cols[(k + l + r) % 5], ix0 + 2.4 + k * .8, .5 + l * .55, z + (l % 2 ? .2 : -.2), .6, .35, .22); }
    box('props', 'orange', ix1 - 3, .55, 0, .8, 1.1, 3.6); box('props', 'dark', ix1 - 3, 1.12, 0, .85, .05, 3.65);
  } else if (s.use === 'Сельское хозяйство') {
    const nb = Math.max(2, Math.min(60, Math.floor(usable * Math.max(1, W - 8) / 12)));
    for (let i = 0; i < nb; i++) { const cols = Math.max(2, Math.floor((W - 8) / 1.4)), x = ix0 + 1 + Math.floor(i / cols) * 1.4, z = -iw + 1 + (i % cols) * 1.4, lvl = Math.floor(i / (cols * 6));
      if (x > ix1 - 8) break; cyl('props', 'hay', x, .6 + lvl * 1.2, z, .6, 1.2, Math.PI / 2, 0, 0); }
    const tx = ix1 - 4, tz = iw * 0.5;
    box('props', 'green', tx, 1.3, tz, 3.0, 1.0, 1.5); box('props', 'green', tx + .6, 2.1, tz, 1.4, .9, 1.3); box('props', 'glass', tx + .6, 2.1, tz, 1.45, .7, 1.35);
    cyl('props', 'dark', tx - .9, .7, tz + .85, .7, .4, Math.PI / 2, 0, 0); cyl('props', 'dark', tx - .9, .7, tz - .85, .7, .4, Math.PI / 2, 0, 0);
    cyl('props', 'dark', tx + 1.0, .45, tz + .8, .45, .3, Math.PI / 2, 0, 0); cyl('props', 'dark', tx + 1.0, .45, tz - .8, .45, .3, Math.PI / 2, 0, 0);
  } else {
    for (let i = 0; i < 4; i++) { box('props', 'pallet', ix0 + 2 + i * 1.5, .08, -iw + 1.2, 1.2, .14, .9); box('props', 'cargo', ix0 + 2 + i * 1.5, .75, -iw + 1.2, 1.0, 1.2, .8); }
  }

  // --- кран-балка / мостовой кран ---
  let craneObj = null;
  if (s.crane === 'beam' || s.crane === 'bridge') {
    const g = new Group(); g.userData.cat = 'crane'; const ms = [];
    const mm = k => { const m = matFor(k, s); ms.push(m); return m; };
    const yel = mm('yellow'), stl = mm('steel'), red = mm('red'), drk = mm('dark'), gls = mm('glass'), crg = mm('cargo');
    const bx = (par, m, sx, sy, sz, x, y, z) => { const q = new Mesh(new BoxGeometry(sx, sy, sz), m); q.position.set(x, y, z); q.castShadow = true; par.add(q); return q; };
    const xa = -L / 2 + t + 1.5, xb = L / 2 - t - 1.5, tn = s.craneT || 3.2;
    const bridge = s.crane === 'bridge';
    const zr = bridge ? W / 2 - t - 0.35 : Math.max(1, W / 2 - t - 1.1);
    const gh2 = (bridge ? 0.65 : 0.26) + tn * (bridge ? 0.03 : 0.016);
    const Hlow = Math.min(prof(zr), prof(-zr));
    const runY = bridge ? Hlow - 0.85 - gh2 : Hlow - 0.55;
    bx(g, bridge ? yel : stl, xb - xa + 1, bridge ? 0.3 : 0.22, bridge ? 0.28 : 0.14, (xa + xb) / 2, runY, zr);
    bx(g, bridge ? yel : stl, xb - xa + 1, bridge ? 0.3 : 0.22, bridge ? 0.28 : 0.14, (xa + xb) / 2, runY, -zr);
    fx.forEach(x => [-1, 1].forEach(d => {
      if (bridge) bx(g, stl, 0.4, 0.55, 0.4, x, runY - 0.4, d * (W / 2 - t - 0.35 - 0.0));
      else bx(g, stl, 0.05, Math.max(0.2, prof(d * zr) - runY - 0.1), 0.05, x, (runY + prof(d * zr) - 0.1) / 2 + 0.05, d * zr);
    }));
    const br = new Group(); const by = bridge ? runY + 0.15 + gh2 / 2 : runY - 0.22;
    bx(br, bridge ? red : yel, bridge ? 0.55 : 0.22, gh2, 2 * zr, 0, by, 0);
    [-1, 1].forEach(d => bx(br, drk, 0.5, 0.35, 0.5, 0, runY + (bridge ? 0.02 : 0), d * zr));
    if (bridge) { bx(br, stl, 1.1, 0.12, 1.6, 0, by + gh2 / 2 + 0.08, zr * 0.2);
      bx(br, red, 1.2, 1.4, 1.4, 0, runY - 0.35, zr - 0.9); bx(br, gls, 1.22, 0.8, 1.2, 0.01, runY - 0.2, zr - 0.9);
      bx(br, drk, 0.9, 0.1, 0.1, 0, by + gh2 / 2 + 0.2, 0); }
    const tr = new Group(); const hs = 0.8 + tn * 0.05;
    const hy = bridge ? by - gh2 / 2 - 0.2 * hs : by - 0.4;
    bx(tr, red, 0.6 * hs, 0.5 * hs, 0.5 * hs, 0, hy, 0);
    const cab = bx(tr, drk, 0.02, 1, 0.02, 0, hy - 0.5, 0), blk = bx(tr, drk, 0.22 * hs, 0.3 * hs, 0.16 * hs, 0, hy - 1.0, 0), load = bx(tr, crg, 1.1, 0.8, 0.9, 0, hy - 1.7, 0); load.visible = false;
    const setHook = (len, showLoad) => { cab.scale.y = len; cab.position.y = hy - 0.25 - len / 2; blk.position.y = hy - 0.25 - len - 0.1; load.visible = showLoad; load.position.y = hy - 0.25 - len - 0.65; };
    const maxLen = Math.max(0.8, hy - 1.2);
    setHook(Math.min(maxLen, 3), false);
    tr.position.z = 0; br.add(tr); g.add(br); br.position.x = lerp(xa, xb, 0.35);
    g.userData.mats = ms; g.userData.base = 0;
    g.userData.demo = () => {
      if (g.userData.busy) return; g.userData.busy = true;
      const x0 = br.position.x, z0 = tr.position.z; const xm = lerp(xa, xb, 0.7);
      runLin(7000, v => {
        const k = v < .15 ? v / .15 : v < .85 ? 1 : (1 - v) / .15;
        br.position.x = x0 + (xm - x0) * (0.5 - 0.5 * Math.cos(v * Math.PI * 2)) * 1;
        tr.position.z = Math.sin(v * Math.PI * 2) * zr * 0.55;
        const lift = v < .3 ? 0 : v < .55 ? (v - .3) / .25 : v < .75 ? 1 : 1 - (v - .75) / .25;
        const len = lerp(Math.min(maxLen, 3.6), 1.3, lift * (1 - 0)); setHook(len, v > .27 && v < .98);
      }, () => { g.userData.busy = false; br.position.x = x0; tr.position.z = z0; setHook(Math.min(maxLen, 3), false); });
    };
    extras.add(g); craneObj = g;
  }

  // человек для масштаба 1,8 м (стоит у ворот)
  const px0 = L / 2 + 3, pz0 = Math.min(W / 2 - 1, 2);
  cyl('props', 'cloth', px0, .45, pz0, .14, .9); cyl('props', 'cloth', px0, 1.3, pz0, .2, .7, 0, 0, 0, .2); add('props', 'skin', place(new SphereGeometry(.12, 12, 10), px0, 1.72, pz0));

  // образцы панелей: стена и кровля (слои: металл, утеплитель, металл)
  const sx = L / 2 + 1.5, sz = W / 2 + 2.2 + (ext ? eD : 0);
  const sample = (cx, cz, thk) => {
    const w = 1.1, h = 1.1; let off = 0, i = 0;
    [['metal', .02], ...coreKeys.map(k => [k, (thk - .04) / coreKeys.length]), ['inner', .02]].forEach(([mat, th]) => {
      const c = off + th / 2 - thk / 2, hh = h - i * 0.26; off += th; i++;
      add('sample', mat, place(new BoxGeometry(w, hh, th), cx, hh / 2, cz + c, 0, 0, 0));
    });
  };
  sample(sx + 2.5, sz, t); sample(sx + 4.0, sz, rt);

  // ---- сборка ----
  const group = new Group(), cats = {};
  Object.keys(buckets).forEach(k => {
    const [cat, mat] = k.split('|'), geo = mergeGeometries(buckets[k]);
    buckets[k].forEach(g => g.dispose());
    const m = matFor(mat, s), mesh = new Mesh(geo, m); mesh.castShadow = mat !== 'glass'; mesh.receiveShadow = true; mesh.userData.cat = cat;
    group.add(mesh);
  });
  group.add(extras);
  return { group, leaves, crane: craneObj, aisleZ, foot: { x0: -L / 2 - 1, x1: L / 2 + 5.6, z0: -W / 2 - 1, z1: W / 2 + 1 + (ext ? eD : 0) } };
}

// ---------- сцена ----------
function scenery(s) {   // дорога к воротам и деревья вокруг (не зависят от выбора, только от размеров)
  const g = new Group(), road = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ color: 0x8f8c86, roughness: 1 }));
  road.rotation.x = -Math.PI / 2; road.scale.set(260, 11, 1); road.position.set(s.L / 2 + 5.8 + 130, 0.01, 0); road.receiveShadow = true; g.add(road);
  const parts = [], R = Math.max(s.L, s.W) * 0.9 + 28; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trunk = [], crown = [];
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, r = R * (0.85 + rnd() * 0.5), x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r;
    if (x > s.L / 2 - 4 && Math.abs(z) < 9) continue;
    const h = 5 + rnd() * 5;
    trunk.push(place(new CylinderGeometry(.25, .35, h * .35, 8), x, h * .175, z, 0, 0, 0));
    crown.push(place(new ConeGeometry(h * .32, h * .75, 9), x, h * .35 + h * .375, z, 0, 0, 0), place(new ConeGeometry(h * .24, h * .6, 9), x, h * .75 + h * .3, z, 0, 0, 0));
  }
  const tm = new Mesh(mergeGeometries(trunk), new MeshStandardMaterial({ color: 0x6b4f33, roughness: 1 })), cm = new Mesh(mergeGeometries(crown), new MeshStandardMaterial({ color: 0x4f7a4a, roughness: 1 }));
  tm.castShadow = cm.castShadow = true; g.add(tm, cm);
  return g;
}
const topItems = m => { const a = []; m.group.children.forEach(c => { if (c.userData && c.userData.cat) a.push(c); else c.children.forEach(d => { if (d.userData && d.userData.cat) a.push(d); }); }); return a; };

export function create(box) {
  const cv = document.createElement('canvas');
  let renderer;
  try { renderer = new WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch (e) { return null; }
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  box.appendChild(cv);
  const scene = new Scene(); scene.background = new Color(0xe9eef0);
  const camera = new PerspectiveCamera(42, 1, 0.05, 2500);
  scene.add(new HemisphereLight(0xffffff, 0xc9bda3, 1.7));
  const sun = new DirectionalLight(0xfff3dd, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
  const groundMat = new MeshStandardMaterial({ color: 0xcfd6c0, roughness: 1 }), soilMat = new MeshStandardMaterial({ color: 0x8d7e63, roughness: 1, side: DoubleSide });
  let ground = null, pit = null, groundKey = '';
  function rebuildGround(R, f) {   // земля с «котлованом» под зданием: видны плита и сваи
    if (ground) { scene.remove(ground); ground.geometry.dispose(); }
    if (pit) { scene.remove(pit); pit.traverse(o => o.geometry && o.geometry.dispose()); }
    const shp = new Shape(); shp.absarc(0, 0, R, 0, Math.PI * 2, false);
    const h = new Path(); h.moveTo(f.x0, -f.z0); h.lineTo(f.x0, -f.z1); h.lineTo(f.x1, -f.z1); h.lineTo(f.x1, -f.z0); h.closePath(); shp.holes.push(h);
    ground = new Mesh(new ShapeGeometry(shp, 48), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.005; ground.receiveShadow = true; scene.add(ground);
    pit = new Group(); const D = 4.2, w = f.x1 - f.x0, d = f.z1 - f.z0, cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
    const pl = (sx, sy, x, y, z, ry, rx) => { const m = new Mesh(new PlaneGeometry(sx, sy), soilMat); m.position.set(x, y, z); m.rotation.y = ry || 0; m.rotation.x = rx || 0; m.receiveShadow = true; pit.add(m); };
    pl(w, d, cx, -D, cz, 0, -Math.PI / 2); pl(w, D, cx, -D / 2, f.z0, 0); pl(w, D, cx, -D / 2, f.z1, 0); pl(d, D, f.x0, -D / 2, cz, Math.PI / 2); pl(d, D, f.x1, -D / 2, cz, Math.PI / 2);
    scene.add(pit);
  }
  const controls = new OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = .12; controls.maxPolarAngle = Math.PI * 0.495; controls.minDistance = 0.4; controls.zoomSpeed = 1.1;
  controls.screenSpacePanning = true;

  let model = null, cur = null, dirty = true, opaque = true, gatesOpen = false, anim = null, env = null, raf = 0, onCrane = null;
  const st = { gatesOpen: false };
  const ask = () => { dirty = true; if (!raf) raf = requestAnimationFrame(loop); };
  function loop() { raf = 0; const moved = controls.update(); if (dirty || moved) { dirty = false; const d = camera.position.distanceTo(controls.target), nn = Math.min(4, Math.max(0.05, d * 0.012)); if (Math.abs(nn - camera.near) > camera.near * 0.05) { camera.near = nn; camera.updateProjectionMatrix(); } renderer.render(scene, camera); } if (moved) raf = requestAnimationFrame(loop); }
  controls.addEventListener('change', ask);

  function size() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); ask(); }
  let touched = false; controls.addEventListener('start', () => { touched = true; });
  const refit = () => { if (!cur || touched || inside()) return; if (anim) anim.stop(); const f = fit(cur), dir = camera.position.clone().sub(controls.target).normalize(); camera.position.copy(dir.multiplyScalar(f.dist).add(f.target)); controls.target.copy(f.target); controls.update(); };
  const size0 = size; size = () => { size0(); refit(); };
  if (window.ResizeObserver) new ResizeObserver(size).observe(box); else addEventListener('resize', size);

  const inside = () => { if (!cur) return false; const p = camera.position; return Math.abs(p.x) < cur.L / 2 && Math.abs(p.z) < cur.W / 2 && p.y < cur.H + 1; };
  const fit = s => { const d = Math.max(s.L, s.W * 1.3, s.H * 2.2), asp = Math.max(0.3, camera.aspect || 1); return { dist: (d * 1.25 + 12) * Math.max(1, 1.5 / asp), target: new Vector3(0, s.H * 0.3, 0) }; };
  function tweenCam(toPos, toTarget, ms) {
    const p0 = camera.position.clone(), t0 = controls.target.clone();
    if (anim) anim.stop();
    anim = run(ms || 900, v => { camera.position.lerpVectors(p0, toPos, v); controls.target.lerpVectors(t0, toTarget, v); controls.update(); ask(); });
  }
  function setBounds(s) {
    const R = Math.max(s.L, s.W) * 3;
    const fk = [R, model.foot.x0, model.foot.x1, model.foot.z0, model.foot.z1].join(); if (fk !== groundKey) { groundKey = fk; rebuildGround(R, model.foot); }
    controls.maxDistance = Math.max(s.L, s.W * 1.3, s.H * 2) * 3.5 + 30;
    const d = Math.max(s.L, s.W) * 0.8 + 10;
    sun.position.set(d * .7, d * 1.1, d * .55); sun.target.position.set(0, 0, 0);
    const c = sun.shadow.camera; c.left = -d; c.right = d; c.top = d; c.bottom = -d; c.near = 1; c.far = d * 4; c.updateProjectionMatrix();
    camera.far = R * 4; camera.updateProjectionMatrix();
    if (!env || env.L !== s.L || env.W !== s.W) {
      if (env) { scene.remove(env.g); env.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
      env = { L: s.L, W: s.W, g: scenery(s) }; scene.add(env.g);
    }
  }

  function changed(a, b) {
    const o = [];
    if (a.gates !== b.gates || a.gateType !== b.gateType || a.gateSize !== b.gateSize) o.push('gates');
    if (a.win !== b.win) o.push('windows');
    if (a.doors !== b.doors) o.push('doors');
    if (a.floorName !== b.floorName || a.slabT !== b.slabT) o.push('floor');
    if (a.fundName !== b.fundName || a.pilesN !== b.pilesN) o.push('found');
    if (a.truss !== b.truss) o.push('truss', 'roof');
    if (a.ext !== b.ext || a.extL !== b.extL || a.extD !== b.extD || a.extH !== b.extH || a.extSide !== b.extSide) o.push('ext');
    if (a.crane !== b.crane || a.craneT !== b.craneT) o.push('crane');
    if (a.use !== b.use) o.push('props');
    return o;
  }
  const colorChanged = (a, b) => a.wallThk !== b.wallThk || a.roofThk !== b.roofThk || a.core !== b.core || String(a.rgb) !== String(b.rgb);
  function pulse(cats) {
    const mats = [];
    topItems(model).forEach(o => { if (!cats.includes(o.userData.cat)) return;
      o.traverse(q => { if (q.isMesh && q.material && q.material.emissive) mats.push(q.material); }); (o.userData.mats || []).forEach(m => m.emissive && mats.push(m)); });
    if (!mats.length) return;
    run(1100, v => { const k = Math.sin(v * Math.PI) * 0.35; mats.forEach(m => m.emissive.setRGB(k, .72 * k, .25 * k)); ask(); }, () => mats.forEach(m => m.emissive.setRGB(0, 0, 0)));
  }
  function applyOpaque() {
    if (!model) return;
    model.group.traverse(o => { if (o.isMesh && ['walls', 'roof', 'ext'].includes(o.userData.cat)) { const m = o.material; m.transparent = !opaque; m.opacity = opaque ? 1 : 0.13; m.depthWrite = opaque; o.castShadow = opaque; } });
    ask();
  }
  const dispose = m => m.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); });
  const ez = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

  // новые детали опускаются сверху, заменённые уходят вверх
  function swap(was, now, cats, s) {
    const DROP = Math.max(14, s.H * 2.6), items = topItems(now).filter(o => cats.includes(o.userData.cat));
    items.forEach(o => { o.userData.y0 = o.position.y; o.position.y += DROP; });
    const outs = topItems(was);
    outs.forEach(o => { if (cats.includes(o.userData.cat)) o.userData.y0 = o.position.y; else o.visible = false; });
    const flying = outs.filter(o => cats.includes(o.userData.cat));
    const order = ['floor', 'found', 'walls', 'truss', 'roof', 'ext', 'gates', 'doors', 'windows', 'crane', 'props'];
    const D = 1100;
    runLin(D + 500, v => {
      const ms = v * (D + 500);
      flying.forEach(o => { o.position.y = o.userData.y0 + DROP * ez(ms / 650); });
      items.forEach(o => { const dl = 250 + order.indexOf(o.userData.cat) * 40; o.position.y = o.userData.y0 + DROP * (1 - ez((ms - dl) / D)); });
      ask();
    }, () => { items.forEach(o => { o.position.y = o.userData.y0; }); scene.remove(was.group); dispose(was); ask(); });
  }

  function set(s) {
    if (!s.rgb) return;
    const prev = cur; cur = s; st.gatesOpen = gatesOpen;
    const was = model;
    model = buildModel(s, st);
    scene.add(model.group); applyOpaque(); setBounds(s);
    if (onCrane) onCrane(!!model.crane);
    if (!prev) {   // первый показ: здание вырастает, камера подъезжает
      const f = fit(s), dir = new Vector3(0.95, 0.55, 1).normalize();
      camera.position.copy(dir.clone().multiplyScalar(f.dist * 1.5)); controls.target.copy(f.target);
      tweenCam(dir.clone().multiplyScalar(f.dist).add(f.target), f.target, 1400);
      model.group.scale.set(1, 0.02, 1); run(1100, v => { model.group.scale.y = lerp(0.02, 1, v); ask(); }, () => { model.group.scale.y = 1; });
    } else {
      const g = model.group, sx = prev.L / s.L, sy = prev.H / s.H, sz = prev.W / s.W;
      const dimCh = Math.abs(sx - 1) + Math.abs(sy - 1) + Math.abs(sz - 1) > 0.002;
      const ch = changed(prev, s), cc = colorChanged(prev, s);
      if (dimCh) { g.scale.set(sx, sy, sz); run(650, v => { g.scale.set(lerp(sx, 1, v), lerp(sy, 1, v), lerp(sz, 1, v)); ask(); }, () => g.scale.set(1, 1, 1)); }
      if (was) {
        if (ch.length && !dimCh && !REDUCE) swap(was, model, ch, s);
        else { scene.remove(was.group); dispose(was); }
      }
      if (ch.length || cc) pulse(ch.concat(cc ? ['walls', 'roof'] : []));
      if (!inside() && dimCh && Math.abs(prev.L - s.L) + Math.abs(prev.W - s.W) + Math.abs(prev.H - s.H) > 0.5) {
        const f = fit(s), dir = camera.position.clone().sub(controls.target).normalize();
        tweenCam(dir.multiplyScalar(f.dist).add(f.target), f.target, 900);
      }
    }
    ask();
  }
  function outside() { if (!cur) return; const f = fit(cur), dir = new Vector3(0.95, 0.55, 1).normalize(); tweenCam(dir.multiplyScalar(f.dist).add(f.target), f.target, 1000); }
  function enter() { if (!cur) return; const x0 = -cur.L / 2 + Math.min(5, cur.L * 0.2), eye = Math.min(1.7, cur.H - 1), az = model ? model.aisleZ : 0;
    tweenCam(new Vector3(x0, eye, az), new Vector3(x0 + Math.min(6, cur.L * 0.3), Math.min(2.4, cur.H * 0.4), az), 1200); }
  let locked = null;
  function setCompact(on) {   // мини-окно на телефоне: только вращение вбок, страница прокручивается
    if (on) { const p = controls.getPolarAngle(); locked = [controls.minPolarAngle, controls.maxPolarAngle]; controls.minPolarAngle = controls.maxPolarAngle = p; controls.enableZoom = false; controls.enablePan = false; controls.rotateSpeed = 0.6; }
    else if (locked) { controls.minPolarAngle = locked[0]; controls.maxPolarAngle = locked[1]; locked = null; controls.enableZoom = true; controls.enablePan = true; controls.rotateSpeed = 1; }
    ask();
  }
  function toggleWalls() { opaque = !opaque; applyOpaque(); return !opaque; }
  function toggleGates() {
    gatesOpen = !gatesOpen; const to = gatesOpen ? 1 : 0;
    if (model) { const from = model.leaves.map(l => l.userData.p || 0);
      run(900, v => { model.leaves.forEach((l, i) => { l.userData.p = lerp(from[i], to, v); l.userData.apply(l.userData.p); }); ask(); }); }
    return gatesOpen;
  }
  function demoCrane() { if (model && model.crane) { model.crane.userData.demo(); (function tick() { ask(); if (model && model.crane && model.crane.userData.busy) requestAnimationFrame(tick); })(); } }
  return { set, outside, enter, toggleWalls, toggleGates, demoCrane, setCompact, resize: size, controls, canvas: cv, scene, renderer, onCrane(f) { onCrane = f; } };
}
