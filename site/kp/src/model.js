// Построение модели ангара: стены, кровля, каркас, фундамент, пол, пристройка, ворота, двери, кран.
// Только показ: цен здесь нет. Вход — состояние из viz.js (readState).
import {
  Group, Mesh, InstancedMesh, Object3D, Shape, Path, ExtrudeGeometry, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry,
  Matrix4, Quaternion, Euler, Vector3, Vector4, BufferGeometry, Float32BufferAttribute, CanvasTexture, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, AdditiveBlending, SRGBColorSpace
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { matFor, texInfo, texture, worldUV, isLow } from './tex.js';
import { setG, growMesh, makeUniforms } from './grow.js';

const SIGN = {};
let POOL = null;
function poolTex() { if (POOL) return POOL; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,236,200,.9)'); gr.addColorStop(0.45, 'rgba(255,230,190,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); POOL = new CanvasTexture(c); return POOL; }
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _p = new Vector3(), _s = new Vector3(1, 1, 1);
export function place(g, cx, cy, cz, rx, ry, rz) {
  _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(cx, cy, cz), _q, _s); g.applyMatrix4(_m); return g;
}

// геометрия стен: u — координата вдоль стены (мировая), out — наружу, th — поворот рамки стены (в ней +x наружу, z вдоль)
export function wallTable(L, W) {
  return {
    S: { ax: 'x', fix: W / 2, out: 1, th: -Math.PI / 2, sg: -1, u1: L / 2, name: 'передней (южной) стене' },
    N: { ax: 'x', fix: -W / 2, out: -1, th: Math.PI / 2, sg: 1, u1: L / 2, name: 'задней (северной) стене' },
    E: { ax: 'z', fix: L / 2, out: 1, th: 0, sg: 1, u1: W / 2, name: 'торцевой стене у дороги' },
    W: { ax: 'z', fix: -L / 2, out: -1, th: Math.PI, sg: -1, u1: W / 2, name: 'дальней торцевой стене' }
  };
}
// габаритный ящик проёма в мире (для рамки редактирования)
export function itemBox(WT, wi, c, w, h, t, y0) {
  const k = WT[wi], d = t + 0.5; y0 = y0 || 0;
  return k.ax === 'x' ? { x: c, y: y0 + h / 2, z: k.out * (Math.abs(k.fix) - t / 2 + 0.0), sx: w, sy: h, sz: d } : { x: k.out * (Math.abs(k.fix) - t / 2), y: y0 + h / 2, z: c, sx: d, sy: h, sz: w };
}

// ---------- кран ----------
function buildCrane(s, c, st) {
  const { L, W, t, prof, fx } = c;
  const g = new Group(); g.userData.cat = 'crane'; const ms = [];
  const mm = k => { const m = matFor(k, s); ms.push(m); return m; };
  const M = { yel: mm('yellow'), stl: mm('steel'), stlL: mm('steelL'), red: mm('red'), drk: mm('dark'), gls: mm('glass'), crg: mm('cargo'), pal: mm('pallet'), blk: mm('rubber'), org: mm('orange'), wht: mm('white') };
  const bx = (par, m, sx, sy, sz, x, y, z, rx, ry, rz) => { const q = new Mesh(new BoxGeometry(sx, sy, sz), m); q.position.set(x, y, z); if (rx || ry || rz) q.rotation.set(rx || 0, ry || 0, rz || 0); q.castShadow = true; par.add(q); return q; };
  const cy = (par, m, r, h, x, y, z, ax) => { const q = new Mesh(new CylinderGeometry(r, r, h, 14), m); q.position.set(x, y, z); if (ax === 'z') q.rotation.x = Math.PI / 2; else if (ax === 'x') q.rotation.z = Math.PI / 2; q.castShadow = true; par.add(q); return q; };
  const ib = (par, m, len, h, bw, x, y, z, along) => {   // двутавровая балка
    const tw = Math.max(0.02, h * 0.1), tf = Math.max(0.02, h * 0.11);
    if (along === 'x') { bx(par, m, len, h - 2 * tf, tw, x, y, z); bx(par, m, len, tf, bw, x, y + h / 2 - tf / 2, z); bx(par, m, len, tf, bw, x, y - h / 2 + tf / 2, z); }
    else { bx(par, m, tw, h - 2 * tf, len, x, y, z); bx(par, m, bw, tf, len, x, y + h / 2 - tf / 2, z); bx(par, m, bw, tf, len, x, y - h / 2 + tf / 2, z); }
  };
  const bridge = s.crane === 'bridge', tn = s.craneT || 3.2;
  const xb = L / 2 - t - 1.5, xa = Math.min(xb - 1, c.xmin != null ? Math.max(-L / 2 + t + 1.5, c.xmin + 0.3) : -L / 2 + t + 1.5);
  const zr = bridge ? W / 2 - t - 0.35 : Math.max(1, W / 2 - t - 1.1);
  const gh2 = (bridge ? 0.65 : 0.26) + tn * (bridge ? 0.03 : 0.016);
  const Hlow = Math.min(prof(zr), prof(-zr));
  const runY = bridge ? Hlow - 0.85 - gh2 : Hlow - 0.55;
  const zmax = Math.max(0.3, zr - (bridge ? 1.3 : 0.9));
  const hxo = bridge ? 0.78 : 0;

  // подкрановые пути
  const rl = xb - xa + 1.2, rcx = (xa + xb) / 2, rg = new Group(); g.add(rg); g.userData.rails = rg;
  [-1, 1].forEach(d => {
    const z = d * zr;
    if (bridge) {
      bx(rg, M.stl, rl, 0.35, 0.3, rcx, runY, z); bx(rg, M.stlL, rl, 0.05, 0.07, rcx, runY + 0.2, z);
      fx.filter(x => x >= xa - 0.6 && x <= xb + 0.6).forEach(x => { bx(rg, M.stl, 0.4, 0.55, 0.4, x, runY - 0.4, d * (W / 2 - t - 0.35)); bx(rg, M.stl, 0.55, 0.06, 0.5, x, runY - 0.17, d * (W / 2 - t - 0.35)); });
    } else {
      ib(rg, M.stl, rl, 0.24, 0.15, rcx, runY, z, 'x');
      fx.filter(x => x >= xa - 0.6 && x <= xb + 0.6).forEach(x => { const top = prof(z) - 0.08; bx(rg, M.stl, 0.04, Math.max(0.2, top - runY - 0.12), 0.04, x, (runY + 0.12 + top) / 2, z); bx(rg, M.stl, 0.2, 0.03, 0.22, x, runY + 0.135, z); });
    }
  });
  const br = new Group(), tr = new Group(); g.add(br);
  let gy, yR, hk, rope, sl, crate, pend;
  if (!bridge) {
    gy = runY - 0.2 - gh2 / 2;
    ib(br, M.yel, 2 * zr, gh2, 0.2, 0, gy, 0, 'z');
    [-1, 1].forEach(d => {
      const z = d * zr;
      bx(br, M.drk, 0.6, 0.12, 0.46, 0, runY - 0.18, z); bx(br, M.drk, 0.6, 0.3, 0.03, 0, runY - 0.07, z - 0.22); bx(br, M.drk, 0.6, 0.3, 0.03, 0, runY - 0.07, z + 0.22);
      [-1, 1].forEach(e => [-1, 1].forEach(f => cy(br, M.blk, 0.075, 0.05, e * 0.19, runY - 0.09, z + f * 0.14, 'z')));
      bx(br, M.red, 0.22, gh2 * 0.9, 0.1, 0, gy, d * (zr - 0.3));
    });
    bx(br, M.drk, 0.08, 0.05, 2 * zr - 0.6, 0.0, gy + gh2 / 2 + 0.03, 0);   // кабельная шина
    // тельфер на нижней полке балки
    const y0 = gy - gh2 / 2; yR = y0 - 0.55;
    bx(tr, M.red, 0.5, 0.5, 0.95, 0, y0 - 0.28, 0); bx(tr, M.drk, 0.44, 0.08, 0.84, 0, y0 - 0.03, 0);
    cy(tr, M.stl, 0.17, 0.5, 0, y0 - 0.26, 0.7, 'z'); cy(tr, M.stlL, 0.2, 0.46, 0.0, y0 - 0.4, -0.15, 'z');
    [-1, 1].forEach(a => [-1, 1].forEach(b => cy(tr, M.blk, 0.07, 0.05, a * 0.15, y0 + 0.02, b * 0.33, 'x')));
    bx(tr, M.yel, 0.3, 0.12, 0.2, 0, y0 - 0.58, 0);
    // пульт управления на проводе
    pend = new Group(); const py = 1.35; pend.position.set(0.32, py, 0.25);
    bx(pend, M.yel, 0.12, 0.34, 0.1, 0, 0, 0); cy(pend, M.red, 0.032, 0.03, 0, 0.19, 0); cy(pend, M.drk, 0.02, 0.012, 0, 0.215, 0);
    [[-0.03, 0.09], [0.03, 0.09], [-0.03, 0.02], [0.03, 0.02], [-0.03, -0.06], [0.03, -0.06]].forEach(([a, b], i) => bx(pend, i < 4 ? M.drk : M.blk, 0.032, 0.036, 0.016, a, b, 0.055));
    bx(pend, M.red, 0.03, 0.03, 0.016, 0, -0.13, 0.055);
    const cabH = y0 - 0.45 - (py + 0.17);
    const cab = cy(tr, M.drk, 0.009, cabH, 0.27, py + 0.17 + cabH / 2, 0.25); cab.castShadow = false;
    tr.add(pend);
  } else {
    gy = runY + 0.415 + gh2 / 2;
    [-1, 1].forEach(d => {
      const z = d * zr;
      bx(br, M.drk, 0.9, 0.42, 0.7, 0, runY + 0.41, z);
      [-1, 1].forEach(e => cy(br, M.blk, 0.22, 0.14, e * 0.3, runY + 0.455, z + 0.0, 'z'));
    });
    bx(br, M.red, 0.56, gh2, 2 * zr, 0, gy, 0); bx(br, M.drk, 0.58, 0.04, 2 * zr, 0, gy + gh2 / 2, 0);
    [-0.2, 0.2].forEach(x => bx(br, M.stlL, 0.05, 0.05, 2 * zr - 0.4, x, gy + gh2 / 2 + 0.04, 0));
    for (let k = 0; k < 8; k++) bx(br, M.stl, 0.03, gh2 * 0.8, 0.02, 0.29, gy, -zr + 0.5 + (2 * zr - 1) * k / 7);   // рёбра жёсткости
    bx(br, M.drk, 0.9, 0.05, 2 * zr - 1.2, -0.52, gy + gh2 / 2 - 0.1, 0);   // площадка обслуживания
    for (let k = 0; k < 9; k++) bx(br, M.yel, 0.03, 0.55, 0.03, -0.92, gy + gh2 / 2 + 0.17, -zr + 0.6 + (2 * zr - 1.2) * k / 8);
    bx(br, M.yel, 0.03, 0.03, 2 * zr - 1.2, -0.92, gy + gh2 / 2 + 0.43, 0);
    const cabz = zr - 1.1;   // кабина оператора
    bx(br, M.wht, 1.2, 1.4, 1.5, 0, gy - gh2 / 2 - 0.75, cabz); bx(br, M.gls, 1.22, 0.78, 1.2, 0.01, gy - gh2 / 2 - 0.62, cabz - 0.06); bx(br, M.drk, 1.25, 0.06, 1.55, 0, gy - gh2 / 2 - 1.46, cabz);
    // тележка с лебёдкой
    const ty = gy + gh2 / 2 + 0.08; yR = ty + 0.2;
    bx(tr, M.org, 0.9, 0.26, 1.0, 0, ty + 0.2, 0); bx(tr, M.drk, 0.6, 0.12, 0.7, 0, ty + 0.4, 0.05);
    cy(tr, M.stl, 0.2, 0.7, 0.3, ty + 0.5, -0.1, 'x'); cy(tr, M.stl, 0.14, 0.4, -0.2, ty + 0.5, 0.45, 'x');
    [-1, 1].forEach(a => [-1, 1].forEach(b => cy(tr, M.blk, 0.075, 0.05, a * 0.26, ty + 0.06, b * 0.4, 'x')));
    bx(tr, M.org, 0.7, 0.14, 0.4, hxo * 0.55, ty + 0.18, 0);
  }
  // канат, крюковая подвеска и строп (подвешенный груз)
  rope = new Mesh(new CylinderGeometry(0.012, 0.012, 1, 6), M.drk); tr.add(rope);
  hk = new Group(); hk.position.x = hxo; tr.add(hk);
  const hs = 0.8 + tn * 0.05;
  const blk = bx(hk, M.yel, 0.2 * hs, 0.26 * hs, 0.14 * hs, 0, 0, 0); cy(hk, M.drk, 0.085 * hs, 0.05, 0, 0.0, 0, 'z');
  cy(hk, M.drk, 0.035, 0.14, 0, -0.2, 0);
  const hook = new Mesh(new TorusGeometry(0.075, 0.03, 8, 18, Math.PI * 1.55), M.drk); hook.position.set(0, -0.3, 0); hook.rotation.z = Math.PI * 0.62; hook.castShadow = true; hk.add(hook);
  bx(hk, M.red, 0.03, 0.045, 0.02, 0.06, -0.24, 0);
  rope.position.x = hxo;
  sl = new Group(); sl.position.set(0, -0.38, 0); hk.add(sl);
  [-1, 1].forEach(d => { const q = bx(sl, M.drk, 0.018, 0.74, 0.018, d * 0.25, -0.275, 0); q.rotation.z = -d * 0.74; });
  crate = new Group(); const cr = (m, sx, sy, sz, x, y, z) => bx(crate, m, sx, sy, sz, x, y, z);
  cr(M.pal, 1.2, 0.14, 0.9, 0, 0.07, 0); cr(M.crg, 1.1, 0.8, 0.8, 0, 0.54, 0); cr(M.wht, 0.04, 0.8, 0.82, 0.3, 0.54, 0); cr(M.wht, 0.04, 0.8, 0.82, -0.3, 0.54, 0);
  cr(M.stlL, 0.06, 0.05, 0.06, 0.3, 0.97, 0.15); cr(M.stlL, 0.06, 0.05, 0.06, -0.3, 0.97, -0.15);
  tr.userData.hk = hk; br.add(tr); g.add(crate);
  const yFree = yR - 0.65, yLoad = yR - 2.02; let rf = 1, lastCs = null;
  const api = {
    xa, xb, zmax, hxo, yR, bridge, zr, canLoad: yLoad >= 0.5, lenFree: Math.max(0.5, yFree), lenLoad: Math.max(0.3, yLoad),
    wx: f => lerp(xa, xb, clamp(f, 0, 1)) + hxo, wz: f => clamp(f, -1, 1) * zmax,
    // выкат при появлении: f — доля пути от торца до рабочего места
    roll(f, t) { const was1 = rf; rf = f; crate.scale.setScalar(Math.max(0.001, clamp((t - 0.55) / 0.3, 0, 1))); if (lastCs && was1 !== f) api.update(lastCs); },
    update(cs) { lastCs = cs;
      cs.fx = clamp(cs.fx, 0, 1); cs.fz = clamp(cs.fz, -1, 1);
      const maxLen = cs.load ? api.lenLoad : api.lenFree; cs.len = clamp(cs.len, 0.25, maxLen);
      br.position.x = lerp(xa, xb, cs.fx * rf); tr.position.z = cs.fz * zmax * rf;
      rope.scale.y = cs.len; rope.position.y = yR - cs.len / 2; hk.position.y = yR - cs.len - 0.13;
      const tip = hk.position.y - 0.38;
      sl.visible = !!cs.load;
      if (cs.load) crate.position.set(br.position.x + hxo, tip - 0.55 - 0.94, tr.position.z); else crate.position.set(api.wx(cs.cfx), 0, api.wz(cs.cfz));
    },
    tipY: cs => yR - cs.len - 0.13 - 0.38,
    pend: !!pend
  };
  g.userData.mats = ms; g.userData.api = api;
  return g;
}

