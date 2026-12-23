/* Собственный предварительный расчёт ангара. НЕ проект: строить по нему нельзя без проверки конструктором.
   Использование:  const r = RSKHangar.calc(params, {rates:{...}, vatPercent:null});  RSKCalcResult(r.result);
   Ставки в этот файл не вшиты: передаются снаружи (rates). Пустая ставка (null) = «цена уточняется». */
(function (root) {
  var E = 20600, G = 0.30, KOEF = 1.0;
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
    var pm = interp(purW, [0,30,52,88,130,200,350,600], [5,6,8,11,14,20,30,45]);
    var mPurl = pm * length * (span * 1.02 / 1.5 + 1);
    var mCb = crane > 0 ? 2 * length * (25 + 6 * crane) * (step / 6) : 0;
    var mBr = 0;
    return {colN:N, rafEach:P[ir].m * span * 1.02, colEach:P[ic].m * hc, mPurl:mPurl, mCb:mCb, other:mPurl + mCb + mBr, frames:nf, colH:P[ic].h, rafH:P[ir].h,
            uplift:Math.max(1.4 * wind * step * span * 0.3 - 0.9 * g * span * step / 2, 0), bad:b1 || b2};
  }

  var PT = [0,30,52,88,130,200,350,600], PM = [5,6,8,11,14,20,30,45];
  function envelope(B, L, hc, rise, n, step, snow, wind, ry, roof) {
    var g = G + (roof === 2 ? 0.05 : 0), s0 = 0.7 * snow * (roof === 2 ? 1.15 : 1), wq = 1.4 * wind * 0.8;
    var Mg = wq * 1.5 * step * step / 8 * 100, mg = interp(Mg / (ry * .95), PT, PM);
    var rows = Math.ceil(hc / 1.5), girt = mg * rows * 2 * (L + B);
    var nposts = 2 * Math.max(Math.ceil(B / 6) - 1, 0), Mp = wq * 6 * (hc + rise) * (hc + rise) / 8 * 100, ip = pickRafter(Mp, 0, ry)[0];
    var posts = nposts * P[ip].m * (hc + rise / 2);
    var q = (1.2 * g + 1.4 * s0) * 0.75, Me = q * step * step / 8 * 100, ie = pickRafter(Me, 0, ry)[0];
    var edge = (2 + (n - 1)) * L * P[ie].m;
    var blocks = Math.ceil(L / 60), F = wq * B * (hc + rise / 2) / 2;
    var Ad = F / Math.cos(Math.atan(B / step)) / (ry * .9), mdiag = Math.max(15, 0.785 * Ad);
    var roofBr = blocks * 2 * 2 * mdiag * Math.sqrt(B * B + step * step);
    var Fw = F / 2, Aw = Fw / Math.cos(Math.atan(hc / step)) / (ry * .9), mw = Math.max(15, 0.785 * Aw);
    var wallBr = blocks * 2 * 2 * mw * Math.sqrt(step * step + hc * hc);
    return {girt:girt, posts:posts, edge:edge, brace:roofBr + wallBr};
  }
  function openingFrames(ng, gw, gh, nd, dw, dh, nw, ww, wh, wind, ry) {
    var wq = 1.4 * wind * 0.8, tot = 0;
    [[ng, gw, gh], [nd, dw, dh], [nw, ww, wh]].forEach(function (a) { var n = a[0], w = a[1], h = a[2]; if (n <= 0) return;
      var ip = pickRafter(wq * (w / 2 + 1.5) * h * h / 8 * 100, 0, ry)[0], ih = pickRafter(wq * 1.5 * w * w / 8 * 100, 0, ry)[0];
      tot += n * (2 * P[ip].m * h + P[ih].m * w); });
    return tot;
  }
  function foundations(p, Ncol, kOut, kIn, colHmm, upliftCol, Mbase, nPosts) {
    var R = num(p.soil_R); if (R <= 0) R = SOIL_R[String(p.soil || '')] !== undefined ? SOIL_R[String(p.soil)] : 150;
    var weak = R < 100 || (String(p.groundwater || '') === 'lt1' && R < 250) || String(p.heave || '') === 'excessive';
    var vol = 0, piles = 0, base = Math.max(1.2, num(p.frost_depth)), ped = Math.max(0.9, colHmm / 1000 + 0.4);
    function one(N, M, upl) {
      var side, t, k, npile;
      if (weak) {
        for (k = 2; k < 12; k++) { npile = k * k; var ymax = (k - 1) * 0.9 / 2, sy = 0; for (var i = 0; i < k; i++) sy += Math.pow(i - (k - 1) / 2, 2); sy *= k * 0.81;
          if (N / npile + M * ymax / sy <= 150) break; }
        if (k >= 12) { k = 11; npile = 121; }
        side = (k - 1) * 0.9 + 0.6; t = 0.6; piles += npile;
      } else {
        side = 8.0;
        for (var q = 0; q <= 70; q++) { var sd = 1.0 + 0.1 * q, A = sd * sd, W = sd * sd * sd / 6;
          if (1.1 * N / A <= R && 1.1 * N / A + M / W <= 1.2 * R) { side = sd; break; } }
        t = side < 2 ? 0.5 : side < 3 ? 0.6 : 0.8;
      }
      var ph = Math.max(0, base - 0.15 - t), v = side * side * t + ped * ped * ph;
      return Math.max(v, upl / (0.9 * 24));
    }
    vol += kOut * one(Ncol, Mbase, upliftCol) + kIn * one(Ncol * 2, 0, 0);
    if (nPosts > 0) vol += nPosts * (1.0 * 1.0 * 0.5 + 0.9 * 0.9 * Math.max(0, base - 0.65));
    return {found_m3:vol, piles:piles, rebar_kg:vol * 90, R:R, piled:weak};
  }
  function sz(s, d) { var m = String(s).toLowerCase().replace('х', 'x').split('x'); var a = parseFloat(m[0]), b = parseFloat(m[1]); return (isNaN(a) || isNaN(b)) ? d : a * b; }
  function calc(p, opts) {
    opts = opts || {};
    var L = num(p.length), B = num(p.span), h = num(p.eave), step = num(p.frame_step, 6), slope = num(p.slope, 10), roof = p.roof || 'gable';
    var snow = num(p.snow), wind = num(p.wind), crane = num(p.crane_t), ry = p.steel === 'S355' ? 33.5 : 24;
    var t = Math.tan(slope * Math.PI / 180), c = Math.cos(slope * Math.PI / 180), roofArea, gable, ov = num(p.roof_overhang, 0.5);
    if (roof === 'gable') { roofArea = (L + 2 * ov) * (B + 2 * ov) / c; gable = 2 * 0.5 * B * (B / 2 * t); }
    else if (roof === 'mono') { roofArea = (L + 2 * ov) * (B + 2 * ov) / c; gable = 2 * 0.5 * B * (B * t); }
    else { roofArea = (L + 2 * ov) * (B + 2 * ov); gable = 0; }
    var gross = 2 * (L + B) * h + gable + (roof === 'mono' ? L * (B * t) : 0);
    var ng = Math.trunc(num(p.gates)), nd = Math.trunc(num(p.doors)), nw = Math.trunc(num(p.windows));
    var openA = ng * sz(p.gate_size, 12) + nd * sz(p.door_size, 1.8) + nw * sz(p.window_size, 3.6);
    var plH = p.plinth ? num(p.plinth_h) : 0, net = gross - openA - plH * 2 * (L + B);
    var rf = {gable:0, mono:1, flat:2}[roof], cs = num(p.cross_step), n = cs > 0 ? Math.max(1, Math.round(B / cs)) : 1;
    var hm = h + (roof === 'mono' ? B * t / 2 : 0);
    var s = steel(B / n, L, hm, snow / 0.7, wind, crane, step, roof === 'mono' ? 0 : rf, ry);
    var frame = n * s.rafEach + (2 + 1.5 * (n - 1)) * s.colEach;
    var hc = h, rise = roof === 'gable' ? B / 2 * t : (roof === 'mono' ? B * t : 0);
    var e = envelope(B, L, hc, rise, n, step, snow / 0.7, wind, ry, rf);
    function wh(str, d1, d2) { var m = String(str).toLowerCase().replace('х', 'x').split('x'), a = parseFloat(m[0]), b = parseFloat(m[1]); return (isNaN(a) || isNaN(b)) ? [d1, d2] : [a, b]; }
    var gs = wh(p.gate_size, 4, 4), ds = wh(p.door_size, 0.9, 2.0), ws = wh(p.window_size, 2.4, 1.5);
    var mOpen = openingFrames(ng, gs[0], gs[1], nd, ds[0], ds[1], nw, ws[0], ws[1], wind, ry);
    var parts = {columns: s.frames * (2 + 1.5 * (n - 1)) * s.colEach, rafters: s.frames * n * s.rafEach, purlins: n * s.mPurl, crane: n * s.mCb, girts: e.girt, end_posts: e.posts, edge_beams: e.edge, braces: e.brace, opening_frames: mOpen};
    var npost = 2 * Math.max(Math.ceil(B / 6) - 1, 0), Mb = 1.4 * wind * 0.8 * step * hm * hm / 2;
    var floors = Math.trunc(num(p.floors, 1)), q = num(p.floor_load, 4);
    var extraN = floors > 1 ? (floors - 1) * B * L * (1.2 * 3.0 + 1.4 * q) : 0;
    if (p.mezz) extraN += num(p.mezz_area) * (1.2 * 0.5 + 1.4 * num(p.mezz_load, 400) / 100);
    if (p.balcony) extraN += num(p.balcony_area) * (1.2 * 0.5 + 1.4 * num(p.balcony_load, 400) / 100);
    var ncols = Math.max(1, 2 * s.frames + (n - 1) * s.frames);
    var fnd = foundations(p, s.colN + extraN / ncols, 2 * s.frames, (n - 1) * s.frames, s.colH, s.uplift, Mb, npost);
    if (p.annex) { var ka = 1 + num(p.annex_area) / (B * L); fnd.found_m3 *= ka; fnd.rebar_kg *= ka; }
    var need = []; if (floors > 1) need.push('этажи'); if (p.mezz) need.push('антресоль'); if (p.balcony) need.push('балкон'); if (num(p.crane_t) > 0) need.push('кран'); if (p.annex) need.push('пристрой');
    parts.floors = floors > 1 ? (floors - 1) * (B * L * (8 + 2 * q) + s.frames * (n + 1) * s.colEach / 2) : 0;
    parts.annex = p.annex ? num(p.annex_area) * (30 + 6 * num(p.annex_load, 2)) : 0;
    parts.mezz = p.mezz ? num(p.mezz_area) * (10 + 0.04 * num(p.mezz_load, 400)) : 0;
    parts.balcony = p.balcony ? num(p.balcony_area) * (15 + 0.03 * num(p.balcony_load, 400)) : 0;
    var massT = 0; for (var kk in parts) massT += parts[kk]; massT /= 1000;
    var area = L * B, th;
    if (p.slab_mode === 'manual') th = num(p.slab_th, 200);
    else { var ql = num(p.slab_load, 1.5) * 10 + 25 * 0.2; th = Math.min(400, Math.max(120, Math.round((100 + 4 * ql) / 10) * 10)); }
    var slab = area * th / 1000, plinth = p.plinth ? 2 * (L + B) * plH * num(p.plinth_w, 0.3) : 0;
    var res = {n_gates:ng, n_doors:nd, window_m2:nw * sz(p.window_size, 3.6), spans:n, mass_t:massT, steel_parts:parts, wall_gross:gross, wall_net:net, roof_area:roofArea, open_area:openA, open_count:ng + nd + nw,
      slab_m3:slab, slab_mm:th, plinth_m3:plinth, found_m3:fnd.found_m3, piles:fnd.piles, found_rebar_kg:fnd.rebar_kg, soil_R:fnd.R, piled:fnd.piled,
      column_h:s.colH, rafter_h:s.rafH, uplift_kN:s.uplift, footprint:area, steel_kg_m2:massT * 1000 / (area * floors), out_of_table:s.bad, designer_required:need};
    return {raw: res, result: toResult(res, opts)};
  }
  function toResult(r, opts) {
    var rates = opts.rates || {}, items = [
      ['Металлоконструкции','metal_per_ton',r.mass_t,'т'], ['Стеновые панели','wall_panel_per_m2',r.wall_net,'м²'],
      ['Кровельные панели','roof_panel_per_m2',r.roof_area,'м²'], ['Плита пола','concrete_slab_per_m3',r.slab_m3,'м³'],
      ['Цоколь','concrete_plinth_per_m3',r.plinth_m3,'м³'], ['Фундаменты','concrete_foundation_per_m3',r.found_m3,'м³'],
      ['Арматура фундаментов','rebar_per_ton',r.found_rebar_kg / 1000,'т'], ['Сваи','pile_per_piece',r.piles,'шт'], ['Ворота','gate_per_piece',r.n_gates,'шт'], ['Двери','door_per_piece',r.n_doors,'шт'], ['Окна','window_per_m2',r.window_m2,'м²'],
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
      preliminary: true, warning: 'Предварительный расчёт. Строить по нему нельзя без проверки конструктором.', outOfTable: r.out_of_table, designerRequired: r.designer_required, designerNote: r.designer_required.length ? 'Нужен расчёт конструктора: ' + r.designer_required.join(', ') : '' };
  }
  function round(x, d) { var k = Math.pow(10, d); return Math.round(x * k) / k; }
  root.RSKHangar = {calc: calc, version: '0.2-preliminary'};
  if (typeof module !== 'undefined') module.exports = root.RSKHangar;
})(typeof window !== 'undefined' ? window : globalThis);
