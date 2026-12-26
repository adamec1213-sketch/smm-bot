// Живая схема ангара справа от калькулятора.
// Рисует то, что выбрано в полях (только отображение: цен и расчёта здесь нет).
// Плавные переходы — Motion (animateValue, vendor/motion-values.min.js).
(function(){
const box = document.getElementById('viz');
if (!box) return;
const $ = id => document.getElementById(id);
const svg = $('viz_svg'), caps = $('viz_caps'), areaEl = $('viz_area');
  // Место под результат расчёта (его считает Google Таблица владельца). Формат данных:
  // RSKCalcResult({ metalT: 18.4, panelsM2: 1240, concreteM3: 62, priceRub: 4120000, priceVisible: false })
  // Цена показывается только при priceVisible: true (после ввода контактов). Без данных блок скрыт.
  window.RSKCalcResult = d => {
    const el = $('v3calc'); if (!el) return;
    if (!d) { el.hidden = true; el.textContent = ''; return; }
    const f = (n, u) => (n == null || !isFinite(n)) ? '—' : Number(n).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' ' + u;
    const cell = (k, val) => { const c = document.createElement('div'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = k; b.textContent = val; c.append(a, b); return c; };
    el.textContent = '';
    el.append(cell('Металл', f(d.metalT, 'т')), cell('Металл, кг/м² (корпус без пристроя)', f(d.steel && d.steel.kgPerM2, 'кг/м²')), cell('Панели', f(d.panelsM2, 'м²')), cell('Бетон плиты', f(d.concrete && d.concrete.slabM3, 'м³')), cell('Бетон цоколя', f(d.concrete && d.concrete.plinthM3, 'м³')), cell('Бетон фундаментов', f(d.concrete && d.concrete.foundationM3, 'м³')), cell('Фундаменты, расчёт конструктора', f(d.concrete && d.concrete.foundationEngineerM3, 'м³')), cell('Арматура фундаментов', f(d.concrete && d.concrete.foundationRebarT, 'т')), d.concrete && d.concrete.annexM3 ? cell('Бетон пристроя', f(d.concrete.annexM3, 'м³')) : '', cell('Бетон всего', f(d.concreteM3, 'м³')), cell('Цена', d.priceRub == null ? 'уточняется' : d.priceVisible === true ? f(d.priceRub, '₽') : 'после ввода контактов'));
    { const pc = d.profileCheck || [], raw = window.__lastCalc && window.__lastCalc.raw;
      if (pc.length || (raw && raw.column_profile)) { const w = document.createElement('div'); w.className = 'v3prof'; const parts = [];
        const one = (name, prof, chk) => { let t = name + ' ' + prof; if (/сварн/i.test(prof)) t += ' (сварной аналог, требует подтверждения конструктором)'; if (chk && chk.ok === false) t += ' — выбранный профиль не проходит (' + (chk.reasons || []).join(', ') + '), масса показана по выбранному профилю, нужен не меньше ' + chk.auto; return t; };
        if (pc.length) pc.forEach(c => parts.push(one(c.element, c.profile, c))); else { parts.push(one('колонна', raw.column_profile)); parts.push(one('ригель', raw.rafter_profile)); }
        w.textContent = 'Профили (предварительно): ' + parts.join('; ') + '. Подтверждает конструктор.'; el.append(w);  if (pc.some(c => c.ok === false)) { const wb = document.createElement('div'); wb.className = 'v3warn'; wb.textContent = 'Выбранный профиль не проходит: ' + pc.filter(c => c.ok === false).map(c => c.element + ' ' + c.profile + ' (нужен не меньше ' + c.auto + ')').join('; ') + '.'; el.append(wb); } } }
    if (d.concrete && d.concrete.foundationEngineerM3 != null) { const w4 = document.createElement('div'); w4.className = 'v3prof'; w4.textContent = 'Фундаменты: первое число считано по вертикальной нагрузке, второе («расчёт конструктора») с учётом моментов, оно может быть и больше и меньше. Для строительства оба требуют проверки конструктором.'; el.append(w4); }
    { const prelim = (window.__lastCalc && window.__lastCalc.raw && window.__lastCalc.raw.screw_piles_n) || (d.priceItems || []).some(q => /Винтовые сваи|ПАГ/.test(q.name)); if (prelim) { const w8 = document.createElement('div'); w8.className = 'v3prof'; { const raw8 = window.__lastCalc && window.__lastCalc.raw, st = window.__lastState || {}; w8.textContent = 'Винтовые сваи и плиты ПАГ: предварительно, требует подтверждения конструктором.' + (raw8 && raw8.screw_piles_n ? ' Свай корпуса: ' + raw8.screw_piles_n + ' шт.' : '') + (raw8 && raw8.pag_m2 ? ' Плиты ПАГ: ' + Math.round(raw8.pag_m2) + ' м².' : '') + ' Ставка за сваю — только работы, без бетона и арматуры. Сваи пристроя и антресоли в расчёт не входят, их уточняет конструктор.'; } el.append(w8); } }
    { const an = d.annex; if (an) { const w7 = document.createElement('div'); w7.className = 'v3prof'; const g = (x, k) => (x == null || isNaN(x)) ? '—' : Number(x).toLocaleString('ru-RU', {maximumFractionDigits: k}); w7.textContent = 'Пристрой (предварительно): стены ' + g(an.wallM2, 0) + ' м², кровля ' + g(an.roofM2, 0) + ' м², плита ' + g(an.slabM3, 1) + ' м³, цоколь ' + g(an.plinthM3, 1) + ' м³, фундамент ' + g(an.foundationM3, 1) + ' м³. ' + (an.note || ''); el.append(w7); } }
    { const cc = d.concrete || {}; const ss = cc.slabSpec; const f1 = (x, k) => (x == null || isNaN(x)) ? '—' : Number(x).toLocaleString('ru-RU', {maximumFractionDigits: k}); if (ss) { const w5 = document.createElement('div'); w5.className = 'v3prof'; w5.textContent = 'Плита, спецификация (в бетон не входит): песок ' + f1(ss.sand_m3, 1) + ' м³, щебень ' + f1(ss.gravel_m3, 1) + ' м³, XPS ' + f1(ss.xps_m2, 0) + ' м², арматура ' + f1(ss.rebar_kg, 0) + ' кг.'; el.append(w5); } if (cc.needsConfirmation && cc.needsConfirmation.length) { const w6 = document.createElement('div'); w6.className = 'v3warn'; w6.textContent = 'Требует подтверждения: ' + cc.needsConfirmation.join('; ') + '.'; el.append(w6); } }
    if (d.slabNote) { const w2 = document.createElement('div'); w2.className = 'v3prof'; w2.textContent = d.slabNote; el.append(w2); }
    if (d.designerRequired && d.designerNote) { const w3 = document.createElement('div'); w3.className = 'v3prof'; w3.textContent = d.designerNote; el.append(w3); }
    if (d.warning) { const w = document.createElement('div'); w.className = 'v3warn'; w.textContent = d.warning; el.append(w); }
    el.hidden = false;
  };
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const VW = 560, VH = 380, C30 = 0.866, S30 = 0.5;

const radio = n => (document.querySelector('input[name="'+n+'"]:checked')||{}).value;
const numv = (id, def, lo, hi) => { const v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
const lerp = (a, b, t) => a + (b - a) * t;
const hex2rgb = h => { h = String(h || '#9aa0a6').replace('#', ''); return [0,2,4].map(i => parseInt(h.substr(i, 2), 16) || 0); };
const shade = (rgb, f) => 'rgb(' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v * f)))).join(',') + ')';
const fmt = v => Number(Number(v).toFixed(1)).toLocaleString('ru-RU');

