// Небо, двор, дорога, забор, деревья и холмы вокруг ангара (всё рисуется кодом).
import {
  Group, Mesh, CanvasTexture, SRGBColorSpace, EquirectangularReflectionMapping, PMREMGenerator,
  BoxGeometry, CylinderGeometry, ConeGeometry, IcosahedronGeometry, PlaneGeometry, RingGeometry, Shape, Path, ShapeGeometry,
  MeshStandardMaterial, MeshBasicMaterial, BufferAttribute, Matrix4, Quaternion, Euler, Vector3
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { texture, matFor, isLow } from './tex.js';
import { setG, growMesh, makeUniforms } from './grow.js';

export const HORIZON = 0xdde6ea;
const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

// небо: рисованная панорама + отражения для металла (PMREM)
export function makeSky(renderer, sunDir) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#5f8fc2'); gr.addColorStop(0.2, '#79a4d0'); gr.addColorStop(0.38, '#a7c6e2'); gr.addColorStop(0.47, '#d5e5f0'); gr.addColorStop(0.5, '#dde6ea');
  gr.addColorStop(0.53, '#d8dfdc'); gr.addColorStop(1, '#bcc7b3');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rng(9);
  for (let i = 0; i < 70; i++) {   // мягкие облака
    const x = r() * W, y = H * (0.2 + r() * 0.26), rx = 40 + r() * 110, ry = 6 + r() * 16, a = 0.18 + r() * 0.3;
    for (let k = 0; k < 5; k++) { const bx = x + (r() - 0.5) * rx, cy = y + (r() - 0.5) * ry; for (const dx of [-W, 0, W]) { const cx = bx + dx, gg = g.createRadialGradient(cx, cy, 0, cx, cy, rx * 0.55); gg.addColorStop(0, 'rgba(255,255,255,' + a + ')'); gg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gg; g.save(); g.translate(cx, cy); g.scale(1, ry / (rx * 0.55)); g.translate(-cx, -cy); g.fillRect(cx - rx, cy - rx, rx * 2, rx * 2); g.restore(); } }
  }
  const u = (Math.atan2(sunDir.z, sunDir.x) / (2 * Math.PI) + 0.5) * W, v = (0.5 - Math.asin(sunDir.y) / Math.PI) * H;
  const sg = g.createRadialGradient(u, v, 0, u, v, 120); sg.addColorStop(0, 'rgba(255,248,225,.95)'); sg.addColorStop(0.15, 'rgba(255,240,200,.45)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = sg; g.fillRect(u - 120, v - 120, 240, 240);
  const tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.mapping = EquirectangularReflectionMapping;
  const pm = new PMREMGenerator(renderer); const env = pm.fromEquirectangular(tex).texture; pm.dispose();
  return { background: tex, env };
}

const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _p = new Vector3(), _s = new Vector3(1, 1, 1);
const put = (g, x, y, z, rx, ry, rz) => { _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s); g.applyMatrix4(_m); return g; };
const paint = (g, col) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[3 * i] = col[0]; a[3 * i + 1] = col[1]; a[3 * i + 2] = col[2]; } g.setAttribute('color', new BufferAttribute(a, 3)); return g; };
const hexc = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const vary = (c, r, k) => c.map(v => Math.max(0, Math.min(1, v * (1 - k + r() * 2 * k))));
const strip = (g) => { g.deleteAttribute('uv'); return g; };

function plane(w, h, mat, tile, y, cx, cz) {
  const g = new PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * h / tile);
  const m = new Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.receiveShadow = true; return m;
}
function polyMat(m, f) { m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; return m; }

// всё, что за контуром здания, при изменении размеров отъезжает вместе с ближайшей стеной
export function anchorWorld(g, s) {
  const U = makeUniforms(), hx = s.L / 2, hz = s.W / 2, c = (v, h) => Math.min(h, Math.max(-h, v));
  g.updateMatrixWorld(true);
  g.traverse(o => { if (!o.isMesh) return; o.geometry.applyMatrix4(o.matrixWorld); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); setG(o.geometry, (x, y, z, r) => { r[0] = c(x, hx); r[2] = c(z, hz); }); growMesh(o, U); });
  return U;
}

