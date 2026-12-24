// Материалы и рисованные (процедурные) текстуры для 3D-модели. Чужих картинок нет: всё рисуется кодом на canvas.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, MeshStandardMaterial, MeshBasicMaterial, Color, BufferAttribute } from 'three';

let ANISO = 4, LOW = false;
export const setQuality = (aniso, low) => { ANISO = aniso; LOW = low; };
export const isLow = () => LOW;

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mkTex = c => { const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = ANISO; return t; };
const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

// пятно рисуем со сдвигами на размер плитки, чтобы стыки плиток не были видны
function blob(g, w, h, x, y, rd, c0) {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    const cx = x + dx, cy = y + dy; if (cx + rd < 0 || cx - rd > w || cy + rd < 0 || cy - rd > h) continue;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rd); gr.addColorStop(0, c0); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(cx - rd, cy - rd, rd * 2, rd * 2);
  }
}
function noise(g, w, h, n, seed, dark, light, size) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, q = r(), sz = 1 + r() * size;
    g.fillStyle = q < 0.55 ? 'rgba(0,0,0,' + (dark * (0.3 + r())) + ')' : 'rgba(255,255,255,' + (light * (0.3 + r())) + ')';
    g.fillRect(x, y, sz, sz);
  }
}

const DRAW = {
  // стеновая сэндвич-панель 1,15 м: стык-замок по краю и мелкие рёбра
  panel() {
    const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#f1f1ef'; g.fillRect(0, 0, 256, 256);
    // стык-замок панели по краю плитки: мягкая тёмная полоса со светлой кромкой (тонкие линии на расстоянии мерцают, поэтому полоса широкая)
    let gr = g.createLinearGradient(0, 0, 14, 0); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.45, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 14, 256);
    gr = g.createLinearGradient(242, 0, 256, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(242, 0, 14, 256);
    return c;
  },
  panelIn() {
    const c = cv(128, 128), g = c.getContext('2d'); g.fillStyle = '#eeeae0'; g.fillRect(0, 0, 128, 128);
    let gj = g.createLinearGradient(0, 0, 7, 0); gj.addColorStop(0, 'rgba(0,0,0,.42)'); gj.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gj; g.fillRect(0, 0, 7, 128);
    gj = g.createLinearGradient(128, 0, 121, 0); gj.addColorStop(0, 'rgba(0,0,0,.3)'); gj.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gj; g.fillRect(121, 0, 7, 128); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(7, 0, 1, 128);
    noise(g, 128, 128, 300, 11, 0.04, 0.05, 2); return c;
  },
  // кровельная панель: трапециевидные рёбра, 3 ребра на 1,15 м
  roof() {
    const c = cv(256, 256), g = c.getContext('2d'), p = 256 / 3; g.fillStyle = '#d4d4d2'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3; i++) {
      const x0 = i * p;
      let gr = g.createLinearGradient(x0 + p * 0.2, 0, x0 + p * 0.3, 0); gr.addColorStop(0, '#9a9a98'); gr.addColorStop(1, '#fbfbf9'); g.fillStyle = gr; g.fillRect(x0 + p * 0.2, 0, p * 0.1, 256);
      g.fillStyle = '#f6f6f4'; g.fillRect(x0 + p * 0.3, 0, p * 0.28, 256);
      gr = g.createLinearGradient(x0 + p * 0.58, 0, x0 + p * 0.68, 0); gr.addColorStop(0, '#d9d9d6'); gr.addColorStop(1, '#6f6f6d'); g.fillStyle = gr; g.fillRect(x0 + p * 0.58, 0, p * 0.1, 256);
    }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 3, 256);
    noise(g, 256, 256, 400, 21, 0.03, 0.03, 2); return c;
  },
  conc() {
    const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#f0eee8'; g.fillRect(0, 0, 256, 256);
    const r = rng(31); for (let i = 0; i < 26; i++) blob(g, 256, 256, r() * 256, r() * 256, 18 + r() * 50, 'rgba(0,0,0,' + (0.03 + r() * 0.05) + ')');
    noise(g, 256, 256, 5200, 33, 0.14, 0.12, 2); return c;
  },
  floor() {   // плита с резаными швами по краю (шаг 6 м)
    const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#eceae4'; g.fillRect(0, 0, 512, 512);
    const r = rng(41); for (let i = 0; i < 40; i++) blob(g, 512, 512, r() * 512, r() * 512, 30 + r() * 90, 'rgba(0,0,0,' + (0.03 + r() * 0.05) + ')');
    noise(g, 512, 512, 9000, 43, 0.1, 0.1, 2);
    g.fillStyle = 'rgba(40,38,34,.55)'; g.fillRect(0, 0, 3, 512); g.fillRect(0, 0, 512, 3); return c;
  },
  asphalt() {
    const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#d2d2d2'; g.fillRect(0, 0, 256, 256);
    noise(g, 256, 256, 9000, 51, 0.5, 0.22, 2);
    const r = rng(53); for (let i = 0; i < 10; i++) blob(g, 256, 256, r() * 256, r() * 256, 30 + r() * 50, 'rgba(0,0,0,.04)');
    return c;
  },
  gravel() {
    const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#cfcbc2'; g.fillRect(0, 0, 256, 256);
    const r = rng(61), tones = ['#a39d92', '#e3dfd6', '#8b867c', '#bdb2a0', '#d8d2c4', '#766f64'];
    for (let i = 0; i < 2600; i++) { g.fillStyle = tones[(r() * tones.length) | 0]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1.2 + r() * 2.6, 1 + r() * 2, r() * 3, 0, 6.3); g.fill(); }
    return c;
  },
  grass() {
    const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#d4e3bc'; g.fillRect(0, 0, 512, 512);
    const r = rng(71); for (let i = 0; i < 70; i++) { const q = r(); blob(g, 512, 512, r() * 512, r() * 512, 24 + r() * 90, q < 0.5 ? 'rgba(70,110,40,.1)' : 'rgba(210,205,130,.09)'); }
    for (let i = 0; i < 6000; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = r() < 0.5 ? 'rgba(40,85,25,.2)' : 'rgba(235,240,170,.2)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 2 - r() * 5); g.stroke(); }
    return c;
  },
  soil() {
    const c = cv(128, 128), g = c.getContext('2d'); g.fillStyle = '#d9cfbc'; g.fillRect(0, 0, 128, 128);
    noise(g, 128, 128, 900, 81, 0.2, 0.15, 3); return c;
  }
};
const CACHE = {};
export const texture = name => CACHE[name] || (CACHE[name] = mkTex(DRAW[name]()));

