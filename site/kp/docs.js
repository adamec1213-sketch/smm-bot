/* Документы по ангару: КМ, АР, КЖ, антресоль, КМД (заготовка). Векторные листы SVG, печать «Сохранить как PDF».
   Всё своё: схемы строятся по выбранным размерам, массы — из предварительного расчёта.
   Чего расчёт не определяет (узлы, армирование, профили) — «по проекту конструктора». */
(function () {
  'use strict';
  var DISC = function () { return 'Эскиз. Не для строительства, требуется проверка конструктором'; };
  var LET = 'АБВГДЕЖИКЛМНПРСТУ';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var fmt = function (x, d) { return (x == null || !isFinite(x)) ? '—' : Number(x).toLocaleString('ru-RU', { maximumFractionDigits: d == null ? 1 : d }); };
  var BYC = 'по проекту конструктора';

  /* ---------- примитивы ---------- */
  function T(x, y, s, o) { o = o || {}; return '<text x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" font-size="' + (o.sz || 3.2) + '" text-anchor="' + (o.a || 'start') + '"' + (o.b ? ' font-weight="700"' : '') + (o.fill ? ' fill="' + o.fill + '"' : '') + (o.rot ? ' transform="rotate(' + o.rot + ' ' + x.toFixed(2) + ' ' + y.toFixed(2) + ')"' : '') + '>' + esc(s) + '</text>'; }
  function Ln(x1, y1, x2, y2, c, w, dash) { return '<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '" stroke="' + (c || '#211F24') + '" stroke-width="' + (w || 0.35) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function Rc(x, y, w, h, o) { o = o || {}; return '<rect x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" width="' + Math.max(0, w).toFixed(2) + '" height="' + Math.max(0, h).toFixed(2) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.c || '#211F24') + '" stroke-width="' + (o.w || 0.35) + '"/>'; }
  function Ci(x, y, r, o) { o = o || {}; return '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + r + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.c || '#211F24') + '" stroke-width="' + (o.w || 0.3) + '"/>'; }
  function Pl(pts, o) { o = o || {}; return '<polyline points="' + pts.map(function (p) { return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ') + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.c || '#211F24') + '" stroke-width="' + (o.w || 0.5) + '"/>'; }
  var GOLD = '#A0742C', BORD = '#802028', GRY = '#8a8580', LGT = '#e9e3d8';

  /* масштаб: метры → мм листа внутри области */
  function fitBox(wm, hm, bx, by, bw, bh) { var k = Math.min(bw / Math.max(wm, 0.1), bh / Math.max(hm, 0.1)); return { k: k, ox: bx + (bw - wm * k) / 2, oy: by + (bh - hm * k) / 2 }; }

  function dimH(x1, x2, y, label, off) { var yy = y + (off || 0), c = '#4a4650'; return Ln(x1, yy, x2, yy, c, 0.25) + Ln(x1, yy - 1.6, x1, yy + 1.6, c, 0.25) + Ln(x2, yy - 1.6, x2, yy + 1.6, c, 0.25) + Ln(x1 - 1, yy + 1, x1 + 1, yy - 1, c, 0.5) + Ln(x2 - 1, yy + 1, x2 + 1, yy - 1, c, 0.5) + T((x1 + x2) / 2, yy - 1.2, label, { a: 'middle', sz: 2.8 }); }
  function dimV(y1, y2, x, label, off) { var xx = x + (off || 0), c = '#4a4650'; return Ln(xx, y1, xx, y2, c, 0.25) + Ln(xx - 1.6, y1, xx + 1.6, y1, c, 0.25) + Ln(xx - 1.6, y2, xx + 1.6, y2, c, 0.25) + Ln(xx - 1, y1 + 1, xx + 1, y1 - 1, c, 0.5) + Ln(xx - 1, y2 + 1, xx + 1, y2 - 1, c, 0.5) + T(xx - 1.2, (y1 + y2) / 2, label, { a: 'middle', sz: 2.8, rot: -90 }); }
  function bubble(x, y, s) { return Ci(x, y, 3.4, { c: GRY, w: 0.3 }) + T(x, y + 1.1, s, { a: 'middle', sz: 3.2, b: 1 }); }

  /* лист A3 с рамкой и штампом */
  function sheet(ctx, no, title, body) {
    var o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" width="420mm" height="297mm" font-family="Montserrat,Arial,sans-serif">';
    o += '<rect x="0" y="0" width="420" height="297" fill="#fff"/>' + Rc(10, 10, 400, 277, { w: 0.7 });
    o += T(210, 17, DISC(), { a: 'middle', sz: 3.6, b: 1, fill: BORD });
    o += body;
    var sx = 225, sy = 247;
    o += Rc(sx, sy, 185, 40, { w: 0.5 }) + Ln(sx, sy + 14, sx + 185, sy + 14, '#211F24', 0.35) + Ln(sx + 120, sy + 14, sx + 120, sy + 40, '#211F24', 0.35) + Ln(sx, sy + 27, sx + 120, sy + 27, '#211F24', 0.35);
    o += T(sx + 3, sy + 6, ctx.obj, { sz: 3.6, b: 1 }) + T(sx + 3, sy + 11, ctx.size, { sz: 2.9 });
    o += T(sx + 3, sy + 22, title, { sz: 4.2, b: 1 }) + T(sx + 3, sy + 34, ctx.doc, { sz: 3 });
    o += T(sx + 123, sy + 20, 'Лист ' + no + ' из ' + ctx.total, { sz: 3.4, b: 1 }) + T(sx + 123, sy + 27 + 5, ctx.date, { sz: 2.9 });
    o += T(sx + 123, sy + 8, 'РСК Групп', { sz: 4, b: 1, fill: GOLD }) + T(sx + 123, sy + 12.2, '+7 981 908-22-97, rsk-47@bk.ru', { sz: 2.4 });
    o += T(sx + 3, sy + 38.5, DISC(), { sz: 2.3, fill: BORD });
    return o + '</svg>';
  }

  /* ---------- общая геометрия ---------- */
  function geom(D) {
    var s = D.s, f = D.f, g = {};
    g.L = s.L; g.W = s.W; g.H = s.H;
    g.roof = f.roof || 'gable'; g.slope = f.slope; g.t = Math.tan(f.slope * Math.PI / 180); g.cos = Math.cos(f.slope * Math.PI / 180);
    g.n = Math.max(1, Math.min(8, Math.ceil(s.W / (f.cross || 12) - 1e-9))); g.sp = s.W / g.n;
    g.nF = Math.max(1, Math.round(s.L / f.step)); g.fs = s.L / g.nF;
    g.rise = g.roof === 'gable' ? g.W / 2 * g.t : (g.roof === 'mono' ? g.W * g.t : 0);
    g.hAt = function (z) { return g.roof === 'mono' ? g.H + g.rise * z / g.W : (g.roof === 'gable' ? g.H + Math.min(z, g.W - z) * g.t : g.H); };
    g.ridgeH = g.H + g.rise;
    g.ax = []; for (var i = 0; i <= g.nF; i++) g.ax.push(i * g.fs);
    g.az = []; for (var j = 0; j <= g.n; j++) g.az.push(j * g.sp);
    g.rz = (g.roof === 'gable' || g.roof === 'mono') ? [0, g.W] : g.az; g.rn = g.rz.length - 1;
    g.cols = (g.n + 1) * (g.nF + 1);
    g.items = ((D.geo && D.geo.items) || []).concat((D.geo && D.geo.wins) || []);
    g.raw = D.calc && D.calc.result;
    return g;
  }
  function ctxOf(D, doc, total) { var s = D.s; return { obj: 'Ангар ' + fmt(s.L, 1) + '×' + fmt(s.W, 1) + '×' + fmt(s.H, 1) + ' м', size: 'Предварительная конфигурация с сайта', doc: doc, total: total, date: new Date().toLocaleDateString('ru-RU') }; }
  function para(x, y, lines, o) { o = o || {}; return lines.map(function (l, i) { return T(x, y + i * (o.lh || 4.6), l, { sz: o.sz || 3.2, b: o.b }); }).join(''); }
  function table(x, y, cols, rows, o) {
    o = o || {}; var rh = o.rh || 6, sz = o.sz || 2.9, w = cols.reduce(function (a, c) { return a + c[1]; }, 0), out = '', cx = x, i, r;
    out += Rc(x, y, w, rh, { fill: LGT, w: 0.3 });
    cols.forEach(function (c) { out += T(cx + 1.5, y + rh * 0.68, c[0], { sz: sz, b: 1 }); cx += c[1]; });
    for (i = 0; i < rows.length; i++) { r = rows[i]; var yy = y + rh * (i + 1); out += Rc(x, yy, w, rh, { w: 0.2 }); cx = x; for (var k = 0; k < cols.length; k++) { out += T(cx + 1.5, yy + rh * 0.68, r[k], { sz: sz }); cx += cols[k][1]; } }
    cx = x; for (var q = 0; q < cols.length - 1; q++) { cx += cols[q][1]; out += Ln(cx, y, cx, y + rh * (rows.length + 1), '#211F24', 0.2); }
    return out;
  }
  function paramRows(D, g) {
    var s = D.s, f = D.f, r = g.raw || {};
    var rows = [['Размеры в плане и высота до карниза', fmt(s.L) + ' × ' + fmt(s.W) + ' м, H = ' + fmt(s.H) + ' м'], ['Кровля, уклон', ({ gable: 'двускатная', mono: 'односкатная', flat: 'плоская' }[g.roof] || g.roof) + ', ' + fmt(f.slope, 0) + '°'], ['Шаг рам / пролёт между рамами', fmt(g.fs, 2) + ' м / ' + fmt(g.sp, 2) + ' м, пролётов: ' + g.n],
      ['Снег / ветер', fmt(f.snow) + ' / ' + fmt(f.wind) + ' кПа'], ['Сталь', f.steel], ['Кран', s.crane === 'none' ? 'нет' : fmt(s.craneT) + ' т'], ['Ворота / двери', s.gates + ' / ' + s.doors], ['Фундамент, пол', s.fundName + ', ' + s.floorName]];
    if (r.steel) rows.push(['Сечение колонны / ригеля (высота)', fmt(r.steel.columnSectionH, 0) + ' / ' + fmt(r.steel.rafterSectionH, 0) + ' мм'], ['Металлоконструкции', fmt(r.metalT) + ' т']);
    return rows;
  }

  /* ---------- листы КМ ---------- */
  // Dimensioned elevations of the two-bay frame. Model coordinates in m, paper coordinates in mm.
  function frameViews(D,g) {
    const raw=D.calc.raw, km=raw.kmd, profiles=[km.columns[0],km.columns[1],km.rafters[0]].map(q=>RSKKMGen.section(q.profile));
    const [outer,inner,roof]=profiles, ink='#1c2531', soft='#677482', mark='#722e28';
    let b='';
    const line=(x,y,u,v,w=.24,c=ink,d)=>{b+=Ln(x,y,u,v,c,w,d)};
    const label=(x,y,s,z=3,a='start',bold=false,c=ink)=>{b+=T(x,y,s,{sz:z,a,b:bold?1:0,fill:c})};
    const box=(x,y,w,h,fill='white',sw=.35)=>{b+=Rc(x,y,w,h,{fill,c:ink,w:sw})};
    const axis=(x,y,u,v)=>line(x,y,u,v,.15,soft,'6 1 1 1');
    const mm=v=>String(Math.round(v*1000));
    const level=(x,y,v)=>{
      line(x-4,y,x+19,y);line(x-2,y-2,x,y,.48);line(x,y,x+2,y-2,.48);
      line(x,y,x,y-5);line(x,y-5,x+19,y-5);
      label(x+1,y-6,(v>0?'+':v<0?'−':'±')+Math.abs(v).toFixed(3).replace('.',','),3.1);
    };
    const dim=(x,u,y,ref,s)=>{
      for(const a of [x,u])line(a,ref,a,y+2,.16,soft);
      b+=dimH(x,u,y,s);
    };
    const lead=(x,y,u,v,s,left=false)=>{
      b+=Ci(x,y,.55,{fill:ink});line(x,y,u,v,.2);
      line(u,v,u+(left?-1:1)*Math.max(9,s.length*1.95),v,.2);
      label(u+(left?-1:1),v-1,s,3,left?'end':'start');
    };
    const tag=(x,y,u,v,n)=>{
      const angle=Math.atan2(v-y,u-x);
      b+=Ci(x,y,5.6,{c:mark,w:.32});
      line(x+5.6*Math.cos(angle),y+5.6*Math.sin(angle),u,v,.27,mark);
      b+=Ci(u,v,4.6,{c:mark,w:.33,fill:'white'});
      label(u,v+1,String(n),3.2,'middle',true,mark);
    };
    function concrete(x,y,w,h){
      box(x-w/2,y,w,h,'#f3f4f4');
      for(let z=2;z<w+h;z+=3.2){
        const l=Math.max(0,z-h),r=Math.min(z,w);
        line(x-w/2+l,y+z-l,x-w/2+r,y+z-r,.15,soft);
      }
    }
    function base(x,y,w,k){
      const fw=Math.max(w+4,Math.min(1.7,raw.found_side_m||1.2)*k);
      concrete(x,y+1,fw,Math.max(4,k*.65));
      box(x-w/2-1,y,w+2,1,'#c7cdd3');
      for(const sign of [-1,1]){
        const u=x+sign*(w/2+.6);line(u,y-1.6,u,y+4.4,.29);
        line(u-.45,y-1,u+.45,y-1,.38);line(u-.5,y+4.4,u+.5,y+4.4,.35);
      }
    }
    function beam(x,y,u,v,w){
      const length=Math.hypot(u-x,v-y);
      b+='<g transform="translate('+x+' '+y+') rotate('+(Math.atan2(v-y,u-x)*180/Math.PI)+')">';
      box(0,-w/2,length,w,'white',.44);
      if(w>2)for(const d of [-1,1])line(0,d*(w/2-.5),length,d*(w/2-.5),.17);
      axis(0,0,length,0);b+='</g>';
    }
    function section(x,y,p,name){
      const k=Math.min(19/p.h,16/p.b),w=p.b*k,h=p.h*k,t=Math.max(.55,p.tf*k),tw=Math.max(.48,p.tw*k);
      box(x-w/2,y-h/2,w,t,ink,.18);box(x-w/2,y+h/2-t,w,t,ink,.18);
      box(x-tw/2,y-h/2+t,tw,h-2*t,ink,.15);
      label(x+13,y-3,name+'   '+p.name,3.55,'start',true);
      label(x+13,y+3,'h × b    '+p.h+' × '+p.b,2.85);
      label(x+13,y+8,'s / t    '+p.tw+' / '+p.tf,2.85);
    }
    const mid=g.W/2, k=Math.min(282/g.W,112/g.ridgeH), X=z=>195+(z-mid)*k, Y=h=>169-h*k;
    const girts=Math.max(1,Math.floor(g.H/1.5));
    const spaces=Math.max(1,Math.round(mid/g.cos/Math.max(1,D.f.purlin)));
    label(18,30,'Разрез 1–1   /   Поперечная рама',5,'start',true);
    label(400,30,'Размеры в мм   ·   Отметки в м   ·   Схема без масштаба',3,'end');
    line(18,34,400,34,.24,soft);
    line(X(0)-15,Y(0),X(g.W)+15,Y(0),.55);
    line(X(0),Y(0)+1.6,X(g.W),Y(0)+1.6,.15,soft);
    for(const [j,z] of g.az.entries()){
      const x=X(z),y=Y(g.hAt(z)),p=j===1?inner:outer,w=p.h*k/1000;
      base(x,Y(0)+1,w,k);
      beam(x,Y(0)+1,x,y,w);axis(x,y-8,x,205);
      if(j!==1)for(let i=1;i<=girts;i++){
        const a=x+(j===0?-1:1)*(w/2+1),h=Y(g.H*i/(girts+1));
        box(a-.85,h-.8,1.7,1.6,'white',.28);
      }
      lead(x,Y(g.H*.48),x+(j===2?-15:15),Y(g.H*.48)-9,j===1?'К2':'К1',j===2);
      b+=bubble(x,209,LET[j]);
    }
    for(const sign of [-1,1]){
      const x=X(mid+sign*mid),y=Y(g.H),u=X(mid),v=Y(g.ridgeH),h=roof.h*k/1000;
      const inset=inner.h*k/2000+.45,tip=u+sign*inset;
      beam(x,y,tip,v+inset*g.t,h);
      const plate=u+sign*(inset-.25);
      box(plate-.25,v-h/2-1,.5,h+2.6,ink,.18);
      for(const off of [-1,1])line(plate-1.5,v+off*(h/2+.5),plate+1.5,v+off*(h/2+.5),.3);
      if(sign===1){
        box(u-inner.h*k/2000,v-h/2-1,inner.h*k/1000,h+2.6,'white',.45);
        for(const z of [-1,1])line(u-inset+.45,v+z*h/2,u+inset-.45,v+z*h/2,.32);
        axis(u,v-h/2-1,u,v+h/2+2);
      }
      for(let j=0;j<=spaces;j++){
        const t=(j+.12)/(spaces+.24),a=x+(u-x)*t,o=y+(v-y)*t-h/2/g.cos;
        b+='<g transform="translate('+a+' '+o+') rotate('+(sign*g.slope)+')">';
        line(-1.1,-2,0,-2,.38);line(0,-2,0,0,.38);line(0,0,1.1,0,.38);b+='</g>';
      }
      line(x,y-h/2/g.cos-2.5,u,v-h/2/g.cos-2.5,.4);
      const px=(x+u)/2,py=(y+v)/2;
      lead(px,py,px+sign*12,py+17,'Р1   '+roof.name,sign<0);
      if(sign<0)lead(x+(u-x)*.35,y+(v-y)*.35-h/2-2,x+(u-x)*.35+11,y+(v-y)*.35-14,'П1');
      else label(px,py-15,'α = '+fmt(g.slope,2)+'°',3.3,'middle');
    }
    for(const [x,y,no,dy] of [[X(0),Y(0),8,-15],[195,Y(0),9,-15],[X(0),Y(g.H),10,16],[195,Y(g.ridgeH),11,19]])tag(x,y,x+18,y+dy,no);
    dim(X(0),195,189,181,mm(mid));dim(195,X(g.W),189,181,mm(mid));dim(X(0),X(g.W),199,189,mm(g.W));
    for(const h of [0,g.H,g.ridgeH]){
      if(h===g.H && g.rise*k<11)continue;
      line(X(h===g.ridgeH?mid:g.W)+4,Y(h),367,Y(h),.14,soft,'3 1');
      level(369,Y(h),h);
    }
    if(g.rise*k<11)level(X(0)-30,Y(g.H),g.H);
    line(18,218,400,218,.22,soft);
    section(33,233,outer,'К1');section(105,233,inner,'К2');section(178,233,roof,'Р1');
    label(247,227,'П1   Прогоны покрытия    /    лист 12',3.2,'start',true);
    label(247,234,'Цифры в окружностях указывают листы узлов.',3);
    label(247,241,'Базы и анкеры показаны условно. Размеры уточнить по КЖ.',2.9);
    label(19,258,'Каркас   /   '+D.f.steel+'     •     '+(g.nF+1)+' поперечных рам     •     шаг по длине '+mm(g.fs)+' мм',3.4,'start',true);
    label(19,266,'Отметки карниза и конька относятся к геометрическим осям рамы.',3);
    label(19,274,'Сечения двутавров показаны отдельно в увеличенном виде.',3);
    const transverse=b;b='';
    const m=Math.min(326/g.L,71/g.H),U=i=>210+(i*g.fs-g.L/2)*m,V=h=>119-h*m;
    const cw=Math.max(.85,outer.b*m/1000),mb=Math.floor(g.nF/2)-1;
    const bays=g.nF<2?[]:[0,...(g.nF>=6?[mb]:[]),g.nF-1];
    const hasBraces=raw.steel_parts.braces>0;
    label(18,30,'Разрез 2–2   /   Каркас по оси А',5,'start',true);
    label(400,30,'Размеры в мм   ·   Отметки в м   ·   Схема без масштаба',3,'end');
    line(18,34,400,34,.24,soft);
    line(U(0)-7,V(0),U(g.nF)+7,V(0),.46);
    for(let i=1;i<=girts;i++)line(U(0),V(g.H*i/(girts+1)),U(g.nF),V(g.H*i/(girts+1)),.2,soft,'4 1');
    const skip=Math.max(1,Math.ceil(13/(m*g.fs)));
    g.ax.forEach((v,i)=>{
      const x=U(i);
      if(m*g.fs>9)base(x,V(0),cw,m);
      box(x-cw/2,V(g.H),cw,g.H*m);
      if((i%skip===0 && (g.nF-i)*m*g.fs>8)||i===g.nF){
        axis(x,V(g.H)-5,x,149);b+=bubble(x,153,String(i+1));
      }
      if(i && skip===1)dim(U(i-1),x,133,126,mm(g.fs));
    });
    if(skip>1)label(210,133,g.nF+' × '+mm(g.fs)+' мм (шаг округлён)',3,'middle');
    dim(U(0),U(g.nF),143,127,mm(g.L));
    beam(U(0),V(g.H),U(g.nF),V(g.H),1.6);
    if(hasBraces)for(const i of bays){
      const size=Math.min(2.6,m*g.fs/6);
      for(const side of [0,1])for(const end of [0,1]){
        const x=U(i+side),y=V(end?g.H-.3:.3);
        b+=Pl([[x,y],[x+(side?-size:size),y],[x,y+(end?size:-size)],[x,y]],{fill:'#d0d5da',w:.28});
      }
      for(const d of [0,1])beam(U(i),V(d?g.H-.3:.3),U(i+1),V(d ? .3 : g.H-.3),.82);
    }
    level(U(g.nF)+9,V(g.H),g.H);level(U(g.nF)+9,V(0),0);
    if(g.fs*m>12){
      lead(U(0),V(g.H),U(0)+9,V(g.H)-9,'К1');
      lead(210,V(g.H),219,V(g.H)-9,'Б1');
      if(hasBraces&&bays.length)tag(U(g.nF-1),V(g.H)-0.3*m,U(g.nF-1)-14,V(g.H)-8,15);
    }
    line(18,161,400,161,.22,soft);
    const idx=hasBraces&&bays.length?bays[0]:0,scale=Math.min(91/g.fs,49/g.H);
    const left=87-g.fs*scale/2,right=87+g.fs*scale/2,up=226-g.H*scale;
    label(19,170,'А    /    Ячейка '+(idx+1)+'–'+(idx+2)+' по оси А',3.6,'start',true);
    for(const x of [left,right]){
      box(x-1.5,up,3,226-up);axis(x,up-3,x,236);base(x,226,3,5);
    }
    box(left,up-1,right-left,2);
    for(let j=1;j<=girts;j++)line(left,226-(226-up)*j/(girts+1),right,226-(226-up)*j/(girts+1),.2,soft,'3 1');
    if(hasBraces&&bays.length){
      for(const x of [left,right])for(const y of [up+2,224]){
        const s=x===left?1:-1,d=y===224?-1:1;
        b+=Pl([[x,y],[x+s*6,y],[x,y+d*6],[x,y]],{fill:'#e5e9ec',w:.3});
      }
      beam(left,up+2,right,224,1.2);beam(left,224,right,up+2,1.2);
      lead(left+(right-left)*.72,up+2+(222-up)*.72,right+9,215,'С1');
    }
    lead(left,up+8,left-9,up+3,'К1',true);
    lead(right-3,up+(226-up)/(girts+1),right+10,183,'Г1');
    dim(left,right,238,232,mm(g.fs));
    label(163,170,'Б    /    Марки элементов',3.6,'start',true);
    const rows=[['К1','Крайняя колонна',outer.name,'8, 10'],['Б1','Краевая балка',km.edge_beams[0]?.profile||'по КМ','7'],['Г1','Стеновой ригель',girts+' рядов','12']];
    if(hasBraces&&bays.length)rows.push(['С1','Связи ВС1',bays.map(i=>(i+1)+'–'+(i+2)).join(', '),'15']);
    b+=table(163,176,[['Марка',26],['Элемент',76],['Профиль / расположение',88],['Лист',37]],rows,{rh:9,sz:3});
    label(163,228,'Ось А показана со стороны каркаса. Проёмы см. в АР, обрамления — на листе 14.',3);
    label(163,235,'Совмещение связей, проёмов и стеновых ригелей требует проверки до выпуска КМД.',3);
    label(19,257,'Условные обозначения',3.5,'start',true);
    line(19,265,36,265,.2,soft,'4 1');label(41,266,'Стеновой ригель Г1',3);
    axis(19,274,36,274);label(41,275,'Координационная ось',3);
    label(115,266,'Схема покрытия — лист 5',3);
    label(115,275,'Марки и масса — лист 7',3);
    return [transverse,b];
  }

  function kmSheets(D, ctx, detailed) {
    var g = geom(D), s = D.s, f = D.f, r = g.raw || {}, sh = [], x0 = 14, y0 = 24, BW = 392, BH = 215;
    // 1 общие данные
    var rows = paramRows(D, g).map(function (q) { return [q[0], q[1]]; });
    var b = T(14, 30, 'Общие данные', { sz: 5, b: 1 }) + table(14, 36, [['Параметр', 110], ['Значение', 100]], rows, { rh: 7, sz: 3 });
    b += para(240, 40, ['Состав комплекта КМ (эскиз):', '1. Общие данные', '2. Схема расположения колонн', '3. Поперечный разрез, рама', '4. Продольный фасад по оси А', '5. Схема кровли, прогоны и связи', '6. Аксонометрия каркаса', ...(detailed ? ['7. Спецификация металла','8–9. Базы колонн К1 и К2','10–11. Карниз и средняя опора','12–14. Прогоны, стойки и проёмы','15–16. Связи каркаса'] : ['7. Узлы', '8. Спецификация металла'])], { sz: 3.4 });
    b += para(240, 125, ['Примечания:', '— сечения профилей, узлы и расчёт на нагрузки', '  принимает конструктор;', '— массы взяты из предварительного расчёта сайта;', '— размеры в метрах, если не указано иное;', '— ориентация: ось А внизу плана, 1 слева.'], { sz: 3 });
    sh.push(['Общие данные', b]);
    // 2 схема колонн
    var fb = fitBox(g.L, g.W, x0 + 14, y0 + 30, BW - 28, BH - 50), X = function (m) { return fb.ox + m * fb.k; }, Z = function (m) { return fb.oy + (g.W - m) * fb.k; };
    b = T(14, 30, 'Схема расположения колонн', { sz: 5, b: 1 });
    b += Rc(X(0), Z(g.W), g.L * fb.k, g.W * fb.k, { c: GRY, w: 0.3 });
    g.ax.forEach(function (m, i) { b += Ln(X(m), Z(g.W) - 8, X(m), Z(0) + 8, GOLD, 0.25, '6 1.5 1 1.5') + bubble(X(m), Z(g.W) - 12, String(i + 1)); });
    g.az.forEach(function (m, j) { b += Ln(X(0) - 8, Z(m), X(g.L) + 8, Z(m), GOLD, 0.25, '6 1.5 1 1.5') + bubble(X(0) - 12, Z(m), LET[j] || String(j + 1)); });
    var cs = Math.max(2.6, 0.45 * fb.k);
    g.ax.forEach(function (m, i) { g.az.forEach(function (n, j) { var edge = (j === 0 || j === g.n); b += Rc(X(m) - cs / 2, Z(n) - cs / 2, cs, cs, { fill: '#211F24', w: 0.2 }); if (i < g.nF || j === 0) { } }); });
    g.az.forEach((z,j)=>{b+=T(X(0)+2.5,Z(z)-3.5,j===0||j===g.n?'К1':'К2',{sz:2.8,fill:BORD,b:1});});
    b += dimH(X(0), X(g.L), Z(0), fmt(g.L) + ' м', 14) + dimV(Z(g.W), Z(0), X(0), fmt(g.W) + ' м', -22);
    b += T(X(g.L / 2), Z(0) + 28, 'шаг рам ' + fmt(g.fs, 2) + ' м · пролётов ' + g.n + ' по ' + fmt(g.sp, 2) + ' м · колонн ' + g.cols + ' шт.', { a: 'middle', sz: 3 });
    sh.push(['Схема расположения колонн', b]);
    if (detailed) {
      const [cross,longitudinal]=frameViews(D,g);
      sh.push(['Поперечный разрез',cross],['Разрез по оси А',longitudinal]);
    } else {
    // 3 поперечный разрез
    fb = fitBox(g.W + 6, g.ridgeH + 3, x0 + 20, y0 + 14, BW - 40, BH - 36); X = function (m) { return fb.ox + (m + 3) * fb.k; }; var Y = function (m) { return fb.oy + (g.ridgeH + 3 - m) * fb.k; };
    b = T(14, 30, 'Разрез 1–1 (поперечная рама)', { sz: 5, b: 1 }) + Ln(X(-3), Y(0), X(g.W + 3), Y(0), '#211F24', 0.6);
    var cw = Math.max(1.6, 0.35 * fb.k);
    g.az.forEach(function (z, j) { b += Rc(X(z) - cw / 2, Y(g.hAt(z)), cw, g.hAt(z) * fb.k, { fill: '#2b3037', w: 0.2 }) + Rc(X(z) - 2.5 * cw, Y(0), 5 * cw, 0.5 * fb.k * 0.4, { fill: GRY, w: 0.2 }); });
    for (var i = 0; i < g.rn; i++) { var za = g.rz[i], zb = g.rz[i + 1], pts; if (g.roof === 'gable') pts = [[X(za), Y(g.H)], [X((za + zb) / 2), Y(g.H + g.rise)], [X(zb), Y(g.H)]]; else if (g.roof === 'mono') pts = i === 0 ? [[X(0), Y(g.H)], [X(g.W), Y(g.H + g.rise)]] : null; else pts = [[X(za), Y(g.H)], [X(zb), Y(g.H)]]; if (pts) b += Pl(pts, { c: '#2b3037', w: Math.max(0.8, 0.28 * fb.k)}); }
    if (s.crane !== 'none') { var cy = g.H - 1.6; b += Ln(X(0) + cw, Y(cy), X(g.W) - cw, Y(cy), BORD, 0.8) + T(X(g.W / 2), Y(cy) - 2, 'кран ' + fmt(s.craneT) + ' т, подкрановая балка — ' + BYC, { a: 'middle', sz: 2.8, fill: BORD }); }
    if (s.mez) { var mh = Math.min(s.mezH, g.H - 1.8); b += Ln(X(0), Y(mh), X(Math.min(g.W, s.mezW || g.W)), Y(mh), GOLD, 1.2) + T(X(1), Y(mh) - 1.5, 'антресоль +' + fmt(mh) + ' м', { sz: 2.8, fill: GOLD }); }
    b += dimH(X(0), X(g.W), Y(0), fmt(g.W) + ' м', 12) + dimV(Y(0), Y(g.H), X(0), 'H=' + fmt(g.H) + ' м', -10) + dimV(Y(0), Y(g.ridgeH), X(g.W), 'конёк +' + fmt(g.ridgeH, 2) + ' м', 12);
    g.az.forEach(function (z, j) { b += bubble(X(z), Y(0) + 24, LET[j] || String(j + 1)); b += T(X(z) + 1.8, Y(g.H / 2), j === 0 || j === g.n ? 'К1' : 'К2', { sz: 2.8, fill: BORD, b: 1 }); });
    b += T(X(g.sp / 2), Y(g.H + g.rise) - 3, 'Р1', { sz: 2.8, fill: BORD, b: 1, a: 'middle' });
    if (r.steel) b += T(14, 244, 'Сечения (высота): колонна ' + fmt(r.steel.columnSectionH, 0) + ' мм, ригель ' + fmt(r.steel.rafterSectionH, 0) + ' мм. Профиль — ' + BYC + '.', { sz: 3 });
    if (detailed) {
      // The reference numbers match page numbers, including the two different bases.
      [[0,0,8],[g.W/2,0,9],[0,g.H,10],[g.W/2,g.ridgeH,11]].forEach(([z,h,no])=>{
        const u=X(z),v=Y(h),dy=h?16:-16;
        b+=Ci(u,v,6,{c:BORD,w:.32,fill:'none'})+Ln(u+4,v+dy/4,u+20,v+dy,BORD,.32);
        b+=T(u+21,v+dy+1,'лист '+no,{sz:3.2,b:1,fill:BORD});
      });
    }
    sh.push(['Поперечный разрез', b]);
    // 4 продольный фасад по оси А
    fb = fitBox(g.L + 6, g.ridgeH + 3, x0 + 20, y0 + 14, BW - 40, BH - 36); X = function (m) { return fb.ox + (m + 3) * fb.k; }; Y = function (m) { return fb.oy + (g.ridgeH + 3 - m) * fb.k; };
    b = T(14, 30, 'Фасад по оси А (продольная схема каркаса)', { sz: 5, b: 1 }) + Ln(X(-3), Y(0), X(g.L + 3), Y(0), '#211F24', 0.6);
    g.ax.forEach(function (m, i) { b += Rc(X(m) - cw / 2, Y(g.H), cw, g.H * fb.k, { fill: '#2b3037', w: 0.2 }) + bubble(X(m), Y(0) + 13, String(i + 1)); });
    b += Ln(X(0), Y(g.H), X(g.L), Y(g.H), '#2b3037', 0.9);
    var rows2 = Math.max(1, Math.floor(g.H / 1.5));
    for (var q = 1; q <= rows2; q++) b += Ln(X(0), Y(q * g.H / (rows2 + 1)), X(g.L), Y(q * g.H / (rows2 + 1)), GRY, 0.25, '3 1.2');
    [0, Math.round(g.nF / 2), g.nF - 1].filter(function (v, k, a) { return a.indexOf(v) === k && v >= 0 && v < g.nF; }).forEach(function (bi) { b += Ln(X(g.ax[bi]), Y(0), X(g.ax[bi + 1]), Y(g.H), BORD, 0.6) + Ln(X(g.ax[bi]), Y(g.H), X(g.ax[bi + 1]), Y(0), BORD, 0.6); });
    b += dimH(X(0), X(g.L), Y(0), fmt(g.L) + ' м', 22) + dimV(Y(0), Y(g.H), X(0), 'H=' + fmt(g.H) + ' м', -10);
    b += T(X(g.L / 2), Y(g.H) - 4, 'вертикальные связи (красные) — в торцевых и средних пролётах; прогоны стен (пунктир) — шаг около 1,5 м; профили — ' + BYC, { a: 'middle', sz: 2.8 });
    sh.push(['Фасад по оси А', b]);
    }
    // 5 схема кровли
    fb = fitBox(g.L, g.W, x0 + 14, y0 + 30, BW - 28, BH - 50); X = function (m) { return fb.ox + m * fb.k; }; Z = function (m) { return fb.oy + (g.W - m) * fb.k; };
    b = T(14, 30, 'Схема кровли: ригели, прогоны, связи', { sz: 5, b: 1 }) + Rc(X(0), Z(g.W), g.L * fb.k, g.W * fb.k, { c: GRY, w: 0.3 });
    g.ax.forEach(function (m) { b += Ln(X(m), Z(g.W), X(m), Z(0), '#2b3037', 0.9); });
    var pst = Math.max(1, f.purlin) * g.cos;
    for (i = 0; i < g.rn; i++) { var za2 = g.rz[i], zb2 = g.rz[i + 1], half = g.roof === 'gable' ? [[za2, (za2 + zb2) / 2], [(za2 + zb2) / 2, zb2]] : [[za2, zb2]]; half.forEach(function (h) { var cnt = Math.max(1, Math.round((h[1] - h[0]) / pst)); for (var k = 0; k <= cnt; k++) { var zz = h[0] + (h[1] - h[0]) * k / cnt; b += Ln(X(0), Z(zz), X(g.L), Z(zz), GOLD, 0.3); } }); if (g.roof === 'gable') b += Ln(X(0), Z((za2 + zb2) / 2), X(g.L), Z((za2 + zb2) / 2), '#2b3037', 1); }
    [0, g.nF - 1].forEach(function (bi) { if (bi >= 0 && bi < g.nF) { b += Ln(X(g.ax[bi]), Z(g.W), X(g.ax[bi + 1]), Z(0), BORD, 0.5) + Ln(X(g.ax[bi]), Z(0), X(g.ax[bi + 1]), Z(g.W), BORD, 0.5); } });
    b += dimH(X(0), X(g.L), Z(0), fmt(g.L) + ' м', 10) + dimV(Z(g.W), Z(0), X(0), fmt(g.W) + ' м', -10);
    b += T(14, 244, 'Золотые линии — прогоны (шаг по скату ≈ ' + fmt(f.purlin) + ' м), тёмные — ригели рам, красные — связи по кровле. Профили — ' + BYC + '.', { sz: 3 });
    sh.push(['Схема кровли', b]);
    // 6 аксонометрия
    var iso = function (x, y, z) { return [(x - z) * 0.866, -y + (x + z) * 0.5]; }, pts = [], P = function (x, y, z) { var p = iso(x - g.L / 2, y, z - g.W / 2); return p; };
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    [[0, 0, 0], [g.L, 0, 0], [0, 0, g.W], [g.L, 0, g.W], [0, g.ridgeH, 0], [g.L, g.ridgeH, g.W], [g.L, g.ridgeH, 0], [0, g.ridgeH, g.W]].forEach(function (c) { var p = P(c[0], c[1], c[2]); minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    fb = fitBox(maxx - minx, maxy - miny, x0 + 20, y0 + 14, BW - 40, BH - 34);
    var A = function (x, y, z) { var p = P(x, y, z); return [fb.ox + (p[0] - minx) * fb.k, fb.oy + (p[1] - miny) * fb.k]; };
    b = T(14, 30, 'Аксонометрия каркаса', { sz: 5, b: 1 });
    var seg = function (a, c, col, w) { var p1 = A(a[0], a[1], a[2]), p2 = A(c[0], c[1], c[2]); return Ln(p1[0], p1[1], p2[0], p2[1], col || '#2b3037', w || 0.5); };
    b += Pl([A(0, 0, 0), A(g.L, 0, 0), A(g.L, 0, g.W), A(0, 0, g.W), A(0, 0, 0)], { c: GRY, w: 0.3 });
    g.ax.forEach(function (m, i) { g.az.forEach(function (z) { b += seg([m, 0, z], [m, g.hAt(z), z], '#2b3037', 0.7); }); for (var k = 0; k < g.rn; k++) { var za3 = g.rz[k], zb3 = g.rz[k + 1]; if (g.roof === 'gable') { b += seg([m, g.H, za3], [m, g.H + g.rise, (za3 + zb3) / 2], '#2b3037', 0.7) + seg([m, g.H + g.rise, (za3 + zb3) / 2], [m, g.H, zb3], '#2b3037', 0.7); } else if (g.roof === 'mono') { if (k === 0) b += seg([m, g.H, 0], [m, g.H + g.rise, g.W], '#2b3037', 0.7); } else b += seg([m, g.H, za3], [m, g.H, zb3], '#2b3037', 0.7); } });
    for (i = 0; i < g.rn; i++) { var ridgeZ = g.roof === 'gable' ? (g.rz[i] + g.rz[i + 1]) / 2 : null; if (ridgeZ != null) b += seg([0, g.H + g.rise, ridgeZ], [g.L, g.H + g.rise, ridgeZ], GOLD, 0.6); [0, g.n].forEach(function (jj) { b += seg([0, g.hAt(g.az[jj]), g.az[jj]], [g.L, g.hAt(g.az[jj]), g.az[jj]], GOLD, 0.5); }); }
    b += seg([0, 0, 0], [0, g.H, 0], BORD, 0.9) + T(14, 244, 'Тёмные линии — колонны и ригели рам, золотые — коньковые и карнизные прогоны. Профили, узлы — ' + BYC + '.', { sz: 3 });
    sh.push(['Аксонометрия', b]);
    if (!detailed) { // 7 узлы
    b = T(14, 30, 'Узлы', { sz: 5, b: 1 });
    var nodes = [['Узел 1. База колонны', function (cx, cy) { return Rc(cx - 22, cy + 18, 44, 4, { fill: LGT }) + Rc(cx - 14, cy - 18, 28, 36, { fill: '#2b3037' }) + Rc(cx - 22, cy + 14, 44, 4, { fill: GRY }) + [-18, 18].map(function (d) { return Ln(cx + d, cy + 14, cx + d, cy + 30, '#211F24', 0.8); }).join(''); }],
      ['Узел 2. Карниз, колонна — ригель', function (cx, cy) { return Rc(cx - 28, cy - 4, 14, 34, { fill: '#2b3037' }) + Pl([[cx - 28, cy - 4], [cx + 26, cy - 22]], { c: '#2b3037', w: 8 }) + Ln(cx - 14, cy - 8, cx - 14, cy + 12, BORD, 1); }],
      ['Узел 3. Конёк', function (cx, cy) { return Pl([[cx - 30, cy + 14], [cx, cy - 2], [cx + 30, cy + 14]], { c: '#2b3037', w: 8 }) + Ln(cx, cy - 8, cx, cy + 6, BORD, 1); }],
      ['Узел 4. Связь и прогон', function (cx, cy) { return Rc(cx - 30, cy - 4, 60, 8, { fill: '#2b3037' }) + Ln(cx - 28, cy + 26, cx + 28, cy - 24, BORD, 1) + Rc(cx - 6, cy - 12, 12, 8, { fill: GOLD }); }]];
    nodes.forEach(function (nd, k) { var cx = 70 + (k % 2) * 190, cy = 72 + Math.floor(k / 2) * 95; b += Rc(cx - 60, cy - 36, 160 - 20, 80, { c: GRY, w: 0.3 }) + nd[1](cx + 20, cy) + T(cx - 55, cy - 29, nd[0], { sz: 3.4, b: 1 }) + T(cx - 55, cy + 40, 'Болты, размеры и катеты швов — ' + BYC, { sz: 2.8, fill: BORD }); });
    sh.push(['Узлы', b]);
    }
    // 8 спецификация
    var G = kmGroups(D, g);
    b = T(14, 30, 'Спецификация металла (предварительная)', { sz: 5, b: 1 }) + table(14, 36, [['Марка', 22], ['Наименование', 75], ['Профиль', 72], ['Кол-во', 20], ['Длина, м', 24], ['Масса, кг', 28]],
      G.rows.map(function (q) { return [q.mark, q.name, q.profile, q.cnt == null ? '—' : String(q.cnt), q.len == null ? '—' : fmt(q.len, 1), fmt(q.kg, 0)]; }).concat([['', 'ИТОГО (предварительно)', '', '', '', fmt(G.total, 0)]]), { rh: 8, sz: 3 });
    b += para(14, 36 + 8 * (G.rows.length + 3) + 6, ['Массы по группам — из предварительного расчёта сайта. Профили, узловые детали, болты, сварку и окраску определяет конструктор.', 'Допущения: рамы — ' + (g.n + 1) + ' колонн и ' + (g.roof === 'gable' ? 2 : 1) + ' ригелей в раме, рамы по шагу ' + fmt(g.fs, 2) + ' м.'], { sz: 3 });
    sh.push(['Спецификация', b]);
    return sh;
  }

  /* группы металла: общая основа для КМ и КМД */
  function kmGroups(D, g) {
    var raw = D.calc && D.calc.raw, sp = (raw && raw.steel_parts) || {}, res = g.raw || {}, kmd = res.kmd, pc = res.profileCheck || [], rows = [], tot = 0;
    var m = function (k) { return sp[k] != null ? sp[k] : 0; };
    var weldTail = function (p) { return /сварн/i.test(p || '') ? ' (сварной аналог, требует подтверждения конструктором)' : ''; };
    var add = function (mark, name, prof, cnt, len, kg) { rows.push({ mark: mark, name: name, profile: prof, cnt: cnt, len: len, kg: kg }); tot += kg; };
    var chk = function (el) { var c = pc.filter(function (q) { return q.element === el; })[0]; return c && c.ok === false ? ' [не проходит, подобран ' + c.auto + ']' : ''; };
    var used = 0;
    if (kmd && kmd.columns) {
      kmd.columns.forEach(function (q, i) { var kg = q.count * q.length_m * q.kg_per_m; used += kg; add(i === 0 ? 'К1' : 'К' + (i + 1), 'Колонны (' + q.role + ')', q.profile + weldTail(q.profile) + (/^(крайняя|низкая|высокая)$/.test(q.role) ? chk('колонна') : ''), q.count, q.length_m, kg); });
      (kmd.rafters || []).forEach(function (q) { var kg = q.count * q.length_m * q.kg_per_m; used += kg; add('Р1', 'Ригели рам', q.profile + weldTail(q.profile) + chk('ригель'), q.count, q.length_m, kg); });
      (kmd.edge_beams || []).forEach(function (q) { var kg = q.count * q.length_m * q.kg_per_m; used += kg; add('Б1', 'Краевые балки', q.profile + weldTail(q.profile), q.count, q.length_m, kg); });
      (kmd.end_posts || []).forEach(function (q) { var kg = q.count * q.length_m * q.kg_per_m; used += kg; add('Ф1', 'Стойки фахверка торцов', q.profile + weldTail(q.profile), q.count, q.length_m, kg); });
    } else {
      var rw = res, st = res.steel, colP = raw && raw.column_profile, rafP = raw && raw.rafter_profile;
      var nCol = g.cols, nRaf = (g.nF + 1) * (g.roof === 'gable' ? 2 : (g.roof === 'mono' ? 1 : g.n)), lCol = D.s.H + g.rise / 2, lRaf = (g.roof === 'flat' ? g.sp : g.W / (g.roof === 'gable' ? 2 : 1)) / g.cos;
      add('К1,К2', 'Колонны рам', (colP ? colP + weldTail(colP) : (st ? 'сечение, высота ' + fmt(st.columnSectionH, 0) + ' мм' : BYC)), nCol, lCol, m('columns'));
      add('Р1', 'Ригели рам', (rafP ? rafP + weldTail(rafP) : (st ? 'сечение, высота ' + fmt(st.rafterSectionH, 0) + ' мм' : BYC)), nRaf, lRaf, m('rafters')); used = m('columns') + m('rafters');
      add('Б1', 'Краевые балки', BYC, null, null, m('edge_beams')); add('Ф1', 'Стойки фахверка торцов', BYC, null, null, m('end_posts')); used += m('edge_beams') + m('end_posts');
    }
    var pr = g.roof === 'gable' ? 2 : 1, perSlope = Math.max(2, Math.round(g.W / (g.roof === 'gable' ? 2 : 1) / g.cos / Math.max(1, D.f.purlin)) + 1), gr = Math.max(1, Math.floor(D.s.H / 1.5));
    add('П1', 'Прогоны кровли', BYC, pr * perSlope, D.s.L, m('purlins'));
    add('Г1', 'Прогоны (ригели) стен', BYC, gr * 2, D.s.L, m('girts') * (D.s.L / (D.s.L + D.s.W)));
    add('Г2', 'Прогоны торцевых стен', BYC, gr * 2, D.s.W, m('girts') * (D.s.W / (D.s.L + D.s.W)));
    add('С1', 'Связи', BYC, null, null, m('braces'));
    add('Пр1', 'Обрамление проёмов', BYC, null, null, m('opening_frames'));
    if (D.s.crane !== 'none') add('КБ1', 'Подкрановые балки', BYC, null, null, m('crane'));
    var ex = m('floors') + m('annex') + m('mezz') + m('balcony'); if (ex > 1) add('Доп.', 'Этажи, пристройка, антресоль, балкон', BYC, null, null, ex);
    return { rows: rows, total: tot };
  }

  /* ---------- листы АР ---------- */
  function arSheets(D, ctx) {
    var g = geom(D), s = D.s, f = D.f, sh = [], x0 = 14, y0 = 24, BW = 392, BH = 215, items = g.items, th = (parseFloat(s.wallThk) || 100) / 1000;
    var mark = function (it) { return it.kind === 'gate' ? 'В' : it.kind === 'door' ? 'Д' : it.kind === 'vit' ? 'Вт' : 'О'; };
    var nums = {}, cn = {}; items.forEach(function (it) { cn[it.kind] = (cn[it.kind] || 0) + 1; nums[it.id] = mark(it) + cn[it.kind]; });
    // план
    var fb = fitBox(g.L, g.W, x0 + 18, y0 + 30, BW - 36, BH - 54), X = function (m) { return fb.ox + m * fb.k; }, Z = function (m) { return fb.oy + (g.W - m) * fb.k; };
    var b = T(14, 30, 'План на отм. 0,000', { sz: 5, b: 1 }) + Rc(X(0), Z(g.W), g.L * fb.k, g.W * fb.k, { w: 0.8 }) + Rc(X(th), Z(g.W - th), (g.L - 2 * th) * fb.k, (g.W - 2 * th) * fb.k, { w: 0.3, c: GRY });
    var place = function (it) { var w = it.w, c = it.c, cxm, czm, horiz; if (it.wall === 'S') { cxm = g.L / 2 + c; czm = 0; horiz = true; } else if (it.wall === 'N') { cxm = g.L / 2 + c; czm = g.W; horiz = true; } else if (it.wall === 'E') { cxm = g.L; czm = g.W / 2 - c; horiz = false; } else { cxm = 0; czm = g.W / 2 - c; horiz = false; } return { cx: cxm, cz: czm, h: horiz, w: w }; };
    items.forEach(function (it) { var p = place(it), col = it.kind === 'gate' ? BORD : it.kind === 'door' ? GOLD : '#3b7fb0';
      if (p.h) b += Rc(X(p.cx - p.w / 2), Z(p.cz) - 1.2, p.w * fb.k, 2.4, { fill: '#fff', c: col, w: 0.8 }) + T(X(p.cx), Z(p.cz) + (it.wall === 'S' ? 7 : -4), nums[it.id], { a: 'middle', sz: 3, fill: col, b: 1 });
      else b += Rc(X(p.cx) - 1.2, Z(p.cz + p.w / 2), 2.4, p.w * fb.k, { fill: '#fff', c: col, w: 0.8 }) + T(X(p.cx) + (it.wall === 'E' ? 5 : -5), Z(p.cz) + 1, nums[it.id], { a: 'middle', sz: 3, fill: col, b: 1 }); });
    b += dimH(X(0), X(g.L), Z(0), fmt(g.L) + ' м', 14) + dimV(Z(g.W), Z(0), X(0), fmt(g.W) + ' м', -14);
    g.ax.forEach(function (m, i) { b += bubble(X(m), Z(g.W) - 9, String(i + 1)); }); g.az.forEach(function (m, j) { b += bubble(X(0) - 9, Z(m), LET[j] || String(j + 1)); });
    b += T(X(g.L / 2), Z(g.W / 2), 'Площадь застройки ' + fmt(g.L * g.W, 0) + ' м²', { a: 'middle', sz: 4, fill: GRY });
    if (s.crane !== 'none') b += T(X(g.L / 2), Z(g.W / 2) + 8, 'мостовой кран ' + fmt(s.craneT) + ' т', { a: 'middle', sz: 3, fill: BORD });
    sh.push(['План', b]);
    // фасады
    var wallEl = function (title, len, wallName, ox, oy, bw, bh, tag) {
      var kk = Math.min(bw / (len + 4), bh / (g.ridgeH + 4)), XX = function (m) { return ox + (m + 2) * kk; }, YY = function (m) { return oy + (g.ridgeH + 2 - m) * kk; }, o = T(ox, oy - 4, title, { sz: 3.6, b: 1 });
      var side = tag === 'front'; var top = side ? (g.roof === 'mono' ? [[0, g.H], [len, g.H + g.sp * g.n * g.t * 0 + g.rise * g.n]] : [[0, g.H], [len, g.H]]) : null;
      var hh = (side && g.roof === 'mono' && wallName === 'N') ? g.H + g.rise : g.H; if (side) o += Pl([[XX(0), YY(0)], [XX(0), YY(hh)], [XX(len), YY(hh)], [XX(len), YY(0)]], { w: 0.8 }); else { var pp = [[XX(0), YY(0)], [XX(0), YY(g.H)]]; for (var k = 0; k < g.rn; k++) { var za = g.rz[k], zb = g.rz[k + 1]; if (g.roof === 'gable') pp.push([XX((za + zb) / 2), YY(g.H + g.rise)], [XX(zb), YY(g.H)]); else if (g.roof === 'mono') { if (k === 0) pp.push([XX(g.W), YY(g.H + g.rise)], [XX(g.W), YY(0)]); } else pp.push([XX(zb), YY(g.H)]); } pp.push([XX(len), YY(0)], [XX(0), YY(0)]); o += Pl(pp, { w: 0.8 }); }
      o += Ln(XX(-2), YY(0), XX(len + 2), YY(0), '#211F24', 0.7) + T(XX(len) + 3, YY(0) + 1, '±0,000', { sz: 2.6 }) + T(XX(len) + 3, YY(g.H) + 1, '+' + fmt(g.H, 2), { sz: 2.6 });
      items.filter(function (it) { return it.wall === wallName; }).forEach(function (it) { var cc = (len / 2) + ((wallName === 'E' || wallName === 'N') ? -it.c : it.c), col = it.kind === 'gate' ? BORD : it.kind === 'door' ? GOLD : '#3b7fb0'; o += Rc(XX(cc - it.w / 2), YY((it.y0 || 0) + it.h), it.w * kk, it.h * kk, { c: col, w: 0.7, fill: it.kind === 'gate' || it.kind === 'door' ? 'none' : '#dbeaf4' }) + T(XX(cc), YY((it.y0 || 0) + it.h) - 1.5, nums[it.id], { a: 'middle', sz: 2.8, fill: col, b: 1 }); });
      return o + dimH(XX(0), XX(len), YY(0), fmt(len) + ' м', 9);
    };
    b = T(14, 30, 'Фасады', { sz: 5, b: 1 }) + wallEl('Фасад по оси А (юг)', g.L, 'S', 24, 50, 180, 90, 'front') + wallEl('Фасад по оси ' + (LET[g.n] || 'В') + ' (север)', g.L, 'N', 224, 50, 180, 90, 'front') + wallEl('Торцевой фасад (восток)', g.W, 'E', 24, 160, 180, 80, 'end') + wallEl('Торцевой фасад (запад)', g.W, 'W', 224, 160, 180, 80, 'end');
    sh.push(['Фасады', b]);
    // кровля
    fb = fitBox(g.L, g.W, x0 + 18, y0 + 30, BW - 36, BH - 54); X = function (m) { return fb.ox + m * fb.k; }; Z = function (m) { return fb.oy + (g.W - m) * fb.k; };
    b = T(14, 30, 'План кровли', { sz: 5, b: 1 }) + Rc(X(0), Z(g.W), g.L * fb.k, g.W * fb.k, { w: 0.8 });
    for (var i = 0; i < g.rn; i++) { var za = g.rz[i], zb = g.rz[i + 1]; if (g.roof === 'gable') { var mz = (za + zb) / 2; b += Ln(X(0), Z(mz), X(g.L), Z(mz), '#211F24', 1) + arrow(X(g.L * 0.3), Z((za + mz) / 2), X(g.L * 0.3), Z(za + (mz - za) * 0.15)) + arrow(X(g.L * 0.3), Z((mz + zb) / 2), X(g.L * 0.3), Z(zb - (zb - mz) * 0.15)) + T(X(g.L * 0.3) + 3, Z((za + mz) / 2), 'i = ' + fmt(g.t * 100, 0) + ' %', { sz: 2.8 }); } else if (g.roof === 'mono') b += arrow(X(g.L * 0.3), Z(za + (zb - za) * 0.2), X(g.L * 0.3), Z(zb - (zb - za) * 0.2)) + T(X(g.L * 0.3) + 3, Z((za + zb) / 2), 'i = ' + fmt(g.t * 100, 0) + ' %', { sz: 2.8 }); else b += T(X(g.L / 2), Z((za + zb) / 2), 'плоская кровля, уклон по проекту', { a: 'middle', sz: 3 }); }
    b += dimH(X(0), X(g.L), Z(0), fmt(g.L) + ' м', 10) + dimV(Z(g.W), Z(0), X(0), fmt(g.W) + ' м', -10) + T(14, 244, 'Кровельные сэндвич-панели ' + s.roofThk + ' мм (' + s.core + '), цвет ' + (s.ralName || '—') + '. Водоотвод — ' + BYC + '.', { sz: 3 });
    sh.push(['План кровли', b]);
    // ведомость
    var r = g.raw || {}, e = r.envelope || {};
    var cats = [['Ворота', 'gate', 'В'], ['Двери', 'door', 'Д'], ['Окна', 'win1', 'О'], ['Витражи', 'vit', 'Вт']], rowsV = [];
    items.forEach(function (it) { rowsV.push([nums[it.id], it.kind === 'gate' ? 'Ворота' : it.kind === 'door' ? 'Дверь' : it.kind === 'vit' ? 'Витраж' : 'Окно', fmt(it.w, 2) + ' × ' + fmt(it.h, 2) + ' м', ({ S: 'ось А', N: 'ось ' + (LET[g.n] || 'В'), E: 'торец 1', W: 'торец 2' })[it.wall] || it.wall, (it.y0 ? 'низ +' + fmt(it.y0, 2) + ' м' : '—')]); });
    b = T(14, 30, 'Ведомость проёмов и отделки', { sz: 5, b: 1 }) + table(14, 36, [['Марка', 24], ['Тип', 40], ['Размер', 50], ['Стена', 36], ['Примечание', 40]], (rowsV.length > 24 ? rowsV.slice(0, 24).concat([['…', 'ещё ' + (rowsV.length - 24) + ' поз.', '', '', 'см. 3D-модель']]) : rowsV).length ? (rowsV.length > 24 ? rowsV.slice(0, 24).concat([['…', 'ещё ' + (rowsV.length - 24) + ' поз.', '', '', 'см. 3D-модель']]) : rowsV) : [['—', 'проёмов нет', '', '', '']], { rh: 7, sz: 3 });
    var y2 = 36 + 7 * (Math.max(Math.min(rowsV.length, 25), 1) + 1) + 10;
    b += T(14, y2, 'Ограждающие конструкции', { sz: 4, b: 1 }) + table(14, y2 + 4, [['Элемент', 90], ['Значение', 100]], [['Стеновые панели', s.wallThk + ' мм, ' + s.core + ', цвет ' + (s.ralName || '—')], ['Кровельные панели', s.roofThk + ' мм, ' + s.core], ['Площадь стен (нетто)', e.wallNetM2 != null ? fmt(e.wallNetM2, 0) + ' м²' : '—'], ['Площадь кровли', e.roofM2 != null ? fmt(e.roofM2, 0) + ' м²' : '—'], ['Оконные, дверные, ворота', (items.length) + ' шт.'], ['Утепление, пароизоляция, примыкания', BYC]], { rh: 7, sz: 3 });
    sh.push(['Ведомость', b]);
    return sh;
  }
  function arrow(x1, y1, x2, y2) { var a = Math.atan2(y2 - y1, x2 - x1), c = BORD; return Ln(x1, y1, x2, y2, c, 0.5) + Ln(x2, y2, x2 - 3 * Math.cos(a - 0.4), y2 - 3 * Math.sin(a - 0.4), c, 0.5) + Ln(x2, y2, x2 - 3 * Math.cos(a + 0.4), y2 - 3 * Math.sin(a + 0.4), c, 0.5); }

  /* ---------- листы КЖ ---------- */
  function kzhSheets(D, ctx) {
    var g = geom(D), s = D.s, f = D.f, r = g.raw || {}, c = r.concrete || {}, sh = [], x0 = 14, y0 = 24, BW = 392, BH = 215;
    var fb = fitBox(g.L, g.W, x0 + 18, y0 + 30, BW - 36, BH - 54), X = function (m) { return fb.ox + m * fb.k; }, Z = function (m) { return fb.oy + (g.W - m) * fb.k; };
    var b = T(14, 30, 'План фундаментов', { sz: 5, b: 1 }) + Rc(X(0), Z(g.W), g.L * fb.k, g.W * fb.k, { c: GRY, w: 0.3 });
    g.ax.forEach(function (m, i) { b += Ln(X(m), Z(g.W) - 8, X(m), Z(0) + 8, GOLD, 0.25, '6 1.5 1 1.5') + bubble(X(m), Z(g.W) - 12, String(i + 1)); }); g.az.forEach(function (m, j) { b += Ln(X(0) - 8, Z(m), X(g.L) + 8, Z(m), GOLD, 0.25, '6 1.5 1 1.5') + bubble(X(0) - 12, Z(m), LET[j] || String(j + 1)); });
    var fs = Math.max(4, 1.0 * fb.k);
    if (s.piles) { g.ax.forEach(function (m) { g.az.forEach(function (z) { b += Ci(X(m), Z(z), Math.max(1.6, 0.14 * fb.k), { fill: '#7b7f84' }); }); }); b += T(X(g.L / 2), Z(g.W / 2), 'Винтовые сваи: количество и глубина — ' + BYC, { a: 'middle', sz: 3.4, fill: BORD }); }
    else { g.ax.forEach(function (m) { g.az.forEach(function (z) { b += Rc(X(m) - fs / 2, Z(z) - fs / 2, fs, fs, { fill: '#d9d3c6', w: 0.4 }) + Rc(X(m) - 1.1, Z(z) - 1.1, 2.2, 2.2, { fill: '#2b3037', w: 0.1 }); }); }); g.ax.forEach(function (m, i) { if (i === 0) b += T(X(m) + fs / 2 + 1, Z(0) - 3, 'Ф1', { sz: 3, fill: BORD, b: 1 }); }); }
    if (f.plinth > 0) b += Rc(X(0) - 1, Z(g.W) - 1, g.L * fb.k + 2, g.W * fb.k + 2, { c: '#211F24', w: 0.9 }) + T(X(g.L) - 2, Z(g.W) - 4, 'цоколь h=' + fmt(f.plinth, 2) + ' м', { a: 'end', sz: 2.8 });
    b += dimH(X(0), X(g.L), Z(0), fmt(g.L) + ' м', 14) + dimV(Z(g.W), Z(0), X(0), fmt(g.W) + ' м', -22) + T(14, 244, s.piles ? 'Сваи — ' + BYC + '.' : 'Фундаменты под колонны: тип и размеры — ' + ((r.foundations && r.foundations.type) ? r.foundations.type + ', уточняет конструктор; арматура — ' : 'уточняет конструктор; арматура — ') + BYC + '.', { sz: 3 });
    sh.push(['План фундаментов', b]);
    // разрез по полу/цоколю
    b = T(14, 30, 'Разрез: цоколь, плита пола, фундамент', { sz: 5, b: 1 });
    var ox = 90, oy = 60, k = 40, slab = (s.slab ? s.slabT : 0) / 1000, ph = f.plinth, fd = f.frost, fdv = Math.max(0.6, f.frost);
    var Y = function (m) { return oy + (1.2 - m) * (k * 0.8); }, XX = function (m) { return ox + m * k; };
    b += Rc(XX(0), Y(0.0), 4 * k, fd * k * 0.0, {});
    b += Ln(XX(-1.5), Y(0), XX(5.5), Y(0), '#211F24', 0.8) + T(XX(5.6), Y(0) + 1, '±0,000', { sz: 3 });
    if (!s.piles) b += Rc(XX(0.0), Y(0), 0.6 * k, 0.9 * k * 0.8, { fill: '#d9d3c6' }) + Rc(XX(-0.2), Y(-0.9), 1.0 * k, 0.5 * k * 0.8, { fill: '#d9d3c6' }); else b += T(XX(0), Y(-0.5), 'винтовые сваи — ' + BYC, { sz: 3, fill: BORD });
    if (ph > 0) b += Rc(XX(0.0), Y(ph), 0.6 * k, ph * k * 0.8, { fill: '#cfc8b8' });
        if (slab > 0) b += Rc(XX(0.6), Y(0), 4 * k, slab * k * 2, { fill: '#e2dccf' }) + T(XX(2.6), Y(0) + slab * k * 4 + 5, 'плита пола, ' + fmt(slab * 1000, 0) + ' мм (толщина вне масштаба)', { a: 'middle', sz: 3.2 });
    else b += T(XX(2.6), Y(0) + 9, 'пол — ' + s.floorName, { a: 'middle', sz: 3.2 });
    b += Ln(XX(-1.5), Y(-fdv), XX(5.5), Y(-fdv), BORD, 0.4, '3 1.5') + T(XX(5.6), Y(-fdv) + 1, 'глубина промерзания ' + fmt(fd, 2) + ' м', { sz: 2.8, fill: BORD });
    b += T(XX(0.3), Y(Math.max(ph, 0)) - 3, ph > 0 ? 'цоколь ' + fmt(ph, 2) + ' м × ' + fmt(f.plinthW * 1000, 0) + ' мм' : 'без цоколя', { sz: 3 }) + T(XX(0.3), Y(-0.9) + 17, 'фундамент под колонну', { sz: 3 });
    b += para(14, 205, ['Основание, подготовка (щебень, песок), гидроизоляция, деформационные швы —', BYC + '.', 'Класс бетона и арматура — ' + BYC + '.'], { sz: 3.2 });
    sh.push(['Разрез', b]);
    // спецификация
    b = T(14, 30, 'Ведомость объёмов бетона (предварительная)', { sz: 5, b: 1 }) + table(14, 36, [['Позиция', 100], ['Объём / масса', 80], ['Примечание', 90]], [
      ['Плита пола', c.slabM3 != null ? fmt(c.slabM3) + ' м³' : '—', s.slab ? 'толщина ' + fmt(s.slabT, 0) + ' мм' : 'не монолитная'], ['Цоколь', c.plinthM3 != null ? fmt(c.plinthM3) + ' м³' : '—', ''], ['Фундаменты', c.foundationM3 != null ? fmt(c.foundationM3) + ' м³' : BYC, s.piles ? 'сваи — по проекту' : (r.foundations && r.foundations.type) || ''], ['Фундаменты, расчёт конструктора', c.foundationEngineerM3 != null ? fmt(c.foundationEngineerM3) + ' м³' : '—', ''], ['Арматура фундаментов', c.foundationRebarT != null ? fmt(c.foundationRebarT, 2) + ' т' : BYC, 'укрупнённо'], ].concat(c.annexM3 ? [['Бетон пристроя', fmt(c.annexM3) + ' м³', 'предварительно']] : [], [['Бетон всего', r.concreteM3 != null ? fmt(r.concreteM3) + ' м³' : '—', '']]), { rh: 8, sz: 3.2 });
    sh.push(['Ведомость', b]);
    return sh;
  }

  /* ---------- антресоль ---------- */
  function mezSheets(D, ctx) {
    var g = geom(D), s = D.s, f = D.f, sh = [], x0 = 14, y0 = 24, BW = 392, BH = 215, ml = Math.min(s.mezL, s.L), mw = Math.min(s.mezW || s.W, s.W);
    var fb = fitBox(ml, mw, x0 + 18, y0 + 30, BW - 36, BH - 54), X = function (m) { return fb.ox + m * fb.k; }, Z = function (m) { return fb.oy + (mw - m) * fb.k; };
    var nx = Math.max(1, Math.round(ml / 6)), nz = Math.max(1, Math.round(mw / 6)), b = T(14, 30, 'Антресоль: план на отм. +' + fmt(Math.min(s.mezH, s.H - 1.8)) + ' м', { sz: 5, b: 1 }) + Rc(X(0), Z(mw), ml * fb.k, mw * fb.k, { w: 0.8 });
    for (var i = 0; i <= nx; i++) b += Ln(X(ml * i / nx), Z(mw), X(ml * i / nx), Z(0), GOLD, 0.5) + bubble(X(ml * i / nx), Z(mw) - 8, String(i + 1));
    for (var j = 0; j <= nz; j++) b += Ln(X(0), Z(mw * j / nz), X(ml), Z(mw * j / nz), '#2b3037', 0.7) + bubble(X(0) - 8, Z(mw * j / nz), LET[j] || String(j + 1));
    for (i = 0; i <= nx; i++) for (j = 0; j <= nz; j++) b += Rc(X(ml * i / nx) - 1.4, Z(mw * j / nz) - 1.4, 2.8, 2.8, { fill: '#211F24' });
    b += dimH(X(0), X(ml), Z(0), fmt(ml) + ' м', 10) + dimV(Z(mw), Z(0), X(0), fmt(mw) + ' м', -14) + T(14, 244, 'Нагрузка на перекрытие ' + fmt(f.mezLoad, 0) + ' кг/м². Шаг колонн ≈ 6 м; балки, настил, лестница — ' + BYC + '.', { sz: 3 });
    sh.push(['План антресоли', b]);
    var ar = ml * mw, raw = D.calc && D.calc.result;
    b = T(14, 30, 'Антресоль: данные', { sz: 5, b: 1 }) + table(14, 36, [['Параметр', 100], ['Значение', 100]], [['Длина × ширина', fmt(ml) + ' × ' + fmt(mw) + ' м'], ['Отметка перекрытия', '+' + fmt(Math.min(s.mezH, s.H - 1.8)) + ' м'], ['Площадь', fmt(ar, 0) + ' м²'], ['Нормативная нагрузка', fmt(f.mezLoad, 0) + ' кг/м²'], ['Колонн (ориентировочно)', String((nx + 1) * (nz + 1)) + ' шт.'], ['Балки, настил, лестница', BYC]], { rh: 8, sz: 3.2 });
    sh.push(['Данные', b]);
    return sh;
  }

  /* ---------- КМД (заготовка) ---------- */
  function kmdRows(D) {
    var g = geom(D), G = kmGroups(D, g), rows = [];
    G.rows.forEach(function (q, i) { rows.push({ n: i + 1, mark: q.mark, name: q.name, profile: q.profile, cnt: q.cnt, len: q.len, unit: (q.cnt && q.len) ? q.kg / q.cnt : null, kg: q.kg }); });
    return { rows: rows, total: G.total };
  }
  function kmdHtml(D) {
    var K = kmdRows(D), s = D.s, o = '<h1>КМД: перечень деталей (заготовка)</h1><div class="s">Ангар ' + fmt(s.L) + '×' + fmt(s.W) + '×' + fmt(s.H) + ' м · ' + new Date().toLocaleDateString('ru-RU') + '</div><div class="w">' + esc(DISC) + '. Профили, узлы и отдельные детали с полными размерами определяет конструктор. Здесь — укрупнённый перечень групп деталей с массой из предварительного расчёта.</div><table><tr><th>№</th><th>Марка</th><th>Наименование</th><th>Профиль</th><th>Кол-во</th><th>Длина, м</th><th>Масса 1 шт., кг</th><th>Масса, кг</th></tr>';
    K.rows.forEach(function (q) { o += '<tr><td>' + q.n + '</td><td>' + esc(q.mark) + '</td><td>' + esc(q.name) + '</td><td>' + esc(q.profile) + '</td><td>' + (q.cnt == null ? '—' : q.cnt) + '</td><td>' + (q.len == null ? '—' : fmt(q.len, 2)) + '</td><td>' + (q.unit == null ? '—' : fmt(q.unit, 1)) + '</td><td>' + fmt(q.kg, 0) + '</td></tr>'; });
    return o + '<tr><td colspan="7"><b>Итого (предварительно)</b></td><td><b>' + fmt(K.total, 0) + '</b></td></tr></table>';
  }
  function kmdExcel(D) {
    var h = kmdHtml(D), doc = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><style>table{border-collapse:collapse}td,th{border:1px solid #999;padding:3px}</style></head><body>' + h + '</body></html>';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + doc], { type: 'application/vnd.ms-excel' })); a.download = 'kmd-perechen-detalej.xls'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- печать ---------- */
  function printDoc(title, inner, a4) {
    var css = '@page{size:' + (a4 ? 'A4 portrait' : 'A3 landscape') + ';margin:' + (a4 ? '12mm' : '0') + '}html,body{margin:0}body{font:12px/1.4 Montserrat,Arial,sans-serif;color:#211F24}.p{page-break-after:always;width:420mm;height:297mm;overflow:hidden}.p:last-child{page-break-after:auto}svg{display:block}h1{font-size:18px;margin:0 0 4px}.s{color:#6b6660;margin-bottom:8px}.w{border:1px solid #802028;color:#802028;padding:6px 8px;margin:8px 0;font-size:11px}table{border-collapse:collapse;width:100%;font-size:11px}th{background:#e9e3d8;text-align:left}td,th{border:1px solid #bdb6aa;padding:4px 6px}';
    var doc = '<!doctype html><meta charset="utf-8"><title>' + esc(title) + '</title><style>' + css + '</style><body>' + inner;
    var fr = document.getElementById('v3rep'); if (fr) fr.remove();
    fr = document.createElement('iframe'); fr.id = 'v3rep'; fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(fr);
    fr.srcdoc = doc; fr.onload = function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { note('Не удалось открыть печать.'); } };
  }
  function note(t) { var n = document.getElementById('v3note'); if (n) { n.textContent = t; n.hidden = false; } }

  function detailedFrame(D) {
    var ctx = ctxOf(D, 'КМ (эскиз)', 16);
    var nodes = RSKKMGen.twoBayNodes(D);
    var all = kmSheets(D,ctx,true).map((q,i)=>sheet(ctx,i+1,q[0],q[1])).concat(nodes);
    if(all.length!==16 || all.some(s=>/NaN|undefined|Infinity/.test(s))) throw Error('Проверьте параметры рамы');
    return all;
  }
  function run(kind, D) {
    if (!D || !D.s) return;
    var ok = D.calc && D.calc.result && D.calc.result.metalT != null;
    if (kind !== 'ar' && kind !== 'kzh' && kind !== 'mez' && !ok) { note('Документ недоступен: ' + ((D.calc && D.calc.result && D.calc.result.warning) || 'расчёт ещё не готов, подождите секунду.')); return; }
    if (kind === 'mez' && !D.s.mez) { note('Антресоль не включена в разделе 4.'); return; }
    var names = { km: 'КМ', ar: 'АР', kzh: 'КЖ', mez: 'Проект антресоли', kmd: 'КМД' }, sheets;
    try { if (kind === 'kmdx') return kmdExcel(D); if (kind === 'kmd') { var kmdS = (window.RSKKMGen && RSKKMGen.okKMD(D)) ? (function () { try { var kq = RSKKMGen.buildKMD(D); try { if (window.RSK_KMD_EXTRA !== false && window.RSKExt3 && RSKExt3.buildKMDExtra) kq = kq.concat(RSKExt3.buildKMDExtra(D)); } catch (e2) { /* доплисты не строятся — без них */ } return kq.map(function (q) { return '<div class="p">' + q + '</div>'; }).join(''); } catch (e) { return ''; } })() : ''; return printDoc('КМД — ' + (kmdS ? 'предварительные марки и перечень деталей' : 'перечень деталей'), kmdS + kmdHtml(D), !kmdS); } } catch (e) { note('Не удалось построить КМД: ' + (e && e.message)); return; }
    if (kind === 'ar' && window.RSKKMGen && RSKKMGen.okAR(D)) {
      try { var ar = RSKKMGen.buildAR(D); return printDoc('АР — предварительный комплект', ar.map(function (q) { return '<div class="p">' + q + '</div>'; }).join('')); } catch (e) { /* ниже — прежний эскиз */ }
    }
    if (kind === 'kzh' && window.RSKKMGen && RSKKMGen.okKZH(D)) {
      try { var kz = RSKKMGen.buildKZH(D); return printDoc('КЖ — предварительный комплект', kz.map(function (q) { return '<div class="p">' + q + '</div>'; }).join('')); } catch (e) { /* ниже — прежний эскиз */ }
    }
    if (kind === 'mez' && window.RSKExt3 && RSKExt3.okMezz(D)) {
      try { var mz = RSKExt3.buildMezz(D); return printDoc('Антресоль — предварительный проект', mz.map(function (q) { return '<div class="p">' + q + '</div>'; }).join('')); } catch (e) { /* ниже — прежний эскиз */ }
    }
    if (kind === 'km' && window.RSKKMGen && RSKKMGen.twoBay(D)) {
      try { return printDoc('КМ — два пролёта', detailedFrame(D).map(q=>'<div class="p">'+q+'</div>').join('')); }
      catch(e) { note('Не удалось сформировать узлы двухпролётной рамы. '+e.message); return; }
    }
    if (kind === 'km' && window.RSKKMGen && RSKKMGen.ok(D)) {
      try { var kv = RSKKMGen.build(D), X = window.RSKExt3, ex = [];
        [['okCrane', 'buildCrane'], ['okAnnex', 'buildAnnex']].forEach(function (k) { try { if (X && X[k[0]](D)) ex = ex.concat(X[k[1]](D)); } catch (e) { /* лист не строится — пропускаем */ } });
        return printDoc('КМ — предварительный комплект', kv.concat(ex).map(function (q) { return '<div class="p">' + q + '</div>'; }).join('')); } catch (e) { /* ниже — прежний эскиз */ }
    }
    if (kind === 'km' && window.RSKExt3 && !(window.RSKKMGen && RSKKMGen.ok(D))) {
      var X2 = RSKExt3, ex2 = [];
      [['okTruss', 'buildTruss'], ['okCrane', 'buildCrane'], ['okAnnex', 'buildAnnex']].forEach(function (k) { try { if (X2[k[0]](D)) ex2 = ex2.concat(X2[k[1]](D)); } catch (e) { /* пропускаем */ } });
      if (ex2.length) { try { return printDoc('КМ — предварительные листы: ферма, кран, пристрой (общий комплект для этой схемы ещё не готов)', ex2.map(function (q) { return '<div class="p">' + q + '</div>'; }).join('')); } catch (e) { /* ниже — прежний эскиз */ } }
    }
    var fn = { km: kmSheets, ar: arSheets, kzh: kzhSheets, mez: mezSheets }[kind];
    try { var tmp = fn(D, ctxOf(D, names[kind], 1)); sheets = fn(D, ctxOf(D, names[kind], tmp.length)); } catch (e) { note('Не удалось построить документ: ' + (e && e.message)); return; }
    var ctx = ctxOf(D, names[kind] + ' (эскиз)', sheets.length);
    printDoc(names[kind] + ' — эскиз', sheets.map(function (q, i) { return '<div class="p">' + sheet(ctx, i + 1, q[0], q[1]) + '</div>'; }).join(''));
  }
  window.RSKDocs = { run: run, svg: function (kind, D) { if(kind==="km" && window.RSKKMGen && RSKKMGen.twoBay(D))return detailedFrame(D); if (kind === 'ar' && window.RSKKMGen && RSKKMGen.okAR(D)) { try { return RSKKMGen.buildAR(D); } catch (e) { } } if (kind === 'kzh' && window.RSKKMGen && RSKKMGen.okKZH(D)) { try { return RSKKMGen.buildKZH(D); } catch (e) { } } if (kind === 'km' && window.RSKKMGen && RSKKMGen.ok(D)) { try { return RSKKMGen.build(D); } catch (e) { } } var fn = { km: kmSheets, ar: arSheets, kzh: kzhSheets, mez: mezSheets }[kind], sh = fn(D, ctxOf(D, kind, 1)), c = ctxOf(D, kind, sh.length); return sh.map(function (q, i) { return sheet(c, i + 1, q[0], q[1]); }); } };
})();
