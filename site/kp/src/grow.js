// Плавный рост модели: здание удлиняется по-настоящему, проёмы не искажаются, каждая деталь движется по-своему.
// Готовая модель строится сразу в новых размерах, а «показанные» размеры догоняют её: смещения считает видеокарта.
// Новая команда посреди движения продолжает его с того места, где здание находится сейчас.
import { Vector3, Vector4, MeshDepthMaterial, BufferAttribute, Color, Object3D, DataTexture, RGBAFormat, FloatType } from 'three';

export const MAXO = 64;                 // столько проёмов двигаются отдельно (остальные — вместе со стеной)
export const RISE_N = 96;               // отсчётов профиля кровли по ширине
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- шейдер ----------
// aG: x, z — точка привязки (сдвигается пропорционально размеру), y — доля смещения по высоте, w — разница профиля кровли
// aO: номер проёма
const HEAD = `
attribute vec4 aG; attribute float aO;
uniform vec3 gS; uniform float gM; uniform highp sampler2D gA;
vec3 growPos(vec3 p){
  int i = int(aO + 0.5);
  if (i > 0) { vec4 a = texelFetch(gA, ivec2(i, 0), 0); float b = texelFetch(gA, ivec2(i, 1), 0).x; bool az = b > 500.0; float cy = az ? b - 1000.0 : b;
    p.y = cy + (p.y - cy) * a.w + a.y;
    if (az) p.z = aG.z + (p.z - aG.z) * a.z + a.x; else p.x = aG.x + (p.x - aG.x) * a.z + a.x; }
  return p + vec3(aG.x * gS.x, aG.y * gS.y + aG.w * gM, aG.z * gS.z);
}
`;
const UV = `
#if defined( GROW_UV ) && defined( USE_MAP )
  { vec3 gp = growPos(position), an = abs(normal); vec2 gu; bool flat1 = gT.z > 0.5 || (an.y >= an.x && an.y >= an.z);
    if (flat1) gu = vec2(gp.x / gT.x, gp.z / gT.y); else if (an.x >= an.z) gu = vec2(gp.z / gT.x, gp.y / gT.y); else gu = vec2(gp.x / gT.x, gp.y / gT.y);
    if (gT.w > 0.5 && !flat1) gu = gu.yx;
    vMapUv = gu;
    #ifdef USE_BUMPMAP
      vBumpMapUv = gu;
    #endif
  }
#endif
`;
const patchShader = (U, tile) => sh => {
  sh.uniforms.gS = U.gS; sh.uniforms.gM = U.gM; sh.uniforms.gA = U.gA; sh.uniforms.gT = { value: tile || new Vector4(1, 1, 0, 0) };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 gT;' + HEAD)
    .replace('#include <uv_vertex>', '#include <uv_vertex>' + UV)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = growPos(position);');
};
const key = () => 'grow1';
export function makeUniforms() {
  // проёмы — в маленькой текстуре: строка 0 — сдвиг и раскрытие, строка 1 — центр по высоте и ось стены
  const D = new Float32Array(MAXO * 8), T = new DataTexture(D, MAXO, 2, RGBAFormat, FloatType); for (let i = 0; i < MAXO; i++) D[i * 4 + 2] = D[i * 4 + 3] = 1; T.needsUpdate = true;
  const U = { gS: { value: new Vector3() }, gM: { value: 0 }, gA: { value: T }, set(i, a, b, c, d) { D[i * 4] = a; D[i * 4 + 1] = b; D[i * 4 + 2] = c; D[i * 4 + 3] = d; T.needsUpdate = true; }, axis(i, v) { D[(MAXO + i) * 4] = v; T.needsUpdate = true; }, row: i => Array.from(D.slice(i * 4, i * 4 + 4)), dispose() { T.dispose(); U.depth.dispose(); } };
  U.depth = new MeshDepthMaterial(); U.depth.onBeforeCompile = patchShader(U); U.depth.customProgramCacheKey = key;
  return U;
}
export function growMesh(mesh, U, tile) {   // включить рост для сетки (геометрия уже с aG и aO)
  const m = mesh.material; if (tile) m.defines = Object.assign({}, m.defines, { GROW_UV: '' });
  m.onBeforeCompile = patchShader(U, tile); m.customProgramCacheKey = key; mesh.customDepthMaterial = U.depth; mesh.frustumCulled = false; return mesh;
}
export function setG(geo, fn) {   // fn(x, y, z, out) заполняет [px, wy, pz, dr, проём]
  const p = geo.attributes.position, n = p.count, a = new Float32Array(n * 4), o = new Float32Array(n), r = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) { r[0] = r[1] = r[2] = r[3] = r[4] = 0; fn(p.getX(i), p.getY(i), p.getZ(i), r); a[4 * i] = r[0]; a[4 * i + 1] = r[1]; a[4 * i + 2] = r[2]; a[4 * i + 3] = r[3]; o[i] = r[4]; }
  geo.setAttribute('aG', new BufferAttribute(a, 4)); geo.setAttribute('aO', new BufferAttribute(o, 1)); return geo;
}