// какая текстура нужна «группе|материалу» и в каком масштабе (метры на одну плитку)
export function texInfo(cat, mat) {
  if (mat === 'metal' && (cat === 'walls' || cat === 'ext' || cat === 'sample')) return { t: 'panel', sx: 1.15, sy: 1.15 };
  if (mat === 'inner' && (cat === 'walls' || cat === 'ext' || cat === 'sample')) return { t: 'panelIn', sx: 1.15, sy: 1.15 };
  if (mat === 'roof') return { t: 'roof', sx: 1.15, sy: 1.15, mode: 'roof', bump: 2.2 };
  if (cat === 'floor' && mat === 'concrete') return { t: 'floor', sx: 6, sy: 6 };
  if (mat === 'concrete' || mat === 'concreteD') return { t: 'conc', sx: 3, sy: 3 };
  if (mat === 'soil') return { t: 'gravel', sx: 3, sy: 3 };
  return null;
}
export function worldUV(geo, sx, sy, mode, swap) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (mode === 'roof' || (ay >= ax && ay >= az)) { u = x / sx; v = z / sy; } else if (ax >= az) { u = z / sx; v = y / sy; } else { u = x / sx; v = y / sy; }
    if (swap && !(mode === 'roof' || (ay >= ax && ay >= az))) { const q = u; u = v; v = q; }
    uv[2 * i] = u; uv[2 * i + 1] = v;
  }
  geo.setAttribute('uv', new BufferAttribute(uv, 2));
}

