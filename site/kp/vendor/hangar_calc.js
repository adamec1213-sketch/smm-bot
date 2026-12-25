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
      P.push({h:h, A:A/100, Ix:Ix, W:Ix/(h/20), m:A*7850/1e6, ix:Math.sqrt(Ix/(A/100)), iy:Math.sqrt(Iy/(A/100)), wt:hw/tw, ft:(b/2)/tf, b:b});
    }); });
    P.sort(function (a, b) { return a.m - b.m; });
    P.forEach(function (q) { q.n = 'сварной'; });
    // Сортамент ГОСТ Р 57837-2017 (двутавры Б, Ш, К): [имя, h, b, s, t, F, m, Ix, Wx]; iy по геометрии сечения
    var CAT = [["20Б1", 200.0, 100.0, 5.5, 8.0, 27.13, 21.3, 1842.3, 184.2], ["20Б2", 203.0, 101.0, 6.5, 9.5, 32.23, 25.3, 2221.6, 218.9], ["20Б3", 208.0, 102.0, 8.0, 12.0, 40.25, 31.6, 2853.8, 274.4], ["20ДБ1", 207.0, 133.0, 5.8, 8.4, 33.89, 26.6, 2581.6, 249.4], ["20ДБ2", 210.0, 134.0, 6.4, 10.2, 40.0, 31.4, 3139.9, 299.0], ["20К1", 196.0, 199.0, 6.5, 10.0, 52.74, 41.4, 3849.4, 392.8], ["20К2", 200.0, 200.0, 8.0, 12.0, 63.57, 49.9, 4718.1, 471.8], ["20К3", 204.0, 201.0, 9.0, 14.0, 73.63, 57.8, 5606.6, 549.7], ["20К4", 210.0, 201.0, 10.5, 17.0, 88.28, 69.3, 6963.2, 663.2], ["20К5", 214.0, 202.0, 12.0, 19.0, 99.36, 78.0, 7972.6, 745.1], ["20К6", 220.0, 202.0, 14.0, 22.0, 115.03, 90.3, 9492.4, 862.9], ["20К7", 226.0, 203.0, 16.0, 25.0, 131.08, 102.9, 11134.6, 985.4], ["20К8", 234.0, 203.0, 18.0, 29.0, 150.83, 118.4, 13372.4, 1142.9], ["20Ш0", 190.0, 149.0, 5.0, 7.0, 31.08, 24.4, 2077.6, 218.7], ["20Ш1", 194.0, 150.0, 6.0, 9.0, 38.98, 30.6, 2687.6, 277.1], ["20Ш2", 199.0, 151.0, 7.5, 11.5, 49.43, 38.8, 3505.3, 352.3], ["20Ш3", 204.0, 152.0, 9.0, 14.0, 59.87, 47.0, 4363.5, 427.8], ["20Ш4", 211.0, 155.0, 11.0, 17.5, 75.03, 58.9, 5694.7, 539.8], ["20Ш5", 218.0, 157.0, 13.0, 21.0, 90.32, 70.9, 7120.9, 653.3], ["20Ш6", 228.0, 159.0, 16.0, 26.0, 112.36, 88.2, 9317.3, 817.3], ["25Б1", 248.0, 124.0, 5.0, 8.0, 32.74, 25.7, 3544.9, 285.9], ["25Б2", 250.0, 125.0, 6.0, 9.0, 37.71, 29.6, 4058.1, 324.6], ["25Б3", 255.0, 126.0, 7.5, 11.5, 47.64, 37.4, 5241.5, 411.1], ["25Б4", 260.0, 127.0, 9.0, 14.0, 57.71, 45.3, 6484.8, 498.8], ["25ДБ1", 251.0, 146.0, 6.0, 8.6, 39.62, 31.1, 4392.8, 350.0], ["25ДБ2", 256.0, 146.0, 6.3, 10.9, 47.13, 37.0, 5530.9, 432.1], ["25ДБ3", 260.0, 147.0, 7.2, 12.7, 54.78, 43.0, 6561.6, 504.7], ["25ДБ4", 258.0, 146.0, 6.1, 9.1, 41.66, 32.7, 4882.0, 378.5], ["25ДБ5", 262.0, 147.0, 6.6, 11.2, 49.3, 38.7, 6015.6, 459.2], ["25ДБ6", 266.0, 148.0, 7.6, 13.0, 57.2, 44.9, 7105.5, 534.2], ["25К1", 246.0, 249.0, 8.0, 12.0, 79.75, 62.6, 9173.8, 745.8], ["25К10", 298.0, 261.0, 23.0, 38.0, 251.59, 197.5, 36109.4, 2423.4], ["25К2", 250.0, 250.0, 9.0, 14.0, 92.23, 72.4, 10838.2, 867.1], ["25К3", 253.0, 251.0, 10.0, 15.5, 102.17, 80.2, 12148.7, 960.4], ["25К4", 257.0, 252.0, 11.0, 17.5, 114.78, 90.1, 13922.5, 1083.5], ["25К5", 262.0, 253.0, 12.5, 20.0, 131.21, 103.0, 16250.7, 1240.5], ["25К6", 267.0, 253.0, 14.0, 22.5, 147.13, 115.5, 18593.8, 1392.8], ["25К7", 274.0, 258.0, 16.0, 26.0, 171.85, 134.9, 22413.1, 1636.0], ["25К8", 281.0, 259.0, 18.0, 29.5, 195.03, 153.1, 26176.7, 1863.1], ["25К9", 288.0, 260.0, 20.0, 33.0, 218.22, 171.3, 30130.7, 2092.4], ["25Ш0", 240.0, 174.0, 6.0, 9.0, 46.88, 36.8, 4985.6, 415.5], ["25Ш1", 244.0, 175.0, 7.0, 11.0, 56.31, 44.2, 6128.7, 502.3], ["25Ш2", 249.0, 176.0, 8.5, 13.5, 68.54, 53.8, 7618.7, 611.9], ["25Ш3", 256.0, 177.0, 10.5, 17.0, 85.73, 67.3, 9824.3, 767.5], ["25Ш4", 264.0, 182.0, 13.0, 21.0, 107.52, 84.4, 12753.3, 966.2], ["25Ш5", 274.0, 184.0, 16.0, 26.0, 133.38, 104.7, 16475.7, 1202.6], ["25Ш6", 286.0, 186.0, 19.0, 32.0, 163.44, 128.3, 21290.0, 1488.8], ["30Б1", 298.0, 149.0, 5.5, 8.0, 40.76, 32.0, 6311.4, 423.6], ["30Б2", 300.0, 150.0, 6.5, 9.0, 46.75, 36.7, 7203.8, 480.3], ["30Б3", 305.0, 151.0, 8.0, 11.5, 58.73, 46.1, 9252.1, 606.7], ["30Б4", 310.0, 152.0, 9.5, 14.0, 70.83, 55.6, 11386.4, 734.6], ["30ДБ1", 309.0, 102.0, 6.0, 8.9, 36.18, 28.4, 5437.5, 351.9], ["30ДБ2", 313.0, 102.0, 6.6, 10.8, 41.78, 32.8, 6500.8, 415.4], ["30ДБ3", 310.0, 165.0, 5.8, 9.7, 49.55, 38.9, 8546.9, 551.4], ["30ДБ4", 313.0, 166.0, 6.6, 11.2, 57.07, 44.8, 9965.7, 636.8], ["30ДБ5", 317.0, 167.0, 7.6, 13.2, 66.88, 52.5, 11878.1, 749.4], ["30ДБ6", 303.0, 165.0, 6.0, 10.2, 51.34, 40.3, 8485.6, 560.1], ["30ДБ7", 307.0, 166.0, 6.7, 11.8, 58.85, 46.2, 9944.8, 647.9], ["30ДБ8", 310.0, 167.0, 7.9, 13.7, 68.79, 54.0, 11673.2, 753.1], ["30К1", 298.0, 299.0, 9.0, 14.0, 110.83, 87.0, 18852.8, 1265.3], ["30К2", 300.0, 300.0, 10.0, 15.0, 119.75, 94.0, 20403.9, 1360.3], ["30К3", 300.0, 305.0, 15.0, 15.0, 134.78, 105.8, 21534.2, 1435.6], ["30К4", 304.0, 301.0, 11.0, 17.0, 134.78, 105.8, 23372.9, 1537.7], ["30К5", 308.0, 301.0, 12.0, 19.0, 149.55, 117.4, 26361.5, 1711.8], ["30К6", 312.0, 302.0, 13.0, 21.0, 164.71, 129.3, 29507.2, 1891.5], ["30К7", 316.0, 302.0, 14.5, 23.0, 180.89, 142.0, 32738.9, 2072.1], ["30Ш0", 290.0, 199.0, 7.0, 10.0, 61.53, 48.3, 9437.4, 650.9], ["30Ш1", 294.0, 200.0, 8.0, 12.0, 72.36, 56.8, 11333.9, 771.0], ["30Ш2", 300.0, 201.0, 9.0, 15.0, 87.39, 68.6, 14210.6, 947.4], ["30Ш3", 306.0, 203.0, 11.0, 18.0, 105.61, 82.9, 17462.4, 1141.3], ["30Ш4", 314.0, 206.0, 13.0, 22.0, 128.54, 100.9, 21969.2, 1399.3], ["30Ш5", 326.0, 208.0, 16.0, 28.0, 162.42, 127.5, 29030.6, 1781.0], ["30Ш6", 342.0, 210.0, 20.0, 36.0, 208.03, 163.3, 39322.7, 2299.6], ["35Б1", 346.0, 174.0, 6.0, 9.0, 52.74, 41.4, 11108.7, 642.1], ["35Б2", 350.0, 175.0, 7.0, 11.0, 63.18, 49.6, 13569.6, 775.4], ["35Б3", 355.0, 176.0, 8.5, 13.5, 77.07, 60.5, 16793.8, 946.1], ["35Б4", 361.0, 177.0, 10.0, 16.5, 92.87, 72.9, 20713.0, 1147.5], ["40Б1", 396.0, 199.0, 7.0, 11.0, 72.1, 56.6, 20000.3, 1010.1], ["40Б2", 400.0, 200.0, 8.0, 13.0, 84.08, 66.0, 23690.7, 1184.5], ["40Б3", 406.0, 201.0, 9.5, 16.0, 102.04, 80.1, 29349.2, 1445.8], ["40К1", 394.0, 398.0, 11.0, 18.0, 186.88, 146.7, 56163.6, 2850.9], ["40К2", 400.0, 400.0, 13.0, 21.0, 218.73, 171.7, 66630.1, 3331.5], ["45Б1", 446.0, 199.0, 8.0, 12.0, 84.33, 66.2, 28709.7, 1287.4], ["45Б2", 450.0, 200.0, 9.0, 14.0, 96.82, 76.0, 33473.2, 1487.7], ["45Б3", 456.0, 201.0, 10.5, 17.0, 115.41, 90.6, 40702.9, 1785.2], ["45Б4", 462.0, 202.0, 12.0, 20.0, 134.27, 105.4, 48216.6, 2087.3], ["50Б1", 492.0, 199.0, 8.8, 12.0, 92.36, 72.5, 36830.7, 1497.2], ["50Б2", 496.0, 199.0, 9.0, 14.0, 101.27, 79.5, 41868.8, 1688.3], ["50Б3", 500.0, 200.0, 10.0, 16.0, 114.27, 89.7, 47863.2, 1914.5], ["50Б4", 508.0, 201.0, 12.0, 20.0, 140.0, 109.9, 59956.5, 2360.5], ["50Б5", 516.0, 202.0, 15.0, 24.0, 170.57, 133.9, 73334.4, 2842.4], ["55Б1", 543.0, 220.0, 9.5, 13.5, 113.38, 89.0, 55683.7, 2051.0], ["55Б2", 547.0, 220.0, 10.0, 15.5, 124.71, 97.9, 62764.3, 2294.9], ["55Б3", 553.0, 221.0, 12.0, 18.5, 148.66, 116.7, 75337.9, 2724.7], ["55Б4", 560.0, 222.0, 14.0, 22.0, 174.9, 137.3, 89931.3, 3211.8], ["60Б1", 596.0, 199.0, 10.0, 15.0, 120.51, 94.6, 68757.1, 2307.3], ["60Б2", 600.0, 200.0, 11.0, 17.0, 134.39, 105.5, 77616.7, 2587.2], ["60Б3", 604.0, 201.0, 12.5, 19.0, 151.34, 118.8, 87511.8, 2897.7], ["60Б4", 612.0, 202.0, 15.0, 23.0, 182.04, 142.9, 106557.2, 3482.3], ["70Б1", 691.0, 260.0, 12.0, 15.5, 164.71, 129.3, 125889.3, 3643.7], ["70Б2", 697.0, 260.0, 12.5, 18.5, 183.64, 144.16, 145902.1, 4186.6], ["70Б3", 702.0, 261.0, 14.5, 21.0, 210.32, 165.1, 167140.3, 4761.8], ["70Б4", 710.0, 262.0, 17.0, 25.0, 248.15, 194.8, 199688.0, 5625.0], ["12Б1", 117.6, 64.0, 3.8, 5.1, 11.03, 8.7, 257.36, 43.8], ["14Б1", 137.4, 73.0, 3.8, 5.6, 13.39, 10.5, 434.86, 63.3], ["16Б1", 157.0, 82.0, 4.0, 5.9, 16.18, 12.7, 689.28, 87.8], ["18Б1", 177.0, 91.0, 4.3, 6.5, 19.58, 15.4, 1062.74, 120.1], ["35Ш1", 334.0, 249.0, 8.0, 11.0, 83.17, 65.3, 17107.05, 1024.4], ["35Ш2", 340.0, 250.0, 9.0, 14.0, 101.51, 79.7, 21676.5, 1275.1], ["40Ш1", 383.0, 299.0, 9.5, 12.5, 112.91, 88.6, 30554.32, 1595.5], ["40Ш2", 390.0, 300.0, 10.0, 16.0, 135.95, 106.7, 38674.1, 1983.3], ["35К1", 342.0, 348.0, 10.0, 15.0, 139.03, 109.1, 31247.91, 1827.4], ["35К2", 350.0, 350.0, 12.0, 19.0, 173.87, 136.5, 40295.09, 2302.6], ["35К3", 355.0, 351.0, 13.5, 21.5, 196.48, 154.2, 46230.77, 2604.6], ["40К3", 406.0, 403.0, 16.0, 24.0, 254.87, 200.1, 78039.22, 3844.3], ["40К4", 414.0, 405.0, 18.0, 28.0, 295.39, 231.9, 92771.14, 4481.7], ["40К5", 429.0, 400.0, 23.0, 35.5, 370.49, 290.8, 120290.27, 5607.9], ["45Ш1", 440.0, 300.0, 11.0, 18.0, 157.38, 123.6, 56069.13, 2548.6], ["45Ш2", 446.0, 302.0, 13.0, 21.0, 184.3, 144.7, 66379.08, 2976.6], ["50Ш1", 482.0, 300.0, 11.0, 15.0, 145.52, 114.2, 60366.76, 2504.8], ["50Ш2", 487.0, 300.0, 14.5, 17.5, 176.34, 138.4, 71863.01, 2951.3], ["50Ш3", 493.0, 300.0, 15.5, 20.5, 198.86, 156.1, 83437.19, 3384.9], ["60Ш1", 582.0, 300.0, 12.0, 17.0, 174.49, 137.0, 102709.98, 3529.6], ["60Ш2", 589.0, 300.0, 16.0, 20.5, 217.41, 170.7, 126193.28, 4285.0], ["60Ш3", 597.0, 300.0, 18.0, 24.5, 252.37, 198.1, 150035.32, 5026.3], ["70Ш1", 692.0, 300.0, 13.0, 20.0, 211.49, 166.0, 172424.05, 4983.4], ["70Ш2", 698.0, 300.0, 15.0, 23.0, 242.53, 190.4, 198779.77, 5695.7], ["70Ш3", 707.0, 300.0, 18.0, 27.5, 289.09, 226.9, 239021.1, 6761.6], ["70Ш4", 715.0, 300.0, 20.5, 31.5, 329.39, 258.6, 275127.01, 7695.9], ["70Ш5", 725.0, 300.0, 23.0, 36.5, 375.69, 294.9, 319781.96, 8821.6]];
    var C = CAT.map(function (r) { var h = r[1], b = r[2], s = r[3], t = r[4], A = r[5], m = r[6], Ix = r[7], Wx = r[8];
      var Iy = (2 * t * Math.pow(b, 3) + (h - 2 * t) * Math.pow(s, 3)) / 12 / 1e4;
      return {n:r[0], h:h, A:A, Ix:Ix, W:Wx, m:m, ix:Math.sqrt(Ix / A), iy:Math.sqrt(Iy / A), wt:(h - 2 * t) / s, ft:(b / 2) / t, b:b}; });
    C.sort(function (a, b) { return a.m - b.m; });
    P = C.concat(P);
  })();
  function num(x, d) {
    var dd = d === undefined ? 0 : d, v;
    if (typeof x === 'string') { var t = x.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'); if (!/^-?\d+(\.\d+)?$/.test(t)) return dd; v = parseFloat(t); }
    else v = typeof x === 'number' ? x : parseFloat(x);
    return (isNaN(v) || !isFinite(v)) ? dd : v;
  }
  function chi(lam, Ry) { var lb = lam * Math.sqrt(Ry / E), Ph = 0.5 * (1 + 0.34 * (lb - 0.2) + lb * lb);
    return 1 / (Ph + Math.sqrt(Math.max(Ph * Ph - lb * lb, 1e-9))); }
  function pickRafter(M, I, Ry, Lef) { var k = Math.sqrt(E / Ry); Lef = Lef || 0;
    for (var i = 0; i < P.length; i++) { var s = P[i];
      if (s.iy * 200 >= Lef && s.W >= M / (Ry * .95) && s.Ix >= I && s.wt <= 5 * k && s.ft <= 0.5 * k) return [i, false]; }
    return [P.length - 1, true]; }
  function pickColumn(N, M, I, h, Ry) { var k = Math.sqrt(E / Ry);
    for (var i = 0; i < P.length; i++) { var s = P[i];
      var ch = Math.min(chi(2 * h * 100 / s.ix, Ry), chi(Math.min(h * 100, 300) / s.iy, Ry));
      if (N / (ch * s.A) + M / s.W <= Ry * .95 && s.Ix >= I && s.wt <= 5 * k && s.ft <= 0.5 * k) return [i, false]; }
    return [P.length - 1, true]; }
  function checkRafter(i, M, I, Ry, Lef) { var k = Math.sqrt(E / Ry), s = P[i], r = [];
    if (s.W < M / (Ry * .95)) r.push('прочность при изгибе'); if (s.Ix < I) r.push('прогиб');
    if (s.wt > 5 * k) r.push('местная устойчивость стенки'); if (s.ft > 0.5 * k) r.push('местная устойчивость полки');
    if (s.iy * 200 < (Lef || 0)) r.push('гибкость из плоскости больше 200');
    return {utilization: Math.round(M / (s.W * Ry * .95) * 1000) / 1000, ok: r.length === 0, reasons: r}; }
  function checkColumn(i, N, M, I, h, Ry) { var k = Math.sqrt(E / Ry), s = P[i], r = [];
    var ch = Math.min(chi(2 * h * 100 / s.ix, Ry), chi(Math.min(h * 100, 300) / s.iy, Ry)), u = (N / (ch * s.A) + M / s.W) / (Ry * .95);
    if (u > 1) r.push('устойчивость и прочность колонны'); if (s.Ix < I) r.push('прогиб колонны');
    if (s.wt > 5 * k) r.push('местная устойчивость стенки'); if (s.ft > 0.5 * k) r.push('местная устойчивость полки');
    return {utilization: Math.round(u * 1000) / 1000, ok: r.length === 0, reasons: r}; }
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
    var nf = Math.floor(length / step + 0.5) + 1;
    var purW = (1.2 * g + 1.4 * s0) * 1.5 * step * step / 8 * 100 / (ry * .95);
    var pm = interp(purW, [0,30,52,88,130,200,350,600], [5,6,8,11,14,20,30,45]);
    var mPurl = pm * length * (span * 1.02 / 1.5 + 1);
    var mCb = crane > 0 ? 2 * length * (25 + 6 * crane) * (step / 6) : 0;
    var mBr = 0;
    return {colM:Mc, colI:Ic, rafM:M, rafI:Ir, colN:N, rafEach:P[ir].m * span * 1.02, colEach:P[ic].m * hc, mPurl:mPurl, mCb:mCb, other:mPurl + mCb + mBr, frames:nf, colH:P[ic].h, rafH:P[ir].h, ic:ic, ir:ir,
            uplift:Math.max(1.4 * wind * step * span * 0.3 - 0.9 * g * span * step / 2, 0), bad:b1 || b2};
  }

  var PT = [0,30,52,88,130,200,350,600], PM = [5,6,8,11,14,20,30,45];
  function envelope(B, L, hc, rise, n, step, snow, wind, ry, roof) {
    var g = G + (roof === 2 ? 0.05 : 0), s0 = 0.7 * snow * (roof === 2 ? 1.15 : 1), wq = 1.4 * wind * 0.8;
    var Mg = wq * 1.5 * step * step / 8 * 100, mg = interp(Mg / (ry * .95), PT, PM);
    var rows = Math.ceil(hc / 1.5), girt = mg * rows * 2 * (L + B);
    var nposts = 2 * Math.max(Math.ceil(B / 6) - 1, 0), Mp = wq * 6 * (hc + rise) * (hc + rise) / 8 * 100, Hp = (hc + rise) * 1000, Ip = 5 * (0.8 * wind * 6) * Hp * Hp * Hp * 200 / (384 * E * 10) / 1e4, ip = pickRafter(Mp, Ip, ry)[0];
    var posts = nposts * P[ip].m * (hc + rise / 2);
    var q = (1.2 * g + 1.4 * s0) * 0.75, Me = q * step * step / 8 * 100, ie = pickRafter(Me, 0, ry, step * 100)[0];
    var edge = 2 * L * P[ie].m;
    var blocks = Math.ceil(L / 60), F = wq * B * (hc + rise / 2) / 2;
    var Ad = F / Math.cos(Math.atan(B / step)) / (ry * .9), mdiag = Math.max(15, 0.785 * Ad);
    var roofBr = blocks * 2 * 2 * mdiag * Math.sqrt(B * B + step * step);
    var Fw = F / 2, Aw = Fw / Math.cos(Math.atan(hc / step)) / (ry * .9), mw = Math.max(15, 0.785 * Aw);
    var wallBr = blocks * 2 * 2 * mw * Math.sqrt(step * step + hc * hc);
    return {edgeM:Me, ip:ip, ie:ie, girt:girt, posts:posts, edge:edge, brace:roofBr + wallBr};
  }
  function openingFrames(ng, gw, gh, nd, dw, dh, nw, ww, wh, wind, ry) {
    var tot = 0;
    [[ng, gw, gh], [nd, dw, dh], [nw, ww, wh]].forEach(function (a) { var n = a[0], w = a[1], h = a[2]; if (n <= 0) return; tot += n * (2 * h + w) * 17.3; });
    return tot;
  }
  function foundations(p, Ncol, kOut, kIn, colHmm, upliftCol, Mbase, nPosts) {
    var R = num(p.soil_R); if (R <= 0) R = SOIL_R[String(p.soil || '')] !== undefined ? SOIL_R[String(p.soil)] : 150;
    if (String(p.data_level || '') === 'none' || String(p.soil || 'unknown') === 'unknown') R = Math.min(R, 180);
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
      lastSide = side;
      return Math.max(v, upl / (0.9 * 24));
    }
    var lastSide = 0, sideOut;
    vol += kOut * one(Ncol, Mbase, upliftCol); sideOut = lastSide;
    vol += kIn * one(Ncol * 2, 0, 0);
    if (nPosts > 0) vol += nPosts * (1.0 * 1.0 * 0.5 + 0.9 * 0.9 * Math.max(0, base - 0.65));
    return {found_m3:vol, piles:piles, rebar_kg:vol * 90, R:R, piled:weak, side_out:sideOut};
  }
  // ---- Бетон по правилам образца (описаны Артёмом словами; свой код) ----
  function clampv(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function upv(x, s) { return Math.ceil(x / s - 1e-9) * s; }
  function annexDims(p) {
    if (!p.annex) return null;
    var fl = Math.max(1, Math.trunc(num(p.annex_floors, 1))), H = Math.max(0, num(p.annex_h, 3.2 * fl)) || 3.2 * fl, ln = num(p.annex_len), dp = num(p.annex_dep);
    if (ln <= 0 || dp <= 0) { var a = fl ? num(p.annex_area) / fl : 0; dp = a > 0 ? Math.sqrt(a / 2) : 0; ln = 2 * dp; }
    var sh = ['1', 'l', 'true'].indexOf(String(p.annex_shape || '').toLowerCase()) >= 0;
    var leg = sh ? Math.max(0, num(p.annex_leg)) : 0, lw = (sh && leg > 0) ? Math.max(0, num(p.annex_leg_w) || Math.min(dp, ln)) : 0, foot = ln * dp + leg * lw;
    return {len:ln, dep:dp, fl:fl, H:H, leg:leg, leg_w:lw, footprint:foot, floor_area:foot * fl};
  }
  function annexSnow(p, snow, hallH) {
    var d = annexDims(p);
    if (!d || d.footprint <= 0) return {s_eff:snow, mu:1, dh:0, bag:0};
    var dh = Math.max(0, hallH - d.H);
    if (dh <= 0 || snow <= 0 || d.dep <= 0) return {s_eff:snow, mu:1, dh:dh, bag:0};
    var mu = Math.min(2 * dh / snow, 4), bl = Math.min(2 * dh, d.dep), extra = mu > 1 ? snow * (mu - 1) / 2 * bl / d.dep : 0;
    return {s_eff:snow + extra, mu:mu, dh:dh, bag:extra};
  }
  function siteAnnex(p, R, plH, plW, snow, hallH) {
    var d = annexDims(p); if (!d || d.footprint <= 0) return null;
    var perim = d.len + 2 * d.dep + 2 * d.leg, wall = perim * Math.max(0, d.H - (p.plinth ? plH : 0)), roof = d.len * d.dep * Math.sqrt(1.01) + d.leg * d.leg_w;
    var pp = {}; for (var k in p) pp[k] = p[k]; pp.slab_load = Math.max(0.1, num(p.annex_load, 2) / 10);
    var th = siteSlabMm(pp), slab = d.footprint * th / 1000, plinth = p.plinth ? perim * plH * plW : 0, q = num(p.annex_load, 2);
    var sn = annexSnow(p, snow, hallH), Nline = d.fl * (3.0 * (1.2 * 3.0 + 1.4 * q)) + 3.0 * 1.4 * sn.s_eff + 0.16 * d.H * 1.2, bw = Math.min(2.0, Math.max(0.6, Nline * 1.25 / Math.max(70, R)));
    var noSlab = p.no_slab || ['pag', 'other'].indexOf(String(p.floor_type || '')) >= 0;
    var pa = {}; for (var kk in p) pa[kk] = p[kk]; pa.slab_mode = 'auto'; pa.slab_point_load = 0; pa.slab_kbed = 0;
    var aslab = siteSlabSpec(pa, d.footprint, noSlab ? 0 : th); if (aslab.edge_tape_m > 0) { aslab.edge_tape_m = perim; aslab.seam_m = Math.max(perim, Math.max(0, Math.ceil(d.len / 6 - 1)) * d.dep + Math.max(0, Math.ceil(d.dep / 6 - 1)) * d.len); }
    var net = perim * (p.plinth ? plH : 0), ac = net * plW;
    var apl = p.plinth ? {concrete_m3:ac, formwork_m2:2 * net, xps_m2:net, waterproofing_m2:net > 0 ? net + perim * plW : 0, rebar_kg:ac * 110, wire_kg:ac * 110 * 0.012} : {};
    return {slab_spec:aslab, plinth_spec:apl, snow_kpa:sn.s_eff, snow_bag_mu:sn.mu, snow_bag_dh:sn.dh, preliminary:true, rebar_kg:perim * bw * 0.5 * 90, wall_m2:wall, roof_m2:roof, slab_m3:slab, slab_mm:noSlab ? 0 : th, plinth_m3:plinth, foundation_m3:perim * bw * 0.5, footprint_m2:d.footprint, floor_area_m2:d.floor_area,
      note:'Предварительно: проёмы пристроя не вычтены (допущение); снег района и мешок у стены ангара учтены упрощённо, мешок требует расчёта конструктора; общая стена с ангаром без панелей; фундамент ленточный по нагрузке этажей, требует расчёта конструктором'};
  }
  function siteSlabMm(p) {
    var gam = num(p.gamma_f, 1.2), q0 = num(p.slab_load, 1.0) * 10;
    var st = function (q) { return q > 105 ? 350 : q > 75 ? 300 : q > 50 ? 260 : q > 30 ? 220 : q > 15 ? 180 : q > 8 ? 150 : 120; };
    var t = 120; for (var i = 0; i < 2; i++) t = st((q0 + 25 * t / 1000) * gam);
    var soil = String(p.soil || ''), state = String(p.soil_state || '');
    if (soil === 'peat') t += 60; else if (soil === 'fill' || state === 'loose') t += 30;
    return Math.min(t, 400);
  }
  function annexNotes(p, piled) {
    if (!p.annex) return [];
    var d = annexDims(p), n = ['пристрой: снеговой мешок у стены ангара посчитан упрощённо, требует расчёта конструктора', 'пристрой: стены, кровля, плита, цоколь и фундаменты рассчитаны предварительно, требует расчёта конструктором'];
    if (!d || d.footprint <= 0) n.push('пристрой включён, но размеры не заданы: стены, кровля и бетон пристроя не посчитаны');
    else if (num(p.annex_len) <= 0 || num(p.annex_dep) <= 0) n.push('размеры пристроя взяты по площади (длина = 2×глубина): задайте длину и глубину');
    if (piled) n.push('пристрой на слабом грунте: ленточный фундамент не подходит, нужен отдельный расчёт (сваи)');
    return n;
  }
  function pilePagNotes(screw, ft, p) {
    var n = [], nf = !!(p.no_foundation || p.piles_only), pp = Math.trunc(num(p.piles_per_column));
    if (pp > 0 && !nf) n.push('piles_per_column задан, но фундаменты не отключены (no_foundation): винтовые сваи не считаются');
    if (nf && pp <= 0) n.push('фундаменты отключены без числа свай (piles_per_column): сваи и фундаменты корпуса в расчёт не входят');
    if (nf && p.annex) n.push('пристрой: фундамент пристроя отключён вместе с фундаментом корпуса');
    if (String(p.floor_type || '') === 'other') n.push('пол «другое»: монолитная плита не считается, стоимость пола не включена');
    if (String(p.floor_type || '') === 'pag' && p.no_slab) n.push('выбраны плиты ПАГ, монолитная плита не считается');
    if (screw) n.push('винтовые сваи: число = колонны рам × свай под колонну (допущение), предварительно, требует подтверждения конструктором; сваи пристроя и антресоли сюда не входят');
    if (ft === 'pag') n.push('плиты ПАГ: площадь = L×B пола (допущение), предварительно, требует подтверждения конструктором');
    return n;
  }
  function forcedRNotes(p) {
    var soil = String(p.soil || 'unknown'), R = num(p.soil_R);
    if (!(String(p.data_level || '') === 'none' || soil === 'unknown')) return [];
    if (R > 0 && R !== 180) return [R < 180 ? 'введённое R=' + R + ' кПа заменено на 180: нет данных грунта (взято большее значение)' : 'введённое R=' + R + ' кПа заменено на 180: нет данных грунта (взято меньшее значение)'];
    return R <= 0 ? ['R=180 кПа принято по умолчанию: нет данных грунта'] : [];
  }
  function siteFoundations(p, L, B, n, nf, step, massT, eave) {
    var SR = {rock:800, gravel:500, sand_coarse:420, sand_medium:300, sand_fine:210, sand_silty:150, sandy_loam:180, loam:200, clay:240, fill:120, peat:60, unknown:180};
    var soil = String(p.soil || 'unknown'), R = num(p.soil_R), st = String(p.soil_state || ''), gw = String(p.groundwater || '');
    if (R <= 0) {
      R = SR[soil] !== undefined ? SR[soil] : 180;
      if (st === 'dense') R *= 1.15; else if (st === 'loose') R *= 0.72;
      if (gw === 'lt1') R *= 0.78; else if (gw === '1to3') R *= 0.9;
    }
    if (String(p.data_level || '') === 'none' || soil === 'unknown') R = 180;
    var snow = num(p.snow), fl = Math.trunc(num(p.floors, 1)), fload = num(p.floor_load, 4);
    var vr = Math.max(0.5, snow) + 0.35 + (fl - 1) * (fload + 0.8);
    var steelKN = massT * 1000 * 9.81 / 1000, wallKN = 2 * (L + B) * eave * 0.16;
    var b = B / n, frost = num(p.frost_depth) || 1.4, bd = num(p.bearing_depth), tot = 0, piles = 0, pileM3 = 0;
    for (var f = 0; f < nf; f++) {
      var z = (f === 0 || f === nf - 1) ? step / 2 : step;
      [[b / 2, 2], [b, n - 1]].forEach(function (g) {
        var x = g[0], cnt = g[1]; if (cnt <= 0) return;
        var ta = x * z, share = ta / (L * B), N = (ta * vr + (steelKN + wallKN) * share) * 1.20, req = N * 1.25 / Math.max(70, R), v;
        var pile = (soil === 'peat' || R < 95 || (soil === 'fill' && gw === 'lt1') || req > 9 || (N > 1700 && R < 180));
        if (pile) {
          var k = N < 850 ? 4 : N < 1450 ? 6 : 9, d = N < 1200 ? 0.3 : 0.4, ln = bd > 0 ? Math.max(3, bd) : 6, side = k === 4 ? 1.9 : k === 6 ? 2.4 : 3.0;
          var thk = clampv(0.55 + N / 5000, 0.6, 1.0), ped = clampv(0.55 + N / 4500, 0.6, 1.0);
          v = side * side * thk + ped * ped * 0.55 + k * Math.PI * d * d / 4 * ln; piles += k * cnt; pileM3 += cnt * k * Math.PI * d * d / 4 * ln;
        } else {
          var sd = clampv(upv(Math.sqrt(Math.max(1, req)), 0.1), 1.1, 4.0), th2 = clampv(upv(0.38 + 0.09 * sd, 0.05), 0.45, 0.9);
          var pd = clampv(upv(0.5 + N / 5000, 0.05), 0.55, 1.0), pH = clampv(frost - th2 + 0.15, 0.45, 1.1); v = sd * sd * th2 + pd * pd * pH;
        }
        tot += cnt * (Math.floor(v * 1000 + 0.5) / 1000);
      });
    }
    return {m3: tot, piles: piles, R: R, pile_m3: pileM3};
  }
  function siteSlabSpec(p, area, th) {
    if (th <= 0 || area <= 0) return {sand_mm:0, gravel_mm:0, sand_m3:0, gravel_m3:0, xps_m2:0, xps_m3:0, rebar_kg:0, geotextile_m2:0, membrane_m2:0, wire_kg:0, rebar:'', fixators_pcs:0, edge_tape_m:0, pending_items:[], note:'Плита не считается (толщина 0 или монолитная плита отключена)'};
    var soil = String(p.soil || ''), state = String(p.soil_state || ''), gw = String(p.groundwater || ''), base = th;
    var tmode = p.slab_mode !== 'manual' && !(num(p.slab_point_load) > 0 || num(p.slab_kbed) > 0);
    if (tmode) { if (soil === 'peat') base -= 60; else if (soil === 'fill' || state === 'loose') base -= 30; }
    var T = {120:[100,150,10,200,1],150:[100,150,10,150,1],180:[120,180,12,200,2],220:[150,200,12,150,2],260:[180,250,14,150,2],300:[200,300,16,150,2],350:[220,320,16,125,2]};
    var key = 120, bd = 1e9; Object.keys(T).forEach(function (k) { var dd = Math.abs(+k - base); if (dd < bd) { bd = dd; key = +k; } });
    var r = T[key], sand = r[0], grav = r[1], d = r[2], sp = r[3], lay = r[4];
    if (soil === 'peat') { sand += 80; grav += 80; } else if (soil === 'fill' || state === 'loose') { sand += 50; grav += 50; }
    if (gw === 'lt1') grav += 50;
    sand = Math.min(sand, 400); grav = Math.min(grav, 500);
    if (p.slab_mode === 'manual') { sand = num(p.sand_thickness, sand); grav = num(p.gravel_thickness, grav); if (th >= 200) { d = 12; sp = 150; lay = 2; } else { d = 10; sp = 200; lay = 2; } }
    var xps = num(p.slab_xps, 50);
    return {sand_mm:sand, gravel_mm:grav, sand_m3:area * sand / 1000 * 1.15, gravel_m3:area * grav / 1000 * 1.12, xps_m2:(xps > 0 ? area : 0), xps_m3:area * xps / 1000,
      rebar_kg:area * (2 / (sp / 1000)) * (d * d / 162) * lay * 1.05, geotextile_m2:area * 1.10, membrane_m2:area * 1.10, wire_kg:area * (2 / (sp / 1000)) * (d * d / 162) * lay * 1.05 * 0.012, rebar:'Ø' + d + '/' + sp + ', ' + lay + ' сетк.',
      fixators_pcs:area * (lay === 2 ? 4 : 2), edge_tape_m:2 * (num(p.length) + num(p.span)), seam_m:Math.max(2 * (num(p.length) + num(p.span)), Math.max(0, Math.ceil(num(p.length) / 6 - 1)) * num(p.span) + Math.max(0, Math.ceil(num(p.span) / 6 - 1)) * num(p.length)), pending_items:[], note:'Спецификация плиты по правилам сайта'};
  }
  function sitePlinthSpec(p, L, B, ph, pw, cut, nopen) {
    var net = p.plinth ? Math.max(0, 2 * (L + B) * ph - cut) : 0, conc = net * pw;
    return {concrete_m3:conc, formwork_m2:2 * net + (net > 0 ? 2 * pw * ph * (nopen || 0) : 0), xps_m2:net, xps_mm:num(p.plinth_xps, 50), waterproofing_m2:net > 0 ? net + 2 * (L + B) * pw : 0, rebar_kg:conc * 110, wire_kg:conc * 110 * 0.012, note:'Спецификация цоколя по правилам сайта'};
  }
  function sz(s, d) { var m = String(s).toLowerCase().replace('х', 'x').split('x'); var a = parseFloat(m[0]), b = parseFloat(m[1]); return (isNaN(a) || isNaN(b)) ? d : a * b; }
  function calc(p, opts) {
    opts = opts || {};
    var need = [['length','длина'], ['span','ширина'], ['eave','высота до карниза'], ['snow','снеговая нагрузка'], ['wind','ветровая нагрузка']].filter(function (k) { return p[k[0]] === undefined || p[k[0]] === null || p[k[0]] === ''; }).map(function (k) { return k[0]; });
    if (need.length) throw new Error('Не заполнено обязательное поле: ' + need.join(', '));
    var L = num(p.length), B = num(p.span), h = num(p.eave), step = num(p.frame_step, 6), slope = num(p.slope, 10), roof = p.roof || 'gable';
    var nsp0 = Math.max(1, Math.floor(L / step + 0.5)); step = L / nsp0;   // как в образце: число пролётов round(L/шаг), шаг L/n
    var snow = num(p.snow), wind = num(p.wind), crane = num(p.crane_t), ry = p.steel === 'S355' ? 33.5 : 24;
    var t = Math.tan(slope * Math.PI / 180), c = Math.cos(slope * Math.PI / 180), roofArea, gable, ov = num(p.roof_overhang, 0.5);
    if (roof === 'gable') { roofArea = (L + 2 * ov) * (B + 2 * ov) / c; gable = 2 * 0.5 * B * (B / 2 * t); }
    else if (roof === 'mono') { roofArea = (L + 2 * ov) * (B + 2 * ov) / c; gable = 2 * 0.5 * B * (B * t); }
    else { roofArea = (L + 2 * ov) * (B + 2 * ov); gable = 0; }
    var gross = 2 * (L + B) * h + gable + (roof === 'mono' ? L * (B * t) : 0);
    var ng = Math.trunc(num(p.gates)), nd = Math.trunc(num(p.doors)), nw = Math.trunc(num(p.windows));
    var openA = ng * sz(p.gate_size, 12) + nd * sz(p.door_size, 1.8) + nw * sz(p.window_size, 3.6);
    var plH = p.plinth ? num(p.plinth_h) : 0, net = gross - openA - plH * 2 * (L + B);
    var rf = {gable:0, mono:1, flat:2}[roof], cs = num(p.cross_step), n = cs > 0 ? Math.max(1, Math.ceil(B / cs - 1e-9)) : 1;
    var hm = h + (roof === 'mono' ? B * t / 2 : 0);
    var s = steel(B / n, L, hm, snow / 0.7, wind, crane, step, roof === 'mono' ? 0 : rf, ry);
    var pcheck = [], hcm = hm;
    if (p.rafter_profile) { var irx = -1; P.forEach(function (q, ii) { if (irx < 0 && q.n === p.rafter_profile) irx = ii; });
      if (irx >= 0) { var rr = checkRafter(irx, s.rafM, s.rafI, ry, 0); rr.element = 'ригель'; rr.profile = p.rafter_profile; rr.auto = P[s.ir].n; pcheck.push(rr);
        s.ir = irx; s.rafEach = P[irx].m * (B / n) * 1.02; s.rafH = P[irx].h; } }
    if (p.col_profile) { var icx = -1; P.forEach(function (q, ii) { if (icx < 0 && q.n === p.col_profile) icx = ii; });
      if (icx >= 0) { var cc = checkColumn(icx, s.colN, s.colM, s.colI, hcm, ry); cc.element = 'колонна'; cc.profile = p.col_profile; cc.auto = P[s.ic].n; pcheck.push(cc);
        s.ic = icx; s.colEach = P[icx].m * hcm; s.colH = P[icx].h; } }
    if (roof === 'mono' && !p.col_profile) {
      var hh = h + B * t, ic2m = pickColumn(s.colN, s.colM * Math.pow(hh / hm, 2), s.colI, hh, ry)[0];
      if (P[ic2m].m > P[s.ic].m) { s.ic = ic2m; s.colEach = P[ic2m].m * hm; s.colH = P[ic2m].h; }
    }
    var frame = n * s.rafEach + (2 + 1.5 * (n - 1)) * s.colEach;
    var hc = h, rise = roof === 'gable' ? B / 2 * t : (roof === 'mono' ? B * t : 0);
    var e = envelope(B, L, hc, rise, n, step, snow / 0.7, wind, ry, rf);
    var edgeWarn = [];
    if (p.edge_profile) { var iex = -1; P.forEach(function (q, ii) { if (iex < 0 && q.n === p.edge_profile) iex = ii; }); if (iex >= 0) { var ea = e.ie, re = checkRafter(iex, e.edgeM, 0, ry, step * 100); re.element = 'краевая балка'; re.profile = p.edge_profile; re.auto = P[ea].n; pcheck.push(re);
        if (!re.ok) edgeWarn = ['краевая балка ' + p.edge_profile + ' не проходит: ' + re.reasons.join(', ') + '; подходит ' + P[ea].n]; e.edge = 2 * L * P[iex].m; e.ie = iex; } }
    function wh(str, d1, d2) { var m = String(str).toLowerCase().replace('х', 'x').split('x'), a = parseFloat(m[0]), b = parseFloat(m[1]); return (isNaN(a) || isNaN(b)) ? [d1, d2] : [a, b]; }
    var gs = wh(p.gate_size, 4, 4), ds = wh(p.door_size, 0.9, 2.0), ws = wh(p.window_size, 2.4, 1.5);
    var mOpen = openingFrames(ng, gs[0], gs[1], nd, ds[0], ds[1], nw, ws[0], ws[1], wind, ry);
    var mMid = 0;
    if (n > 1) { var hk = [], kk0; for (kk0 = 1; kk0 < n; kk0++) hk.push(h + (roof === 'gable' ? Math.min(kk0 * B / n, B - kk0 * B / n) * t : (roof === 'mono' ? kk0 * B / n * t : 0)));
      var hmax = Math.max.apply(null, hk), ic2 = pickColumn(2 * s.colN, 0, 0, hmax, ry)[0], sh = 0; hk.forEach(function (x) { sh += x; }); mMid = P[ic2].m * sh; }
    var ext = P[s.ir].h / 2000, mcol = P[s.ic].m;
    if (n > 1) mMid += P[ic2].m * ext * (n - 1);
    var wtk = num(p.wall_panel_thk, 120) / 1000, wout = Math.max(P[s.ic].h, P[s.ic].b) / 2000 + 0.06 + wtk, ovE = wout + 0.20, ovN = wout + 0.15;
    roofArea = (L + 2 * ovN) * (B + 2 * ovE) / (roof === 'flat' ? 1 : c);
    var parts = {columns: s.frames * (2 * (s.colEach + mcol * ext) + mMid), rafters: s.frames * n * s.rafEach, purlins: n * s.mPurl, crane: n * s.mCb, girts: e.girt, end_posts: e.posts, edge_beams: e.edge, braces: e.brace, opening_frames: mOpen};
    // Ферменный вариант (черновик): масса ригелей заменяется массой фермы из RSKTruss (только двускатная кровля, один пролёт)
    var trussInfo = null;
    if (p.truss === 'reshetchatye' && roof === 'gable' && n === 1 && typeof RSKTruss !== 'undefined') {
      try { trussInfo = RSKTruss.design({span: B * 1000, step: step * 1000, snow: snow, wind: wind, slope: slope, steel: p.steel || 'S245', eave: h * 1000});
        parts.rafters = s.frames * trussInfo.trussKg; } catch (er) { trussInfo = null; }
    }
    var npost = 2 * Math.max(Math.ceil(B / 6) - 1, 0), Mb = 1.4 * wind * 0.8 * step * hm * hm / 2;
    var floors = Math.trunc(num(p.floors, 1)), q = num(p.floor_load, 4);
    var extraN = floors > 1 ? (floors - 1) * B * L * (1.2 * 3.0 + 1.4 * q) : 0;
    if (p.mezz) extraN += num(p.mezz_area) * (1.2 * 0.5 + 1.4 * num(p.mezz_load, 400) / 100);
    if (p.balcony) extraN += num(p.balcony_area) * (1.2 * 0.5 + 1.4 * num(p.balcony_load, 400) / 100);
    var ncols = Math.max(1, 2 * s.frames * n);
    var fnd = foundations(p, s.colN + extraN / ncols, 2 * s.frames, (n - 1) * s.frames, s.colH, s.uplift, Mb, npost);
    var ad = annexDims(p), aa = ad ? ad.floor_area : 0;
    var need = []; if (floors > 1) need.push('этажи'); if (p.mezz) need.push('антресоль'); if (p.balcony) need.push('балкон'); if (num(p.crane_t) > 0) need.push('кран'); if (p.annex) need.push('пристрой');
    parts.floors = floors > 1 ? (floors - 1) * (B * L * (8 + 2 * q) + s.frames * (n + 1) * s.colEach / 2) : 0;
    parts.annex = p.annex ? aa * (30 + 6 * num(p.annex_load, 2)) + (ad ? ad.footprint * 6 * annexSnow(p, snow, h).s_eff : 0) : 0;
    parts.mezz = p.mezz ? num(p.mezz_area) * (10 + 0.04 * num(p.mezz_load, 400)) : 0;
    parts.balcony = p.balcony ? num(p.balcony_area) * (15 + 0.03 * num(p.balcony_load, 400)) : 0;
    var nfk = s.frames, kmd = {columns:[{role:'крайняя', profile:P[s.ic].n, count:Math.trunc(2 * nfk), length_m:rnd3(h + ext), kg_per_m:P[s.ic].m}],
      rafters:[{profile:P[s.ir].n, count:Math.trunc(nfk * n), length_m:rnd3((B / n) * 1.02), kg_per_m:P[s.ir].m}],
      edge_beams:[{profile:P[e.ie].n, count:Math.trunc(2 * (nfk - 1)), length_m:rnd3(step), kg_per_m:P[e.ie].m}],
      end_posts:[{profile:P[e.ip].n, count:Math.trunc(2 * Math.max(Math.ceil(B / 6) - 1, 0)), length_m:rnd3(h + rise / 2), kg_per_m:P[e.ip].m}]};
    if (trussInfo) kmd.rafters = [{profile:'ферма Ф1 (трубы)', count:Math.trunc(nfk), length_m:rnd3(B), kg_per_m:rnd3(trussInfo.trussKg / B), note:'масса фермы по черновому расчёту RSKTruss, требует проверки конструктором'}];
    if (roof === 'mono') {
      kmd.columns[0].role = 'низкая'; kmd.columns[0].count = Math.trunc(nfk);
      kmd.columns.splice(1, 0, {role:'высокая', profile:P[s.ic].n, count:Math.trunc(nfk), length_m:rnd3(h + rise + ext), kg_per_m:P[s.ic].m});
    }
    if (n > 1) hk.forEach(function (hh, kq) { kmd.columns.push({role:'средняя ' + (kq + 1), profile:P[ic2].n, count:Math.trunc(nfk), length_m:rnd3(hh + ext), kg_per_m:P[ic2].m}); });
    var welded = false; ['columns', 'rafters', 'edge_beams', 'end_posts'].forEach(function (g) { kmd[g].forEach(function (x) { if (x.profile === 'сварной') welded = true; }); });
    kmd.edge_beams[0].utilization = rnd3(e.edgeM / (P[e.ie].W * ry * .95)); kmd.edge_beams[0].note = 'Проверка на прочность по изгибу от нагрузки; связевые усилия и устойчивость требуют подтверждения конструктором';
    var massT = 0; for (var kk in parts) massT += parts[kk]; massT /= 1000;
    var area = L * B, th;
    if (p.slab_mode === 'manual') th = num(p.slab_th, 200);
    else { var Ps = num(p.slab_load, 1.0) * 9.81 * 1.3, ks = Math.max(100 * fnd.R, 3000); th = 400;
      if (num(p.slab_point_load) > 0) Ps = num(p.slab_point_load) * 1.3;
      if (num(p.slab_kbed) > 0) ks = num(p.slab_kbed);
      for (var h10 = 15; h10 <= 40; h10++) { var hh = h10 / 100, ll = Math.pow(30e6 * Math.pow(hh, 3) / (12 * (1 - 0.04) * ks), 0.25);
        if (0.316 * Ps / (hh * hh) * (4 * Math.log(ll / 0.1) / Math.LN10 + 1.069) <= 1050 * 0.9) { th = h10 * 10; break; } } }
    if (p.slab_mode !== 'manual' && !(num(p.slab_point_load) > 0 || num(p.slab_kbed) > 0)) th = siteSlabMm(p);
    var ft = String(p.floor_type || 'monolith');
    if (p.no_slab || ft === 'pag' || ft === 'other') th = 0;
    var slab = area * th / 1000, cut = (ng * gs[0] + nd * ds[0]) * plH;
    var plinth = p.plinth ? Math.max(0, 2 * (L + B) * plH - cut) * num(p.plinth_w, 0.3) : 0;
    var ppc = Math.trunc(num(p.piles_per_column)), nofd = !!(p.no_foundation || p.piles_only), screw = nofd && ppc > 0;
    var sf = siteFoundations(p, L, B, n, nsp0 + 1, step, massT - (parts.annex || 0) / 1000, h), foundEngineer = nofd ? 0 : fnd.found_m3;
    if (nofd) { sf.m3 = 0; sf.piles = 0; sf.pile_m3 = 0; }
    var ann = siteAnnex(p, sf.R, plH, num(p.plinth_w, 0.3), snow, h);
    if (ann && (p.no_slab || ft === 'pag' || ft === 'other')) ann.slab_m3 = 0;
    if (ann && nofd) { ann.foundation_m3 = 0; ann.rebar_kg = 0; ann.note = ann.note.replace('фундамент ленточный по нагрузке этажей, требует расчёта конструктором', 'фундамент пристроя не считается (фундаменты отключены)'); }
    var res = {truss:trussInfo ? {n:trussInfo.N, depth_mm:trussInfo.hd, kg_each:Math.round(trussInfo.trussKg), top:trussInfo.topS.name, bottom:trussInfo.botS.name, R_kN:rnd3(trussInfo.R)} : null, pile_m3:sf.pile_m3 || 0, pile_rate_includes_material:!!p.pile_rate_includes_material, annex:ann, screw_piles_n:screw ? (nsp0 + 1) * (n + 1) * ppc : 0, pag_m2:ft === 'pag' ? area : 0, n_gates:ng, n_doors:nd, window_m2:nw * sz(p.window_size, 3.6), spans:n, mass_t:massT, steel_parts:parts, wall_gross:gross, wall_net:net, roof_area:roofArea, open_area:openA, open_count:ng + nd + nw,
      slab_m3:slab, slab_mm:th, plinth_m3:plinth, found_m3:sf.m3, needs_confirmation:forcedRNotes(p).concat(edgeWarn).concat(roof === 'mono' ? ['односкатная кровля: колонны приняты одним профилем по высокой стороне, упрощение, требует проверки конструктором'] : []).concat(annexNotes(p, sf.piles > 0)).concat(pilePagNotes(screw, ft, p)).concat(String(p.soil || '') === 'gravel' ? ['грунт gravel (нет в выборке)'] : []).concat(sf.piles > 0 && num(p.bearing_depth) <= 0 ? ['длина свай (по умолчанию 6 м без глубины несущего слоя)'] : []), slab_spec:siteSlabSpec(p, area, th), plinth_spec:sitePlinthSpec(p, L, B, plH, num(p.plinth_w, 0.3), cut, ng + nd), found_engineer_m3:foundEngineer, found_side_m:nofd ? 0 : fnd.side_out, found_note:'Как на сайте: только вертикальная нагрузка, для строительства без проверки не годится. Расчёт конструктора (моменты, защемление) отдельно: found_engineer_m3' + ((String(p.data_level || '') === 'none' || String(p.soil || 'unknown') === 'unknown') ? '. Нет данных грунта: инженерный расчёт взял меньшее из введённого R и 180 кПа' : ''), piles:sf.piles, found_rebar_kg:sf.m3 * 90, soil_R:sf.R, piled:sf.piles > 0,
      frames_n:nsp0 + 1, frame_step_actual:step, column_h:s.colH, rafter_h:s.rafH, column_profile:P[s.ic].n, rafter_profile:P[s.ir].n, uplift_kN:s.uplift, footprint:area, steel_kg_m2:(massT - (parts.annex || 0) / 1000) * 1000 / area, out_of_table:s.bad, designer_required:need, kmd:kmd, profile_check:pcheck, welded_fallback:welded};
    return {raw: res, result: toResult(res, opts)};
  }
  function matRows(s, q, pre) {
    var L = [], hasP = !!q.concrete_m3;
    [['Песок (подушка плиты)','sand_per_m3',s.sand_m3,'м³'], ['Щебень (подушка плиты)','gravel_per_m3',s.gravel_m3,'м³'], ['Геотекстиль','geotextile_per_m2',s.geotextile_m2,'м²'],
     ['ПЭ-мембрана','membrane_per_m2',s.membrane_m2,'м²'], ['XPS под плитой, м³','xps_slab_per_m3',s.xps_m3,'м³'], ['Арматура плиты, т','slab_rebar_per_ton',(s.rebar_kg || 0) / 1000,'т'],
     ['Проволока плиты, кг','slab_wire_per_kg',s.wire_kg,'кг'], ['Фиксаторы арматуры, шт','fixator_per_piece',s.fixators_pcs,'шт'], ['Краевая лента, м','edge_tape_per_m',s.edge_tape_m,'м'],
     ['Герметизация швов плиты, м','slab_joint_sealing_per_m',s.seam_m !== undefined ? s.seam_m : s.edge_tape_m,'м'],
     ['Арматура цоколя, т','plinth_rebar_per_ton',(q.rebar_kg || 0) / 1000,'т',1], ['XPS цоколя, м²','plinth_xps_per_m2',q.xps_m2,'м²',1], ['Гидроизоляция цоколя, м²','plinth_waterproofing_per_m2',q.waterproofing_m2,'м²',1],
     ['Опалубка цоколя, м²','plinth_formwork_per_m2',q.formwork_m2,'м²',1], ['Проволока цоколя, кг','plinth_wire_per_kg',q.wire_kg,'кг',1]].forEach(function (x) { if (x[4] && !hasP) return; var y = x.slice(0, 4); y[0] = pre + y[0]; L.push(y); });
    return L;
  }
  function specItems(r) {
    var s = r.slab_spec || {}, q = r.plinth_spec || {}, L = [['Винтовые сваи, шт (предварительно, требует подтверждения конструктором)','screw_pile_per_piece',r.screw_piles_n || 0,'шт'], ['Плиты ПАГ, м² (предварительно, требует подтверждения конструктором)','pag_slab_per_m2',r.pag_m2 || 0,'м²']], hasP = !!q.concrete_m3, A = r.annex;
    if (A) L.push(['Пристрой: металл, т','metal_per_ton',(r.steel_parts.annex || 0) / 1000,'т'], ['Пристрой: монтаж металла, т','installation_metal_per_ton',(r.steel_parts.annex || 0) / 1000,'т'], ['Пристрой: монтаж панелей, м²','installation_panels_per_m2',A.wall_m2 + A.roof_m2,'м²'], ['Пристрой: арматура фундаментов, т','rebar_per_ton',A.rebar_kg / 1000,'т'], ['Пристрой: стеновые панели, м²','wall_panel_per_m2',A.wall_m2,'м²'], ['Пристрой: кровельные панели, м²','roof_panel_per_m2',A.roof_m2,'м²'], ['Пристрой: плита пола, м³','concrete_slab_per_m3',A.slab_m3,'м³'], ['Пристрой: цоколь, м³','concrete_plinth_per_m3',A.plinth_m3,'м³'], ['Пристрой: фундаменты, м³','concrete_foundation_per_m3',A.foundation_m3,'м³']);
    matRows(s, q, '').forEach(function (x) { L.push(x); });
    if (A) matRows(A.slab_spec || {}, A.plinth_spec || {}, 'Пристрой: ').forEach(function (x) { L.push(x); });
    return L;
  }
  function numOrNull(v) {
    if (typeof v === 'number') return (isFinite(v) && v >= 0) ? v : null;
    if (typeof v === 'string') { var t = v.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) && parseFloat(t) >= 0 ? parseFloat(t) : null; }
    return null;
  }
  function toResult(r, opts) {
    var rates = opts.rates || {}, items = [
      ['Металлоконструкции','metal_per_ton',r.mass_t - (r.steel_parts.annex || 0) / 1000,'т'], ['Стеновые панели','wall_panel_per_m2',r.wall_net,'м²'],
      ['Кровельные панели','roof_panel_per_m2',r.roof_area,'м²'], ['Плита пола','concrete_slab_per_m3',r.slab_m3,'м³'],
      ['Цоколь','concrete_plinth_per_m3',r.plinth_m3,'м³'], ['Фундаменты','concrete_foundation_per_m3',r.found_m3 - (r.pile_rate_includes_material ? r.pile_m3 : 0),'м³'],
      ].concat(specItems(r), [
      [r.pile_rate_includes_material ? 'Сваи (с материалом)' : 'Сваи (работы, без бетона и арматуры)','pile_per_piece',r.piles,'шт'], ['Арматура фундаментов','rebar_per_ton',(r.found_rebar_kg - (r.pile_rate_includes_material ? r.pile_m3 * 90 : 0)) / 1000,'т'], ['Ворота','gate_per_piece',r.n_gates,'шт'], ['Двери','door_per_piece',r.n_doors,'шт'], ['Окна','window_per_m2',r.window_m2,'м²'],
      ['Монтаж металла','installation_metal_per_ton',r.mass_t - (r.steel_parts.annex || 0) / 1000,'т'], ['Монтаж панелей','installation_panels_per_m2',r.wall_net + r.roof_area,'м²']]);
    var list = [], sum = 0, annexSum = 0, pending = [], annexPending = [];
    items.forEach(function (it) { if (it[2] === 0) return; var rate = numOrNull(rates[it[1]]); var hasRate = it[2] !== null && it[2] !== undefined && rate !== null && rate !== undefined && rate !== '';
      var grp = it[0].indexOf('Пристрой') === 0 ? 'annex' : 'main';
      if (hasRate) { var s = it[2] * rate; sum += s; if (grp === 'annex') annexSum += s; list.push({name:it[0], group:grp, qty:it[2], unit:it[3], rate:rate, sumRub:s}); }
      else { pending.push(it[0]); if (grp === 'annex') annexPending.push(it[0]); list.push({name:it[0], group:grp, qty:it[2], unit:it[3], rate:null, sumRub:null, note:'цена уточняется'}); } });
    var filled = sum, markupKeys = ['overheadPercent','profitPercent','vatPercent'];
    var markupSet = markupKeys.every(function (k) { return numOrNull(opts[k]) !== null; });
    if (markupSet) markupKeys.forEach(function (k) { sum *= 1 + numOrNull(opts[k]) / 100; });
    var anyRate = list.some(function (x) { return x.rate !== null; });
    var vis = !!opts.priceVisible;
    if (!vis) { anyRate = false; list.forEach(function (x) { x.rate = null; x.sumRub = null; }); filled = 0; annexSum = 0; sum = 0; }
    return {
      metalT: round(r.mass_t, 1), panelsM2: Math.round(r.wall_net + r.roof_area + (r.annex ? r.annex.wall_m2 + r.annex.roof_m2 : 0)), concreteM3: round(r.slab_m3 + r.plinth_m3 + r.found_m3 + (r.annex ? r.annex.slab_m3 + r.annex.plinth_m3 + r.annex.foundation_m3 : 0), 1),
      annex: r.annex ? {preliminary:true, wallM2:round(r.annex.wall_m2, 1), roofM2:round(r.annex.roof_m2, 1), slabM3:round(r.annex.slab_m3, 1), slabMm:r.annex.slab_mm, plinthM3:round(r.annex.plinth_m3, 1), foundationM3:round(r.annex.foundation_m3, 1), footprintM2:round(r.annex.footprint_m2, 1), floorAreaM2:round(r.annex.floor_area_m2, 1), note:r.annex.note} : null,
      priceFilledRub: anyRate ? Math.round(filled) : null, priceMainFilledRub: anyRate ? Math.round(filled - annexSum) : null, priceAnnexFilledRub: r.annex && annexSum > 0 ? Math.round(annexSum) : null, annexPendingItems: annexPending, priceTotalRub: (anyRate && markupSet) ? Math.round(sum) : null, priceMarkupNote: markupSet ? '' : 'накладные расходы, прибыль и НДС не заданы: итоговая цена не считается, показано итого по заполненным статьям', priceRub: (anyRate && markupSet) ? Math.round(sum) : null, priceVisible: !!opts.priceVisible && anyRate, priceIncomplete: pending.length > 0 || !markupSet, priceItems: list, pendingItems: pending,
      steel: {massT: round(r.mass_t, 2), kgPerM2: round(r.steel_kg_m2, 1), spans: r.spans, columnSectionH: r.column_h, rafterSectionH: r.rafter_h},
      envelope: {wallGrossM2: round(r.wall_gross, 0), wallNetM2: round(r.wall_net, 0), roofM2: round(r.roof_area, 0), openingsM2: round(r.open_area, 1), openingsCount: r.open_count},
      concrete: {slabM3: round(r.slab_m3, 1), slabMm: r.slab_mm, plinthM3: round(r.plinth_m3, 1), foundationM3: round(r.found_m3, 1), foundationEngineerM3: round(r.found_engineer_m3, 1), foundationNote: r.found_note, slabSpec: r.slab_spec, plinthSpec: r.plinth_spec, needsConfirmation: r.needs_confirmation, totalM3: round(r.slab_m3 + r.plinth_m3 + r.found_m3, 1), annexM3: round(r.annex ? r.annex.slab_m3 + r.annex.plinth_m3 + r.annex.foundation_m3 : 0, 1), totalWithAnnexM3: round(r.slab_m3 + r.plinth_m3 + r.found_m3 + (r.annex ? r.annex.slab_m3 + r.annex.plinth_m3 + r.annex.foundation_m3 : 0), 1), foundationRebarT: round(r.found_rebar_kg / 1000, 2)},
      foundations: {type: r.screw_piles_n > 0 ? 'винтовые сваи' : (r.piled ? 'свайные с ростверком' : 'отдельные'), piles: r.piles, soilRkPa: r.soil_R, upliftKnPerColumn: round(r.uplift_kN, 0)},
      framesN: r.frames_n, frameStepActual: r.frame_step_actual, preliminary: true, warning: 'Предварительный расчёт. Строить по нему нельзя без проверки конструктором.', outOfTable: r.out_of_table, designerRequired: r.designer_required, kmd: r.kmd, profileCheck: r.profile_check, weldedFallback: r.welded_fallback, profileSource: r.welded_fallback ? 'welded_fallback' : 'gost', profileNote: r.welded_fallback ? 'сварной аналог, требует подтверждения конструктором' : '', slabNote: 'Предварительно, не расчёт по СП: толщина и армирование уточняются расчётом по СП с нагрузками от стеллажей/погрузчиков и коэффициентом постели', designerNote: r.designer_required.length ? 'Нужен расчёт конструктора: ' + r.designer_required.join(', ') : '' };
  }
  function rnd3(x) { return Math.floor(x * 1000 + 0.5) / 1000; }
  function round(x, d) { var k = Math.pow(10, d); return Math.round(x * k) / k; }
  // prices.json: {rates:{код:число|null}, overheadPercent, profitPercent, vatPercent}; пустое = «цена уточняется». Возвращает opts для calc.
  function applyPrices(pricesJson, extra) {
    var o = {rates: (pricesJson && pricesJson.rates) || {}};
    ['overheadPercent', 'profitPercent', 'vatPercent'].forEach(function (k) { o[k] = pricesJson && pricesJson[k] !== undefined ? pricesJson[k] : null; });
    for (var k2 in (extra || {})) o[k2] = extra[k2];
    return o;
  }
  root.RSKHangar = {calc: calc, applyPrices: applyPrices, version: '0.3-preliminary'};
  if (typeof module !== 'undefined') module.exports = root.RSKHangar;
})(typeof window !== 'undefined' ? window : globalThis);