// ---------- сборка модели ----------
export function buildModel(s, st) {
  const L = s.L, W = s.W, H = s.H, LOW = isLow();
  const t = Math.max(0.05, (+s.wallThk || 100) / 1000), rt = Math.max(0.05, (+s.roofThk || 150) / 1000), mt = 0.014;
  const buckets = {};
  const add = (cat, mat, g) => { if (!g.attributes.aG) anchor(cat, g); const k = cat + '|' + mat; (buckets[k] || (buckets[k] = [])).push(g); };
  // к чему привязана деталь, пока меняются размеры: длинные тянутся, короткие только переезжают
  let OP = null;   // текущий проём: рамы и стёкла двигаются вместе с его вырезом
  const dR = z => st.riseFrom ? st.riseFrom(clamp(z / W, -0.5, 0.5)) - rise(clamp(z, -W / 2, W / 2)) : 0;
  function anchor(cat, g) {
    if (OP) { const q = OP; return setG(g, (x, y, z, r) => { r[0] = q.px; r[2] = q.pz; r[4] = q.gi; }); }
    if (cat === 'ext') return setG(g, () => {});
    g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, hx = L / 2, hz = W / 2;
    if (cat === 'sample') return setG(g, (x, y, z, r) => { r[0] = hx; r[2] = clamp(cz, -hz, hz); });
    const pure = cat === 'props' || cat === 'floor', lx = pure || b.max.x - b.min.x > 0.25 * L, lz = pure || b.max.z - b.min.z > 0.25 * W, px = clamp(cx, -hx, hx), pz = clamp(cz, -hz, hz);
    const top = cat === 'roof' || cat === 'lights' || (cat !== 'floor' && cat !== 'found' && cat !== 'props' && b.max.y > 0.7 * H && b.min.y > 0.4 * H), span = !top && (cat === 'walls' || cat === 'truss') && b.max.y > 0.7 * H;
    return setG(g, (x, y, z, r) => { r[0] = lx ? x : px; r[2] = lz ? z : pz; const zz = lz ? z : cz;
      if (top) { r[1] = 1; r[3] = dR(zz); } else if (span) { r[1] = clamp(y / prof(zz), 0, 1); r[3] = r[1] * dR(zz); } else if (cat === 'props') r[1] = y / H; });
  }
  const box = (cat, mat, cx, cy, cz, sx, sy, sz, rx, ry, rz) => add(cat, mat, place(new BoxGeometry(Math.max(sx, .001), Math.max(sy, .001), Math.max(sz, .001)), cx, cy, cz, rx, ry, rz));
  const cyl = (cat, mat, cx, cy, cz, r, h, rx, ry, rz, rt2) => add(cat, mat, place(new CylinderGeometry(rt2 == null ? r : rt2, r, h, 14), cx, cy, cz, rx, ry, rz));
  const extras = new Group();   // не сливается в одну сетку: ворота, двери, фермы-инстансы, кран
  const WT = wallTable(L, W);
  const wb = (cat, mat, wi, ax, y, uc, sx, sy, su) => { const w = WT[wi]; if (w.ax === 'x') box(cat, mat, uc, y, w.out * ax, su, sy, sx); else box(cat, mat, w.out * ax, y, uc, sx, sy, su); };

  // профиль кровли по ширине
  const nsp = Math.max(1, Math.min(8, s.nsp || 1));
  const rise = z => { const y = z + W / 2;
    if (s.roofK) { if (s.roofK === 'flat') return 0; if (s.roofK === 'mono') return (W - y) * s.tn; return Math.min(y, W - y) * s.tn; }
    return s.wG * (W / 2 - Math.abs(y - W / 2)) * 0.1 + s.wM * (W - y) * 0.08 + s.wA * 4 * 0.12 * W * (y / W) * (1 - y / W); };
  const prof = z => H + rise(z);

  // --- пристройка ---
  const ext = s.ext > 0.5;
  const eL = Math.min(s.extL, L - 1), eD = s.extD, eFl0 = Math.max(1, Math.min(3, Math.round(s.extFl || 1))), eH = Math.min(Math.max(s.extH, eFl0 > 1 ? eFl0 * 3.2 : 0), H - 0.5), eFl = Math.max(1, Math.min(eFl0, Math.floor(eH / 2.5))), hl = eH - eD * 0.1;
  const ex0 = s.extSide ? L / 2 - eL : -L / 2, ex1 = ex0 + eL;
  const legL = ext && s.extShape ? Math.max(2, Math.min(40, s.extLeg || 6)) : 0, legW = Math.min(eD, eL), lx0 = s.extSide ? ex1 - legW : ex0, lx1 = lx0 + legW;

  // --- колонны каркаса ---
  const nF = Math.max(1, Math.min(60, Math.round(L / clamp(s.frame || 6, 3, 18))));
  const fx = []; for (let i = 0; i <= nF; i++) fx.push(lerp(-L / 2 + t + 0.2, L / 2 - t - 0.2, i / nF));

  // --- размеры ворот и дверей ---
  const dh = Math.min(2.1, H - 0.4);
  const GS = ({ '2x2.5': [2, 2.5], '3x3': [3, 3], '4x4': [4, 4], '5x4.5': [5, 4.5] })[s.gateSize] || [2, 2.5];
  const gwSel = Math.min(GS[0], W - 1.5), gCap = Math.max(1, Math.floor((W - 1) / (gwSel + 0.4)));
  const gN = Math.min(s.gates, gCap), gw = gwSel, gh = Math.min(GS[1], H - 0.4);

  // --- проход в пристройку: между двумя колоннами ---
  const ops = { S: [], N: [], E: [], W: [] };
  let passC = 0, passW = 0;
  if (ext) {
    const mid = (ex0 + ex1) / 2; let bi = 0;
    for (let i = 0; i < fx.length - 1; i++) if (Math.abs((fx[i] + fx[i + 1]) / 2 - mid) < Math.abs((fx[bi] + fx[bi + 1]) / 2 - mid)) bi = i;
    passC = (fx[bi] + fx[bi + 1]) / 2; if (passC < ex0 + 1.2 || passC > ex1 - 1.2) passC = mid;
    passW = Math.min(2.4, Math.max(1.0, (fx[Math.min(bi + 1, fx.length - 1)] - fx[bi]) - 0.9));
    ops.S.push({ a: passC - passW / 2, b: passC + passW / 2, y0: 0, y1: Math.min(2.5, H - 0.4), kind: 'pass' });
  }

  // --- раскладка ворот и дверей (можно переставлять мышью) ---
  const LAY = st.layout, liftWi = s.liftWall === 'S' ? 'S' : 'N', liftS = clamp(s.liftS || 2.1, 1.6, 3), liftX = clamp(s.liftU || 0, -L / 2 + liftS, L / 2 - liftS), liftBad = !!(s.lift && liftWi === 'S' && ext && ex1 + 0.2 > liftX - liftS / 2 && ex0 - 0.2 < liftX + liftS / 2), notes = [];
  const okPos = (it, wi, c) => {
    if ((it.kind === 'vit' || it.kind === 'win1') && (wi === 'E' || wi === 'W')) return false;
    if (s.lift && !liftBad && wi === liftWi && c + it.w / 2 > liftX - liftS / 2 - 0.3 && c - it.w / 2 < liftX + liftS / 2 + 0.3) return false;
    const w = WT[wi], hw = it.w / 2, lim = w.u1 - t - 0.45;
    if (c - hw < -lim || c + hw > lim) return false;
    const a = c - hw - 0.15, b = c + hw + 0.15;
    for (const o of LAY) { if (o === it || !o.placed || o.wall !== wi) continue; if (!(b < o.c - o.w / 2 - 0.15 || a > o.c + o.w / 2 + 0.15)) return false; }
    if (wi === 'S' && ext && !(b < ex0 - 0.1 || a > ex1 + 0.1)) return false;
    if (w.ax === 'x') for (const x of fx) if (x > a - 0.1 && x < b + 0.1) return false;
    if (w.ax === 'z' && (it.kind === 'gate' || it.kind === 'door')) { const np = Math.max(Math.ceil(W / 6) - 1, 0); for (let j = 1; j <= np; j++) { const z = -W / 2 + W * j / (np + 1); if (z > a - 0.1 && z < b + 0.1) return false; } }  // стойки торцевого фахверка
    if (w.ax === 'z' && nsp > 1 && s.crane === 'none') for (let k = 1; k < nsp; k++) { const z = -W / 2 + W * k / nsp; if (z > a - 0.1 && z < b + 0.1) return false; }
    return true;
  };
  const nearest = (it, wi, c0) => { const kmax = Math.ceil(2 * WT[wi].u1 / 0.1); for (let k = 0; k <= kmax; k++) for (const sg of (k ? [1, -1] : [1])) { const c = c0 + sg * k * 0.1; if (okPos(it, wi, c)) return c; } return null; };
  const gl = LAY.filter(i => i.kind === 'gate'), dl = LAY.filter(i => i.kind === 'door'), vl = LAY.filter(i => i.kind === 'vit'), wl = LAY.filter(i => i.kind === 'win1');
  const trim = (list, n) => { while (list.length > n) { const it = list.pop(); LAY.splice(LAY.indexOf(it), 1); if (it.manual && st.parked.length < 40) st.parked.push(it); } };
  trim(gl, gN); trim(dl, s.doors); trim(vl, s.vits || 0); trim(wl, s.win1 || 0);
  const mk = kind => { const i = st.parked.findIndex(q => q.kind === kind); if (i >= 0) return st.parked.splice(i, 1)[0]; return { id: ++st.uid, kind, wall: kind === 'gate' ? 'E' : 'S', c: 0, manual: false }; };
  while (wl.length < (s.win1 || 0)) { const it = mk('win1'); LAY.push(it); wl.push(it); }
  while (vl.length < (s.vits || 0)) { const it = mk('vit'); LAY.push(it); vl.push(it); }
  while (gl.length < gN) { const it = mk('gate'); LAY.push(it); gl.push(it); }
  while (dl.length < s.doors) { const it = mk('door'); LAY.push(it); dl.push(it); }
  LAY.forEach(it => { it.w = it.kind === 'gate' ? gw : it.kind === 'vit' ? 3 : it.kind === 'win1' ? clamp(s.win1W || 1.5, 0.6, 4) : 0.9; it.h = it.kind === 'gate' ? gh : it.kind === 'vit' ? Math.max(1.2, Math.min(3.2, H - 0.8)) : it.kind === 'win1' ? Math.max(0.5, Math.min(1.4, H - 2.4)) : dh; it.y0 = it.kind === 'win1' ? Math.min(1.2, Math.max(0.8, H - 2.0 - it.h)) : 0; it.placed = false; });
  LAY.filter(i => i.manual).forEach(it => {   // желаемое место (dwall, dc) не теряется, даже если размеры временно меняются
    const wi = it.dwall || it.wall, lim = WT[wi].u1, c0 = clamp(it.dc != null ? it.dc : it.c, -lim, lim);
    if (okPos(it, wi, c0)) { it.wall = wi; it.c = c0; it.placed = true; }
    else { const c = nearest(it, wi, c0); if (c != null) { it.wall = wi; it.c = c; it.placed = true; } }
  });
  gl.filter(i => !i.placed).forEach(it => {
    const k = gl.indexOf(it), c0 = -W / 2 + W * (k + 1) / (gl.length + 1);
    for (const wi of ['E', 'W', 'S', 'N']) { const c = nearest(it, wi, wi === 'S' || wi === 'N' ? 0 : c0); if (c != null) { it.wall = wi; it.c = c; it.placed = true; break; } }
  });
  dl.filter(i => !i.placed).forEach(it => {
    const k = dl.indexOf(it), c0 = -L / 2 + 1.85 + (ext && !s.extSide ? eL + 0.6 : 0) + k * 1.8;
    for (const wi of ['S', 'N', 'E', 'W']) { const c = nearest(it, wi, wi === 'S' || wi === 'N' ? c0 : 0); if (c != null) { it.wall = wi; it.c = c; it.placed = true; break; } }
  });
  wl.filter(i => !i.placed).forEach(it => {
    const k = wl.indexOf(it), c0 = -L / 2 + 4 + k * 3.2;
    for (const wi of ['S', 'N']) { const c = nearest(it, wi, c0); if (c != null) { it.wall = wi; it.c = c; it.placed = true; break; } }
  });
  vl.filter(i => !i.placed).forEach(it => {
    const k = vl.indexOf(it), c0 = L / 2 - 3 - (ext && s.extSide ? eL + 0.6 : 0) - k * 3.5;
    for (const wi of ['S', 'N']) { const c = nearest(it, wi, c0); if (c != null) { it.wall = wi; it.c = c; it.placed = true; break; } }
  });
  const probe = (id, wi, c) => { const it = LAY.find(i => i.id === id); if (!it) return null; const n = nearest(it, wi, c);
    if (okPos(it, wi, c)) return { ok: true, c }; return n != null && Math.abs(n - c) < 3 ? { ok: true, c: n } : { ok: false, c }; };
  const items = LAY.filter(i => i.placed);
  items.forEach(it => ops[it.wall].push({ a: it.c - it.w / 2, b: it.c + it.w / 2, y0: it.y0 || 0, y1: (it.y0 || 0) + it.h, kind: it.kind === 'win1' ? 'win' : it.kind, it }));
  Object.keys(ops).forEach(k => ops[k].sort((p, q) => p.a - q.a));

  // окна: лента вдоль длинных стен, площадь определяет размер и число
  const hitExt = (a, b) => ext && b > ex0 - 0.2 && a < ex1 + 0.2;
  const perWall = Math.max(1, Math.floor(L / 4)), nWin = s.win > 0 ? Math.min(Math.ceil(s.win / 3.6), 2 * perWall) : 0;
  if (nWin) {
    const nf = Math.ceil(nWin / 2), nb = nWin - nf, pa = s.win / nWin;
    const ww = Math.min(L / (nf + 1) * 0.85, Math.max(2.4, pa / 1.6)), wz0 = Math.max(dh + 0.3, Math.min(H * 0.45, H - 2));
    const wh = Math.max(0.5, Math.min(H - wz0 - 0.35, H * 0.45, pa / ww));
    const place1 = (wi, n) => { const list = ops[wi]; for (let i = 0; i < n; i++) { let cx = -L / 2 + L * (i + 1) / (n + 1);
      // окно не ставим перед колонной: сдвигаем в середину ближайшего пролёта между рамами
      if (fx.some(x => Math.abs(cx - x) < ww / 2 + 0.25)) { let best = null; for (let j = 0; j < fx.length - 1; j++) { const m = (fx[j] + fx[j + 1]) / 2; if (fx[j + 1] - fx[j] >= ww + 0.5 && (best == null || Math.abs(m - cx) < Math.abs(best - cx))) best = m; } if (best != null) cx = best; }
      const a = cx - ww / 2, b = cx + ww / 2;
      if (wi === 'S' && hitExt(a, b)) continue;
      if (wi === liftWi && s.lift && !liftBad && b > liftX - liftS / 2 - 0.3 && a < liftX + liftS / 2 + 0.3) continue;
      if (list.some(o => (o.y0 === 0 || o.it) && !(b < o.a - 0.2 || a > o.b + 0.2))) continue;
      list.push({ a, b, y0: wz0, y1: wz0 + wh, kind: 'win' }); } list.sort((p, q) => p.a - q.a);
      for (let i = list.length - 1; i > 0; i--) { const p = list[i - 1], q = list[i]; if (p.kind === 'win' && q.kind === 'win' && !p.it && !q.it && q.a < p.b + 0.12) { p.b = Math.max(p.b, q.b); list.splice(i, 1); } } };
    place1('S', nf); place1('N', nb);
  }

  const ghosts = st.plan ? st.plan({ ops, L, W, H, ext, ex0, ex1, gateType: s.gateType || 'sectional' }) : [], exA = s.extSide ? L / 2 : -L / 2;
  const opOf = (wi, o) => { const w = WT[wi], u = (o.a + o.b) / 2; return w.ax === 'x' ? { gi: o.gi || 0, px: o.kind === 'pass' ? exA : u, pz: w.fix } : { gi: o.gi || 0, px: w.fix, pz: u }; };

  // --- стена из слоёв (металл / утеплитель / металл) с проёмами ---
  const coreKeys = s.core === 'КОМБИ' ? ['coreM', 'coreP'] : [s.core === 'пенопласт' ? 'coreP' : 'coreM'];
  // Стена — слои (металл / утеплитель / металл), каждый слой — одна выдавленная фигура с вырезами проёмов:
  // без швов между полосами (швы давали светлые «чёрточки»).
  const skin = (pts, holes, depth) => {
    const sh = new Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
    holes.forEach(h => { const q = new Path(); h.forEach((v, i) => i ? q.lineTo(v[0], v[1]) : q.moveTo(v[0], v[1])); q.closePath(); sh.holes.push(q); });
    return new ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 });
  };
  // стена по участкам, в каждом свой проём: закрываясь, он не задевает соседние
  function columns(list, u0, u1, n, topAt, th) {
    const grp = []; list.slice().sort((p, q) => p.a - q.a).forEach(o => { const l = grp[grp.length - 1]; if (l && o.a < l.b + 0.02) { l.o.push(o); l.b = Math.max(l.b, o.b); } else grp.push({ o: [o], a: o.a, b: o.b }); });
    const cut = [u0]; for (let i = 1; i < grp.length; i++) cut.push((grp[i - 1].b + grp[i].a) / 2); cut.push(u1);
    const pos = [], nor = [], uv = [], inner = cut.slice(1, -1);
    for (let i = 0; i < cut.length - 1; i++) { const a = cut[i], b = cut[i + 1], os = grp[i] ? grp[i].o : [], p = [[a, 0]];
      os.filter(o => o.y0 === 0).forEach(o => p.push([o.a, 0], [o.a, o.y1], [o.b, o.y1], [o.b, 0]));
      p.push([b, 0], [b, topAt(b)]); for (let k = n; k >= 0; k--) { const u = u0 + (u1 - u0) * k / n; if (u > a + 1e-4 && u < b - 1e-4) p.push([u, topAt(u)]); } p.push([a, topAt(a)]);
      const g = skin(p, os.filter(o => o.y0 > 0).map(o => [[o.a, o.y0], [o.a, o.y1], [o.b, o.y1], [o.b, o.y0]]), th), P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv;
      for (let v = 0; v < P.count; v += 3) { if (inner.some(c => [0, 1, 2].every(d => Math.abs(P.getX(v + d) - c) < 1e-4))) continue;   // стыки участков внутри стены не нужны
        for (let d = v; d < v + 3; d++) { pos.push(P.getX(d), P.getY(d), P.getZ(d)); nor.push(N.getX(d), N.getY(d), N.getZ(d)); uv.push(T.getX(d), T.getY(d)); } } g.dispose(); }
    const r = new BufferGeometry(); r.setAttribute('position', new Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new Float32BufferAttribute(nor, 3)); r.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return r;
  }
  function wall(cat, axis, fix, out, u0, u1, topAt, wops, step, wi) {
    if (wi) wops = wops.concat(ghosts.filter(o => o.wall === wi));
    const gnd = wops.filter(o => o.y0 === 0).sort((p, q) => p.a - q.a), win = wops.filter(o => o.y0 > 0);
    const pts = [[u0, 0]];
    gnd.forEach(o => pts.push([o.a, 0], [o.a, o.y1], [o.b, o.y1], [o.b, 0]));
    pts.push([u1, 0]);
    const n = Math.max(1, Math.ceil((u1 - u0) / step)); for (let i = n; i >= 0; i--) { const u = u0 + (u1 - u0) * i / n; pts.push([u, topAt(u)]); }
    const holes = win.map(o => [[o.a, o.y0], [o.a, o.y1], [o.b, o.y1], [o.b, o.y0]]);
    const ct = t - 2 * mt, stack = [['metal', mt]];
    coreKeys.forEach(k => stack.push([k, ct / coreKeys.length])); stack.push(['inner', mt]);
    let off = 0;
    stack.forEach(([mat, th]) => {
      const g = wi ? columns(wops, u0, u1, n, topAt, th) : skin(pts, holes, th);
      if (axis === 'x') place(g, 0, 0, out > 0 ? fix - off - th : fix + off, 0, 0, 0);
      else place(g, out > 0 ? fix - off : fix + off + th, 0, 0, 0, -Math.PI / 2, 0);
      off += th;
      if (wi) { const pin = wops.map(o => [o, opOf(wi, o)]), X = axis === 'x';
        setG(g, (x, y, z, r) => { const u = X ? x : z, e = pin.find(([o]) => (Math.abs(u - o.a) < 1e-3 || Math.abs(u - o.b) < 1e-3) && (Math.abs(y - o.y0) < 1e-3 || Math.abs(y - o.y1) < 1e-3));
          if (e) { r[0] = e[1].px; r[2] = e[1].pz; r[4] = e[1].gi; return; }
          r[0] = X ? u : fix; r[2] = X ? fix : u; if (y > 0.05) { r[1] = 1; r[3] = dR(X ? fix : u); } }); }
      add(cat, mat, g);
    });
  }
  wall('walls', 'x', W / 2, 1, -L / 2, L / 2, () => prof(W / 2), ops.S, 1e9, 'S');
  wall('walls', 'x', -W / 2, -1, -L / 2, L / 2, () => prof(-W / 2), ops.N, 1e9, 'N');
  const nR = 48, stepE = W / (2 * nR);
  wall('walls', 'z', L / 2, 1, -W / 2, W / 2, u => prof(u), ops.E, stepE, 'E');
  wall('walls', 'z', -L / 2, -1, -W / 2, W / 2, u => prof(u), ops.W, stepE, 'W');

  // --- окна, двери и ворота (рамка стены: в ней +x наружу, z вдоль стены) ---
  const leaves = [], frames = {}, itGroups = {}, extG = new Group(); extG.userData.cat = 'ext';
  const frameOf = (wi, cat, it) => { const key = wi + '|' + cat + '|' + (it ? it.id : ''); if (!frames[key]) { const f = new Group(); f.rotation.y = WT[wi].th; f.userData.cat = cat; f.userData.mats = []; if (it) { f.userData.u0 = it.c; f.userData.fix = WT[wi].fix; itGroups[it.id] = f; } (cat === 'ext' ? extG : extras).add(f); frames[key] = f; } return frames[key]; };
  const axw = wi => Math.abs(WT[wi].fix) - t / 2;   // центр толщины стены (расстояние от оси здания)
  const fbox = (par, mat, sx, sy, sz, x, y, z, rx, ry, rz) => { const q = new Mesh(new BoxGeometry(sx, sy, sz), mat); q.position.set(x, y, z); if (rx || ry || rz) q.rotation.set(rx || 0, ry || 0, rz || 0); q.castShadow = true; par.add(q); return q; };

  function mkDoor(cat, wi, c, w, y0, y1, xl, it) {
    const f = frameOf(wi, cat, it), sg = WT[wi].sg, h = y1 - y0;
    const dm = matFor('door', s), hm = matFor('steelL', s), gm = matFor('glass', s), tm = matFor('trim', s); f.userData.mats.push(dm, hm, tm);
    const lf = new Group();
    fbox(lf, dm, 0.05, h - 0.04, w - 0.1, 0, h / 2, -(w - 0.1) / 2);
    fbox(lf, tm, 0.056, 0.05, w - 0.1, 0, h * 0.5, -(w - 0.1) / 2); fbox(lf, hm, 0.1, 0.035, 0.12, 0, h * 0.47, -(w - 0.3));
    fbox(lf, gm, 0.055, 0.32, 0.26, 0, h * 0.78, -(w - 0.1) / 2);
    lf.position.set(xl, y0, sg * c + w / 2 - 0.05);
    lf.userData.apply = p => { lf.rotation.y = -p * 1.65; }; lf.userData.p = st.gatesOpen ? 1 : 0; lf.userData.apply(lf.userData.p);
    f.add(lf); leaves.push(lf);
    // коробка (наличник) двери и козырёк с лампой
    fbox(f, tm, 0.12, h, 0.07, xl, y0 + h / 2, sg * c + w / 2 + 0.02); fbox(f, tm, 0.12, h, 0.07, xl, y0 + h / 2, sg * c - w / 2 - 0.02); fbox(f, tm, 0.12, 0.07, w + 0.12, xl, y1 + 0.03, sg * c);
    if (cat === 'doors') {
      const ax = xl + t / 2;
      fbox(f, matFor('concrete', s), 1.0, 0.16, w + 0.6, ax + 0.62, 0.05, sg * c);
      fbox(f, tm, 1.3, 0.04, w + 0.7, ax + 0.7, y1 + 0.42, sg * c, 0, 0, 0.1);
      fbox(f, matFor('lampE', s), 0.14, 0.04, 0.2, ax + 0.14, y1 + 0.34, sg * c);
      fbox(f, matFor('exit', s), 0.03, 0.17, 0.46, xl - t / 2 - 0.03, y1 + 0.28, sg * c).castShadow = false;
    }
    return lf;
  }
  // окна и проёмы-рамы
  const wallObjs = wi => ops[wi].concat(ghosts.filter(o => o.wall === wi && (o.kind === 'win' || o.kind === 'vit'))).forEach(o => { OP = opOf(wi, o);
    const sd = WT[wi].out, zc = sd * axw(wi), cx = (o.a + o.b) / 2, w = o.b - o.a, h = o.y1 - o.y0, cy = (o.y0 + o.y1) / 2;
    if (o.kind === 'win' || o.kind === 'vit') {
      box('windows', 'glass', cx, cy, zc, w - .12, h - .12, 0.02);
      box('windows', 'frame', cx, o.y0 + .03, zc, w, .07, t * .9); box('windows', 'frame', cx, o.y1 - .03, zc, w, .07, t * .9);
      box('windows', 'frame', o.a + .03, cy, zc, .07, h, t * .9); box('windows', 'frame', o.b - .03, cy, zc, .07, h, t * .9);
      const nm = Math.max(1, Math.round(w / 1.3)); for (let k = 1; k < nm; k++) box('windows', 'frame', o.a + w * k / nm, cy, zc, .045, h, .04);
      box('windows', 'trim', cx, o.y0 - .03, zc + sd * (t / 2 + 0.05), w + 0.2, .05, .16);   // отлив
    } else if (o.kind === 'door') mkDoor('doors', wi, o.it.c, o.it.w, 0, o.it.h, axw(wi), o.it);
    else if (o.kind === 'gate') {
      const it = o.it, type = s.gateType || 'sectional', f = frameOf(wi, 'gates', it), sg = WT[wi].sg, xl = axw(wi), lz = sg * it.c, G = it.w, GH = it.h;
      const gm = matFor('gate', s), sm = matFor('slat', s), tm = matFor('trim', s), yl = matFor('yellow', s), glm = matFor('glass', s); f.userData.mats.push(gm, sm, tm, yl);
      const g = new Group(); g.userData.cat = 'gatePart';
      const slabs = (par, w, h, y0, z0) => { const n = Math.max(3, Math.round(h / 0.5));
        const pn = fbox(par, gm, 0.06, h, w, 0, y0 + h / 2, z0);
        for (let k = 1; k < n; k++) fbox(par, sm, 0.075, 0.025, w, 0, y0 + h * k / n, z0);
        const gk = Math.max(0, Math.min(n - 1, Math.round(n * 0.72))); fbox(par, glm, 0.08, h / n * 0.5, w * 0.78, 0, y0 + h * (gk + 0.5) / n, z0);
        return pn; };
      if (type === 'sectional') {
        g.position.set(xl, GH, lz); slabs(g, G - 0.04, GH, -GH, 0);
        g.userData.apply = p => { g.rotation.z = -p * Math.PI / 2 * 0.97; };
        [-1, 1].forEach(d => { fbox(f, sm, GH, 0.05, 0.05, xl - GH / 2, GH + 0.06, lz + d * (G / 2 + 0.05)) });
        const spr = new Mesh(new CylinderGeometry(0.06, 0.06, G - 0.1, 12), matFor('steelL', s)); spr.rotation.x = Math.PI / 2; spr.position.set(xl - 0.12, GH + 0.2, lz); f.add(spr);
      } else if (type === 'swing') {
        const hw = (G - 0.04) / 2; g.position.set(xl, 0, lz);
        const A = new Group(), B = new Group(); A.position.set(0, 0, G / 2 - 0.02); B.position.set(0, 0, -G / 2 + 0.02);
        [A, B].forEach((lf, i) => { const sd2 = i ? 1 : -1; fbox(lf, gm, 0.06, GH, hw, 0, GH / 2, sd2 * hw / 2);
          fbox(lf, sm, 0.08, 0.1, hw, 0, GH * 0.5, sd2 * hw / 2); fbox(lf, sm, 0.08, 0.1, hw, 0, GH - 0.06, sd2 * hw / 2); fbox(lf, sm, 0.08, 0.1, hw, 0, 0.1, sd2 * hw / 2);
          fbox(lf, sm, 0.075, 0.05, Math.hypot(hw, GH * 0.8), 0, GH / 2, sd2 * hw / 2, Math.atan2(GH * 0.8, hw) * (i ? 1 : -1), 0, 0);
          g.add(lf); });
        g.userData.apply = p => { A.rotation.y = -p * 1.75; B.rotation.y = p * 1.75; };
      } else if (type === 'slide') {
        g.position.set(xl + t / 2 + 0.07, 0, lz); slabs(g, G + 0.3, GH, 0, 0);
        const myR = lz + G / 2;
        let room = WT[wi].u1 - t - 0.3 - myR;
        ops[wi].concat(wi === 'S' && ext ? [{ a: ex0 - 0.1, b: ex1 + 0.1, y0: 0 }] : []).concat(s.lift && !liftBad && wi === liftWi ? [{ a: liftX - liftS / 2 - 0.1, b: liftX + liftS / 2 + 0.1, y0: 0 }] : []).forEach(o => { if (o.it === it || o.y0 !== 0) return; const la = sg > 0 ? o.a : -o.b; if (la > myR - 0.01) room = Math.min(room, la - myR - 0.1); });
        const trv = Math.max(0.3, Math.min(G + 0.25, room));
        g.userData.apply = p => { g.position.z = lz + p * trv; };
        fbox(f, sm, 0.06, 0.08, G + 0.3 + trv, xl + t / 2 + 0.1, GH + 0.12, lz + trv / 2);
        [0, 1].forEach(k => fbox(f, sm, 0.09, GH + 0.1, 0.09, xl + t / 2 + 0.1, (GH + 0.1) / 2, lz - G / 2 - 0.15 + k * (G + 0.45 + trv)));
      } else {   // рулонные
        g.position.set(xl, GH, lz); const pn = fbox(g, gm, 0.05, GH, G - 0.04, 0, -GH / 2, 0);
        for (let k = 1; k < GH / 0.08; k++) fbox(g, sm, 0.058, 0.012, G - 0.04, 0, -k * 0.08, 0).castShadow = false;
        const roll = new Mesh(new CylinderGeometry(0.17, 0.17, G, 16), sm); roll.rotation.x = Math.PI / 2; roll.position.set(0.1, 0.17, 0); g.add(roll);
        fbox(g, tm, 0.4, 0.38, G + 0.14, 0.12, 0.17, 0);
        g.userData.apply = p => { const k = lerp(1, 0.03, p); pn.scale.y = k; pn.position.y = -GH * k / 2; g.children.forEach(c => { if (c !== roll && c !== pn && c.geometry && c.geometry.parameters.height < 0.02) c.visible = (-c.position.y) < GH * k; }); };
      }
      g.userData.p = st.gatesOpen ? 1 : 0; g.userData.apply(g.userData.p);
      f.add(g); leaves.push(g);
      // рама проёма, отбойники и лампа; бетонная площадка перед воротами
      [-1, 1].forEach(d => fbox(f, tm, 0.12, GH, 0.1, xl, GH / 2, lz + d * (G / 2 + 0.05)));
      fbox(f, tm, 0.12, 0.1, G + 0.2, xl, GH + 0.05, lz);
      [-1, 1].forEach(d => { const bp = new Mesh(new CylinderGeometry(0.08, 0.08, 0.95, 10), yl); bp.position.set(xl + t / 2 + 1.1, 0.475, lz + d * (G / 2 + 0.55)); bp.castShadow = true; f.add(bp); });
      fbox(f, matFor('lampE', s), 0.14, 0.05, 0.28, xl + t / 2 + 0.14, GH + 0.34, lz); fbox(f, matFor('dark', s), 0.22, 0.12, 0.34, xl + t / 2 + 0.1, GH + 0.42, lz);
      fbox(f, matFor('concrete', s), 4.4, 0.2, G + 1.6, xl + t / 2 + 2.3, -0.088, lz);
    }
  });
  WALLS_ORDER.forEach(wallObjs); OP = null;
  // проход в пристройку — просто проём с рамой
  if (ext) { const wI = ops.S.find(o => o.kind === 'pass'); if (wI) { OP = { gi: 0, px: exA, pz: W / 2 }; const z = axw('S'), cx = (wI.a + wI.b) / 2; box('doors', 'trim', wI.a + .04, wI.y1 / 2, z, .08, wI.y1, t * .9); box('doors', 'trim', wI.b - .04, wI.y1 / 2, z, .08, wI.y1, t * .9); box('doors', 'trim', cx, wI.y1 + .04, z, wI.b - wI.a, .08, t * .9); OP = null; } }

  // --- кровля ---
  const ct = rt - 2 * mt, ox = L + 0.6;
  // кровля — по одной выдавленной полосе на слой вдоль профиля (без швов)
  const roofStack = (profAt, zA, zB, n, cat, cx, lx) => {
    const P = []; for (let i = 0; i <= n; i++) { const z = zA + (zB - zA) * i / n; P.push([z, profAt(z)]); }
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const N = P.map((q, i) => { const n1 = i ? nrm(P[i - 1], q) : nrm(q, P[i + 1]), n2 = i < n ? nrm(q, P[i + 1]) : n1;
      let m = [n1[0] + n2[0], n1[1] + n2[1]]; const l = Math.hypot(m[0], m[1]) || 1; m = [m[0] / l, m[1] / l]; return [m[0], m[1], 1 / Math.max(0.3, m[0] * n1[0] + m[1] * n1[1])]; });
    let off = 0;
    [['inner', mt]].concat(coreKeys.map(k => [k, ct / coreKeys.length])).concat([['roof', mt]]).forEach(([mat, th]) => {
      const lo = off, hi = off + th; off = hi;
      const poly = P.map((q, i) => [q[0] + N[i][0] * N[i][2] * lo, q[1] + N[i][1] * N[i][2] * lo]).concat(P.map((q, i) => [q[0] + N[i][0] * N[i][2] * hi, q[1] + N[i][1] * N[i][2] * hi]).reverse());
      const g = skin(poly, [], lx || ox); place(g, (cx || 0) + (lx || ox) / 2, 0, 0, 0, -Math.PI / 2, 0); add(cat, mat, g);
    });
  };
  roofStack(prof, -W / 2, W / 2, nR, 'roof');
  // конёк, водосток, дефлекторы
  if (s.roofK === 'gable') { box('roof', 'trim', 0, prof(0) + rt + 0.03, 0, ox + 0.1, 0.1, 0.55); } else if (!s.roofK && s.wG > 0.5) { box('roof', 'trim', 0, prof(0) + rt + 0.03, 0, ox + 0.1, 0.1, 0.55); }
  const eaveY = z => prof(z) - 0.12;
  [-1, 1].forEach(d => {
    const z = d * (W / 2 + 0.1);
    box('walls', 'trim', 0, eaveY(d * W / 2), z, L + 0.5, 0.13, 0.17);
    fx.forEach((x, i) => { if (i % 2) return; if (ops[d > 0 ? 'S' : 'N'].some(o => o.y0 === 0 && x > o.a - 0.15 && x < o.b + 0.15)) return; if (d > 0 && ext && x > ex0 - 0.3 && x < ex1 + 0.3) return;
      cyl('walls', 'trim', x, (eaveY(d * W / 2) + 0.1) / 2, d * (W / 2 + 0.2), 0.05, eaveY(d * W / 2) - 0.1); });
  });
  if (L >= 10) { const zv = s.wG > 0.5 ? 0 : (s.wM > 0.5 ? -W * 0.22 : 0), n = Math.max(1, Math.floor(L / 12));
    for (let i = 0; i < n; i++) { const x = -L / 2 + L * (i + 0.5) / n, y = prof(zv) + rt + 0.1;
      cyl('roof', 'steelL', x, y + 0.2, zv, 0.19, 0.5); cyl('roof', 'steelL', x, y + 0.55, zv, 0.0, 0.22, 0, 0, 0, 0.34); } }
  // угловые планки
  [-1, 1].forEach(a => [-1, 1].forEach(b => { const hh = prof(b * W / 2) - 0.02; box('walls', 'trim', a * (L / 2 + 0.01), hh / 2, b * (W / 2 + 0.01), 0.14, hh, 0.14); }));

  // --- каркас: колонны и фермы через каждые ~6 м ---
  const zi = W / 2 - t - 0.2;
  const parts = [];
  const pbox = (cx, cy, cz, sx, sy, sz, rx) => parts.push(place(new BoxGeometry(sx, sy, sz), cx, cy, cz, rx || 0, 0, 0));
  const pmem = (y0, z0, y1, z1, th) => { const a = Math.atan2(y1 - y0, z1 - z0), len = Math.hypot(z1 - z0, y1 - y0);
    pbox(0, (y0 + y1) / 2, (z0 + z1) / 2, th, th, len, -a); };
  [-1, 1].forEach(sd => { const z = sd * zi, top = prof(z) - 0.05;   // колонна-двутавр
    pbox(0, top / 2, z, 0.42, top, 0.07); pbox(0, top / 2, z - 0.15, 0.42, top, 0.05); pbox(0, top / 2, z + 0.15, 0.42, top, 0.05);
    pbox(0, 0.02, z, 0.62, 0.04, 0.58);   // опорная плита
    pbox(0, top - 0.35, z - sd * 0.18, 0.05, 0.9, 0.5);   // узел примыкания фермы
    pbox(0, top - 0.75, z - sd * 0.3, 0.06, 0.55, 0.45, -sd * 0.55);   // вута (подкос) в карнизном узле
    for (let b = 0; b < 4; b++) pbox(0, top - 0.12 - b * 0.16, z - sd * 0.2, 0.1, 0.06, 0.06);   // болты фланца
    for (let b = 0; b < 4; b++) pbox(0, 0.06, z + (b % 2 ? 0.2 : -0.2), 0.08, 0.05, 0.08); });
  if (s.roofK === 'gable') { const zr = 0; pbox(0, prof(zr) - 0.3, zr, 0.07, 0.5, 0.9); for (let b = 0; b < 4; b++) pbox(0, prof(zr) - 0.1 - b * 0.1, zr, 0.1, 0.05, 0.05); }
  if (nsp > 1 && s.crane === 'none') for (let k = 1; k < nsp; k++) { const z = -W / 2 + W * k / nsp, top = prof(z) - 0.05; pbox(0, top / 2, z, 0.42, top, 0.07); pbox(0, top / 2, z - 0.15, 0.42, top, 0.05); pbox(0, top / 2, z + 0.15, 0.42, top, 0.05); pbox(0, 0.02, z, 0.62, 0.04, 0.58); }
  if (nsp > 1 && s.crane !== 'none') notes.push('Средние колонны не показаны: мостовой кран ходит через все пролёты.');
  const NK = s.roofK ? Math.min(96, 12 * nsp) : 12, ks = []; for (let k = 0; k <= NK; k++) ks.push(-zi + 2 * zi * k / NK);
  if (s.truss === 'reshetchatye') {
    const yb = H - 0.15, np = Math.max(4, Math.round(W / 2.4 / 2) * 2), nz = [];
    for (let k = 0; k <= np; k++) nz.push(-zi + 2 * zi * k / np);
    for (let k = 0; k < np; k++) { pmem(prof(nz[k]) - 0.1, nz[k], prof(nz[k + 1]) - 0.1, nz[k + 1], 0.11); pmem(yb, nz[k], yb, nz[k + 1], 0.11); }
    for (let k = 0; k <= np; k++) pmem(yb, nz[k], prof(nz[k]) - 0.1, nz[k], 0.07);
    for (let k = 0; k < np; k++) { const a = nz[k], b = nz[k + 1]; k % 2 ? pmem(prof(a) - 0.1, a, yb, b, 0.07) : pmem(yb, a, prof(b) - 0.1, b, 0.07); }
    for (let k = 0; k <= np; k++) { pbox(0, yb, nz[k], 0.02, 0.24, 0.26); pbox(0, prof(nz[k]) - 0.1, nz[k], 0.02, 0.26, 0.26); }   // фасонки в узлах
  } else {
    for (let k = 0; k < NK; k++) { const a = ks[k], b = ks[k + 1];   // сплошная стенка: балка по профилю
      const y0 = prof(a), y1 = prof(b), ang = Math.atan2(y1 - y0, b - a), len = Math.hypot(b - a, y1 - y0) * 1.02;
      const mz = (a + b) / 2, my = (y0 + y1) / 2 - 0.22 * Math.cos(ang), mzz = mz + 0.22 * Math.sin(ang);
      pbox(0, my, mzz, 0.08, 0.5, len, -ang); pbox(0, my + 0.25 * Math.cos(ang), mzz - 0.25 * Math.sin(ang), 0.3, 0.05, len, -ang); pbox(0, my - 0.25 * Math.cos(ang), mzz + 0.25 * Math.sin(ang), 0.3, 0.05, len, -ang);
      if (k % 2 === 0) pbox(0, my, mzz, 0.1, 0.38, 0.03, -ang); }   // рёбра жёсткости
  }
  const frameGeo = mergeGeometries(parts);
  setG(frameGeo, (x, y, z, r) => { const side = Math.abs(z) > zi - 0.5; r[2] = side ? Math.sign(z) * W / 2 : z; if (y > 0.5 * H) { r[1] = 1; r[3] = dR(z); } });
  fx.forEach(x => [-1, 1].forEach(sd => { if (!s.piles) box('found', 'concrete', x, 0.17, sd * zi, 0.6, 0.34, 0.6); box('truss', 'steelL', x, 0.36, sd * zi, 0.46, 0.04, 0.4); }));   // подколонники и опорные плиты
  const frameMat = matFor('steel', s);
  const U = makeUniforms(), spare = 64, inst = growMesh(new InstancedMesh(frameGeo, frameMat, fx.length + spare), U); inst.count = fx.length; inst.castShadow = true; inst.receiveShadow = true;
  const o3 = new Object3D(); fx.forEach((x, i) => { o3.position.set(x, 0, 0); o3.updateMatrix(); inst.setMatrixAt(i, o3.matrix); });
  inst.userData.cat = 'truss'; extras.add(inst);
  for (let k = 1; k < NK; k++) { const z = ks[k]; box('truss', 'purlin', 0, prof(z) - 0.05, z, L - 2 * t - 0.2, 0.2, 0.12); }   // прогоны
  const mb = Math.floor((fx.length - 1) / 2) - 1;
  if (fx.length >= 3) [-1, 1].forEach(sd => [[0, 1], [fx.length - 2, fx.length - 1]].concat(fx.length >= 7 && mb > 1 ? [[mb, mb + 1]] : []).forEach(([i0, i1]) => {   // крестовые связи в крайних шагах
    const xa2 = fx[i0], xb2 = fx[i1], yt = prof(sd * zi) - 0.3, dx = xb2 - xa2, len = Math.hypot(dx, yt - 0.3), an = Math.atan2(yt - 0.3, dx);
    box('truss', 'brace', (xa2 + xb2) / 2, (yt + 0.3) / 2, sd * zi, len, 0.09, 0.09, 0, 0, an); box('truss', 'brace', (xa2 + xb2) / 2, (yt + 0.3) / 2, sd * zi, len, 0.09, 0.09, 0, 0, -an); }));

  // --- светильники под фермами ---
  if (s.lights !== false) { const rows = W > 16 ? 3 : W > 9 ? 2 : 1, zs = rows === 1 ? [0] : rows === 2 ? [-W * 0.25, W * 0.25] : [-W * 0.3, 0, W * 0.3];
    const lstep = s.lightStep >= 3 ? s.lightStep : 0, lxs = []; if (lstep) { const nl = Math.max(1, Math.floor((L - 2 * t - 1) / lstep) + 1); for (let i = 0; i < nl; i++) lxs.push((i - (nl - 1) / 2) * lstep); } else for (let i = 0; i < nF; i++) lxs.push((fx[i] + fx[i + 1]) / 2);
    const hang = clamp(s.lightHang || 0.65, 0.2, 3);
    const pools = [];
    lxs.forEach(x => { zs.forEach(z => { if (lxs.length * zs.length <= 400) pools.push([x, z]); const y = Math.max(2.6, Math.min(prof(z) - 0.1 - hang, prof(z) - 0.3));
      cyl('lights', 'dark', x, y, z, 0.3, 0.22, 0, 0, 0, 0.2); cyl('lights', 'lamp', x, y - 0.13, z, 0.26, 0.04); cyl('lights', 'dark', x, (y + prof(z) - 0.1) / 2 + 0.05, z, 0.012, Math.max(0.1, prof(z) - 0.1 - y)); }); });
    if (pools.length) { const R = Math.min(4.2, Math.max(2.2, hang * 2 + 2)); const gs = pools.map(([x, z]) => place(new PlaneGeometry(R * 2, R * 2), x, 0.035, z, -Math.PI / 2, 0, 0));
      const pg = mergeGeometries(gs); setG(pg, (x, y, z, r) => { r[0] = x; r[2] = z; }); const pm = new Mesh(pg, new MeshBasicMaterial({ map: poolTex(), transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.55, toneMapped: false })); pm.userData.cat = 'lights'; pm.renderOrder = 2; growMesh(pm, U); extras.add(pm); } }

  // --- антресоль, балкон, перегородки, лифт (только вид) ---
  if (s.mez) {
    const x0 = -L / 2 + t + 0.25, z0 = -W / 2 + t + 0.25, ml = Math.max(3, Math.min(s.mezL || 12, L - 2 * t - 0.5)), mwFull = !s.mezW || s.mezW >= W - 1, mw = mwFull ? W - 2 * t - 0.5 : Math.max(3, Math.min(s.mezW, W - 2 * t - 0.5)),
      mh = Math.max(2.5, Math.min(s.mezH || 3, H - 1.8)), cx = x0 + ml / 2, cz = z0 + mw / 2;
    box('props', 'concrete', cx, mh, cz, ml, 0.2, mw);
    const nb = Math.max(2, Math.ceil(mw / 3) + 1); for (let i = 0; i < nb; i++) box('props', 'steelL', cx, mh - 0.27, z0 + mw * i / (nb - 1), ml, 0.34, 0.16);
    const nc = Math.max(2, Math.ceil(ml / 6) + 1), nr = Math.max(2, Math.ceil(mw / 6) + 1);
    for (let i = 0; i < nc; i++) for (let j = 0; j < nr; j++) if (i === nc - 1 || j === nr - 1 || !mwFull) box('props', 'steelL', x0 + ml * i / (nc - 1), (mh - 0.4) / 2, z0 + mw * j / (nr - 1), 0.22, mh - 0.4, 0.22);
    [[ml, 0.05, cx, z0 + mw], [0.05, mw, x0 + ml, cz]].forEach(([sx, sz, px, pz]) => { box('props', 'yellow', px, mh + 1.05, pz, Math.max(sx, 0.05), 0.05, Math.max(sz, 0.05)); box('props', 'yellow', px, mh + 0.6, pz, Math.max(sx, 0.05), 0.04, Math.max(sz, 0.05)); });
    for (let i = 0; i <= Math.ceil(ml / 1.5); i++) box('props', 'yellow', x0 + ml * i / Math.ceil(ml / 1.5), mh + 0.62, z0 + mw, 0.05, 1.05, 0.05);
    for (let i = 0; i <= Math.ceil(mw / 1.5); i++) box('props', 'yellow', x0 + ml, mh + 0.62, z0 + mw * i / Math.ceil(mw / 1.5), 0.05, 1.05, 0.05);
    const ns = Math.round(mh / 0.18), sl = ns * 0.27;
    if (x0 + ml + sl + 0.4 < L / 2 - t) { const sz = z0 + 1.2; for (let i = 0; i < ns; i++) box('props', 'steelL', x0 + ml + 0.3 + (ns - 1 - i) * 0.27 + 0.13, (i + 0.5) * mh / ns, sz, 0.27, 0.04, 1.0);
      [-0.5, 0.5].forEach(d => box('props', 'steelL', x0 + ml + 0.3 + sl / 2, mh / 2 - 0.1, sz + d, Math.hypot(sl, mh), 0.1, 0.05, 0, 0, Math.atan2(mh, -sl))); }
  }
  if (s.bal) {
    const wi = ({ S: 'S', N: 'N', E: 'E', W: 'W' })[s.balWall] || 'S', w = WT[wi], bl = Math.max(2, Math.min(s.balL || 6, 2 * w.u1 - 2)), bp = Math.max(1.2, Math.min(s.balP || 2, 6)), bh = Math.max(2.5, Math.min(s.balH || 3.5, H - 0.8)), bu = clamp(s.balU || 0, -w.u1 + bl / 2 + 0.5, w.u1 - bl / 2 - 0.5);
    const px = v => w.ax === 'x' ? 0 : w.fix + w.out * v, pz = v => w.ax === 'x' ? w.fix + w.out * v : 0, B = (mat, u, v, y, du, dv, dy, rx, rz) => w.ax === 'x' ? box('props', mat, u, y, pz(v), du, dy, dv, rx, 0, rz) : box('props', mat, px(v), y, u, dv, dy, du, rx, 0, rz);
    const blocked = ops[wi].some(o => o.y1 > bh - 0.5 && o.y0 < bh + 1.2 && o.b > bu - bl / 2 - 0.2 && o.a < bu + bl / 2 + 0.2) || (wi === 'S' && ext && ex1 > bu - bl / 2 && ex0 < bu + bl / 2) || (wi === liftWi && s.lift && !liftBad && liftX + liftS / 2 + 0.3 > bu - bl / 2 && liftX - liftS / 2 - 0.3 < bu + bl / 2);
    if (blocked) notes.push('Балкон не поставлен: на этом месте ворота, дверь, окна, витраж, пристройка или лифт. Сдвиньте балкон или выберите другую стену.'); else {
    B('concrete', bu, bp / 2 + t / 2, bh, bl, bp, 0.16, 0, 0);
    for (let i = 0; i < 3; i++) B('steelL', bu - bl / 2 + 0.3 + (bl - 0.6) * i / 2, bp / 2 + t / 2, bh - 0.26, 0.14, bp, 0.3);
    B('steelL', bu, bp + t / 2, bh - 0.26, bl, 0.14, 0.3);
    const an = Math.atan2(0.75, bp * 0.9);
    for (let i = 0; i < 3; i++) { const u = bu - bl / 2 + 0.3 + (bl - 0.6) * i / 2, len = Math.hypot(bp * 0.9, 0.75);
      if (w.ax === 'x') box('props', 'steelL', u, bh - 0.62, w.fix + w.out * (t / 2 + bp * 0.45), 0.12, 0.12, len, -w.out * an, 0, 0); else box('props', 'steelL', w.fix + w.out * (t / 2 + bp * 0.45), bh - 0.62, u, len, 0.12, 0.12, 0, 0, w.out * an); }
    B('yellow', bu, bp + t / 2, bh + 1.05, bl, 0.05, 0.05); B('yellow', bu, bp + t / 2, bh + 0.55, bl, 0.05, 0.04);
    B('yellow', bu - bl / 2, bp / 2 + t / 2, bh + 1.05, 0.05, bp, 0.05); B('yellow', bu + bl / 2, bp / 2 + t / 2, bh + 1.05, 0.05, bp, 0.05);
    for (let i = 0; i <= Math.ceil(bl / 1.3); i++) B('yellow', bu - bl / 2 + bl * i / Math.ceil(bl / 1.3), bp + t / 2, bh + 0.58, 0.05, 0.05, 1.05);
    [-1, 1].forEach(sd => B('yellow', bu + sd * bl / 2, bp + t / 2, bh + 0.58, 0.05, 0.05, 1.05));
  }}
  const mezEnd = s.mez ? -L / 2 + t + 0.25 + Math.max(3, Math.min(s.mezL || 12, L - 2 * t - 0.5)) + 5 : -1e9, hasCr = s.crane === 'beam' || s.crane === 'bridge';
  const phCap = Math.min(4, H - 0.9, hasCr ? H - (s.crane === 'bridge' ? 3.4 : 1.8) : 9);
  if (s.parts > 0 && phCap < 2.2) notes.push('Перегородки не показаны: под краном не хватает высоты.');
  if (s.parts > 0 && fx.length >= 3 && phCap >= 2.2) { const ph = s.partH > 2.2 ? Math.min(phCap, s.partH) : phCap, used = new Set();
    for (let k = 1; k <= s.parts; k++) { const ii = Math.max(1, Math.min(fx.length - 2, Math.round(k * (fx.length - 1) / (s.parts + 1)))); if (used.has(ii) || fx[ii] < mezEnd) continue; used.add(ii); const x = fx[ii];
      const za = -zi + 0.2, zb = s.partLen > 0 ? Math.min(zi - 0.2, za + Math.max(1.5, s.partLen)) : zi - 0.2, gp = Math.min(0.5, (zb - za) / 4), zc = (za + zb) / 2;
      box('props', 'white', x, ph / 2, (za + zc - gp) / 2, 0.1, ph, zc - gp - za); box('props', 'white', x, ph / 2, (zb + zc + gp) / 2, 0.1, ph, zb - zc - gp); box('props', 'white', x, (ph + 2.1) / 2, zc, 0.1, ph - 2.1, 2 * gp);
      box('props', 'door', x, 1.05, zc, 0.05, 2.1, Math.min(1.0, 2 * gp)); } }
  if (s.lift) {
    const w = WT[liftWi], lx = liftX, hs = liftS / 2, lz = w.fix + w.out * (hs + 0.1 + t / 2), sh = H + 0.9, gl2 = s.lift === 1;
    if (liftBad) notes.push('Лифт не поставлен: на этом месте пристройка. Сдвиньте лифт или выберите другую стену.');
    else {
      if (gl2) { [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => box('props', 'steelL', lx + a * hs, sh / 2, lz + b * hs, 0.16, sh, 0.16));
        [[0, -1, liftS, 0.03], [0, 1, liftS, 0.03], [-1, 0, 0.03, liftS], [1, 0, 0.03, liftS]].forEach(([a, b, sx, sz]) => box('props', 'glass', lx + a * hs, sh / 2, lz + b * hs, sx, sh - 0.2, sz));
        for (let y = 1; y < sh; y += 1.5) [[0, -1, liftS, 0.1], [0, 1, liftS, 0.1], [-1, 0, 0.1, liftS], [1, 0, 0.1, liftS]].forEach(([a, b, sx, sz]) => box('props', 'steelL', lx + a * hs, y, lz + b * hs, sx, 0.06, sz)); }
      else box('props', 'trim', lx, sh / 2, lz, liftS, sh, liftS);
      box('props', 'trim', lx, sh + 0.08, lz, liftS + 0.2, 0.16, liftS + 0.2); box('props', 'steelL', lx, 1.1, lz, liftS * 0.55, 2.0, liftS * 0.55); box('props', 'dark', lx, 1.0, w.fix + w.out * (t / 2 + 0.05), 1.1, 2.1, 0.05);
    }
  }

  // --- фундамент ---
  if (s.fundName === 'монолит') {
    const pw = t + 0.12, ph = 0.35, pd = 1.0;
    const gaps = (u0, u1, wops) => { const cuts = []; let c = u0; wops.filter(o => o.y0 === 0).sort((p, q) => p.a - q.a).forEach(o => { if (o.a > c) cuts.push([c, o.a]); c = Math.max(c, o.b); }); if (c < u1) cuts.push([c, u1]); return cuts; };
    ['S', 'N', 'E', 'W'].forEach(wi => { const w = WT[wi]; gaps(-w.u1, w.u1, ops[wi]).forEach(([a, b]) => wb('found', 'concreteD', wi, Math.abs(w.fix) - pw / 2 + 0.06, (ph - pd) / 2, (a + b) / 2, pw, ph + pd, b - a)); });
    fx.forEach(x => [-1, 1].forEach(sd => box('found', 'concrete', x, -0.35, sd * zi, 0.9, 0.7, 0.9)));
    if (nsp > 1 && s.crane === 'none') fx.forEach(x => { for (let k = 1; k < nsp; k++) box('found', 'concrete', x, -0.37, -W / 2 + W * k / nsp, 0.9, 0.7, 0.9); });
  } else {
    const k = Math.max(1, Math.round(s.pilesN)), gap = 0.42;
    fx.forEach(x => [-1, 1].forEach(sd => {
      const z = sd * zi;
      box('found', 'concrete', x, 0.08, z, 0.25 + gap * k, 0.16, 0.5);
      for (let j = 0; j < k; j++) { const px = x + (j - (k - 1) / 2) * gap;
        cyl('found', 'steelL', px, -1.6, z, 0.065, 3.2);
        for (let r = 0; r < 3; r++) cyl('found', 'steelL', px, -2.0 - r * 0.35, z, 0.17, 0.05); }
    }));
    // цокольный отлив по низу стен
    ['S', 'N'].forEach(wi => { const w = WT[wi]; let c = -L / 2; ops[wi].filter(o => o.y0 === 0).concat([{ a: L / 2, b: L / 2 }]).forEach(o => { if (o.a > c + 0.05) wb('found', 'trim', wi, Math.abs(w.fix) + 0.02, 0.13, (c + o.a) / 2, 0.06, 0.26, o.a - c); c = Math.max(c, o.b); }); });
  }

  // --- пол ---
  const fi = t + 0.0, fL = L - 2 * fi, fW = W - 2 * fi, T = (s.slabT || 180) / 1000;
  if (s.floorName === 'монолитная плита') {
    box('floor', 'concrete', 0, -T / 2, 0, fL, T, fW);
  } else if (s.floorName === 'плиты ПАГ') {
    const tx = 6, tz = 3, gp = 0.025;
    for (let x = -fL / 2; x < fL / 2 - 0.01; x += tx) for (let z = -fW / 2; z < fW / 2 - 0.01; z += tz) {
      const sx = Math.min(tx, fL / 2 - x) - gp, sz = Math.min(tz, fW / 2 - z) - gp;
      box('floor', 'concrete', x + sx / 2 + gp / 2, -0.07, z + sz / 2 + gp / 2, sx, 0.14, sz);
    }
  } else {
    box('floor', 'soil', 0, -0.02, 0, fL, 0.04, fW);
  }
  if (s.floorName !== 'грунт' && fL > 4) {   // разметка зон безопасности по периметру
    const iy = 0.004, ln = 0.1, o = t + 0.9;
    [-1, 1].forEach(d => { box('floor', 'lineY', 0, iy, d * (W / 2 - o), fL - 1.8, 0.008, ln); box('floor', 'lineY', d * (L / 2 - o), iy, 0, ln, 0.008, fW - 1.8); });
  }
  if (ext) { box('ext', 'concrete', (ex0 + ex1) / 2, -0.052, W / 2 + eD / 2, eL, 0.12, eD); if (legL) box('ext', 'concrete', (lx0 + lx1) / 2, -0.052, W / 2 + eD + legL / 2, legW, 0.12, legL); for (let k = 1; k < eFl; k++) { const yk = k * eH / eFl; box('ext', 'concrete', (ex0 + ex1) / 2, yk, W / 2 + eD / 2, eL - 0.2, 0.2, eD - 0.2); if (legL) box('ext', 'concrete', (lx0 + lx1) / 2, yk, W / 2 + eD + legL / 2, legW - 0.2, 0.2, legL - 0.2); } }

  // --- пристройка ---
  if (ext) {
    const zf = W / 2 + eD;
    const dc = legL && eL - legW >= 1.6 ? (s.extSide ? (ex0 + lx0) / 2 : (lx1 + ex1) / 2) : (ex0 + ex1) / 2;
    const exOp = [{ a: dc - 0.5, b: dc + 0.5, y0: 0, y1: Math.min(2.1, hl - 0.3) }].concat(legL ? [{ a: lx0 + 0.15, b: lx1 - 0.15, y0: 0, y1: Math.max(1, hl - 0.4) }] : []);
    wall('ext', 'x', zf, 1, ex0, ex1, () => hl, exOp, 1e9);
    if (legL) { const zf2 = zf + legL; wall('ext', 'x', zf2, 1, lx0, lx1, () => hl, [{ a: (lx0 + lx1) / 2 - 0.5, b: (lx0 + lx1) / 2 + 0.5, y0: 0, y1: Math.min(2.1, hl - 0.3) }], 1e9); mkDoor('ext', 'S', (lx0 + lx1) / 2, 1.0, 0, Math.min(2.1, hl - .3), zf2 - t / 2); wall('ext', 'z', lx0, -1, zf, zf2, () => hl, [], legL / 6); wall('ext', 'z', lx1, 1, zf, zf2, () => hl, [], legL / 6); roofStack(() => hl, zf, zf2, 1, 'ext', (lx0 + lx1) / 2, legW + 0.3); }
    const sideTop = u => eH - (u - W / 2) * 0.1;
    wall('ext', 'z', ex0, -1, W / 2, zf, sideTop, [], eD / 6);
    wall('ext', 'z', ex1, 1, W / 2, zf, sideTop, [], eD / 6);
    mkDoor('ext', 'S', dc, 1.0, 0, Math.min(2.1, hl - .3), zf - t / 2);
    roofStack(z => eH + (hl - eH) * (z - W / 2) / eD, W / 2, zf, 1, 'ext', (ex0 + ex1) / 2, eL + 0.3);
  }

  // --- содержимое по назначению ---
  let aisleZ = 0;
  const ix1 = L / 2 - t - 0.6, iw = W / 2 - t - 0.6, ix0 = s.mez ? Math.min(ix1 - 2, -L / 2 + t + 0.25 + Math.max(3, Math.min(s.mezL || 12, L - 2 * t - 0.5)) + (-L / 2 + t + 0.25 + Math.max(3, Math.min(s.mezL || 12, L - 2 * t - 0.5)) + 4.2 < L / 2 - t ? 4.2 : 0.8)) : -L / 2 + t + 0.6;
  const usable = Math.max(1, ix1 - ix0);
  if (s.use === 'Склад' && usable > 12) {
    const rows = Math.max(1, Math.min(5, Math.floor((W - 4) / 5.5))), lv = Math.max(1, Math.min(4, Math.floor((H - 1) / 1.8)));
    if (rows === 1) aisleZ = Math.min(iw - 1, 3); else if (rows % 2) aisleZ = (-iw + 1.2 + (-iw + 1.2 + (2 * iw - 2.4) / (rows - 1))) / 2;
    const x0 = ix0 + 1, x1 = Math.min(ix1 - 6, ix1), bays0 = Math.floor((x1 - x0) / 2.7), bays = Math.max(1, Math.min(40, Math.floor((x1 - x0) / 2.7)));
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
      [[-1.4, -.85], [-1.4, .85], [1.4, -.85], [1.4, .85]].forEach(([dx, dz]) => cyl('props', 'rubber', x + dx, y + .33, z + dz, .33, .25, Math.PI / 2, 0, 0));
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
    cyl('props', 'rubber', tx - .9, .7, tz + .85, .7, .4, Math.PI / 2, 0, 0); cyl('props', 'rubber', tx - .9, .7, tz - .85, .7, .4, Math.PI / 2, 0, 0);
    cyl('props', 'rubber', tx + 1.0, .45, tz + .8, .45, .3, Math.PI / 2, 0, 0); cyl('props', 'rubber', tx + 1.0, .45, tz - .8, .45, .3, Math.PI / 2, 0, 0);
  } else {
    for (let i = 0; i < 4; i++) { box('props', 'pallet', ix0 + 2 + i * 1.5, .08, -iw + 1.2, 1.2, .14, .9); box('props', 'cargo', ix0 + 2 + i * 1.5, .75, -iw + 1.2, 1.0, 1.2, .8); }
  }
  // пожарный щит на колонне
  { const x = fx[Math.min(1, fx.length - 1)] + 0.0, z = zi - 0.17; box('props', 'white', x, 1.5, z - 0.02, 0.5, 0.9, 0.03); box('props', 'red', x, 1.5, z - 0.05, 0.4, 0.8, 0.02); cyl('props', 'red', x - 0.08, 1.35, z - 0.09, 0.07, 0.42); box('props', 'dark', x + 0.1, 1.45, z - 0.07, 0.12, 0.22, 0.05); }

  // --- кран-балка / мостовой кран ---
  let craneObj = null;
  if ((s.crane === 'beam' || s.crane === 'bridge') && s.mez && ix0 + 0.3 > L / 2 - t - 2.5) notes.push('Кран не показан: антресоль занимает почти всю длину здания.');
  else if (s.crane === 'beam' || s.crane === 'bridge') {
    craneObj = buildCrane(s, { L, W, t, prof, fx, xmin: s.mez ? ix0 : null }, st);
    if (st.cs.cfz == null || st.cs.cfx == null) { st.cs.cfx = 0.18; st.cs.cfz = aisleZ ? clamp(aisleZ / Math.max(0.5, craneObj.userData.api.zmax), -0.9, 0.9) : 0; }
    if (!craneObj.userData.api.canLoad) st.cs.load = false;
    craneObj.userData.api.update(st.cs); extras.add(craneObj);
  }

  // человек в каске и жилете для масштаба 1,8 м (стоит у ворот)
  { const px0 = L / 2 + 3.4, pz0 = Math.min(W / 2 - 1, 3);
    cyl('sample', 'cloth', px0, .43, pz0 - .09, .075, .86); cyl('sample', 'cloth', px0, .43, pz0 + .09, .075, .86);
    cyl('sample', 'vest', px0, 1.2, pz0, .2, .62, 0, 0, 0, .17); cyl('sample', 'cloth', px0, 1.2, pz0 - .27, .06, .56, 0, 0, 0.12); cyl('sample', 'cloth', px0, 1.2, pz0 + .27, .06, .56, 0, 0, -0.12);
    add('sample', 'skin', place(new SphereGeometry(.115, 12, 10), px0, 1.64, pz0)); add('sample', 'yellow', place(new SphereGeometry(.13, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), px0, 1.68, pz0)); }

  // образцы панелей: стена и кровля (слои: металл, утеплитель, металл)
  const sx = L / 2 + 1.5, sz = W / 2 + 2.2 + (ext ? eD + legL : 0);
  const sample = (cx, cz, thk) => {
    const w = 1.1, h = 1.1; let off = 0, i = 0;
    [['metal', .02], ...coreKeys.map(k => [k, (thk - .04) / coreKeys.length]), ['inner', .02]].forEach(([mat, th]) => {
      const c = off + th / 2 - thk / 2, hh = h - i * 0.26; off += th; i++;
      add('sample', mat, place(new BoxGeometry(w, hh, th), cx, hh / 2, cz + c, 0, 0, 0));
    });
  };
  sample(sx + 2.5, sz, t); sample(sx + 4.0, sz, rt);

  // ---- сборка ----
  const group = new Group(), cats = {}; group.add(extG);
  Object.keys(buckets).forEach(k => {
    const [cat, mat] = k.split('|'); let list = buckets[k];
    if (list.some(g => g.index) && list.some(g => !g.index)) list = list.map(g => g.index ? g.toNonIndexed() : g);
    const geo = mergeGeometries(list);
    buckets[k].forEach(g => g.dispose());
    const m = matFor(mat, s), ti = texInfo(cat, mat), swapUV = st.panelH && (cat === 'walls' || cat === 'ext') && (mat === 'metal' || mat === 'inner');
    if (ti) { worldUV(geo, ti.sx, ti.sy, ti.mode, st.panelH && (cat === 'walls' || cat === 'ext') && (mat === 'metal' || mat === 'inner')); m.map = texture(ti.t); if (ti.bump && !LOW) { m.bumpMap = texture(ti.t); m.bumpScale = ti.bump; } }
    const mesh = new Mesh(geo, m); mesh.castShadow = mat !== 'glass' && mat !== 'lamp'; mesh.receiveShadow = mat !== 'lamp'; mesh.userData.cat = cat; mesh.userData.mat = mat;
    growMesh(mesh, U, ti && cat !== 'ext' && cat !== 'sample' ? new Vector4(ti.sx, ti.sy, ti.mode === 'roof' ? 1 : 0, swapUV ? 1 : 0) : null);
    (cats[cat] || (cats[cat] = [])).push(mesh); (cat === 'ext' ? extG : group).add(mesh);
  });
  // вывеска «РСК ГРУПП» на длинных стенах: свой рисунок, без внешних файлов
  { const sw = Math.min(6, Math.max(2.4, L * 0.22)), sh = sw * 0.17, cvs = document.createElement('canvas'); cvs.width = 1024; cvs.height = Math.round(1024 * 0.17);
    const g2 = cvs.getContext('2d'); g2.fillStyle = '#211F24'; g2.fillRect(0, 0, cvs.width, cvs.height); g2.fillStyle = '#A0742C'; g2.fillRect(0, cvs.height - 10, cvs.width, 10); g2.fillStyle = '#F6F3EE'; g2.font = '700 ' + Math.round(cvs.height * 0.5) + 'px Montserrat, Arial, sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('РСК ГРУПП', cvs.width / 2, cvs.height * 0.47);
    const tx = SIGN.tex || (SIGN.tex = new CanvasTexture(cvs)); tx.colorSpace = SRGBColorSpace; tx.anisotropy = 4;
    ['S', 'N'].forEach(wi => { const top = Math.max(0, ...items.filter(i => i.wall === wi).map(i => (i.y0 || 0) + i.h)), y = H - 0.35 - sh / 2;
      if (H - top < sh + 0.6) return;
      { const x0 = -L / 2 + 1.2, x1 = x0 + sw, ya = y - sh / 2 - 0.15, yb2 = y + sh / 2 + 0.15;
        if (ops[wi].some(o => o.b > x0 && o.a < x1 && (o.y1 == null ? 99 : o.y1) > ya && (o.y0 || 0) < yb2)) return;
        if (wi === 'S' && ext && ex1 > x0 && ex0 < x1) return; } const w = WT[wi], pl = new Mesh(new PlaneGeometry(sw, sh), new MeshStandardMaterial({ map: tx, roughness: 0.55, metalness: 0.1 }));
      pl.position.set(-L / 2 + sw / 2 + 1.2, y, w.out * (W / 2 + 0.045)); if (wi === 'N') pl.rotation.y = Math.PI; pl.updateMatrix(); pl.geometry.applyMatrix4(pl.matrix); pl.position.set(0, 0, 0); pl.rotation.set(0, 0, 0); setG(pl.geometry, (x, yy, z, r) => { r[0] = -L / 2; r[1] = 1; r[2] = w.fix; r[3] = dR(w.fix); }); growMesh(pl, U); pl.userData.cat = 'walls'; pl.castShadow = false; extras.add(pl); }); }
  group.add(extras);
  const outItems = items.map(it => ({ id: it.id, kind: it.kind, wall: it.wall, c: it.c, w: it.w, h: it.h, y0: it.y0 || 0 }));
  return { U, cats, inst, spare, itGroups, extG: ext ? extG : null, exA, eH, legL, rise, notes, prof, zi, group, leaves, crane: craneObj, aisleZ, items: outItems, probe, WT, t, ext, ex0, ex1, eD, fx, ops, L, W, H,
    foot: { x0: -L / 2 - 1, x1: L / 2 + 5.6, z0: -W / 2 - 1, z1: W / 2 + 1 + (ext ? eD + legL : 0) } };
}
const WALLS_ORDER = ['S', 'N', 'E', 'W'];