// ---------- материалы ----------
const CORE_COL = { 'минвата': 0xd8c26a, 'пенопласт': 0xf1f1ec };
export function matFor(key, s) {
  const rgb0 = (s.rgb || [150, 156, 160]), lum0 = 0.3 * rgb0[0] + 0.59 * rgb0[1] + 0.11 * rgb0[2], lift = Math.max(0, 105 - lum0) * 0.55, rgb = rgb0.map(v => Math.round(Math.min(255, v + lift)));
  const metal = (rgb[0] << 16) | (rgb[1] << 8) | rgb[2], hx = a => (Math.round(a[0]) << 16) | (Math.round(a[1]) << 8) | Math.round(a[2]);
  const D = {
    metal:   { color: metal, roughness: .5, metalness: .12, envMapIntensity: .9 },
    roof:    { color: s.roofRgb ? hx(s.roofRgb) : new Color(metal).multiplyScalar(.88).getHex(), roughness: .42, metalness: .22, envMapIntensity: 1 },
    inner:   { color: 0xf3f0e8, roughness: .85, metalness: 0 },
    coreM:   { color: CORE_COL['минвата'], roughness: 1, metalness: 0 },
    coreP:   { color: CORE_COL['пенопласт'], roughness: 1, metalness: 0 },
    steel:   { color: 0x2b3037, roughness: .32, metalness: .8, envMapIntensity: 1.25 },
    steelL:  { color: 0x59616b, roughness: .3, metalness: .85, envMapIntensity: 1.3 },
    trim:    { color: s.trimRgb ? hx(s.trimRgb) : 0x802028, roughness: .5, metalness: .4 },
    concrete:{ color: 0xcfc9bd, roughness: .6, metalness: .03, envMapIntensity: .8 },
    purlin:  { color: 0x9db3c9, roughness: .3, metalness: .75, envMapIntensity: 1.4 },
    brace:   { color: 0xb3262f, roughness: .4, metalness: .5, envMapIntensity: 1.1 },
    concreteD:{ color: 0xa39c8d, roughness: .95, metalness: 0 },
    soil:    { color: 0xb4a78e, roughness: 1, metalness: 0 },
    glass:   { color: 0x7fa9c8, roughness: .06, metalness: .55, transparent: true, opacity: .45, envMapIntensity: 1.5 },
    frame:   { color: 0xeeeae0, roughness: .55, metalness: .1 },
    gate:    { color: 0xaeb4ba, roughness: .45, metalness: .35 },
    slat:    { color: 0x6f767e, roughness: .5, metalness: .4 },
    door:    { color: 0x9da4ab, roughness: .5, metalness: .3 },
    pallet:  { color: 0xb58a55, roughness: .9, metalness: 0 },
    cargo:   { color: 0xd9d2c3, roughness: .9, metalness: 0 },
    blue:    { color: 0x2f5fa8, roughness: .5, metalness: .3 },
    orange:  { color: 0xe07a22, roughness: .5, metalness: .3 },
    yellow:  { color: 0xe8b923, roughness: .45, metalness: .3 },
    red:     { color: 0xb3261e, roughness: .5, metalness: .3 },
    green:   { color: 0x3f7d4a, roughness: .6, metalness: .2 },
    dark:    { color: 0x25272b, roughness: .8, metalness: .2 },
    rubber:  { color: 0x1c1d1f, roughness: .95, metalness: 0 },
    white:   { color: 0xf2f2ee, roughness: .6, metalness: .05 },
    hay:     { color: 0xd4b45a, roughness: 1, metalness: 0 },
    car1:    { color: 0xc0392b, roughness: .3, metalness: .5 },
    car2:    { color: 0x2c6fbb, roughness: .3, metalness: .5 },
    car3:    { color: 0xe9e9e9, roughness: .3, metalness: .5 },
    skin:    { color: 0xe3b48f, roughness: .9, metalness: 0 },
    cloth:   { color: 0x2f3e55, roughness: .9, metalness: 0 },
    vest:    { color: 0xff7a1a, roughness: .8, metalness: 0 },
    asphalt: { color: 0x4a4b4f, roughness: .98, metalness: 0 },
    line:    { color: 0xf4f4f0, roughness: .8, metalness: 0 },
    lineY:   { color: 0xe8c21e, roughness: .8, metalness: 0 }
  };
  if (key === 'lamp') return new MeshBasicMaterial({ color: 0xfff1c9 });
  if (key === 'lampE') return new MeshBasicMaterial({ color: 0xffe0a0 });
  if (key === 'exit') return new MeshBasicMaterial({ color: 0x2fcf74 });
  const m = new MeshStandardMaterial(D[key] || D.dark);
  if (key === 'metal' || key === 'roof') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
  else if (key === 'inner') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
  else if (key === 'coreM' || key === 'coreP') { m.polygonOffset = true; m.polygonOffsetFactor = 2; m.polygonOffsetUnits = 2; }
  return m;
}