const annexFloors = s => { const fl = Math.max(1, Math.min(3, Math.round(s.extFl || 1))), eH = Math.min(Math.max(s.extH, fl > 1 ? fl * 3.2 : 0), s.H - 0.5); return Math.max(1, Math.min(fl, Math.floor(eH / 2.5))); };
const ralRgb = id => { const v = $(id).value; if (!v) return null; const c = (typeof PANEL_OPTS !== 'undefined' ? PANEL_OPTS.colors : []).find(c => String(c[0]) === String(v)); return c ? hex2rgb(c[2]) : null; };
function readState(){
  const col = (typeof PANEL_OPTS !== 'undefined' ? PANEL_OPTS.colors : []).find(c => String(c[0]) === String($('a_ral').value));
  const floor = radio('a_floor'), fund = radio('a_fund');
  return {
    roofK: ($('v_roofType') || {}).value || 'gable', tn: Math.tan(numv('v_slope', 10, 0, 25) * Math.PI / 180), nsp: Math.max(1, Math.min(8, Math.ceil(numv('a_wid', 18, 6, 80) / numv('v_cross', 12, 3, 24) - 1e-9))),
    L: numv('a_len', 30, 6, 300), W: numv('a_wid', 18, 6, 80), H: numv('a_h', 6, 2.5, 30),
    rgb: hex2rgb(col && col[2]), ralName: col ? 'RAL ' + col[0] + ' — ' + col[1] : '',
    slabT: +(radio('a_slabT') || 180),
    wallThk: $('a_wallThk').value, roofThk: $('a_roofThk').value, core: $('a_core').value,
    fundName: fund, floorName: floor,
    slab: floor === 'монолитная плита' ? 1 : 0, pag: floor === 'плиты ПАГ' ? 1 : 0,
    piles: fund === 'винтовые сваи' ? 1 : 0, mono: fund === 'монолит' ? 1 : 0,
    pilesN: Math.round(numv('a_piles', 2, 1, 4)),
    use: $('a_use').value, truss: $('a_truss').value, crane: $('a_crane').value, craneT: parseFloat($('a_craneT').value) || 3.2,
    gateType: $('a_gtype').value, gateSize: $('a_gsize').value,
    wG: /^(sploshnye|reshetchatye)$/.test($('a_truss').value) ? 1 : 0, wM: $('a_truss').value === 'odnoskatnye' ? 1 : 0, wA: $('a_truss').value === 'arochnye' ? 1 : 0,
    wL: $('a_truss').value === 'reshetchatye' ? 1 : 0,
    ext: $('a_ext').checked ? 1 : 0, extL: numv('a_ext_len', 12, 3, 100), extD: numv('a_ext_dep', 6, 2, 15), extH: numv('a_ext_h', 4, 2.5, 12),
    extSide: radio('a_ext_side') === 'right' ? 1 : 0, extShape: ($('a_ext_shape') || {}).value === 'L' ? 1 : 0, extLeg: numv('a_ext_leg', 6, 2, 40), extFl: Math.round(numv('a_ext_fl', 1, 1, 3)), partLen: numv('v_part_len', 0, 0, 100),
    gates: Math.round(numv('a_gates', 1, 0, 30)), doors: Math.round(numv('a_doors', 1, 0, 30)), win: numv('a_win', 0, 0, 2000),
    frame: numv('v_frame', 6, 3, 18), vits: Math.round(numv('v_vit', 0, 0, 10)), roofRgb: ralRgb('v_roof'), trimRgb: ralRgb('v_trim'), lights: $('v_light').checked,
    mez: $('v_mez').checked, mezL: numv('v_mez_len', 12, 3, 100), mezW: numv('v_mez_wid', 0, 0, 36), mezH: numv('v_mez_h', 3, 2.5, 10),
    bal: $('v_bal').checked, balWall: $('v_bal_wall').value, balL: numv('v_bal_len', 6, 2, 60), balP: numv('v_bal_pr', 2, 1.2, 6), balH: numv('v_bal_h', 3.5, 2.5, 12), balU: numv('v_bal_u', 0, -150, 150),
    parts: Math.round(numv('v_part', 0, 0, 4)), partH: numv('v_part_h', 0, 0, 30), lightStep: numv('v_light_step', 0, 0, 18), lightHang: numv('v_light_hang', 0.65, 0.2, 3), lift: $('v_liftOn').checked ? (+$('v_lift').value || 1) : 0, liftWall: $('v_lift_wall').value, liftU: numv('v_lift_u', 0, -150, 150), liftS: numv('v_lift_s', 2.1, 1.6, 3), win1: Math.round(numv('v_win1', 0, 0, 30)), win1W: numv('v_win1w', 1.5, 0.6, 4)
  };
}
const nums = ['wG','wM','wA','wL','ext','extL','extD','extH','extSide','L','W','H','slabT','slab','pag','piles','mono','pilesN','win'];
function mix(a, b, t){
  const o = Object.assign({}, b);
  nums.forEach(k => o[k] = lerp(a[k], b[k], t));
  o.rgb = a.rgb.map((v, i) => lerp(v, b.rgb[i], t));
  return o;
}
const winCount = s => s.win > 0 ? Math.min(Math.ceil(s.win / 3.6), Math.max(1, Math.floor(s.L / 4))) : 0;
const cnt = (a, b, k) => Math.max(a[k], b[k]);

let cur = null, next = null, anim = null;