// двор: асфальт перед воротами, дорога с разметкой, щебень вокруг здания
export function yard(s, fp) {
  const g = new Group(), L = s.L, W = s.W;
  const asph = polyMat(new MeshStandardMaterial({ color: 0x55565a, roughness: 1, map: texture('asphalt') }), -2);
  const gravM = polyMat(new MeshStandardMaterial({ color: 0xb9b4a8, roughness: 1, map: texture('gravel') }), -1);
  const lineM = polyMat(new MeshStandardMaterial({ color: 0xf2f2ee, roughness: .85 }), -4);
  const zy = Math.max(W / 2 + 4, 9), yl = 24;
  g.add(plane(yl, zy * 2, asph, 6, 0.004, L / 2 + yl / 2, 0));
  g.add(plane(420, 8, asph, 6, 0.004, L / 2 + yl + 210 - 0.5, 0));
  [-3.7, 3.7].forEach(z => g.add(plane(420, 0.14, lineM, 6, 0.007, L / 2 + yl + 210 - 0.5, z)));
  const dash = [], ys = [];
  for (let x = L / 2 + yl + 2; x < L / 2 + yl + 260; x += 6) dash.push(put(new BoxGeometry(3, 0.005, 0.14), x, 0.008, 0));
  g.add(Object.assign(new Mesh(mergeGeometries(dash), lineM), { receiveShadow: true }));
  // разметка стоянки перед воротами
  const mk = [];
  for (let z = -zy + 1.2; z <= zy - 1.2; z += 3.2) mk.push(put(new BoxGeometry(5, 0.005, 0.1), L / 2 + 14, 0.008, z));
  g.add(Object.assign(new Mesh(mergeGeometries(mk), lineM), { receiveShadow: true }));
  // щебень вокруг: кольцо с отверстием по контуру здания (с пристройкой)
  const R = 3.2, hx0 = -L / 2, hx1 = L / 2, hz0 = -W / 2, hz1 = W / 2, ed = fp.ext ? fp.eD : 0;
  const o = new Shape(), mv = (sh, k, x, z) => sh[k](x, -z);   // у формы y = -z: после поворота «вверх» смотрит нормаль
  mv(o, 'moveTo', hx0 - R, hz0 - R); mv(o, 'lineTo', hx1, hz0 - R); mv(o, 'lineTo', hx1, hz1 + R + ed); mv(o, 'lineTo', hx0 - R, hz1 + R + ed); o.closePath();
  const h = new Path();
  mv(h, 'moveTo', hx0, hz0); mv(h, 'lineTo', hx1, hz0); mv(h, 'lineTo', hx1, hz1);
  if (fp.ext) { mv(h, 'lineTo', fp.ex1, hz1); mv(h, 'lineTo', fp.ex1, hz1 + ed); mv(h, 'lineTo', fp.ex0, hz1 + ed); mv(h, 'lineTo', fp.ex0, hz1); }
  mv(h, 'lineTo', hx0, hz1); h.closePath(); o.holes.push(h);
  const sg = new ShapeGeometry(o), uv = sg.attributes.uv, pos = sg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 3, pos.getY(i) / 3);
  const gm = new Mesh(sg, gravM); gm.rotation.x = -Math.PI / 2; gm.position.y = 0.004; gm.receiveShadow = true; g.add(gm);
  return g;
}

// забор из сетки со стойками (просвечивает), фонари, вывеска-стойка
export function fence(s, fp) {
  const g = new Group(), L = s.L, W = s.W;
  const x0 = -L / 2 - 12, x1 = L / 2 + 27, z0 = -(W / 2 + 11), z1 = W / 2 + 11 + (fp.ext ? fp.eD : 0);
  const posts = [], rails = [];
  const seg = (ax, az, bx, bz, skip) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 3)), dx = (bx - ax) / n, dz = (bz - az) / n, ang = Math.atan2(-dz, dx);
    for (let i = 0; i <= n; i++) { const x = ax + dx * i, z = az + dz * i; if (skip && skip(x, z)) continue; posts.push(put(new BoxGeometry(0.1, 2.0, 0.1), x, 1.0, z)); }
    for (let i = 0; i < n; i++) { const mx = ax + dx * (i + 0.5), mz = az + dz * (i + 0.5); if (skip && skip(mx, mz)) continue;
      [0.3, 1.0, 1.7].forEach(y => rails.push(put(new BoxGeometry(Math.hypot(dx, dz), 0.025, 0.025), mx, y, mz, 0, ang, 0)));
      for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6; rails.push(put(new BoxGeometry(0.012, 1.45, 0.012), ax + dx * (i + t), 1.0, az + dz * (i + t))); } }
  };
  seg(x0, z0, x1, z0); seg(x0, z1, x1, z1); seg(x0, z0, x0, z1); seg(x1, z0, x1, z1, (x, z) => Math.abs(z) < 5);
  const pm = new Mesh(mergeGeometries(posts), matFor('steelL', s)), rm = new Mesh(mergeGeometries(rails), matFor('steel', s)); pm.castShadow = rm.castShadow = true; g.add(pm, rm);
  // фонари на столбах
  const lampM = matFor('lampE', s), pole = [], head = [];
  [[L / 2 + 9, -(W / 2 + 3)], [L / 2 + 9, W / 2 + 3], [-L / 2 - 4, -(W / 2 + 3)]].forEach(([x, z]) => {
    pole.push(put(new CylinderGeometry(0.08, 0.12, 7.5, 8), x, 3.75, z)); pole.push(put(new BoxGeometry(1.4, 0.07, 0.07), x + 0.6, 7.45, z));
    head.push(put(new BoxGeometry(0.55, 0.08, 0.28), x + 1.2, 7.38, z));
  });
  const pl = new Mesh(mergeGeometries(pole), matFor('steel', s)); pl.castShadow = true; g.add(pl, new Mesh(mergeGeometries(head), lampM));
  return g;
}

