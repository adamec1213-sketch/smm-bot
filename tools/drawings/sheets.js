(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'"'+(o.b?' font-weight="700"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,w){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"/>'}
function wrap(t,n){var out=[],cur='';String(t).split(' ').forEach(function(w){if((cur+' '+w).trim().length>n){out.push(cur);cur=w}else cur=(cur+' '+w).trim()});out.push(cur);return out}
function title(c){var s='';
 s+=T(220,58,'«РСК Групп»',{a:'middle',sz:6});
 s+=T(220,98,c.objFull||'Складское здание',{a:'middle',sz:5.5});
 s+=T(220,108,c.addr||'',{a:'middle',sz:4.5});
 s+=T(220,140,'Предварительный комплект. Не для производства работ',{a:'middle',sz:6});
 s+=T(220,152,'Конструкции металлические',{a:'middle',sz:5.5});
 s+=T(220,182,c.doc,{a:'middle',sz:7});
 s+=T(220,222,'2026 г.',{a:'middle',sz:4.5});
 s+=T(60,215,'Главный инженер проекта',{sz:4})+L(120,215.5,170,215.5,0.3)+T(176,215,'уточняет конструктор',{sz:3.5});
 return s}
function general(c){var s=T(100,20,'Общие данные',{sz:5}),y=30,lines=[
 '1. Предварительный комплект (эскиз) раздела КМ составлен на основании задания на проектирование и расчётного модуля «РСК Групп».',
 '2. Здание: '+c.size+(c.truss?'. Каркас — поперечные рамы: двутавровые колонны '+(c.col.name||c.col)+' (ГОСТ 35087) и стропильные фермы Ф1 из гнутых профилей ГОСТ 30245 (шарнирное опирание на колонны), лист 6.':'. Каркас — рамы с жёсткими узлами из прокатных двутавров ГОСТ 35087, колонны '+(c.col.name||c.col)+', ригели '+(c.raf.name||c.raf)+'.'),
 '3. Нагрузки: снеговая нагрузка '+c.snow+', ветровая '+c.wind+', класс ответственности КС-2. Расчёт предварительный, не заменяет расчёт по СП.',
 '4. Материалы: сталь '+(c.steelName||'С255')+' (профили), С255 (рёбра, '+(c.truss?'':'вуты, ')+'шайбы), С345 (фланцы, связи), С355-5 (плиты баз), С390 (прогоны), болты высокопрочные кл. 10.9 по ГОСТ Р 52644-2006, анкерные болты по ГОСТ 24379.1-2012.',
 '5. Сварка ручная дуговая по ГОСТ 5264-80, электроды Э50А; контроль швов по ГОСТ 23118-2019.',
 '6. Антикоррозионная защита по СП 28.13330.2017: огрунтовка ГФ-021 по ГОСТ 25129-82 в два слоя, эмаль ПФ-115 по ГОСТ 6465-76.',
 '7. Монтаж каркаса вести по проекту производства работ; болты затягивать на усилие по проекту; временное раскрепление обязательно.',
 '8. Болты связей, прогонов и ригелей стен — М16 и М12 кл. 8.8 / 5.8 по ГОСТ 7798, с контргайкой; отверстия на 2 мм больше диаметра болта.',
 '9. Нормативная база: СП 16.13330.2017 (стальные конструкции), СП 20.13330.2016 (нагрузки), СП 70.13330.2012 (несущие и ограждающие конструкции), ГОСТ 21.502-2016 (правила выполнения КМ).',
 '10. Лист не является документом для строительства: требуется проверка конструктором и расчёт по СП 16.13330.'];
 lines.forEach(function(t){wrap(t,82).forEach(function(l){s+=T(30,y,l,{sz:3.2});y+=4.6});y+=2});
 /* ведомость рабочих чертежей */
 y=Math.max(y+6,120);s+=T(250,24,'Ведомость листов',{a:'middle',sz:3.4});
 var rows=[['Лист','Наименование','Прим.'],['1','Титульный лист',''],['2','Общие данные',''],['3','План колонн',''],['4','Разрез 1–1',''],['5','Базы колонн',''],['6',c.truss?'Ферма Ф1. Схема':'Узел карниза',''],['7',c.truss?'Ферма Ф1. Узлы':'Узел конька',''],['8','Спецификация металла',''],['9','Узлы панелей и прогонов',''],['10','Схема покрытия',''],['11','Фасад с проёмами','']].concat(c.kmNodes?[['12','Стойка фахверка СТ1',''],['13','Обрамление проёмов','']]:[]).concat(c.kmBracing?[['14','Узлы вертикальных связей',''],['15','Узлы горизонтальных связей','']]:[]).concat(c.kmNodes?[['16','База колонны в связевом блоке',''],['17','Сечения и привязка','']]:[]).concat(c.splice?[['18','Монтажный стык полуригеля','']]:[]),ty=28;
 rows.forEach(function(r,i){s+=L(190,ty,410,ty,i?0.25:0.5)+T(193,ty+4,r[0],{sz:3})+T(205,ty+4,r[1],{sz:3})+T(395,ty+4,r[2],{sz:3});ty+=6});
 s+=L(190,ty,410,ty,0.5)+L(190,28,190,ty,0.5)+L(203,28,203,ty,0.25)+L(385,28,385,ty,0.25)+L(410,28,410,ty,0.5);
 return s}
function spec(c){var s=T(220,20,'Спецификация металлопроката',{a:'middle',sz:5}),y=28,x=30,W=[12,70,50,22,22,26,22];var hd=['Поз.','Наименование','Профиль, сталь','Длина, мм','Кол.','Масса, кг','Прим.'];
 var xx=[x];W.forEach(function(w){xx.push(xx[xx.length-1]+w)});
 function row(r,b){hd=r;s+=L(x,y,xx[7],y,b?0.5:0.2);r.forEach(function(t,i){s+=T(xx[i]+1.5,y+4.2,t,{sz:2.8})});y+=6}
 row(['Поз.','Наименование','Профиль, сталь','Длина, мм','Кол.','Масса, кг','Прим.'],true);
 c.spec.forEach(function(r){row(r)});s+=L(x,y,xx[7],y,0.5);xx.forEach(function(v,i){s+=L(v,28,v,y,i==0||i==7?0.5:0.2)});
 wrap('Итого: '+c.totalKg+' кг. '+(c.truss?'Колонны — по расчёту калькулятора (до оси опоры фермы). Ферма Ф1 — по КМД (трубы и пластины, без болтов и швов). Стойки фахверка — до низа нижнего пояса с зазором 100 мм. Связи даны осевыми длинами.':'Колонны — по расчёту калькулятора (до оси ригеля, без вычета фланца ≈ +80 мм), полуригели — по геометрии (по верхней полке). Связи даны осевыми длинами (длины резки — на КМД-7).')+' Ворота и обрамление проёмов не учтены. Масса ориентировочная; болты и швы не включены.',100).forEach(function(q,k){s+=T(x,y+8+k*4,q,{sz:2.8})});return s}

function R(x,y,w,h,fill,sw){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="'+(sw||0.25)+'"/>'}
function C(x,y,r){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="#fff" stroke="#000" stroke-width="0.3"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dh(x1,x2,y,lab,e){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+L(x1,e,x1,y+(y>e?1.5:-1.5),0.15)+L(x2,e,x2,y+(y>e?1.5:-1.5),0.15)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.4})}
function dv(y1,y2,x,lab,e){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+L(e,y1,x+(x>e?-1.5:1.5),y1,0.15)+L(e,y2,x+(x>e?-1.5:1.5),y2,0.15)+'<text x="'+f(x-0.8)+'" y="'+f((y1+y2)/2)+'" font-size="2.4" text-anchor="middle" transform="rotate(-90 '+f(x-0.8)+' '+f((y1+y2)/2)+')">'+esc(lab)+'</text>'}
var AXD='stroke-dasharray="9 1.5 1.5 1.5"';
function ax(a,b,c,d){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="0.18" '+AXD+'/>'}
function planKol(c){var n=c.nax,span=c.step*1000,W=c.span*1000,k=((n-1)*span*0.005<=300)?0.005:0.002,x0=60,y0=60,s='';
 s+=T(220,24,'План расположения колонн и связей на отм. 0.000',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 var X=function(i){return x0+i*span*k},Y=function(j){return y0+(1-j)*W*k};/* А — снизу (j=0), Б — сверху (j=1) */
 for(var i=0;i<n;i++)s+=ax(X(i),y0-8,X(i),y0+W*k+8);
 [0,1].forEach(function(j){s+=ax(x0-10,Y(j),x0+(n-1)*span*k+10,Y(j))});
 /* колонны К1: двутавр в плане, стенка вдоль пролёта, полки вдоль оси */
 var bw=c.col.b*k,bh=c.col.h*k,tfk=Math.max(c.col.tf*k,0.35);
 var I=function(x,y,w,h,tf){return '<path d="M'+f(x-w/2)+' '+f(y-h/2)+'h'+f(w)+'v'+f(tf)+'h'+f(-(w/2-tf/2*0.6))+'v'+f(h-2*tf)+'h'+f(w/2-tf/2*0.6)+'v'+f(tf)+'h'+f(-w)+'v'+f(-tf)+'h'+f(w/2-tf/2*0.6)+'v'+f(-(h-2*tf))+'h'+f(-(w/2-tf/2*0.6))+'z" fill="#000" stroke="#000" stroke-width="0.15"/>'};
 for(var i=0;i<n;i++)[0,1].forEach(function(j){s+=I(X(i),Y(j),Math.max(bw,1.6),Math.max(bh,3.2),Math.max(tfk,0.5))});
 /* торцевые стойки СТ1 */
 var np=Math.max(2,Math.round((c.nPost||6)/2)),pw=Math.max(c.post.h*k,1),ph=Math.max(c.post.b*k,1);
 [0,n-1].forEach(function(i){for(var m=1;m<=np;m++){var yy=Y(m/(np+1));s+=R(X(i)-pw/2,yy-ph/2,pw,ph,'#000',0.2)}});
 /* вертикальные связи по осям А и Б в торцевых пролётах */
 [[0,1],[n-2,n-1]].forEach(function(p){[0,1].forEach(function(j){s+=L(X(p[0])+2,Y(j),X(p[1])-2,Y(j),1.0)+T((X(p[0])+X(p[1]))/2,Y(j)+(j?-2.5:4.5),'ВС1',{a:'middle',sz:2.6})})});
 /* кружки осей: цифры сверху и снизу, буквы слева (А снизу, Б сверху) */
 for(var i=0;i<n;i++){s+=C(X(i),y0-12,3.5)+T(X(i),y0-10.8,String(i+1),{a:'middle',sz:3.4})}
 [['А',0],['Б',1]].forEach(function(r){s+=C(x0-14,Y(r[1]),3.5)+T(x0-14,Y(r[1])+1.2,r[0],{a:'middle',sz:3.4})});
 /* линия разреза 1–1 между осями 3 и 4 */
 var sx=(X(2)+X(3))/2;s+=L(sx,y0-6,sx,y0+W*k+6,0.9)+L(sx,y0-6,sx+3,y0-6,0.9)+L(sx,y0+W*k+6,sx+3,y0+W*k+6,0.9)+T(sx+4,y0-4.8,'1',{sz:3.4})+T(sx+4,y0+W*k+8,'1',{sz:3.4});
 /* метки К1 и СТ1 */
 s+=ld(X(0)+1,Y(1)-bh/2-1,X(0)+12,y0-22,'К2','',1)+ld(X(0)+pw/2,Y(1/(np+1)),X(0)+14,Y(1/(np+1))-10,'СТ1','',1);
 /* размеры */
 var yb=y0+W*k+18;for(var i=0;i<n-1;i++)s+=dh(X(i),X(i+1),yb,String(span),y0+W*k+4);
 s+=dh(X(0),X(n-1),yb+8,String(span*(n-1)),y0+W*k+4)+dv(Y(1),Y(0),x0-26,String(W),x0-8);
 s+=T(x0,yb+20,'К1 — колонна '+c.col.name+' ('+(2*n)+' шт., из них К2 — со связями ВС1: колонны крайних пролётов, КМ-14, КМД-1); СТ1, СТ2 — стойки торцевого фахверка (СТ2 — под коньком) '+c.post.name+' ('+(c.nPost||6)+' шт.); ВС1 — вертикальные связи по колоннам.',{sz:2.8});
 s+=T(x0,yb+25,'Схема покрытия и горизонтальные связи — лист 10. Краевые балки — поз. 3 спецификации (лист 8); проёмы показаны на листе 11, их обрамление не учтено в спецификации (уточняет конструктор).',{sz:2.8});
 return s}
function roofScheme(c){var n=c.nax,span=c.step*1000,W=c.span*1000,al=c.slope*Math.PI/180,k=((n-1)*span*0.005<=300)?0.005:0.002,x0=60,y0=70,s='';
 s+=T(220,24,'Схема расположения прогонов и горизонтальных связей по покрытию',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 var X=function(i){return x0+i*span*k},Y=function(m){return y0+m*k};/* m — мм от оси Б вниз до оси А */
 var Lm=(n-1)*span*k;
 /* рамы (ригели в плане) */
 for(var i=0;i<n;i++){s+=L(X(i),Y(0),X(i),Y(W),0.5)+C(X(i),y0-10,3.5)+T(X(i),y0-8.8,String(i+1),{a:'middle',sz:3.2})}
 s+=L(x0-6,Y(W/2),x0+Lm+6,Y(W/2),0.2).replace('/>',' stroke-dasharray="9 1.5 1.5 1.5"/>');
 [0,W].forEach(function(m){s+=L(x0,Y(m),x0+Lm,Y(m),0.9)});/* краевые балки */
 /* прогоны: шаг 1,5 м по скату */
 var Ls=(W/2)/Math.cos(al),nz=Math.ceil(Ls/1500)+1,dy=Ls/(nz-1)*Math.cos(al);
 for(var j=1;j<nz;j++){[Y(j*dy),Y(W-j*dy)].forEach(function(yy){s+=L(x0,yy,x0+Lm,yy,0.35)})}
 /* горизонтальные связи (крестовые) в торцевых пролётах по обоим скатам */
 [[0,1],[n-2,n-1]].forEach(function(p){[[700*Math.cos(al),W/2-700*Math.cos(al)],[W/2+700*Math.cos(al),W-700*Math.cos(al)]].forEach(function(r){var a=Y(r[0]),b=Y(r[1]);s+=L(X(p[0]),a,X(p[1]),b,0.7).replace('/>',' stroke-dasharray="3 1.2"/>')+L(X(p[0]),b,X(p[1]),a,0.7).replace('/>',' stroke-dasharray="3 1.2"/>')})});
 [[0,1],[n-2,n-1]].forEach(function(p){[-1,1].forEach(function(sg){var yy=Y(W/2+sg*700*Math.cos(al));s+=L(X(p[0]),yy,X(p[1]),yy,1.1)+T((X(p[0])+X(p[1]))/2,yy-1.2,'РС1',{a:'middle',sz:2.2})})});
  /* распорки по коньку и карнизу (СР) */
 s+=T(X(0)-4,Y(0)-2,'Б',{a:'end',sz:3.2})+T(X(0)-4,Y(W)+4,'А',{a:'end',sz:3.2});
 s+=ld((X(4)+X(5))/2,Y(dy),(X(4)+X(5))/2+20,y0-18,'Прогон Z300, шаг ≈'+(Ls/(nz-1)/1000).toFixed(2).replace('.',',')+' м по скату','С390 (2 шт. у конька)',1)+ld((X(n-2)+X(n-1))/2,Y(W*0.25),X(n-2)-40,y0-26,'Горизонтальная связь (крест, труба 100×100×4)','',1)+ld((X(2)+X(3))/2,Y(0),(X(2)+X(3))/2+16,Y(0)-14,'Краевая балка 20Ш0','',1);
 /* размеры */
 var yb=Y(W)+16;for(var i=0;i<n-1;i++)s+=dh(X(i),X(i+1),yb,String(span),Y(W)+4);
 s+=dh(X(0),X(n-1),yb+8,String(span*(n-1)),Y(W)+4)+dv(Y(0),Y(W),x0-14,String(W),x0-2);
 s+=T(x0,yb+20,'Прогоны Z300 (t3, С390) — '+(2*nz*(n-1))+' шт. длиной '+(c.step*1000)+' мм, разрезные, концы на соседних рамах (стык встык, без нахлёста — допущение); шаг ≈'+(Ls/(nz-1)/1000).toFixed(2).replace('.',',')+' м по скату (не более 1,5 м).',{sz:2.8});
 s+=T(x0,yb+25,'Связи ГС1 — крестовые в торцевых пролётах по обоим скатам (4 креста); распорки РС1 — по две у конька в торцевых пролётах (4 шт., узлы в 700 мм от фланцев конька и карниза); сечения и узлы крепления уточняет конструктор.',{sz:2.8});
 return s}
function openings(c){var W=c.span*1000,H=c.eave*1000,al=c.slope*Math.PI/180,k=(W*0.01<=300)?0.01:0.005,x0=210-W*k/2,yg=190,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},rise=(W/2)*Math.tan(al);
 var wlA=(c.items&&c.items.length&&root.RSKAR&&root.RSKAR.wallOps&&!root.RSKAR.wallOps(c,'W').length&&root.RSKAR.wallOps(c,'E').length)?'E':'W',i,ng=c.gates||0,nd=c.doors||0,nw=c.windows||0,GW=4000,GH=4000,DW=900,DH=2000,WW=2400,WH=1500;
 s+=T(220,24,'Торцевой фасад по оси '+(wlA==='E'?(c.nax||'N'):1)+' с проёмами (ворота, двери, окна)',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 /* контур: колонны, карниз, скаты */
 var pp=[[0,0],[0,H],[W/2,H+rise],[W,H],[W,0]];for(i=0;i<4;i++)s+=L(X(pp[i][0]),Y(pp[i][1]),X(pp[i+1][0]),Y(pp[i+1][1]),0.7);
 s+=L(X(-600),Y(0),X(W+600),Y(0),0.5)+T(X(-700),Y(0)-0.8,'±0,000',{a:'end',sz:2.6})+L(X(0),Y(H),X(W),Y(H),0.18).replace('/>',' stroke-dasharray="9 1.5 1.5 1.5"/>');
 s+=T(X(-700),Y(H)-0.8,'+'+(H/1000).toFixed(3).replace('.',','),{a:'end',sz:2.6})+T(X(W/2),Y(H+rise)-2,'+'+((H+rise)/1000).toFixed(3).replace('.',','),{a:'middle',sz:2.6});
 /* проёмы: ворота равномерно, двери и окна — в оставшихся пролётах */
 var np=Math.max(1,Math.round(c.nPost/2)),nb=np+1,bw=W/nb,op=[],used={},bx=function(j){return j*bw};
 for(i=0;i<ng;i++){var j=Math.max(0,Math.min(nb-1,Math.round((i+0.5)*nb/Math.max(1,ng)-0.5)));while(used[j]&&j<nb-1)j++;used[j]=1;op.push({t:'g',x:bx(j)+(bw-GW)/2,w:GW,h:GH,bay:j})}
 var freeBays=[];for(i=0;i<nb;i++)if(!used[i])freeBays.push(i);
 for(i=0;i<nd;i++){var jb=freeBays.length?freeBays[i%freeBays.length]:i%nb;op.push({t:'d',x:bx(jb)+(jb===0?1000:400)+Math.floor(i/Math.max(1,freeBays.length))*1100,w:DW,h:DH,bay:jb})}
 var wi=0;for(i=0;i<nb&&wi<nw;i++){if(used[i])continue;var wx=bx(i)+(bw-WW)/2,dd=op.filter(function(o){return o.t==='d'&&o.bay===i})[0];if(dd)wx=Math.max(wx,dd.x+dd.w+300);if(wx+WW<bx(i+1)-300){op.push({t:'w',x:wx,w:WW,h:WH,y:2200,bay:i});wi++}}
 for(i=0;i<nb&&wi<nw;i++){if(used[i])continue;var w2=bx(i)+(bw-WW)/2;if(!op.some(function(o){return o.t==='w'&&o.bay===i})&&!op.some(function(o){return o.t==='d'&&o.bay===i})){op.push({t:'w',x:w2,w:WW,h:WH,y:2200,bay:i});wi++}}
 if(c.items&&c.items.length&&root.RSKAR&&root.RSKAR.wallOps){op=root.RSKAR.wallOps(c,wlA).map(function(o){return {t:o.t==='v'?'w':o.t,x:o.xl,w:o.w,h:o.h,y:o.y,bay:0}})}
 /* стойки фахверка вне проёмов */
 var pw=c.post?c.post.b||160:160,posts=[];
 var shifted=0;for(i=1;i<=np;i++){var px=W*i/(np+1),blk=op.filter(function(o){return o.t!=='w'&&px>o.x-250&&px<o.x+o.w+250})[0],inside=false;if(blk){var pl=blk.x-250,pr=blk.x+blk.w+250,pc=(px-pl<pr-px)?pl:pr;if(false&&pc>300&&pc<W-300&&!op.some(function(o){return o.t!=='w'&&pc>o.x-250&&pc<o.x+o.w+250})){px=pc;shifted++}else inside=true}if(!inside){var ph=H+Math.min(px,W-px)*Math.tan(al);if(c.truss&&c.truss.d){var bn=c.truss.d.nodes.filter(function(n){return /^B/.test(n.k)}).sort(function(p,q){return p.x-q.x}),yb=bn[0].y;for(var jb=0;jb<bn.length-1;jb++)if(px>bn[jb].x&&px<=bn[jb+1].x)yb=bn[jb].y+(bn[jb+1].y-bn[jb].y)*(px-bn[jb].x)/(bn[jb+1].x-bn[jb].x);if(px>bn[bn.length-1].x)yb=bn[bn.length-1].y;ph=H+yb-100}posts.push(px);s+=R(X(px)-pw/2*k,Y(ph),pw*k,ph*k,'#fff',0.45)}}
 op.forEach(function(o){var y0=o.y||0;
  s+=R(X(o.x),Y(y0+o.h),o.w*k,o.h*k,'#fff',0.6);
  if(o.t==='g'){s+=L(X(o.x),Y(o.h),X(o.x+o.w),Y(0),0.18)+L(X(o.x),Y(0),X(o.x+o.w),Y(o.h),0.18)+R(X(o.x-150),Y(o.h+200),(o.w+300)*k,200*k,'#fff',0.5);
   var gp=Math.ceil((o.h+200)/1500)*1500;s+=R(X(o.x-160),Y(gp),160*k,gp*k,'#fff',0.45)+R(X(o.x+o.w),Y(gp),160*k,gp*k,'#fff',0.45)}
  if(o.t==='d')s+=L(X(o.x),Y(o.h),X(o.x+o.w),Y(0),0.18)+L(X(o.x),Y(0),X(o.x+o.w),Y(o.h),0.18);
  if(o.t==='w')s+=L(X(o.x),Y(y0+o.h/2),X(o.x+o.w),Y(y0+o.h/2),0.18)+L(X(o.x+o.w/2),Y(y0),X(o.x+o.w/2),Y(y0+o.h),0.18)});
 (wlA==='E'?[['А',0],['Б',W]]:[['Б',0],['А',W]]).forEach(function(a){s+=C(X(a[1]),Y(H+rise)-14,3)+T(X(a[1]),Y(H+rise)-13,a[0],{a:'middle',sz:3})});
 /* размеры и выноски */
 var g0=op.filter(function(o){return o.t==='g'})[0],d0=op.filter(function(o){return o.t==='d'})[0],w0=op.filter(function(o){return o.t==='w'})[0];
 var gdr=(g0&&posts.length&&g0.x+g0.w/2<posts[0])?-1:1;if(g0){s+=dh(X(g0.x),X(g0.x+g0.w),Y(0)+8,String(g0.w),Y(0)+2)+dv(Y(0),Y(g0.h),X(g0.x)-4,String(g0.h),X(g0.x)-1)+ld(X(g0.x+g0.w/2),Y(g0.h+100),X(g0.x+g0.w/2)+gdr*8,Y(H+rise+2400),'Ригель проёма ворот (труба 120×80×5)','стойки обрамления — 2 шт.',gdr)}
 if(d0)s+=dh(X(d0.x),X(d0.x+d0.w),Y(0)+8,String(d0.w),Y(0)+2)+dv(Y(0),Y(d0.h),X(d0.x+d0.w)+4,String(d0.h),X(d0.x+d0.w)+1);
 if(w0)s+=dh(X(w0.x),X(w0.x+w0.w),Y(w0.y+w0.h)-5,String(w0.w),Y(w0.y+w0.h)-1);
 s+=ld(X(0),Y(H/2),X(0)-28,Y(H/2)+22,'Колонна К1 (К2 — с ВС1)','по оси А/Б',-1);
 if(posts.length)s+=ld(X(posts[0]),Y(H*0.8),X(posts[0])-gdr*8,Y(H+rise+2400),'Стойка фахверка '+c.postMark,'шаг '+Math.round(W/(np+1))+' мм',-gdr);
 var nt=['Вид снаружи: '+(wlA==='E'?'слева ось А, справа ось Б':'слева ось Б, справа ось А')+'. Проёмы размещены между стойками фахверка; низ окон +2,200. '+(c.items&&c.items.length?'Размеры и положение проёмов — как на АР (по заданию в калькуляторе),':'Размеры ворот 4,0×4,0 м, дверей 0,9×2,0 м,')+'',(c.items&&c.items.length?'':'окон 2,4×1,5 м — типовые значения калькулятора;'),'точные размеры и расположение проёмов уточняются в проекте.','Обрамление проёмов (стойки и ригель) — по уточнению конструктора; в спецификацию КМ-8 не входит.','Ворота секционные; направляющие и привод в КМ не показаны.','Количество: ворот — '+ng+' шт., дверей — '+nd+' шт., окон — '+nw+' шт.'];
 if(shifted)nt.push('Стойка фахверка, попадавшая в створ проёма, сдвинута к его краю (стойка обрамления на расстоянии 250 мм от проёма); число стоек не меняется, положение уточняет конструктор.');if(np>posts.length)nt.push('Стойка фахверка в створе проёма на виде не показана ('+posts.length+' из '+np+'): на АР, КМД и КЖ она учтена по центру; её положение у проёма и привязку уточняет конструктор.');
 nt.forEach(function(q,j){s+=T(40,206+j*4.6,q,{sz:2.8})});
 return s}
function razrez(c){var W=c.span*1000,H=c.eave*1000,k=(W*0.01<=260)?0.01:0.005,x0=95,yg=185,al=c.slope*Math.PI/180,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k};
 s+=T(220,24,'Разрез 1–1 (поперечная рама)',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 var ridge=H+(W/2)*Math.tan(al),th=c.raf.h;
 /* колонны */
 [0,W].forEach(function(x){s+=R(X(x)-c.col.h/2*k,Y(H+th/2/Math.cos(al)),c.col.h*k,(H+200+th/2/Math.cos(al))*k,'#fff',0.5)});
 if(c.truss&&c.truss.d){var td=c.truss.d,tn=td.nodes;[['web',0.3],['bot',0.9],['top',1.2]].forEach(function(r){td.members.forEach(function(m){if(m.type!==r[0])return;var A=tn[m.a],B=tn[m.b];s+=L(X(A.x),Y(H+A.y),X(B.x),Y(H+B.y),r[1])})});
  s+=ld(X(W*0.3),Y(H+tn[4].y*0.9+120),X(W*0.3)-30,Y(H+tn[4].y*0.9)-16,'Ферма Ф1 (лист 6)','пояса из труб, шарнирное опирание',-1)}else{
 /* ригель: две линии (верх и низ) + толщина */
 var pts=function(dy){return [[X(0),Y(H+dy)],[X(W/2),Y(ridge+dy)],[X(W),Y(H+dy)]]};
 var hh0=th/2/Math.cos(al),top=pts(hh0),bot=pts(-hh0);
 s+='<polyline points="'+top.map(function(p){return f(p[0])+','+f(p[1])}).join(' ')+'" fill="none" stroke="#000" stroke-width="0.5"/><polyline points="'+bot.map(function(p){return f(p[0])+','+f(p[1])}).join(' ')+'" fill="none" stroke="#000" stroke-width="0.5"/>';
 /* вуты */
 [[0,1],[W,-1]].forEach(function(r){var xa=X(r[0]+r[1]*c.col.h/2),xb=X(r[0]+r[1]*900);s+='<polygon points="'+f(xa)+','+f(bot[0][1])+' '+f(xb)+','+f(Y(H-th/2/Math.cos(al)+900*Math.tan(al)))+' '+f(xa)+','+f(bot[0][1]+ (r[1]>0?1:1)*200*k)+'" fill="#fff" stroke="#000" stroke-width="0.4"/>'});
 /* косой стык карниза (биссектриса), как на листе 6 */
 [[0,1],[W,-1]].forEach(function(r){var hc=c.col.h/2*k,hh=th/2/Math.cos(al);s+=L(X(r[0])-r[1]*hc,Y(H+hh),X(r[0])+r[1]*hc,Y(H-hh),0.9)});
 }
 /* базы */
 [0,W].forEach(function(x){s+=R(X(x)-(c.p1?c.p1.y:760)/2*k,yg+200*k,(c.p1?c.p1.y:760)*k,(c.p1?c.p1.t:30)*k,'#fff',0.5)});
 s+=L(X(-3000),yg,X(W+3000),yg,0.5)+'<g stroke="#000" stroke-width="0.15">'+(function(){var h='';for(var x=-3000;x<W+3000;x+=700)h+='<line x1="'+f(X(x))+'" y1="'+f(yg)+'" x2="'+f(X(x)-700*k/2)+'" y2="'+f(yg+3)+'"/>';return h})()+'</g>';
 /* оси */
 [0,W].forEach(function(x,i){s+=ax(X(x),yg+6,X(x),Y(ridge)-10)+C(X(x),yg+12,3.5)+T(X(x),yg+13.2,['Б','А'][i],{a:'middle',sz:3.4})});
 /* отметки */
 var lv=function(y,lab,x){return L(x,Y(y),x-16,Y(y),0.25)+T(x-15,Y(y)-0.8,lab,{sz:2.6})};
 s+=lv(0,'0,000',X(0)-6)+T(X(0)-40,Y(-200)+6,'−0,200 (верх плиты базы)',{sz:2.4})+lv(H,'+'+(H/1000).toFixed(3).replace('.',','),X(0)-6)+lv(ridge,'+'+(ridge/1000).toFixed(3).replace('.',','),X(0)-6);
 s+=dh(X(0),X(W),yg+26,String(W),yg+8)+dv(Y(H),Y(0),X(W)+14,String(H),X(W)+2)+dv(Y(ridge),Y(H),X(W)+22,String(Math.round(ridge-H)),X(W)+2);
 s+=T(X(W/2)+30,Y(ridge)-6,'уклон '+c.slope+'°',{a:'start',sz:2.8});
 var nd=function(px,py,dx,dy,no,sh){return '<circle cx="'+f(px)+'" cy="'+f(py)+'" r="3.2" fill="none" stroke="#000" stroke-width="0.35"/>'+L(px+3.2*(dx>0?1:-1)*0.7,py-3.2*0.7,px+dx,py+dy,0.2)+'<circle cx="'+f(px+dx)+'" cy="'+f(py+dy)+'" r="4" fill="#fff" stroke="#000" stroke-width="0.3"/>'+T(px+dx,py+dy+1.1,String(no),{a:'middle',sz:3})+T(px+dx+6,py+dy+1.1,'лист '+sh,{sz:2.4})};
 s+=nd(X(0),Y(H),24,-16,1,c.truss?7:6)+nd(X(W/2),Y(ridge),0,-22,2,7)+nd(X(0),yg,24,-12,3,5);
 s+='<text x="'+f(x0+2)+'" y="'+f(yg+44)+'" font-size="3">'+(c.truss?'Узлы: 1 — опорный узел фермы (лист 7, узел 1), 2 — коньковый (лист 7, узел 2), 3 — база колонны (лист 5). Ферма опирается шарнирно; низ нижнего пояса около опоры — ниже отметки карниза, см. лист 6.':'Узлы: 1 — карниз (лист 6), 2 — конёк (лист 7), 3 — база колонны (лист 5). Стык карниза — фланцевый по биссектрисе, вута под ригелем.')+'</text>';
 return s}

function wool(x,y,w,h){/* утеплитель: тонкая косая штриховка */var o='<clipPath id="w'+Math.round(x*7+y*3)+'"><rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'"/></clipPath><g clip-path="url(#w'+Math.round(x*7+y*3)+')">';for(var d=-h;d<w;d+=1.6)o+=L(x+d,y+h,x+d+h,y,0.1);return o+'</g>'}
function ld(px,py,ex,ey,up,dn,dir){dir=dir||1;var w=Math.max((up||'').length,(dn||'').length)*1.3+2;return L(px,py,ex,ey,0.18)+C(px,py,0.45).replace('fill="#fff"','fill="#000"')+L(ex,ey,ex+dir*w,ey,0.18)+T(dir>0?ex+0.8:ex-0.8,ey-0.8,up,{sz:2.4,a:dir>0?'start':'end'})+(dn?T(dir>0?ex+0.8:ex-0.8,ey+2.6,dn,{sz:2.4,a:dir>0?'start':'end'}):'')}
function screw(x,y,len,dir){/* саморез: шляпка и стержень; dir=[dx,dy] */var e=[x+dir[0]*len,y+dir[1]*len],n=[-dir[1],dir[0]];return L(x,y,e[0],e[1],0.45)+L(x-n[0]*1.6,y-n[1]*1.6,x+n[0]*1.6,y+n[1]*1.6,0.5)}
function nodesPanel(c){var k=0.2,s='';
 s+=T(26,15,'Узлы ограждающих конструкций (сэндвич-панели) и прогонов',{sz:5})+T(26,20,'Масштаб 1:5. Узлы типовые; раскладку и фасонные изделия уточнять у производителя панелей.',{sz:2.8});
 /* А: стеновая панель к колонне, горизонтальный разрез */
 (function(){var X=110,Y=70,t=c.wallT||120,fh=c.col.b,tf=c.col.tf,tw=c.col.tw,h=c.col.h;s+=T(X,Y-34,'Узел 1. Стеновая панель у колонны',{a:'middle',sz:3.2})+C(X+52,Y-36,4);s+=T(X+52,Y-34.8,'1',{a:'middle',sz:3.2});
  /* колонна: наружная полка слева (к панели), стенка вправо */
  s+=R(X-tf*k,Y-fh*k/2,tf*k,fh*k,'#fff',0.6)+R(X,Y-tw*k/2,(h-2*tf)*k*0.5,tw*k,'#fff',0.5)+R(X+(h-2*tf)*k*0.5-tf*k*0,Y-fh*k/2,tf*k,fh*k,'#fff',0.6);
  s+='<polyline points="'+f(X+(h*0.5)*k)+','+f(Y-18)+' '+f(X+(h*0.5)*k+2)+','+f(Y-6)+' '+f(X+(h*0.5)*k-2)+','+f(Y+6)+' '+f(X+(h*0.5)*k)+','+f(Y+18)+'" fill="none" stroke="#000" stroke-width="0.3"/>';
  /* панель: два листа и утеплитель, шаг монтажной ширины 1190 → показываем стык двух панелей */
  var px=X-tf*k-t*k-2;s+=R(px,Y-fh*k/2-20,t*k,fh*k+40,'#fff',0.3)+wool(px,Y-fh*k/2-20,t*k,fh*k+40);
  s+=L(px,Y-fh*k/2-20,px,Y+fh*k/2+20,0.7)+L(px+t*k,Y-fh*k/2-20,px+t*k,Y+fh*k/2+20,0.7);
  s+=L(px,Y,px+t*k,Y,0.5)+L(px,Y+0.6,px+t*k,Y+0.6,0.2);/* замок стыка */
  s+=screw(px-1.2,Y-fh*k/2+8,t*k+tf*k+4,[1,0])+screw(px-1.2,Y+fh*k/2-8,t*k+tf*k+4,[1,0]);
  s+=ld(px+t*k/2,Y-fh*k/2-12,px-14,Y-fh*k/2-26,'Стеновая панель t='+t,'ТСП, утеплитель — минвата',-1);
  s+=ld(X-tf*k/2,Y-fh*k/2+3,X+14,Y-fh*k/2-26,'Колонна '+c.col.name,'ГОСТ 35087',1);
  s+=ld(px+1,Y+fh*k/2-8,px-14,Y+fh*k/2+24,'Саморез 5,5×(t+30)','шаг по расчёту',-1);
  s+=ld(px+t*k/2,Y+0.3,px+t*k/2-12,Y+14,'Замок панели','с уплотнителем',-1).replace('M','M');
  s+=L(px,Y+fh*k/2+30,px+t*k,Y+fh*k/2+30,0.18)+tk(px,Y+fh*k/2+30)+tk(px+t*k,Y+fh*k/2+30)+T(px+t*k/2,Y+fh*k/2+29.2,String(t),{a:'middle',sz:2.4});
 })();
 /* Б: кровельная панель на прогоне Z300 */
 (function(){var X=205,Y=95,ph=c.roofT||150,zh=300,zb=80,tz=3;s+=T(X,36,'Узел 2. Кровельная панель на прогоне',{a:'middle',sz:3.2})+C(X+52,34,4)+T(X+52,35.2,'2',{a:'middle',sz:3.2});
  /* Z-прогон: стенка вертикально, полки в разные стороны */
  var yw0=Y,yw1=Y+zh*k;s+=R(X-tz*k/2,yw0,tz*k,zh*k,'#fff',0.6)+R(X-zb*k,yw0,zb*k+tz*k/2,tz*k,'#fff',0.6)+R(X-tz*k/2,yw1-tz*k,zb*k+tz*k/2,tz*k,'#fff',0.6);
  /* панель сверху */
  var py=Y-ph*k-2;s+=R(X-35,py,70,ph*k,'#fff',0.3)+wool(X-35,py,70,ph*k)+L(X-35,py,X+35,py,0.7)+L(X-35,py+ph*k,X+35,py+ph*k,0.7);
  s+=screw(X-12,py-1.5,ph*k+tz*k+4,[0,1])+screw(X+12,py-1.5,ph*k+tz*k+4,[0,1]);
  /* ригель под прогоном (вид сбоку: полка) */
  s+=R(X-30,yw1+8,60,c.raf.tf*k*1.6,'#fff',0.6)+L(X-30,yw1+8+c.raf.tf*k*1.6,X+30,yw1+8+c.raf.tf*k*1.6,0.2);
  s+=R(X-6,yw1-2,12,10,'#fff',0.4)+R(X-4,yw1+8-1,8,1,'#fff',0.3);
  s+=ld(X+30,py+ph*k/2,X+42,py-6,'Кровельная панель t='+ph,'ТСП, минвата',1);
  s+=ld(X-zb*k+3,yw0+0.5,X-44,yw0-8,'Прогон Z300','С390',-1);
  s+=ld(X+2,yw1+2,X+26,yw1+22,'Болты М12 (2 шт.)','на кронштейне',1);
  s+=ld(X,yw1+14,X-34,yw1+28,(c.truss?'Ферма Ф1':'Ригель '+c.raf.name),'',-1);
  s+=L(X+48,py,X+48,py+ph*k,0.18)+tk(X+48,py)+tk(X+48,py+ph*k)+'<text x="'+f(X+47.2)+'" y="'+f(py+ph*k/2)+'" font-size="2.4" text-anchor="middle" transform="rotate(-90 '+f(X+47.2)+' '+f(py+ph*k/2)+')">'+ph+'</text>';
  s+=L(X+58,yw0,X+58,yw1,0.18)+tk(X+58,yw0)+tk(X+58,yw1)+'<text x="'+f(X+57.2)+'" y="'+f((yw0+yw1)/2)+'" font-size="2.4" text-anchor="middle" transform="rotate(-90 '+f(X+57.2)+' '+f((yw0+yw1)/2)+')">300</text>';
 })();
 /* В: цоколь, панель на швеллере и фундаменте */
 (function(){var X=100,Y=150;s+=T(X,Y-12,'Узел 3. Стеновая панель у цоколя',{a:'middle',sz:3.2})+C(X+52,Y-14,4)+T(X+52,Y-12.8,'3',{a:'middle',sz:3.2});
  var t=c.wallT||120,fl=Y+30;s+=R(X-30,fl,70,18,'#fff',0.6);s+='<g stroke="#000" stroke-width="0.12">'+(function(){var h='';for(var x=-30;x<40;x+=5)h+='<line x1="'+f(X+x)+'" y1="'+f(fl+18)+'" x2="'+f(X+x+5)+'" y2="'+f(fl)+'"/>';return h})()+'</g>';
  s+=R(X-6,fl-3,12,3,'#fff',0.5);/* закладная/швеллер */
  var px=X-t*k/2;s+=R(px,fl-3-34,t*k,34,'#fff',0.3)+wool(px,fl-37,t*k,34)+L(px,fl-37,px,fl-3,0.7)+L(px+t*k,fl-37,px+t*k,fl-3,0.7);
  s+=R(px-6,fl-8,6,3,'#fff',0.4)+R(px+t*k,fl-8,6,3,'#fff',0.4);
  s+=ld(px+t*k+6,fl-18,X+40,fl-26,'Стеновая панель','',1)+ld(X+6,fl-1.5,X+34,fl+8,'Цокольный профиль','с уплотнителем',1)+ld(X-26,fl+10,X-44,fl+26,(c.plH>0?'Ж.б. цоколь B25 (КЖ-4)':'Ж.б. фундамент'),'',-1);
  s+='<line x1="'+f(X-36)+'" y1="'+f(fl)+'" x2="'+f(X+46)+'" y2="'+f(fl)+'" stroke="#000" stroke-width="0.5"/>'+T(X-35,fl-1,(c.plH>0?'+'+c.plH.toFixed(3).replace('.',','):'±0,000 (низ панели)')+(c.plH>0?' (верх цоколя, КЖ-4)':''),{sz:2.4});
 })();
 /* Г: узел прогона на коньке */
 (function(){var X=270,Y=165;s+=T(X,Y-30,'Узел 4. Прогон в коньке',{a:'middle',sz:3.2})+C(X+44,Y-32,4)+T(X+44,Y-30.8,'4',{a:'middle',sz:3.2});var al=(c.slope||8)*Math.PI/180;
  var a=function(dx){return [X+dx,Y+Math.abs(dx)*Math.tan(al)]};var p0=a(-50),pm=a(0),p1=a(50);
  s+='<polyline points="'+[p0,pm,p1].map(function(p){return f(p[0])+','+f(p[1])}).join(' ')+'" fill="none" stroke="#000" stroke-width="0.8"/><polyline points="'+[p0,pm,p1].map(function(p){return f(p[0])+','+f(p[1]+7)}).join(' ')+'" fill="none" stroke="#000" stroke-width="0.5"/>';
  [-18,18].forEach(function(dx){var q=a(dx);s+=R(q[0]-3,q[1]-9,6,9,'#fff',0.5)+R(q[0]-9,q[1]-1.2,6,1.2,'#fff',0.4)});
  s+=ld(pm[0]+2,pm[1]+2,X+30,Y-40,'Конёк, нащельник','на кровельной панели',1);
  s+=ld(a(18)[0],a(18)[1]+14,X+34,Y+4,'Прогон Z300 (2 шт.)','парные, у конька',1);
  s+=ld(X,Y+9,X-40,Y+20,(c.truss?'Ферма Ф1':'Ригель '+c.raf.name),'',-1);
 })();
 return s}
root.RSKSheets={title:title,general:general,spec:spec,plan:planKol,razrez:razrez,panels:nodesPanel,roof:roofScheme,openings:openings}})(typeof window!=='undefined'?window:this);