function draw(a, b, t){
  const s0 = mix(a, b, t);
  const { L, W, H } = s0;
  const rise = y => s0.wG * (W / 2 - Math.abs(y - W / 2)) * 0.1 + s0.wM * (W - y) * 0.08 + s0.wA * 4 * 0.12 * W * (y / W) * (1 - y / W);
  const NR = 12, ys = []; for (let i = 0; i <= NR; i++) ys.push(W * i / NR);
  const zr = y => H + rise(y);
  const Hr = Math.max.apply(null, ys.map(zr));
  const ex = s0.ext, eL = Math.min(s0.extL, L - 0.5), eD = s0.extD, eH = Math.min(s0.extH, H - 0.5);
  const ex0 = lerp(0, L - eL, s0.extSide), ex1 = ex0 + eL;
  // масштаб: вписываем здание в рамку
  const padL = 84, padR = 64, padT = 22, padB = 60;
  const pts = [[0,0,0],[L,0,0],[0,W,0],[L,W,0],[0,0,H],[L,0,H],[0,W,H],[L,W,H],[0,W/2,Hr],[L,W/2,Hr]];
  if (ex > 0.01) { pts.push([0, W + eD * ex, 0], [L, W + eD * ex, 0]); }
  pts.push([0, 0, zr(0)], [L, 0, zr(0)]);
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  pts.forEach(p => { const X = (p[0] - p[1]) * C30, Y = (p[0] + p[1]) * S30 - p[2];
    minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y); });
  const sc = Math.min((VW - padL - padR) / (maxX - minX), (VH - padT - padB) / (maxY - minY));
  const ox = padL + (VW - padL - padR - (maxX - minX) * sc) / 2 - minX * sc;
  const oy = padT + (VH - padT - padB - (maxY - minY) * sc) / 2 - minY * sc;
  const P = (x, y, z) => [ox + (x - y) * C30 * sc, oy + (x + y) * S30 * sc - z * sc];
  const pt = (x, y, z) => P(x, y, z).map(v => v.toFixed(1)).join(',');
  const poly = (arr, fill, extra) => '<polygon points="' + arr.map(p => pt(p[0], p[1], p[2])).join(' ') + '" fill="' + fill + '" ' + (extra || '') + '/>';
  const line = (p, q, stroke, w, extra) => { const A = P(p[0], p[1], p[2]), B = P(q[0], q[1], q[2]);
    return '<line x1="'+A[0].toFixed(1)+'" y1="'+A[1].toFixed(1)+'" x2="'+B[0].toFixed(1)+'" y2="'+B[1].toFixed(1)+'" stroke="'+stroke+'" stroke-width="'+(w||1)+'" '+(extra||'')+'/>'; };
  const px = n => n / sc;                       // пиксели -> метры
  const base = s0.rgb, wallC = shade(base, 1), endC = shade(base, .86), roofN = shade(base, 1.08), roofF = shade(base, .78);
  const edge = 'stroke="rgba(33,31,36,.38)" stroke-width=".8" stroke-linejoin="round"';
  let o = '';

  // земля
  const m = px(18), g = px(30);
  o += poly([[-g,-g,0],[L+g,-g,0],[L+g,W+g,0],[-g,W+g,0]], 'rgba(160,116,44,.07)');

  // плита / ПАГ
  const vt = px(4 + (s0.slabT - 180) / 120 * 9);
  const floorW = Math.max(s0.slab, s0.pag);
  if (floorW > 0.01) {
    let f = '';
    f += poly([[-m,W+m,0],[L+m,W+m,0],[L+m,W+m,-vt],[-m,W+m,-vt]], '#aea797', edge);
    f += poly([[L+m,-m,0],[L+m,W+m,0],[L+m,W+m,-vt],[L+m,-m,-vt]], '#9d9686', edge);
    f += poly([[-m,-m,0],[L+m,-m,0],[L+m,W+m,0],[-m,W+m,0]], s0.pag > s0.slab ? '#d8d2c6' : '#d3ccbf', edge);
    if (s0.pag > 0.01) {   // стык плит ПАГ 3 × 6 м
      const stepX = Math.max(6, Math.ceil(px(8) / 6) * 6);
      for (let x = stepX; x < L; x += stepX) f += line([x,-m,0],[x,W+m,0],'rgba(33,31,36,.22)',.7);
      for (let y = 3; y < W; y += 3) f += line([-m,y,0],[L+m,y,0],'rgba(33,31,36,.22)',.7);
    }
    o += '<g opacity="' + floorW.toFixed(2) + '">' + f + '</g>';
  }

  // винтовые сваи под колоннами (шаг 6 м)
  if (s0.piles > 0.01) {
    let pl = '';
    const n = Math.floor(L / 6);
    const k = Math.max(1, Math.round(s0.pilesN)), sp = px(4);
    const draw1 = (x, y) => { for (let j = 0; j < k; j++) { const off = (j - (k - 1) / 2) * sp;
      pl += line([x+off,y,0],[x+off,y,-px(26)],'#6b655d',1.6);
      pl += line([x+off-px(3),y,-px(20)],[x+off+px(3),y,-px(22)],'#6b655d',1.2); } };
    for (let i = 0; i <= n; i++) { draw1(i * L / n, W); }
    for (let j = 1; j <= Math.round(W / 6); j++) draw1(L, W - j * (W / Math.round(W / 6)));
    o += '<g opacity="' + s0.piles.toFixed(2) + '">' + pl + '</g>';
  }

  // стены
  const plinth = px(7);
  const seamStep = Math.max(1, Math.ceil(px(7) / C30));
  let wl = poly([[0,W,0],[L,W,0],[L,W,H],[0,W,H]], wallC, edge);
  let sm = '';
  for (let x = seamStep; x < L; x += seamStep) sm += line([x,W,0],[x,W,H],'rgba(33,31,36,.16)',.6);
  wl += sm;
  const endSeam = Math.max(1, Math.ceil(px(7) / C30));
  const prof = ys.map(y => [L, y, zr(y)]);
  let we = poly([[L,0,0],[L,W,0]].concat(prof.slice().reverse()), endC, edge);
  we += line([L,0,H],[L,W,H],'rgba(255,255,255,.35)',.8);
  // ферма на торце: решётка или сплошная стенка
  const tw = px(5);
  if (s0.wL < 0.99) we += '<g opacity="' + (1 - s0.wL).toFixed(2) + '">' + poly(prof.concat(prof.slice().reverse().map(q => [q[0], q[1], q[2] - tw])), 'rgba(255,255,255,.2)') + '</g>';
  if (s0.wL > 0.01) {
    let lt = '';
    const np = Math.max(4, Math.round(W / 3 / 2) * 2);
    for (let k = 0; k <= np; k++) { const y = W * k / np; lt += line([L,y,H],[L,y,zr(y)],'rgba(255,255,255,.95)',1.5);
      if (k < np) { const y2 = W * (k + 1) / np; lt += k % 2 ? line([L,y,zr(y)],[L,y2,H],'rgba(255,255,255,.95)',1.5) : line([L,y,H],[L,y2,zr(y2)],'rgba(255,255,255,.95)',1.5); } }
    lt += '<polyline fill="none" stroke="rgba(255,255,255,.95)" stroke-width="2.2" points="' + prof.map(q => pt(q[0], q[1], q[2] - px(1.5))).join(' ') + '"/>' + line([L,0,H+px(1.5)],[L,W,H+px(1.5)],'rgba(255,255,255,.95)',2.2);
    we += '<g opacity="' + s0.wL.toFixed(2) + '">' + lt + '</g>';
  }
  for (let y = endSeam; y < W; y += endSeam) we += line([L,y,0],[L,y,H],'rgba(33,31,36,.16)',.6);
  o += wl + we;
  if (s0.mono > 0.01) {   // цоколь монолитного фундамента
    o += '<g opacity="' + s0.mono.toFixed(2) + '">' + poly([[0,W,0],[L,W,0],[L,W,plinth],[0,W,plinth]], 'rgba(60,55,48,.55)') +
         poly([[L,0,0],[L,W,0],[L,W,plinth],[L,0,plinth]], 'rgba(60,55,48,.6)') + '</g>';
  }

  // кровля
  const ts = Math.max(6, Math.ceil(px(10) / 6) * 6);
  for (let i = 0; i < NR; i++) {
    const y0 = ys[i], y1 = ys[i + 1], sl = (zr(y1) - zr(y0)) / (y1 - y0);
    const f = Math.max(.68, Math.min(1.14, .93 - sl * 1.5));
    o += poly([[0,y0,zr(y0)],[L,y0,zr(y0)],[L,y1,zr(y1)],[0,y1,zr(y1)]], shade(base, f), 'stroke="' + shade(base, f) + '" stroke-width=".6"');
  }
  o += poly([[0,0,zr(0)],[L,0,zr(0)],[L,W,zr(W)],[0,W,zr(W)]], 'none', edge);
  let rb = '';
  for (let x = ts; x < L; x += ts) rb += '<polyline fill="none" stroke="rgba(33,31,36,.22)" stroke-width=".9" points="' + ys.map(y => pt(x, y, zr(y))).join(' ') + '"/>';
  o += rb;
  if (s0.wG > 0.5) o += line([0,W/2,Hr],[L,W/2,Hr],'rgba(255,255,255,.55)',1.4);

  // проёмы: ворота и двери на торце, окна и двери на длинной стене
  const gateW = Math.max(2, px(16)), gateH = Math.max(2.5, px(20));
  const gN = cnt(a, b, 'gates');
  let op = '';
  const gAlpha = i => (i < a.gates && i < b.gates) ? 1 : (i < b.gates ? t : 1 - t);
  const gShown = gN, gwEff = Math.min(gateW, (W * 0.8) / Math.max(1, gShown) - 0.4);
  for (let i = 0; i < gShown; i++) {
    const cy = W * (i + 1) / (gShown + 1), w2 = Math.max(0.8, gwEff) / 2, h = Math.min(gateH, H - 0.5);
    let gt = poly([[L,cy-w2,0],[L,cy+w2,0],[L,cy+w2,h],[L,cy-w2,h]], '#8e949c', 'stroke="#2c2f33" stroke-width=".9"');
    for (let k = 1; k < 5; k++) gt += line([L,cy-w2,h*k/5],[L,cy+w2,h*k/5],'rgba(255,255,255,.22)',.6);
    op += '<g opacity="' + gAlpha(i).toFixed(2) + '">' + gt + '</g>';
  }
  const dN = cnt(a, b, 'doors');
  const dAlpha = i => (i < a.doors && i < b.doors) ? 1 : (i < b.doors ? t : 1 - t);
  for (let i = 0; i < dN; i++) {
    const x = Math.min(L - 1, 1.4 + ex * (1 - s0.extSide) * (eL + 0.6) + i * Math.max(1.6, px(14))), w = Math.max(0.9, px(8)), h = Math.min(2.1 * Math.max(1, px(11) / 2.1), H - 0.4);
    if (x + w > L - 0.2) continue;
    let d = poly([[x,W,0],[x+w,W,0],[x+w,W,h],[x,W,h]], '#f4efe6', 'stroke="#2c2f33" stroke-width=".9"');
    d += poly([[x+w*.12,W,0],[x+w*.88,W,0],[x+w*.88,W,h*.94],[x+w*.12,W,h*.94]], '#6a4b2e');
    op += '<g opacity="' + dAlpha(i).toFixed(2) + '">' + d + '</g>';
  }
  const wa = winCount(a), wb = winCount(b), wN = Math.max(wa, wb);
  const wAlpha = i => (i < wa && i < wb) ? 1 : (i < wb ? t : 1 - t);
  const wZ0 = Math.min(H * 0.45, H - 2), wh = Math.min(1.6, H * 0.3), ww = Math.max(2.4, Math.min(3, L / (wN + 1) * 0.7));
  for (let i = 0; i < wN; i++) {
    const cx = L * (i + 1) / (wN + 1) + (i % 2 ? 0 : 0);
    const x1 = cx - ww / 2, x2 = cx + ww / 2;
    let w = poly([[x1,W,wZ0],[x2,W,wZ0],[x2,W,wZ0+wh],[x1,W,wZ0+wh]], '#a9d0ee', 'stroke="#f4efe6" stroke-width="1.4"');
    w += line([cx,W,wZ0],[cx,W,wZ0+wh],'#f4efe6',1);
    w += poly([[x1,W,wZ0+wh*.55],[x1+(x2-x1)*.35,W,wZ0+wh*.55],[x1+(x2-x1)*.2,W,wZ0+wh]], 'rgba(255,255,255,.35)');
    op += '<g opacity="' + wAlpha(i).toFixed(2) + '">' + w + '</g>';
  }
  o += op;

  // пристройка к длинной стене
  if (ex > 0.01) {
    const d = eD, h = eH, hl = h - d * 0.1;
    let e = poly([[ex1,W,0],[ex1,W+d,0],[ex1,W+d,hl],[ex1,W,h]], endC, edge);
    e += poly([[ex0,W+d,0],[ex1,W+d,0],[ex1,W+d,hl],[ex0,W+d,hl]], wallC, edge);
    e += poly([[ex0,W,h],[ex1,W,h],[ex1,W+d,hl],[ex0,W+d,hl]], roofN, edge);
    const gw = Math.min(2.2, eL * .5), gx = ex0 + eL / 2 - gw / 2;
    e += poly([[gx,W+d,0],[gx+gw,W+d,0],[gx+gw,W+d,Math.min(2.5, hl - .3)],[gx,W+d,Math.min(2.5, hl - .3)]], '#8e949c', 'stroke="#2c2f33" stroke-width=".8"');
    o += '<g opacity="' + Math.min(1, ex).toFixed(2) + '">' + e + '</g>';
  }

  // человек для масштаба 1,8 м
  const ph = 1.8, px0 = lerp(Math.max(0.6, L * 0.07), L * 0.93, ex * (1 - s0.extSide)), py0 = W + ex * eD + px(14);
  const pb = P(px0, py0, 0), pT = P(px0, py0, ph);
  const hh = pb[1] - pT[1];
  o += '<g fill="rgba(33,31,36,.72)"><ellipse cx="' + pb[0].toFixed(1) + '" cy="' + (pb[1] + 1).toFixed(1) + '" rx="' + (hh * .28).toFixed(1) + '" ry="' + (hh * .08).toFixed(1) + '" opacity=".25"/>' +
       '<circle cx="' + pb[0].toFixed(1) + '" cy="' + (pT[1] + hh * .1).toFixed(1) + '" r="' + (hh * .1).toFixed(1) + '"/>' +
       '<rect x="' + (pb[0] - hh * .13).toFixed(1) + '" y="' + (pT[1] + hh * .22).toFixed(1) + '" width="' + (hh * .26).toFixed(1) + '" height="' + (hh * .78).toFixed(1) + '" rx="' + (hh * .08).toFixed(1) + '"/></g>';

  // размеры
  const lab = (x, y, txt, anchor) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '" class="vt">' + txt + '</text>';
  const dl = px(34) + ex * eD;
  let dm = '';
  const a1 = P(0, W + dl, 0), a2 = P(L, W + dl, 0);
  dm += '<path d="M' + a1[0].toFixed(1) + ',' + a1[1].toFixed(1) + 'L' + a2[0].toFixed(1) + ',' + a2[1].toFixed(1) + '" class="vd"/>';
  const mL = P(L / 2, W + dl, 0);
  dm += lab(mL[0], mL[1] + 18, fmt(L) + ' м');
  const dw = px(34), b1 = P(L + dw, 0, 0), b2 = P(L + dw, W, 0);
  dm += '<path d="M' + b1[0].toFixed(1) + ',' + b1[1].toFixed(1) + 'L' + b2[0].toFixed(1) + ',' + b2[1].toFixed(1) + '" class="vd"/>';
  const mW = P(L + dw, W / 2, 0);
  dm += lab(mW[0] + 8, mW[1] + 16, fmt(W) + ' м', 'start');
  const h1 = P(0, W + px(16) + ex * eD * (1 - s0.extSide), 0), h2 = P(0, W + px(16) + ex * eD * (1 - s0.extSide), H);
  dm += '<path d="M' + (h1[0] - 14).toFixed(1) + ',' + h1[1].toFixed(1) + 'L' + (h2[0] - 14).toFixed(1) + ',' + h2[1].toFixed(1) + '" class="vd"/>';
  dm += lab(h2[0] - 20, (h1[1] + h2[1]) / 2 + 4, fmt(H) + ' м', 'end');
  o += dm;

  svg.innerHTML = o;
  areaEl.textContent = Math.round(L * W).toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
}