// ---------- кривые ----------
const outCubic = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const inOut = x => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
// пружина без колебаний: скорость не рвётся при смене цели
function spring(o, target, dt, w) { const d = o.x - target, e = Math.exp(-w * dt), t = (o.v + w * d) * dt; o.x = target + (d + t) * e; o.v = (o.v - w * t) * e; }
const still = (o, target, eps) => Math.abs(o.x - target) < eps && Math.abs(o.v) < eps * 4;

const DUR = { gates: 0.75, doors: 0.6, windows: 0.5, crane: 1.5, found: 1.1, floor: 1.0, ext: 0.95, props: 0.6, lights: 0.6, roof: 1.5, frame: 0.62 };
const _o = new Object3D(), _c = new Color();

export function makeMotion() {
  const S = { L: { x: 0, v: 0 }, W: { x: 0, v: 0 }, H: { x: 0, v: 0 }, m: { x: 0, v: 0 } };   // показанные размеры
  let model = null, tgt = null, ops = [], frames = [], gone = [], tr = {}, col = [], hold = 0, active = false, riseTo = null, riseFrom = null, extS = null, onDone = null;
  const sample = (f, zn) => { const q = clamp(zn + 0.5, 0, 1) * RISE_N, i = Math.min(RISE_N - 1, Math.floor(q)); return f[i] + (f[i + 1] - f[i]) * (q - i); };

  // показанный профиль кровли в этот момент: с него начнётся следующий переход
  function riseNow() { if (!riseTo) return null; const a = new Float32Array(RISE_N + 1); for (let i = 0; i <= RISE_N; i++) a[i] = riseTo[i] + (riseFrom ? (riseFrom[i] - riseTo[i]) * S.m.x : 0); return a; }

  // раскладка проёмов новой модели известна: сопоставляем её с тем, что сейчас на экране
  let pend = null;
  function plan(q) {
    const list = [], old = ops.filter(o => o.p > 0.03), fresh = !tgt || !pend; let n = 0;
    ['S', 'N', 'E', 'W'].forEach(wi => q.ops[wi].forEach(o => { if (o.kind === 'pass') return; if (n >= MAXO - 1) return; o.gi = ++n;
      const u = (o.a + o.b) / 2; list.push({ gi: o.gi, id: o.it ? o.it.id : 0, kind: o.kind, wall: wi, u, y: (o.y0 + o.y1) / 2, w: o.b - o.a, h: o.y1 - o.y0, gnd: o.y0 === 0, p: 1, delay: 0, du: 0, dy: 0, ku: 1, ky: 1, gp: 1, type: o.kind === 'gate' ? q.gateType : '' }); }));
    const ghosts = []; if (fresh || pend.snap) { pend = { list }; return ghosts; }
    const s1 = w => (w === 'S' || w === 'N') ? S.L.x / q.L : S.W.x / q.W, used = new Set();
    const link = (o, e) => { used.add(e); const s = s1(o.wall); o.du = e.ud - o.u * s; o.dy = o.gnd ? 0 : e.yd - o.y; o.ku = e.wd / o.w; o.ky = e.hd / o.h; o.p = e.p; };
    list.filter(o => o.id).forEach(o => { const e = old.find(e => e.id === o.id && e.wall === o.wall && !used.has(e)); if (e) { link(o, e); o.gp = e.type === o.type ? (e.gp == null ? 1 : e.gp) : 0; } else o.p = 0; });
    ['S', 'N', 'E', 'W'].forEach(wi => {   // окна: ближайшие друг к другу, порядок вдоль стены сохраняется
      const s = s1(wi), a = list.filter(o => !o.id && o.wall === wi), b = old.filter(e => !e.id && !e.ghost && e.wall === wi && !used.has(e)).sort((x, y) => x.ud - y.ud);
      let i0 = 0; const short = a.length <= b.length, P = short ? a : b, Q = short ? b : a, pos = o => o.ud != null ? o.ud : o.u * s; if (!short) a.forEach(o => { o.p = 0; });
      P.forEach((x, k) => { let bi = i0; for (let j = i0; j <= Q.length - (P.length - k); j++) if (Math.abs(pos(Q[j]) - pos(x)) < Math.abs(pos(Q[bi]) - pos(x))) bi = j; i0 = bi + 1; short ? link(x, Q[bi]) : link(Q[bi], x); });
    });
    // исчезающие проёмы закрываются в новой стене, если там ничего не построено
    old.filter(e => !used.has(e)).forEach(e => { if (n >= MAXO - 1) return; const s = s1(e.wall), u = e.ud / s, lim = ((e.wall === 'S' || e.wall === 'N') ? q.L : q.W) / 2 - 0.4, a = u - e.wd / 2, b = u + e.wd / 2;
      if (a < -lim || b > lim || e.yd + e.hd / 2 > q.H - 0.15) return;
      if (q.ops[e.wall].some(o => b > o.a - 0.1 && a < o.b + 0.1) || ghosts.some(g => g.wall === e.wall && b > g.a - 0.1 && a < g.b + 0.1)) return;
      if (e.wall === 'S' && q.ext && b > q.ex0 - 0.2 && a < q.ex1 + 0.2) return;
      const g = { gi: ++n, id: 0, ghost: true, kind: e.kind, wall: e.wall, u, y: e.yd, w: e.wd, h: e.hd, gnd: e.gnd, p: e.p, delay: 0, du: 0, dy: 0, ku: 1, ky: 1, type: e.type, group: e.group };
      list.push(g); ghosts.push({ gi: g.gi, wall: e.wall, kind: e.kind, a, b, y0: e.gnd ? 0 : e.yd - e.hd / 2, y1: e.gnd ? e.hd : e.yd + e.hd / 2, ghost: true }); });
    let k = 0; list.filter(o => o.p === 0 && !o.ghost).sort((a, b) => a.u - b.u).forEach(o => { o.delay = Math.min(0.6, 0.07 * k++) + (q.L > S.L.x + 0.5 ? 0.25 : 0); });
    pend = { list }; return ghosts;
  }

  // перед сборкой модели
  function before(s, snap) { pend = { snap: snap || !tgt }; const f = pend.snap ? null : riseNow(); return { rise: f ? (zn => sample(f, zn)) : null, f }; }

  // после сборки: m — новая модель, ch — изменившиеся части
  function after(m, s, bf, ch, cols) {
    const snap = bf.f === null, was = model, list = pend.list; model = m; tgt = { L: s.L, W: s.W, H: s.H };
    riseTo = new Float32Array(RISE_N + 1); for (let i = 0; i <= RISE_N; i++) riseTo[i] = m.rise((i / RISE_N - 0.5) * s.W);
    riseFrom = bf.f; ops = list; const U = m.U, byIt = m.itGroups;
    ops.forEach(o => { if (!o.ghost) o.group = o.id ? byIt[o.id] : null; const az = o.wall === 'E' || o.wall === 'W'; U.axis(o.gi, (o.gnd ? 0 : o.y) + (az ? 1000 : 0)); });
    ops.forEach(o => { if (o.ghost && o.group) m.group.add(o.group); });   // уходящие ворота дорисовывают движение в новой модели
    if (snap) { S.L.x = s.L; S.W.x = s.W; S.H.x = s.H; S.L.v = S.W.v = S.H.v = S.m.x = S.m.v = 0; frames = m.fx.map(x => ({ x, t: x, p: 1, d: 0 })); gone = []; tr = {}; col = []; extS = null; active = false; settle(); return; }
    S.m.x = 1; S.m.v = 0;
    // рамы: прежние подвигаются, новые поднимаются одна за другой, лишние ложатся
    const sL = S.L.x / s.L, old = frames.filter(f => !f.out), nn = m.fx.length, no = old.length, all = ch.includes('frames'); let nf = [];
    if (all) nf = m.fx.map((x, i) => ({ x, t: x, p: 0, d: 0.12 + 0.55 * i / Math.max(1, nn) }));
    else if (nn >= no) { const lead = Math.floor((nn - no) / 2);
      nf = m.fx.map((x, i) => { const j = i - lead; if (j >= 0 && j < no) return { x: old[j].x, t: x, p: old[j].p, d: old[j].d }; const far = j < 0 ? -j - 1 : j - no; return { x, t: x, p: 0, d: Math.min(0.7, 0.13 * far) }; }); }
    else { const lead = Math.floor((no - nn) / 2); nf = m.fx.map((x, i) => ({ x: old[i + lead].x, t: x, p: old[i + lead].p, d: 0 })); old.forEach((f, j) => { if (j < lead || j >= lead + nn) gone.push({ x: f.x, t: f.x, p: f.p, d: 0.15 + 0.05 * (j < lead ? j : no - 1 - j), out: true }); }); }
    gone = frames.filter(f => f.out).concat(gone.filter(f => !frames.includes(f))).slice(0, m.spare); frames = nf.concat(gone);
    const rest = Math.abs(S.L.v) < 0.2; hold = rest && s.L > S.L.x + 0.5 && nn > no && !all ? 0.24 : 0;
    // остальные части: свой способ для каждой
    const keep = {}; Object.keys(tr).forEach(k => { if (tr[k].t < 1) keep[k] = tr[k]; }); tr = keep;
    const go = (k, d) => { tr[k] = { t: 0, d: d || 0, D: DUR[k] }; };
    if (ch.includes('crane') && m.crane) go('crane', 0.1); if (ch.includes('found')) go('found', 0.15); if (ch.includes('floor')) go('floor', ch.includes('found') ? 0.7 : 0.2);
    if (ch.includes('extNew') && m.ext) go('ext', 0.05); if (ch.includes('props')) go('props', 0.05); if (ch.includes('lights')) go('lights', 0.2); if (all) go('roof', 0);
    const e1 = m.ext ? { l: m.ex1 - m.ex0, d: m.eD, h: m.eH } : null, e0 = extS && was && was.ext ? extS.cur : null;
    extS = e1 ? { t: e1, cur: ch.includes('ext') && !ch.includes('extNew') && e0 ? Object.assign({}, e0) : Object.assign({}, e1) } : null;
    // цвет панелей перетекает, а не переключается
    col = []; if (cols) m.group.traverse(q => { const k = q.userData.mat; if (q.isMesh && cols[k] && !cols[k].equals(q.material.color)) { col.push([q.material, cols[k].clone(), q.material.color.clone()]); } }); if (col.length) tr.color = { t: 0, d: 0, D: 0.55 };
    active = true; cull(false); apply();
  }
  const colors = () => { const o = {}; if (model) model.group.traverse(q => { const k = q.userData.mat; if (q.isMesh && (k === 'metal' || k === 'roof' || k === 'trim') && !o[k]) o[k] = q.material.color.clone(); }); return o; };

  function step(dt) {
    if (!active) return false; dt = Math.min(dt, 0.05); let run = false;
    if (hold > 0) { hold -= dt; run = true; } else { spring(S.L, tgt.L, dt, 6.2); }
    spring(S.W, tgt.W, dt, 6.2); spring(S.H, tgt.H, dt, 6.2); spring(S.m, 0, dt, 6.2);
    ['L', 'W', 'H'].forEach(k => { if (still(S[k], tgt[k], 0.004)) { S[k].x = tgt[k]; S[k].v = 0; } else run = true; }); if (still(S.m, 0, 0.0015)) { S.m.x = S.m.v = 0; } else run = true;
    const q = Math.exp(-6.5 * dt);
    ops.forEach(o => {
      if (o.delay > 0) { o.delay -= dt; run = true; } else { const D = DUR[o.kind === 'gate' ? 'gates' : o.kind === 'door' ? 'doors' : 'windows'];
        if (o.raw == null) o.raw = o.p >= 1 ? 1 : 1 - Math.cbrt(1 - o.p);
        const to = o.ghost ? 0 : 1; if (o.raw !== to) { run = true; o.raw = clamp(o.raw + (to ? dt / D : -dt / (D * 0.55)), 0, 1); o.p = outCubic(o.raw); } }
      if (o.gp < 1) { run = true; o.gp = Math.min(1, o.gp + dt / DUR.gates); }
      if (o.du || o.dy || o.ku !== 1 || o.ky !== 1) { run = true; o.du *= q; o.dy *= q; o.ku = 1 + (o.ku - 1) * q; o.ky = 1 + (o.ky - 1) * q; if (Math.abs(o.du) + Math.abs(o.dy) + Math.abs(o.ku - 1) + Math.abs(o.ky - 1) < 0.002) { o.du = o.dy = 0; o.ku = o.ky = 1; } }
    });
    frames.forEach(f => { if (f.d > 0) { f.d -= dt; run = true; } else { const to = f.out ? 0 : 1; if (f.p !== to) { run = true; f.p = clamp(f.p + (to ? dt : -dt) / DUR.frame, 0, 1); } } if (f.x !== f.t) { run = true; f.x = f.t + (f.x - f.t) * q; if (Math.abs(f.x - f.t) < 0.003) f.x = f.t; } });
    Object.keys(tr).forEach(k => { const a = tr[k]; if (a.d > 0) { a.d -= dt; run = true; } else if (a.t < 1) { a.t = Math.min(1, a.t + dt / a.D); run = true; } });
    if (extS) ['l', 'd', 'h'].forEach(k => { const c = extS.cur, t = extS.t; if (c[k] !== t[k]) { run = true; c[k] = t[k] + (c[k] - t[k]) * q; if (Math.abs(c[k] - t[k]) < 0.003) c[k] = t[k]; } });
    if (!run) { active = false; settle(); if (onDone) onDone(); return true; }
    apply(); return true;
  }

  // в движении отсечение по краям экрана выключено: показанный размер отличается от расчётного
  function cull(on) { model.group.traverse(q => { if (q.customDepthMaterial) q.frustumCulled = on; }); }
  function settle() { cull(true); ops = ops.filter(o => { if (o.ghost) { o.p = 0; if (o.group) o.group.visible = false; model.U.set(o.gi, 0, 0, o.gnd ? 1 : 0, 0); return false; } return true; }); frames = frames.filter(f => !f.out); gone = []; tr = {}; S.m.x = 0; apply(); }

  function apply() {
    const m = model, s = tgt, U = m.U, sx = S.L.x / s.L, sz = S.W.x / s.W, sy = S.H.x / s.H;
    U.gS.value.set(sx - 1, S.H.x - s.H, sz - 1); U.gM.value = S.m.x;
    ops.forEach(o => {
      const az = o.wall === 'E' || o.wall === 'W', k = az ? sz : sx, sd = m.WT[o.wall].fix, pf = sd * ((az ? sx : sz) - 1);
      o.ud = o.u * k + o.du; o.yd = o.gnd ? o.h * o.ky / 2 : o.y + o.dy; o.wd = o.w * o.ku; o.hd = o.h * o.ky;
      U.set(o.gi, o.du, o.dy, o.gnd ? o.ku : o.ku * o.p, Math.max(1e-4, o.ky * o.p));
      const g = o.group; if (!g) return; g.scale.set(1, o.ky, o.ku); const vp = o.p * outCubic(o.gp == null ? 1 : o.gp); const along = o.ud - (g.userData.u0 != null ? g.userData.u0 : o.u) * o.ku, y = -o.hd * (1 - vp) - 0.55 * Math.pow(1 - vp, 4), per = sd - (g.userData.fix != null ? g.userData.fix : sd);
      g.position.set(az ? pf + per : along, y, az ? along : pf + per);
    });
    frames.forEach((f, i) => { const e = inOut(f.p), dir = f.x < -0.01 ? 1 : -1; _o.position.set(f.x, f.p <= 0 ? -60 : Math.min(0, (f.p - 0.18) * 3), 0); _o.rotation.set(0, 0, dir * (1 - e) * Math.PI * 0.49); _o.updateMatrix(); m.inst.setMatrixAt(i, _o.matrix); });
    m.inst.count = frames.length; m.inst.instanceMatrix.needsUpdate = true;
    const T = k => tr[k] ? tr[k].t : 1, C = m.cats, each = (c, f) => (C[c] || []).forEach(f);
    { const e = outCubic(T('found')); each('found', q => { q.position.y = -3.6 * (1 - e); }); }                                  // фундамент растёт из земли
    { const e = inOut(T('floor')); each('floor', q => { q.scale.x = Math.max(0.001, e); q.position.x = -s.L / 2 * sx * (1 - e); }); }   // пол заливается от торца
    { const e = outCubic(T('props')); each('props', q => { q.scale.y = Math.max(0.001, e); }); }                                   // оборудование поднимается от пола
    { const e = outCubic(T('lights')); each('lights', q => { q.position.y = 1.1 * (1 - e); }); }                                   // светильники опускаются от кровли
    { const t = T('roof'), up = tr.roof ? (t < 0.2 ? outCubic(t / 0.2) : t < 0.55 ? 1 : 1 - inOut((t - 0.55) / 0.45)) : 0; each('roof', q => { q.position.y = up * s.H * 0.9; }); }   // кровлю снимают краном и ставят обратно
    if (m.extG) { const c = extS ? extS.cur : null, k = c ? [c.l / extS.t.l, c.h / extS.t.h, c.d / extS.t.d] : [1, 1, 1], ax = m.exA, hw = s.W / 2, e = outCubic(T('ext'));
      m.extG.scale.set(k[0], k[1], k[2]); m.extG.position.set(ax * sx - ax * k[0], 0, hw * sz - hw * k[2] - (1 - e) * (m.eD + m.legL + 0.2)); }   // пристройка выезжает из стены
    if (m.crane) { m.crane.scale.set(sx, sy, sz); const t = T('crane'), a = m.crane.userData; if (a.rails) { const e = outCubic(t / 0.35), k = Math.max(0.001, e); a.rails.scale.x = k; a.rails.position.x = a.api.xa * (1 - k); a.api.roll(inOut((t - 0.2) / 0.8), t); } }   // кран выкатывается по балкам
    if (tr.color) { const e = outCubic(tr.color.t); col.forEach(([q, a, b]) => q.color.copy(_c.copy(a).lerp(b, e))); } else if (col.length) { col.forEach(([q, , b]) => q.color.copy(b)); col = []; }
  }
  return { S, plan, before, after, step, colors, onDone(f) { onDone = f; }, get active() { return active; }, shown: () => tgt ? { L: S.L.x, W: S.W.x, H: S.H.x } : null };
}
