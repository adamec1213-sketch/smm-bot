/* Собственный предварительный расчёт ангара. НЕ проект: строить по нему нельзя без проверки конструктором.
   Использование:  const r = RSKHangar.calc(params, {rates:{...}, vatPercent:null});  RSKCalcResult(r.result);
   Ставки в этот файл не вшиты: передаются снаружи (rates). Пустая ставка (null) = «цена уточняется». */
(function (root) {
  var E = 20600, G = 0.30, KOEF = 1.37;
  var SOIL_R = {rock:800,gravel:500,sand_coarse:400,sand_medium:300,sand_fine:250,sand_silty:150,sandy_loam:220,loam:200,clay:250,fill:120,peat:0};
  var P = [];
  (function () {
    for (var h = 300; h < 1600; h += 50) [12,16,20,25,32,40].forEach(function (tf) { [8,10,12].forEach(function (tw) {
      var b = Math.min(Math.max(Math.round(h * 0.35 / 10) * 10, 160), 500), hw = h - 2 * tf, A = 2 * b * tf + hw * tw;
      var Ix = (tw * Math.pow(hw, 3) / 12 + 2 * (b * Math.pow(tf, 3) / 12 + b * tf * Math.pow((h - tf) / 2, 2))) / 1e4;
      var Iy = (2 * tf * Math.pow(b, 3) / 12 + hw * Math.pow(tw, 3) / 12) / 1e4;
      P.push({h:h, A:A/100, Ix:Ix, W:Ix/(h/20), m:A*7850/1e6, ix:Math.sqrt(Ix/(A/100)), iy:Math.sqrt(Iy/(A/100)), wt:hw/tw, ft:(b/2)/tf});
    }); });
    P.sort(function (a, b) { return a.m - b.m; });
  })();
  function num(x, d) { var v = parseFloat(x); return isNaN(v) ? (d === undefined ? 0 : d) : v; }
  function chi(lam, Ry) { var lb = lam * Math.sqrt(Ry / E), Ph = 0.5 * (1 + 0.34 * (lb - 0.2) + lb * lb);
    return 1 / (Ph + Math.sqrt(Math.max(Ph * Ph - lb * lb, 1e-9))); }
  function pickRafter(M, I, Ry) { var k = Math.sqrt(E / Ry);
    for (var i = 0; i < P.length; i++) { var s = P[i];
      if (s.W >= M / (Ry * .95) && s.Ix >= I && s.wt <= 5 * k && s.ft <= 0.5 * k) return [i, false]; }
    return [P.length - 1, true]; }
  function pickColumn(N, M, I, h, Ry) { var k = Math.sqrt(E / Ry);
    for (var i = 0; i < P.length; i++) { var s = P[i];
      var ch = Math.min(chi(2 * h * 100 / s.ix, Ry), chi(Math.min(h * 100, 300) / s.iy, Ry));
      if (N / (ch * s.A) + M / s.W <= Ry * .95 && s.Ix >= I && s.wt <= 5 * k && s.ft <= 0.5 * k) return [i, false]; }
    return [P.length - 1, true]; }
  function interp(x, xs, ys) { if (x <= xs[0]) return ys[0]; for (var i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i-1] + (ys[i]-ys[i-1]) * (x-xs[i-1]) / (xs[i]-xs[i-1]); return ys[ys.length-1]; }
  function steel(span, length, h, sg, wind, crane, step, roof, ry) {
    var mu = roof === 2 ? 1.15 : 1, s0 = 0.7 * sg * mu, g = G + (roof === 2 ? 0.05 : 0);
    var qd = (1.2 * g + 1.4 * s0) * step, qn = (g + s0) * step;
    var M = qd * span * span / 10 * 100, Ir = 5 * qn / 100 * Math.pow(span * 100, 4) / (384 * E) / (span * 100 / 250) * 0.5;
    var r = pickRafter(M, Ir, ry), ir = r[0], b1 = r[1];
    var Pc = crane > 0 ? 1.2 * 10 * (1.3 * crane + 1 + 0.05 * span) : 0;
    var hc = roof === 1 ? h + span * Math.tan(6 * Math.PI / 180) / 2 : h;
    var N = qd * span / 2 + 1.2 * 0.9 * hc + Pc, wq = 1.4 * wind * 0.8 * step;
    var Mc = wq * hc * hc / 2 * 100 + 0 * hc * 100 * 0.5 + Pc * 0.5 * 50 + M;
    var Ic = (wq / 1.4) / 100 * Math.pow(hc * 100, 4) / (8 * E) / (hc * 100 / 150);
    var c = pickColumn(N, Mc, Ic, hc, ry), ic = c[0], b2 = c[1];
    var nf = Math.ceil(length / step) + 1;
    var purW = (1.2 * g + 1.4 * s0) * 1.5 * step * step / 8 * 100 / (ry * .95);
    var pm = interp(purW, [0,60,120,200,400,800], [5,8,11,15,24,40]);
    var mPurl = pm * length * (span * 1.02 / 1.5 + 1);
    var mCb = crane > 0 ? 2 * length * (25 + 6 * crane) * (step / 6) : 0;
    var mBr = 0.35 * length * span + 4.0 * (2 * (span + length) * hc) / 6;
    return {colN:N, rafEach:P[ir].m * span * 1.02, colEach:P[ic].m * hc, other:mPurl + mCb + mBr, frames:nf, colH:P[ic].h, rafH:P[ir].h,
            uplift:Math.max(1.4 * wind * step * span * 0.3 - 0.9 * g * span * step / 2, 0), bad:b1 || b2};
  }
  function foundations(p, Ncol, kOut, kIn) {
    var R = num(p.soil_R); if (R <= 0) R = SOIL_R[String(p.soil || '')] !== undefined ? SOIL_R[String(p.soil)] : 150;
    var weak = R < 100 || (String(p.groundwater || '') === 'lt1' && R < 250) || String(p.heave || '') === 'excessive';
    var vol = 0, piles = 0;
    [[Ncol, kOut], [Ncol * 2, kIn]].forEach(function (a) { var N = a[0], k = a[1]; if (k <= 0) return;
      var side, t;
      if (weak) { var np = Math.max(2, Math.ceil(1.2 * N / 250)); side = Math.max(1.2, Math.sqrt(np) * 0.9 + 0.4); t = 0.6; piles += np * k; }
      else { var A = 1.15 * N / R; side = Math.max(1.0, Math.ceil(Math.sqrt(A) * 10) / 10); t = side < 2 ? 0.5 : side < 3 ? 0.6 : 0.8; }
      vol += k * side * side * t; });
    return {found_m3:vol, piles:piles, rebar_kg:vol * 90, R:R, piled:weak};
  }
  function sz(s, d) { var m = String(s).toLowerCase().replace('х', 'x').split('x'); var a = parseFloat(m[0]), b = parseFloat(m[1]); return (isNaN(a) || isNaN(b)) ? d : a * b; }
  function calc(p, opts) {
    opts = opts || {};
    var L = num(p.length), B = num(p.span), h = num(p.eave), step = num(p.frame_step, 6), slope = num(p.slope, 10), roof = p.roof || 'gable';
    var snow = num(p.snow), wind = num(p.wind), crane = num(p.crane_t), ry = p.steel === 'S355' ? 33.5 : 24;
    var t = Math.tan(slope * Math.PI / 180), c = Math.cos(slope * Math.PI / 180), roofArea, gable;
    if (roof === 'gable') { roofArea = L * B / c; gable = 2 * 0.5 * B * (B / 2 * t); }
    else if (roof === 'mono') { roofArea = L * B / c; gable = 2 * 0.5 * B * (B * t); }
    else { roofArea = L * B; gable = 0; }
    var gross = 2 * (L + B) * h + gable;
    var ng = Math.trunc(num(p.gates)), nd = Math.trunc(num(p.doors)), nw = Math.trunc(num(p.windows));
    var openA = ng * sz(p.gate_size, 12) + nd * sz(p.door_size, 1.8) + nw * sz(p.window_size, 3.6);
    var plH = p.plinth ? num(p.plinth_h) : 0, net = gross - openA - plH * 2 * (L + B);
    var rf = {gable:0, mono:1, flat:2}[roof], cs = num(p.cross_step), n = cs > 0 ? Math.max(1, Math.round(B / cs)) : 1;
    var s = steel(B / n, L, h, snow / 0.7, wind, crane, step, rf, ry);
    var frame = n * s.rafEach + (2 + 1.5 * (n - 1)) * s.colEach;
    var massT = KOEF * (s.frames * frame + n * s.other) / 1000;
    var fnd = foundations(p, s.colN, 2 * s.frames, (n - 1) * s.frames);
    var floors = Math.trunc(num(p.floors, 1)), q = num(p.floor_load, 4), extra = 0;
    if (floors > 1) extra += (floors - 1) * (B * L * (8 + 2 * q) + s.frames * (n + 1) * s.colEach / 2);
    if (p.annex) extra += num(p.annex_area) * (30 + 6 * num(p.annex_load, 2));
    if (p.mezz) extra += num(p.mezz_area) * (10 + 0.04 * num(p.mezz_load, 400));
    if (p.balcony) extra += num(p.balcony_area) * (15 + 0.03 * num(p.balcony_load, 400));
    massT += extra * KOEF / 1000;
    var area = L * B, th;
    if (p.slab_mode === 'manual') th = num(p.slab_th, 200);
    else { var ql = num(p.slab_load, 1.5) * 10 + 25 * 0.2; th = Math.min(400, Math.max(120, Math.round((100 + 4 * ql) / 10) * 10)); }
    var slab = area * th / 1000, plinth = p.plinth ? 2 * (L + B) * plH * num(p.plinth_w, 0.3) : 0;
    var res = {spans:n, mass_t:massT, wall_gross:gross, wall_net:net, roof_area:roofArea, open_area:openA, open_count:ng + nd + nw,
      slab_m3:slab, slab_mm:th, plinth_m3:plinth, found_m3:fnd.found_m3, piles:fnd.piles, found_rebar_kg:fnd.rebar_kg, soil_R:fnd.R, piled:fnd.piled,
      column_h:s.colH, rafter_h:s.rafH, uplift_kN:s.uplift, footprint:area, steel_kg_m2:massT * 1000 / (area * floors), out_of_table:s.bad};
    return {raw: res, result: toResult(res, opts)};
  }
  function toResult(r, opts) {
    var rates = opts.rates || {}, items = [
      ['Металлоконструкции','metal_per_ton',r.mass_t,'т'], ['Стеновые панели','wall_panel_per_m2',r.wall_net,'м²'],
      ['Кровельные панели','roof_panel_per_m2',r.roof_area,'м²'], ['Плита пола','concrete_slab_per_m3',r.slab_m3,'м³'],
      ['Цоколь','concrete_plinth_per_m3',r.plinth_m3,'м³'], ['Фундаменты','concrete_foundation_per_m3',r.found_m3,'м³'],
      ['Арматура фундаментов','rebar_per_ton',r.found_rebar_kg / 1000,'т'],
      ['Монтаж металла','installation_metal_per_ton',r.mass_t,'т'], ['Монтаж панелей','installation_panels_per_m2',r.wall_net + r.roof_area,'м²']];
    var list = [], sum = 0, pending = [];
    items.forEach(function (it) { var rate = rates[it[1]]; var hasRate = rate !== null && rate !== undefined && rate !== '';
      if (hasRate) { var s = it[2] * rate; sum += s; list.push({name:it[0], qty:it[2], unit:it[3], rate:rate, sumRub:s}); }
      else { pending.push(it[0]); list.push({name:it[0], qty:it[2], unit:it[3], rate:null, sumRub:null, note:'цена уточняется'}); } });
    ['overheadPercent','profitPercent','vatPercent'].forEach(function (k) { var v = opts[k]; if (v !== null && v !== undefined) sum *= 1 + v / 100; });
    var anyRate = list.some(function (x) { return x.rate !== null; });
    return {
      metalT: round(r.mass_t, 1), panelsM2: Math.round(r.wall_net + r.roof_area), concreteM3: round(r.slab_m3 + r.plinth_m3 + r.found_m3, 1),
      priceRub: anyRate ? Math.round(sum) : null, priceVisible: !!opts.priceVisible && anyRate, priceIncomplete: pending.length > 0, priceItems: list, pendingItems: pending,
      steel: {massT: round(r.mass_t, 2), kgPerM2: round(r.steel_kg_m2, 1), spans: r.spans, columnSectionH: r.column_h, rafterSectionH: r.rafter_h},
      envelope: {wallGrossM2: round(r.wall_gross, 0), wallNetM2: round(r.wall_net, 0), roofM2: round(r.roof_area, 0), openingsM2: round(r.open_area, 1), openingsCount: r.open_count},
      concrete: {slabM3: round(r.slab_m3, 1), slabMm: r.slab_mm, plinthM3: round(r.plinth_m3, 1), foundationM3: round(r.found_m3, 1), foundationRebarT: round(r.found_rebar_kg / 1000, 2)},
      foundations: {type: r.piled ? 'свайные с ростверком' : 'отдельные', piles: r.piles, soilRkPa: r.R, upliftKnPerColumn: round(r.uplift_kN, 0)},
      preliminary: true, warning: 'Предварительный расчёт. Строить по нему нельзя без проверки конструктором.', outOfTable: r.out_of_table };
  }
  function round(x, d) { var k = Math.pow(10, d); return Math.round(x * k) / k; }
  root.RSKHangar = {calc: calc, version: '0.2-preliminary'};
  if (typeof module !== 'undefined') module.exports = root.RSKHangar;
})(typeof window !== 'undefined' ? window : globalThis);