function gateCap(s){ const g = { '2x2.5': 2, '3x3': 3, '4x4': 4, '5x4.5': 5 }[s.gateSize] || 2; return Math.max(1, Math.floor((s.W - 1) / (Math.min(g, s.W - 1.5) + 0.4))); }
function chips(s){
  const winN = winCount(s);
  const items = [
    ['Стены', s.wallThk + ' мм, ' + s.core],
    ['Кровля', s.roofThk + ' мм'],
    ['Цвет', s.ralName],
    ['Фундамент', s.fundName === 'монолит' ? 'монолитный' : 'винтовые сваи' + (s.piles ? ', ' + s.pilesN + ' под колонну' : '')],
    ['Пол', s.floorName === 'монолитная плита' ? 'бетон ' + s.slabT + ' мм' : s.floorName === 'плиты ПАГ' ? 'плиты ПАГ' : 'нет'],
    ['Фермы', { sploshnye: 'двускатные сплошные', reshetchatye: 'двускатные решётчатые', odnoskatnye: 'односкатные', arochnye: 'арочные' }[s.truss] || ''],
    ['Пристройка', s.ext ? fmt(Math.min(s.extL, s.L - 0.5)) + ' × ' + fmt(s.extD) + ' × ' + fmt(Math.min(s.extH, s.H - 0.5)) + ' м, ' + (s.extSide ? 'справа' : 'слева') : 'нет'],
    ['Кран', s.crane === 'beam' ? 'кран-балка ' + fmt(s.craneT) + ' т' : s.crane === 'bridge' ? 'мостовой ' + fmt(s.craneT) + ' т' : 'нет'],
    ['Проёмы', 'ворота ' + s.gates + (s.gates > gateCap(s) ? ' (на модели помещается ' + gateCap(s) + ')' : '') + ', двери ' + s.doors + ', окна ' + fmt(s.win) + ' м²']
  ];
  const old = {};
  caps.querySelectorAll('[data-k]').forEach(e => old[e.dataset.k] = e.dataset.v);
  caps.innerHTML = items.map(i => '<li data-k="' + i[0] + '" data-v="' + i[1].replace(/"/g, '&quot;') + '"' + (old[i[0]] !== undefined && old[i[0]] !== i[1] ? ' class="pop"' : '') + '><span>' + i[0] + '</span><b>' + i[1] + '</b></li>').join('');
}

let ctl3d = null;
function go(){
  $('a_ext_box').classList.toggle('hidden', !$('a_ext').checked);
  $('a_craneT_box').classList.toggle('hidden', $('a_crane').value === 'none');
  const s = readState();
  chips(s);
  areaEl.textContent = Math.round(s.L * s.W).toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
  if (ctl3d) { ctl3d.set(s); return; }
  if (!cur) { cur = Object.assign({}, s, { H: 0.4, W: s.W * 0.6, L: s.L * 0.6, gates: 0, doors: 0, win: 0, slab: 0, pag: 0, piles: 0, mono: 0 }); }
  next = s;
  const from = anim ? anim.cur : cur;
  if (anim && anim.ctl) anim.ctl.stop();
  if (reduce || !window.RSKMotion) { cur = s; draw(s, s, 1); return; }
  const a = from;
  anim = { cur: a, ctl: null };
  anim.ctl = RSKMotion.run({ ms: 750, onUpdate: t => { anim.cur = mix(a, s, t); draw(a, s, t); },
    onComplete: () => { cur = s; anim = null; draw(s, s, 1); } });
}

let timer = 0;
const later = () => { clearTimeout(timer); timer = setTimeout(go, 60); };
const form = $('form');
['input', 'change'].forEach(ev => form.addEventListener(ev, e => { if (e.target.closest('[data-pane="angar"]')) later(); }));
// видна только на вкладке «Ангар»
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => { form.classList.toggle('noviz', b.dataset.t !== 'angar'); }));
// строим при появлении на экране
form.classList.toggle('noviz', (document.querySelector('.tab.on') || {dataset:{}}).dataset.t !== 'angar');
function webgl(){ try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
function init3d(){
  if (reduce && false) return;
  if (!webgl()) { ['v3load'].forEach(id => { const e = $(id); if (e) e.hidden = true; }); return; }
  const sc = document.createElement('script'); sc.src = '../assets/viz3d.min.js'; sc.async = true;
  sc.onload = () => {
    if (!window.RSKViz3D) return;
    const stage = $('viz3d'); let c = null;
    try { c = RSKViz3D.create(stage); } catch (e) { c = null; }
    if (!c) return;
    ctl3d = c; window.RSKViz = c; box.classList.add('is3d'); stage.hidden = false; $('v3bar').hidden = false; { const kp = $('kpplates'); if (kp) kp.hidden = false; } { const setTop = () => { const st = stage.getBoundingClientRect(), bx = box.getBoundingClientRect(); box.style.setProperty('--ovtop', Math.round(st.top - bx.top + box.scrollTop + 10) + 'px'); }; setTop(); if (window.ResizeObserver) { const ro = new ResizeObserver(setTop); ro.observe(box); ro.observe($('v3bar')); } window.addEventListener('resize', setTop); } $('v3hint').hidden = false;

    // Режим «приложение» на широком экране: плашки в шапке, слева прокручиваемая панель, справа модель на всё место.
    { const form = $('form'), plates = $('kpplates'), mq = window.matchMedia('(min-width:1300px)'); let pre = [], post = [], wrap = null;
      const res = $('result'), apply = () => { const noviz = form.classList.contains('noviz'), shown = !!res && !res.classList.contains('hidden'), on = mq.matches && !!ctl3d && !noviz && !shown, head = document.querySelector('.site-head .in'), fa = document.activeElement;
        document.body.classList.toggle('kpnoviz', noviz); document.body.classList.toggle('kpresult', shown); if (shown && window.docsUnlock) window.docsUnlock();
        if (on && $('viz').classList.contains('full') && $('v3x')) $('v3x').click();
        document.body.classList.toggle('kpapp', on);
        if (on && !wrap) { const vz = $('viz'); pre = []; post = [];
          Array.from(form.children).forEach(n => { if (n === plates || n === vz) return; (vz.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING ? post : pre).push(n); });
          wrap = document.createElement('div'); wrap.id = 'kpleft'; pre.concat(post).forEach(n => wrap.appendChild(n)); form.appendChild(wrap);
          if (head && plates) head.insertBefore(plates, head.children[1] || null); }
        else if (!on && wrap) { const vz = $('viz'); pre.forEach(n => form.insertBefore(n, vz)); post.forEach(n => form.appendChild(n)); wrap.remove(); wrap = null; if (plates) form.insertBefore(plates, form.firstChild); }
        if (fa && fa !== document.body && document.activeElement !== fa && document.body.contains(fa)) try { fa.focus({preventScroll: true}); } catch (e) {}
        window.dispatchEvent(new Event('resize')); };
      if (window.MutationObserver) { const mo = new MutationObserver(apply); mo.observe(form, {attributes: true, attributeFilter: ['class']}); if (res) mo.observe(res, {attributes: true, attributeFilter: ['class']}); }
      mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply); apply(); }

    // Районы по городу: при выборе города подставляем средний снеговой и ветровой район, клиент может поменять сам.
    { const SW = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0], WW = ['0.23', '0.30', '0.38', '0.48', '0.60', '0.73', '0.85'], RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
      const ci = $('c_city'), note = $('v_clim_note'); let last = '';
      const climOf = c => { if (typeof CLIM === 'undefined' || !c) return null; const k = CLIM.c[c[0] + '|' + (c[1] || '')] || CLIM.s[c[1] || '']; return k ? [+k[0], +k[1], !!CLIM.c[c[0] + '|' + (c[1] || '')]] : null; };
      const cn = x => String(x).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(), lab = c => c[0] + (c[1] ? ', ' + c[1] : '');
      const fill = () => { if (!ci || typeof RU_CITIES === 'undefined') return; const q = cn(ci.value); if (!q || q === last) return; let c = RU_CITIES.find(x => cn(lab(x)) === q); if (!c) { const h = RU_CITIES.filter(x => cn(x[0]) === q); if (h.length === 1) c = h[0]; } if (!c) return; last = q;
        const r = climOf(c), sr = $('v_snowReg'), wr = $('v_windReg'), rg = $('v_region'); if (!sr || !wr || !note) return;
        if (rg && !rg.dataset.user) rg.value = c[0];
        if (!r) { sr.value = '1.5'; wr.value = '0.30'; [sr, wr].forEach(e => e.dispatchEvent(new Event('change', { bubbles: true }))); note.hidden = false; note.textContent = 'Для города «' + c[0] + '» районов в справочнике нет. Поставлены III и II по умолчанию: выберите свои районы ниже.'; return; }
        sr.value = SW[Math.min(r[0], 8) - 1].toFixed(1); wr.value = WW[Math.min(r[1], 7) - 1]; [sr, wr].forEach(e => e.dispatchEvent(new Event('change', { bubbles: true })));
        note.hidden = false; note.textContent = 'По городу «' + c[0] + '» подставлено: снеговой район ' + RN[r[0] - 1] + ', ветровой район ' + RN[r[1] - 1] + (r[2] ? '' : ' (ориентир по другим городам региона, может отличаться)') + '. Это ориентир: можно выбрать другой район ниже, точное значение для площадки определяет проектировщик.'; };
      const rgEl = $('v_region'); if (rgEl) rgEl.addEventListener('input', e => { if (e.isTrusted) rgEl.dataset.user = '1'; });
      setInterval(fill, 300); if (ci) ['input', 'change', 'blur'].forEach(ev => ci.addEventListener(ev, () => setTimeout(fill, 50))); }
    const note = $('v3note'), setNote = t => { note.textContent = t || ''; note.hidden = !t; };
    c.onCrane((has, canLoad) => { $('v3rowc').hidden = !has; $('v3grab').hidden = !has || !canLoad; });
    c.onInfo(m => { if (m === 'cut:on' || m === 'cut:off') { const b = document.querySelector('[data-a="cut"]'); if (b) { b.classList.toggle('on', m === 'cut:on'); b.textContent = m === 'cut:on' ? 'Убрать разрез' : 'Фундамент в разрезе'; } } else setNote(m); });
    const touch = window.matchMedia('(hover: none)').matches;
    $('v3hint').textContent = touch ? 'Крутите одним пальцем, двумя — приближайте и двигайте. «Внутрь» — зайти в ангар.' : 'Крутите мышью. Колесо вперёд — приблизиться и зайти внутрь, назад — выйти. Правая кнопка — перемещение, клавиши W A S D — ходить.';
    let hintT = setTimeout(() => $('v3hint').classList.add('off'), 9000);
    stage.addEventListener('pointerdown', () => { clearTimeout(hintT); $('v3hint').classList.add('off'); });
    const mqc = window.matchMedia('(max-width: 699px)');
    const compact = () => mqc.matches && !box.classList.contains('full');
    const setFull = (on, fromPop) => { box.classList.toggle('full', on); document.documentElement.classList.toggle('viz-lock', on);
      try { if (on) history.pushState({ v3: 1 }, ''); else if (!fromPop && history.state && history.state.v3) history.back(); } catch (e) {}
      if (!on) { const eb = $('v3edit'); if (eb && eb.classList.contains('on')) { c.edit(false); eb.classList.remove('on'); eb.textContent = 'Расставить ворота и двери'; $('v3reset').hidden = true; } }
      c.setCompact(compact()); setTimeout(() => { c.resize(); c.outside(); }, 60); };
    window.addEventListener('popstate', () => { if (box.classList.contains('full')) setFull(false, true); });
    (mqc.addEventListener ? mqc.addEventListener('change', () => c.setCompact(compact())) : 0); c.setCompact(compact());
    if (reduce) $('v3crane').remove();
    document.querySelectorAll('#v3bar .hold').forEach(b => { const cmd = b.dataset.h, off = () => c.craneHold(cmd, false);
      b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} c.craneHold(cmd, true); });
      ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(ev => b.addEventListener(ev, off));
      b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) c.craneHold(cmd, true); } }); b.addEventListener('keyup', off); });
    const onBar1 = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'out') c.outside(); else if (a === 'in') c.enter(); else if (a === 'top' || a === 'gate' || a === 'side' || a === 'front' || a === 'end' || a === 'plan') c.view(a);
      else if (a === 'frame' || a === 'axes' || a === 'marks' || a === 'nodes') b.classList.toggle('on', c.toggleDraft(a));
      else if (a === 'cut') { const o = c.toggleCut(); b.classList.toggle('on', o); b.textContent = o ? 'Убрать разрез' : 'Фундамент в разрезе'; }
      else if (a === 'edit') { const o = c.edit(!b.classList.contains('on')); b.classList.toggle('on', o); b.textContent = o ? 'Готово' : 'Расставить ворота и двери'; $('v3reset').hidden = !o; if (o && !c.state().model.items.length) setNote('На модели пока нет ворот и дверей: добавьте их в полях слева.'); }
      else if (a === 'reset') c.resetLayout();
      else if (a === 'grab') c.craneGrab();
      else if (a === 'studio') { const o = c.toggleStudio(); b.classList.toggle('on', !o); b.textContent = o ? 'Показать окружение' : 'Убрать окружение'; }
      else if (a === 'pdir') { const o = c.setPanelDir(!b.classList.contains('on')); b.classList.toggle('on', o); b.textContent = o ? 'Панели: горизонтально' : 'Панели: вертикально'; }
      else if (a === 'walls') b.classList.toggle('on', c.toggleWalls());
      else if (a === 'crane') c.demoCrane();
      else if (a === 'gates') { const o = c.toggleGates(); b.classList.toggle('on', o); b.textContent = o ? 'Закрыть ворота и двери' : 'Открыть ворота и двери'; } };
    ['v3bar', 'kpplates'].forEach(id => { const el = $(id); if (el) el.addEventListener('click', onBar1); });
    if (typeof PANEL_OPTS !== 'undefined') ['v_roof', 'v_trim'].forEach(id => { const el = $(id); PANEL_OPTS.colors.forEach(c => { const o = document.createElement('option'); o.value = c[0]; o.textContent = 'RAL ' + c[0] + ' — ' + c[1]; el.appendChild(o); }); });
    { const PS = {rsk: [7024, 7024, ''], grey: [7004, 7004, 7024], green: [6005, 6005, 9003], sand: [1014, 8017, 8017]}, pe = $('v_preset'); if (pe) ['a_ral', 'v_roof', 'v_trim'].forEach(id => { const el = $(id); if (el) el.addEventListener('change', e => { if (e.isTrusted) pe.value = ''; }); });
    if (pe) pe.addEventListener('change', () => { const p = PS[pe.value]; if (!p) return; [['a_ral', p[0]], ['v_roof', p[1]], ['v_trim', p[2]]].forEach(([id, val]) => { const el = $(id); if (!el) return; if (val === '' || [...el.options].some(o => String(o.value) === String(val))) { el.value = String(val); el.dispatchEvent(new Event('change', {bubbles: true})); } }); }); }
    // Сведения, которые на цену не влияют, но менеджеру нужны: пристрой, антресоль, балкон, кран, ворота, фермы.
    window.RSKExtra = () => { try { const s = readState(), t = id => (($(id) || {}).selectedOptions || [{}])[0].textContent || '', o = [];
      if (s.ext) o.push('Пристрой ' + (s.extShape ? 'Г-образный' : 'прямой') + ': ' + s.extL + '×' + s.extD + ' м, высота ' + s.extH + ' м, этажей ' + s.extFl + (s.extShape ? ', второе крыло ' + s.extLeg + ' м' : ''));
      if (s.mez) o.push('Антресоль ' + s.mezL + '×' + (s.mezW || '—') + ' м, высота ' + s.mezH + ' м');
      if (s.bal) o.push('Балкон ' + s.balL + ' м, вынос ' + numv('v_bal_pr', 2, 0.8, 12) + ' м');
      if (s.crane && s.crane !== 'none') o.push('Кран: ' + t('a_crane') + ', ' + s.craneT + ' т');
      o.push('Ворота: ' + s.gates + ' шт., ' + s.gateSize + ' м, ' + t('a_gtype')); o.push('Фермы: ' + t('a_truss'));
      return o.join('; ').slice(0, 580); } catch (e) { return ''; } };
    // Предварительный расчёт (модуль RSKHangar): считает металл, панели и бетон по полям формы. Ставок нет, цена — «уточняется».
    // Открытые цены мелких позиций (prices-public.js). Цена ворот известна только для 4×4 м.
    const publicRates = st => { const r = Object.assign({}, window.RSK_PUBLIC_RATES || {}); if (st.gateSize !== '4x4') delete r.gate_per_piece; return r; };
    let ct = 0;
    const runCalc = () => {
      if (!window.RSKHangar || !window.RSKCalcResult) return;
      try {
        const s = readState(), N = (id, d, lo, hi) => numv(id, d, lo, hi), V = id => $(id).value;
        const slab = s.slab ? s.slabT : 0;
        const r = RSKHangar.calc({ length: s.L, span: s.W, eave: s.H, frame_step: N('v_frame', 6, 3, 18), cross_step: N('v_cross', 12, 3, 24), floors: +V('v_floors') || 1, floor_load: N('v_floorLoad', 4, 0, 15),
          slope: N('v_slope', 10, 0, 25), roof: V('v_roofType'), truss: V('a_truss'), snow: N('v_snow', 1.5, 0.5, 8), wind: N('v_wind', 0.3, 0.1, 3), steel: V('v_steel'),
          frost_depth: N('v_frost', 1.4, 0, 4), soil: V('v_soil'), soil_R: N('v_soilR', 0, 0, 1500), groundwater: V('v_gw'), heave: V('v_heave'),
          gates: s.gates, doors: s.doors, windows: Math.max(0, Math.round(s.win / 3.6)), gate_size: s.gateSize, crane_t: s.crane === 'none' ? 0 : s.craneT,
          plinth: $('v_plinth').checked ? 1 : 0, plinth_h: N('v_plinth_h', 0.6, 0, 2.5), plinth_w: N('v_plinth_w', 0.2, 0.12, 0.8), slab_mode: 'manual', slab_th: slab, slab_load: N('v_slabLoad', 1, 0.2, 15),
          annex: s.ext ? 1 : 0, annex_len: s.ext ? Math.min(s.extL, s.L - 1) : 0, annex_dep: s.ext ? s.extD : 0, annex_h: s.ext ? Math.min(Math.max(s.extH, annexFloors(s) > 1 ? annexFloors(s) * 3.2 : 0), s.H - 0.5) : 0, annex_floors: annexFloors(s), annex_shape: s.ext && s.extShape ? 1 : 0, annex_leg: s.ext && s.extShape ? Math.min(s.extLeg, 40) : 0, annex_leg_w: s.ext && s.extShape ? Math.min(s.extD, Math.min(s.extL, s.L - 1)) : 0, annex_load: 10 * N('v_annex_load', 0.5, 0.2, 15), mezz: s.mez ? 1 : 0, mezz_area: s.mez ? Math.min(s.mezL, s.L) * Math.min(s.mezW || s.W, s.W) : 0, mezz_load: N('v_mez_load', 400, 100, 3000),
          wall_panel_thk: +s.wallThk || 0, col_profile: ($('v_colProf') || {}).value || '', rafter_profile: ($('v_rafProf') || {}).value || '', edge_profile: ($('v_edgeProf') || {}).value || '', no_slab: false, floor_type: s.slab ? 'monolith' : s.pag ? 'pag' : 'other', piles_per_column: s.piles ? s.pilesN : 0, no_foundation: s.piles ? true : false, pile_rate_includes_material: false, gamma_f: N('v_gamma', 1.2, 1, 1.6), soil_state: (V('v_soilState') === 'dense' || V('v_soilState') === 'loose') ? V('v_soilState') : '', bearing_depth: N('v_bearing', 0, 0, 30), slab_point_load: N('v_slab_lift', 0, 0, 40) * 9.81, slab_kbed: N('v_slab_kbed', 0, 0, 200) * 1000, balcony: s.bal ? 1 : 0, balcony_area: s.bal ? s.balL * s.balP : 0, balcony_load: N('v_bal_load', 400, 100, 1500) }, RSKHangar.applyPrices({ rates: publicRates(s) }, { priceVisible: document.body.classList.contains('kpresult') }));
        const res = r && r.result ? JSON.parse(JSON.stringify(r.result)) : null;
        if (!res) throw 0;
        const bad = (res.envelope && res.envelope.wallNetM2 <= 0) ? 'Проёмы не помещаются в стены: уменьшите число ворот, дверей или окон.' : r.outOfTable || res.outOfTable ? 'Для таких размеров и нагрузок нужен расчёт конструктора: сечение выходит за таблицу.' : '';
        if (bad) { res.metalT = null; res.panelsM2 = null; res.concreteM3 = null; res.steel = null; res.envelope = null; res.concrete = null; res.warning = bad; }
        else if (s.piles && res.concrete) { res.concreteM3 = (res.concreteM3 || 0) - (res.concrete.foundationM3 || 0); res.concrete.foundationM3 = null; res.concrete.foundationRebarT = null; res.concrete.foundationEngineerM3 = null; res.foundations = { type: 'винтовые сваи (объём уточняется)' }; dropPrice(res, q => /^(Фундаменты|Арматура фундаментов)/.test(q.name)); }
        if (!bad && !s.slab) { const SL = /песок|щебень|xps|геотекстиль|мембран|арматура плиты|проволок|фиксатор|лента|краевая|герметиз/i; dropPrice(res, q => q.group !== 'annex' && SL.test(q.name) && !/цоколя/i.test(q.name)); if (res.concrete) res.concrete.slabSpec = null; }
        window.__lastCalc = { result: res, raw: r.raw }; window.RSKCalcResult(res);
      } catch (e) { window.__lastCalc = null; window.RSKCalcResult(null); }
    };
    [['v_snowReg', 'v_snow'], ['v_windReg', 'v_wind']].forEach(p => { const sl = $(p[0]); if (sl) sl.addEventListener('change', () => { $(p[1]).value = sl.value; $(p[1]).dispatchEvent(new Event('input', { bubbles: true })); }); });
    form.addEventListener('input', () => { clearTimeout(ct); ct = setTimeout(runCalc, 400); }); form.addEventListener('change', () => { clearTimeout(ct); ct = setTimeout(runCalc, 400); }); setTimeout(runCalc, 600);
    // Назад / Вперёд, сохранить и загрузить конфигурацию, сброс (только поля ангара)
    const pane = form.querySelector('[data-pane="angar"]') || form, fields = () => [...pane.querySelectorAll('input,select')].filter(e => e.type !== 'file' && (e.id || e.type === 'radio'));
    const snap = () => { const o = {}; fields().forEach(e => { if (e.type === 'radio') { if (e.checked) o['r:' + e.name] = e.value; } else o[e.id] = e.type === 'checkbox' ? e.checked : e.value; }); return JSON.stringify(o); };
    const setField = (e, val) => { if (e.tagName === 'SELECT') { if ([...e.options].some(o => o.value === String(val))) e.value = String(val); } else if (e.type === 'checkbox') e.checked = !!val;
      else if (e.type === 'number') { let x = parseFloat(val); if (isFinite(x)) { if (e.min !== '') x = Math.max(+e.min, x); if (e.max !== '') x = Math.min(+e.max, x); e.value = x; } } else e.value = String(val).slice(0, 80); };
    const apply = js => { const o = JSON.parse(js); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; const fs = fields(); let known = 0;
      const fire = id => { const e = $(id); if (e) e.dispatchEvent(new Event('change', { bubbles: true })); };
      fs.filter(e => e.type !== 'radio' && e.id === 'a_core' && e.id in o).forEach(e => { setField(e, o[e.id]); known++; }); fire('a_core');
      fs.forEach(e => { if (e.type === 'radio') { const k = 'r:' + e.name; if (k in o) { e.checked = e.value === String(o[k]); if (e.checked) known++; } } else if (e.id !== 'a_core' && e.id in o) { setField(e, o[e.id]); known++; } });
      if (!known) throw 0;
      ['a_ext'].forEach(fire); form.dispatchEvent(new Event('change', { bubbles: true })); };
    const base = snap(); let hist = [base], pos = 0, lock = false, ht = 0;
    const btns = () => { const u = $('v3undo'), r = $('v3redo'); if (u) u.disabled = pos <= 0; if (r) r.disabled = pos >= hist.length - 1; };
    const record = () => { if (lock) return; const s2 = snap(); if (s2 === hist[pos]) return; hist = hist.slice(0, pos + 1); hist.push(s2); if (hist.length > 60) hist.shift(); pos = hist.length - 1; btns(); };
    ['input', 'change'].forEach(ev => pane.addEventListener(ev, () => { clearTimeout(ht); ht = setTimeout(record, 700); }));
    const goCfg = js => { lock = true; try { apply(js); clearTimeout(ht); hist[pos] = snap(); return true; } catch (e) { return false; } finally { setTimeout(() => { clearTimeout(ht); lock = false; btns(); }, 50); } };
    window.RSKConfig = { undo() { clearTimeout(ht); record(); if (pos > 0) { pos--; goCfg(hist[pos]); } }, redo() { clearTimeout(ht); record(); if (pos < hist.length - 1) { pos++; goCfg(hist[pos]); } }, reset() { goCfg(base); hist = [base]; pos = 0; btns(); },
      save() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([snap()], { type: 'application/json' })); a.download = 'angar-konfiguraciya.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
      load(file) { const fr = new FileReader(); fr.onload = () => { if (goCfg(String(fr.result))) setTimeout(record, 900); else setNote('Файл не подошёл: это не сохранённая конфигурация.'); }; fr.readAsText(file); } };
    const mzb = () => { ['v3btnmez', 'kpdmez'].forEach(id => { const b = $(id); if (b) b.disabled = !$('v_mez').checked; }); }; pane.addEventListener('change', mzb); mzb();
    const leg = () => { const l = $('v3leg'); if (l) l.hidden = !document.querySelector('[data-a="frame"].on,[data-a="axes"].on,[data-a="marks"].on,[data-a="nodes"].on'); };
    // Документы (КМ, АР, КЖ, антресоль, КМД, отчёт) открываются только после расчёта проекта (решение владельца 24.12.2026).
    let docsSnap = null; const DOCA = /^(km|ar|kzh|mez|kmd|kmdx|pdf)$/;
    const docsOpen = () => docsSnap !== null && snap() === docsSnap;
    const docsUI = () => { const ok = docsOpen(); document.querySelectorAll('#kpplates [data-a], #kpdocs [data-a]').forEach(b => { if (DOCA.test(b.dataset.a)) { b.classList.toggle('locked', !ok); b.title = ok ? '' : 'Доступно после расчёта: укажите город, телефон и нажмите «Получить КП»'; } }); };
    window.docsUnlock = () => { docsSnap = snap(); docsUI(); };
    pane.addEventListener('input', docsUI); pane.addEventListener('change', docsUI); docsUI();
    const onBar2 = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (DOCA.test(a) && !docsOpen()) { setNote('КМ, АР, КЖ, КМД и отчёт открываются после расчёта: заполните данные, укажите город и телефон и нажмите «Получить КП».'); const g = $('c_name') || $('go'); if (g) g.scrollIntoView({behavior: 'smooth', block: 'center'}); return; } { const dt = b.closest('details'); if (dt) dt.removeAttribute('open'); }
      if (a === 'undo') RSKConfig.undo(); else if (a === 'redo') RSKConfig.redo(); else if (a === 'save') RSKConfig.save(); else if (a === 'rst') RSKConfig.reset(); else if (a === 'pdf') window.RSKReport(); else if (/^(km|ar|kzh|mez|kmd|kmdx)$/.test(a)) { if (window.RSKDocs && window.RSKDocsData) window.RSKDocs.run(a, window.RSKDocsData()); else setNote('Документы строятся вместе с 3D-моделью: откройте страницу в браузере с поддержкой WebGL.'); } else if (a === 'load') $('v3file').click(); setTimeout(leg, 0); };
    ['v3bar', 'kpplates', 'kpdocs'].forEach(id => { const el = $(id); if (el) el.addEventListener('click', onBar2); });
    { const pg = $('plgo'); if (pg) pg.addEventListener('click', () => { const g = $('c_name') || $('go'), vz = $('viz'), x = $('v3x'); if (vz && vz.classList.contains('full') && x) x.click(); if (g) setTimeout(() => { g.scrollIntoView({behavior: 'smooth', block: 'center'}); setTimeout(() => g.focus({preventScroll: true}), 500); }, 150); }); }
    document.addEventListener('click', e => { document.querySelectorAll('.v3menu[open]').forEach(d => { if (!d.contains(e.target)) d.removeAttribute('open'); }); });
    document.querySelectorAll('.v3menu').forEach(d => d.addEventListener('toggle', () => { if (d.open) document.querySelectorAll('.v3menu[open]').forEach(o => { if (o !== d) o.removeAttribute('open'); }); }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const op = document.querySelectorAll('.v3menu[open]'); if (op.length) { op.forEach(d => d.removeAttribute('open')); e.stopImmediatePropagation(); } } }, true);
    const vf = $('v3file'); if (vf) vf.addEventListener('change', () => { if (vf.files[0]) RSKConfig.load(vf.files[0]); vf.value = ''; });
    // Отчёт PDF: открывается окно печати, «Сохранить как PDF». Цены только при priceVisible === true.
    window.RSKDocsData = () => { runCalc(); const g = window.RSKViz && RSKViz.geometry ? RSKViz.geometry() : null; const sel = id => (($(id) || {}).value); return { s: readState(), calc: window.__lastCalc, geo: g, f: { step: numv('v_frame', 6, 3, 18), cross: numv('v_cross', 12, 3, 24), slope: numv('v_slope', 10, 0, 25), roof: sel('v_roofType') || 'gable', purlin: parseFloat(sel('v_purlinStep')) || 3, snow: numv('v_snow', 1.5, 0.5, 8), wind: numv('v_wind', 0.3, 0.1, 3), steel: sel('v_steel') || 'S245', mezLoad: numv('v_mez_load', 400, 100, 3000), plinth: $('v_plinth').checked ? numv('v_plinth_h', 0.6, 0, 2.5) : 0, plinthW: numv('v_plinth_w', 0.2, 0.12, 0.8), frost: numv('v_frost', 1.4, 0, 4), floorLoad: numv('v_slabLoad', 1, 0.2, 15) } }; };
    window.RSKReport = () => {
      runCalc(); const r = window.__lastCalc && window.__lastCalc.result; if (!r || r.metalT == null) { setNote('Отчёт недоступен: ' + (r && r.warning ? r.warning : 'расчёт ещё не готов, подождите секунду.')); return; }
      const s = readState(), esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
      const n = (x, d) => (x == null || !isFinite(x)) ? '—' : Number(x).toLocaleString('ru-RU', { maximumFractionDigits: d == null ? 1 : d });
      const img = (window.RSKViz && RSKViz.snapshot && RSKViz.snapshot()) || '';
      const row = (a, b) => '<tr><td>' + esc(a) + '</td><td>' + esc(b) + '</td></tr>';
      const par = [['Размеры (длина × ширина × высота)', n(s.L) + ' × ' + n(s.W) + ' × ' + n(s.H) + ' м'], ['Площадь', n(s.L * s.W, 0) + ' м²'], ['Назначение', s.use], ['Фермы', (($('a_truss').selectedOptions[0] || {}).textContent || '—')], ['Кран', s.crane === 'none' ? 'нет' : (($('a_crane').selectedOptions[0] || {}).textContent || '—')],
        ['Ворота / двери', s.gates + ' / ' + s.doors], ['Окна', n(s.win, 0) + ' м²'], ['Фундамент', s.fundName], ['Пол', s.floorName], ['Стеновые / кровельные панели', s.wallThk + ' / ' + s.roofThk + ' мм, ' + s.core], ['Цвет стен', s.ralName],
        ['Снег / ветер', n(numv('v_snow', 1.5, 0.5, 8)) + ' / ' + n(numv('v_wind', 0.3, 0.1, 3)) + ' кПа'], ['Грунт', ($('v_soil').selectedOptions[0] || {}).textContent || '—'],['Регион', $('v_region').value || '—']].map(q => row(q[0], q[1])).join('');
      const spec = [['Металлоконструкции', n(r.metalT) + ' т (' + n(r.steel && r.steel.kgPerM2, 0) + ' кг/м² корпуса, без пристроя)'], ['Сечение колонны / ригеля, высота', n(r.steel && r.steel.columnSectionH, 0) + ' / ' + n(r.steel && r.steel.rafterSectionH, 0) + ' мм'],
        ['Стеновые панели (нетто)', n(r.envelope && r.envelope.wallNetM2, 0) + ' м²'], ['Кровельные панели', n(r.envelope && r.envelope.roofM2, 0) + ' м²'], ['Проёмы', n(r.envelope && r.envelope.openingsCount, 0) + ' шт., ' + n(r.envelope && r.envelope.openingsM2, 0) + ' м²'],
        ['Плита пола', n(r.concrete && r.concrete.slabM3) + ' м³'], ['Цоколь', n(r.concrete && r.concrete.plinthM3) + ' м³'], ['Фундаменты, расчёт конструктора (с учётом моментов)', r.concrete && r.concrete.foundationEngineerM3 != null ? n(r.concrete.foundationEngineerM3) + ' м³' : '—'], ['Фундаменты', n(r.concrete && r.concrete.foundationM3) + ' м³, ' + esc(r.foundations && r.foundations.type)], ['Арматура фундаментов', n(r.concrete && r.concrete.foundationRebarT, 2) + ' т'], ].concat(r.concrete && r.concrete.annexM3 ? [['Бетон пристроя', n(r.concrete.annexM3) + ' м³']] : [], [['Бетон всего', n(r.concreteM3) + ' м³']]);;
      { const pcs = (r.profileCheck || []).map(c => c.element + ' ' + c.profile + (/сварн/i.test(c.profile) ? ' (сварной аналог, требует подтверждения конструктором)' : '') + (c.ok === false ? ' — выбранный профиль не проходит (масса показана по выбранному, нужен не меньше ' + c.auto + ')' : '')); if (pcs.length) spec.push(['Профили (предварительно)', pcs.join('; ')]); if (r.designerRequired && r.designerNote) spec.push(['Нужен расчёт конструктора', r.designerNote]); if (r.slabNote) spec.push(['Плита', r.slabNote]); if (r.annex) spec.push(['Пристрой (предварительно)', 'стены ' + n(r.annex.wallM2, 0) + ' м², кровля ' + n(r.annex.roofM2, 0) + ' м², плита ' + n(r.annex.slabM3) + ' м³, цоколь ' + n(r.annex.plinthM3) + ' м³, фундамент ' + n(r.annex.foundationM3) + ' м³; ' + (r.annex.note || '')]); if (r.concrete && r.concrete.needsConfirmation && r.concrete.needsConfirmation.length) spec.push(['Требует подтверждения', r.concrete.needsConfirmation.join('; ')]); }
      const specH = spec.map(q => row(q[0], q[1])).join('');
      let price = '<p>Стоимость рассчитает менеджер по вашей заявке.</p>';
      if (r.priceItems && r.priceItems.length) { const pr = r.priceItems.map(q => '<tr><td>' + esc(q.name) + '</td><td>' + (q.qty != null ? esc(n(q.qty, 1) + ' ' + (q.unit || '')) : '') + '</td><td>' + (r.priceVisible === true && q.sumRub != null ? esc(n(q.sumRub, 0)) + ' ₽' : 'цена уточняется') + '</td></tr>').join(''); price = '<table>' + pr + '</table>'; price += '<p><b>Итоговая стоимость уточняется:</b> её назовёт менеджер после проверки расчёта.</p>'; if (r.pendingItems && r.pendingItems.length) price += '<p>Цена уточняется по позициям: ' + esc(r.pendingItems.join('; ')) + '.</p>'; }
      const doc = '<!doctype html><meta charset="utf-8"><title>Отчёт по ангару — РСК Групп</title><style>body{font:13px/1.45 Montserrat,Arial,sans-serif;color:#211F24;margin:24px}h1{font-size:20px;margin:0 0 4px}h2{font-size:14px;color:#A0742C;margin:18px 0 6px}table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #e5ddd0;padding:5px 6px}td:first-child{width:46%;color:#555}.w{border:1px solid #802028;color:#802028;padding:8px 10px;border-radius:6px;margin:14px 0}img{max-width:100%;border-radius:8px;border:1px solid #e5ddd0}.f{margin-top:18px;font-size:12px;color:#555}</style>'
        + '<h1>Предварительный расчёт ангара</h1><div>РСК Групп · ' + esc(new Date().toLocaleDateString('ru-RU')) + '</div>' + (img ? '<h2>Модель</h2><img src="' + img + '">' : '')
        + '<h2>Параметры</h2><table>' + par + '</table><h2>Объёмы</h2><table>' + specH + '</table><h2>Стоимость</h2>' + price
        + '<div class="w">' + esc(r.warning || 'Предварительный расчёт. Строить по нему нельзя без проверки конструктором.') + '</div><div class="f">Контакты: +7 981 908-22-97, rsk-47@bk.ru</div>';
      let fr = document.getElementById('v3rep'); if (fr) fr.remove();
      fr = document.createElement('iframe'); fr.id = 'v3rep'; fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(fr);
      fr.srcdoc = doc; fr.onload = () => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { setNote('Не удалось открыть печать.'); } };
    };
    const rt = $('v_roofType'), tr = $('a_truss'); if (rt && tr) rt.addEventListener('change', () => { if (rt.value === 'mono') tr.value = 'odnoskatnye'; else if (tr.value === 'odnoskatnye') tr.value = 'sploshnye'; tr.dispatchEvent(new Event('change', { bubbles: true })); });
    const stopAll = () => c.craneHold('', false); window.addEventListener('blur', stopAll); document.addEventListener('visibilitychange', stopAll);
    $('v3full').addEventListener('click', () => setFull(true));
    $('v3x').addEventListener('click', () => setFull(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('full')) setFull(false); });
    c.resize(); go();
  };
  document.head.appendChild(sc);
}
const dropPrice = (res, test) => { if (!res.priceItems) return; const oldF = res.priceFilledRub, keep = res.priceItems.filter(q => !test(q)), gone = res.priceItems.filter(test).map(q => q.name); res.priceItems = keep; if (res.pendingItems) res.pendingItems = res.pendingItems.filter(nm => !gone.includes(nm) && !test({ name: nm, group: 'main' })); if (oldF != null) { const sum = g => keep.filter(q => (g ? q.group === g : true) && q.sumRub != null).reduce((a, q) => a + q.sumRub, 0), nf = Math.round(sum()), k = oldF > 0 ? nf / oldF : 1; res.priceFilledRub = nf; res.priceMainFilledRub = Math.round(sum('main')); if (res.priceAnnexFilledRub != null) res.priceAnnexFilledRub = Math.round(sum('annex')); ['priceRub', 'priceTotalRub'].forEach(f => { if (res[f] != null) res[f] = Math.round(res[f] * k); }); } };
const validate = () => { document.querySelectorAll('#form input[type=number][min][max]').forEach(el => {
  let m = el.parentNode.querySelector(':scope > .fielderr'); const hidden = !el.offsetParent || el.disabled || /^v_/.test(el.id) || (el.placeholder && el.value.trim() === '');
  const raw = el.value.trim(), x = parseFloat(raw.replace(',', '.')), mn = +el.min, mx = +el.max; let msg = '';
  if (!hidden) { if (raw === '') msg = 'Заполните поле'; else if (isNaN(x)) msg = 'Введите число'; else if (x < mn || x > mx) msg = 'Допустимо от ' + mn + ' до ' + mx; }
  el.classList.toggle('bad', !!msg);
  if (msg) { if (!m) { m = document.createElement('div'); m.className = 'fielderr'; m.setAttribute('role', 'alert'); el.after(m); } m.textContent = msg; } else if (m) m.remove();
}); };
form.addEventListener('input', validate); form.addEventListener('change', () => { validate(); setTimeout(validate, 80); }); setTimeout(validate, 500);
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#go'); if (!b) return; validate(); const bad = document.querySelector('#form input[type=number].bad'); if (!bad) return; e.stopImmediatePropagation(); e.preventDefault(); const er = $('err'); if (er) er.textContent = 'Исправьте красные поля: ' + (bad.parentNode.querySelector('label') ? bad.parentNode.querySelector('label').textContent.trim() : '') + '. ' + ((bad.parentNode.querySelector('.fielderr') || {}).textContent || ''); bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); try { bad.focus({ preventScroll: true }); } catch (x) {} }, true);
const start = () => { go(); init3d(); };
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(); } }); io.observe(box); } else start();
})();