// деревья и холмы на горизонте
export function surroundings(s, fp) {
  // деревья стоят на постоянном расстоянии от стен: при новых размерах роща не перетасовывается
  const g = new Group(), low = isLow(), r = rng(7), R0 = 30, ed = fp.ext ? fp.eD : 0;
  const parts = [], N = low ? 16 : 44;
  for (let i = 0, tries = 0; i < N && tries < 500; tries++) {
    const a = r() * Math.PI * 2, rr = R0 + r() * 85, ox = Math.cos(a) * rr * 1.2, oz = Math.sin(a) * rr, x = ox + Math.sign(ox) * s.L / 2, z = oz + Math.sign(oz) * s.W / 2 + (oz > 0 ? ed : 0);
    if (ox > -20 && ox < 34 && Math.abs(oz) < 19) continue;
    if (ox > 0 && Math.abs(oz) < 11) continue;
    i++;
    const conifer = r() < 0.45, h = (conifer ? 9 : 7) + r() * 7, trunk = hexc(0x5a4330);
    parts.push(paint(put(new CylinderGeometry(0.22, 0.34, h * 0.4, 7), x, h * 0.2, z), vary(trunk, r, 0.15)));
    if (conifer) { const col = hexc(0x1f4a2a); for (let k = 0; k < 4; k++) parts.push(paint(put(new ConeGeometry(h * (0.3 - k * 0.055), h * 0.38, 8), x, h * (0.3 + k * 0.17), z), vary(col, r, 0.14))); }
    else { const col = [hexc(0x3f7228), hexc(0x356326), hexc(0x4f8330), hexc(0x477a2a)][(r() * 4) | 0];
      for (let k = 0; k < 5; k++) { const bg = new IcosahedronGeometry(h * (0.2 + r() * 0.1), 1); parts.push(paint(put(bg, x + (r() - 0.5) * h * 0.4, h * (0.55 + r() * 0.3), z + (r() - 0.5) * h * 0.4), vary(col, r, 0.12))); } }
  }
  parts.forEach(strip);
  const nonidx = parts.map(p => p.index ? p.toNonIndexed() : p);
  const tm = new Mesh(mergeGeometries(nonidx), new MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
  tm.castShadow = true; tm.receiveShadow = true; g.add(tm);
  // холмы вокруг (дальний план)
  const hg = new RingGeometry(360, 1500, low ? 64 : 128, 6); hg.rotateX(-Math.PI / 2);
  const p = hg.attributes.position, cols = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), rad = Math.hypot(x, z), th = Math.atan2(z, x), k = Math.min(1, (rad - 360) / 260);
    const hh = k * (14 + 20 * Math.sin(th * 3 + 1.3) + 12 * Math.sin(th * 7 + 0.4) + 8 * Math.sin(th * 13)) * (rad < 900 ? 1 : 1.6);
    p.setY(i, Math.max(-0.2, hh) - (rad < 365 ? 0.3 : 0));
    const f = Math.min(1, Math.max(0, hh / 40)), c = [0.36 + f * 0.1, 0.5 + f * 0.05, 0.3 + f * 0.04];
    cols[3 * i] = c[0]; cols[3 * i + 1] = c[1]; cols[3 * i + 2] = c[2];
  }
  hg.setAttribute('color', new BufferAttribute(cols, 3)); hg.deleteAttribute('uv'); hg.computeVertexNormals();
  g.add(new Mesh(hg, new MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
  return g;
}
