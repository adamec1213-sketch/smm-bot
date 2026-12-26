/* Листы фермы Ф1: схема, узлы, спецификация. Данные — из RSKTruss.design. ПРЕДВАРИТЕЛЬНО. */
(function(root){'use strict';
var K=root.RSKKM&&root.RSKKM._k||null;
function B(){return root.RSKKM}
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'"'+(o.rot?' transform="rotate('+o.rot+' '+f(x)+' '+f(y)+')"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,w,da){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(da?' stroke-dasharray="'+da+'"':'')+'/>'}
function POLY(p,w,fill){return '<polygon points="'+p.map(function(q){return f(q[0])+','+f(q[1])}).join(' ')+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="'+(w||0.35)+'"/>'}
function CI(x,y,r,fill){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="0.3"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dH(x1,x2,y,lab){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.4})}
function dV(y1,y2,x,lab){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+T(x-0.8,(y1+y2)/2,lab,{a:'middle',sz:2.4,rot:-90})}
function fm(v,d){return (+v).toFixed(d||0).replace('.',',')}
/* брус заданной ширины между двумя точками (мм → лист, y вверх) */
function bar(a,b,w,k,X,Y,ext0,ext1){var dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy,ny=ux,h=w/2;
 var p0=[a[0]-ux*(ext0||0),a[1]-uy*(ext0||0)],p1=[b[0]+ux*(ext1||0),b[1]+uy*(ext1||0)];
 return POLY([[X(p0[0]+nx*h),Y(p0[1]+ny*h)],[X(p1[0]+nx*h),Y(p1[1]+ny*h)],[X(p1[0]-nx*h),Y(p1[1]-ny*h)],[X(p0[0]-nx*h),Y(p0[1]-ny*h)]],0.35)}
function secOf(d,mk){var o=d.marks.filter(function(m){return m.mark===mk})[0];return o?o.prof:null}
function scheme(c,d){var W=c.span*1000,ks=[0.02,0.0133,0.01,0.0067,0.005],k=0.005,i;for(i=0;i<ks.length;i++)if(W*ks[i]<=335){k=ks[i];break}
 var x0=45,yb=205,hmax=0;d.nodes.forEach(function(n){hmax=Math.max(hmax,n.y)});
 var X=function(v){return x0+v*k},Y=function(v){return yb-(v+d.hd)*k+0};
 /* y фермы: низ нижнего пояса на отметке 0 в схеме */
 var s=T(220,24,'Ферма Ф1. Геометрическая схема (пролёт '+c.span+' м, шаг ферм '+fm(c.step/1000,1)+' м)',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 var Yb=function(v){return 105-v*k};
 /* опорные колонны */
 var colW=(c.col&&c.col.h)||400;[[-colW/2,colW/2],[W-colW/2,W+colW/2]].forEach(function(r){var yt=d.nodes[0].y;s+=POLY([[X(r[0]),Yb(yt+300)],[X(r[1]),Yb(yt+300)],[X(r[1]),Yb(yt-d.hd)+22],[X(r[0]),Yb(yt-d.hd)+22]],0.35)+L(X(r[0]),Yb(yt-d.hd)+22,X(r[1]),Yb(yt-d.hd)+22,0.2,'2 1')});
 s+=T(X(-colW)-2,Yb(d.nodes[0].y)+14,'колонна',{sz:2.4,a:'end'});
 /* пояса и решётка: ширина линии по сечению, сверху вниз: раскосы, потом пояса */
 var order=['web','bot','top'];
 order.forEach(function(t){d.members.forEach(function(m){if(m.type!==t)return;var A=d.nodes[m.a],Bn=d.nodes[m.b],sec=secOf(d,m.mark),w=sec?sec.b:80;
   s+=L(X(A.x),Yb(A.y),X(Bn.x),Yb(Bn.y),Math.max(0.5,w*k*1.0));
 })});
 /* подписи марок */
 var done={};d.members.forEach(function(m){if(done[m.mark+m.a])return;done[m.mark+m.a]=1;var A=d.nodes[m.a],Bn=d.nodes[m.b],mx=(A.x+Bn.x)/2,my=(A.y+Bn.y)/2,off=m.type==='top'?5:(m.type==='bot'?-4:0);if(m.type==='web'&&mx>W/2)return;
   var ddx=X(Bn.x)-X(A.x),ddy=Yb(Bn.y)-Yb(A.y),dl=Math.hypot(ddx,ddy)||1,nx=-ddy/dl,ny=ddx/dl;if(ny>0){nx=-nx;ny=-ny}var tw=(m.type==='web'?5.2:0);s+=T(X(mx)+(m.type==='web'?nx*tw:0)+(m.mark==='Н4'?8:0),Yb(my)+(m.type==='top'?-3:(m.type==='bot'?(m.mark==='Н4'?-2.5:5):ny*tw+0.8)),m.mark,{sz:2.2,a:'middle'})});
 /* узлы-кружки */
 var half=d.N/2,nd=function(px,py,dx,dy,no,sh){return CI(px,py,3.2)+(function(){var x1=px+(dx>0?2.3:-2.3),y1=py-2.3,ln=Math.hypot(px+dx-x1,py+dy-y1)||1;return L(x1,y1,px+dx-(px+dx-x1)/ln*3.2,py+dy-(py+dy-y1)/ln*3.2,0.2)})()+CI(px+dx,py+dy,3.2)+T(px+dx,py+dy+1.1,no,{a:'middle',sz:3})+T(px+dx+4.6,py+dy+0.8,'лист '+sh,{sz:1.9})};
 s+=nd(X(0),Yb(d.nodes[0].y),-8,-18,1,7)+nd(X(W/2),Yb(d.nodes[half].y),0,-20,2,7)+nd(X(d.nodes[half+1].x*0+ (half-1)*d.p),Yb(d.nodes[half-1].y)+0,0,0,'',0).replace(/.*/,'');
 var sx=X(W/2),sy=Yb(d.nodes.filter(function(n){return n.k==='B'+half})[0].y);s+=L(sx,sy-3,sx,sy+3,0.8)+CI(sx,sy+8,3.2)+T(sx,sy+9.1,'4',{a:'middle',sz:3})+T(sx,sy+14,'лист 7',{a:'middle',sz:1.9});var jn=d.nodes.filter(function(n){return n.k==='B2'})[0];s+=nd(X(jn.x),Yb(jn.y),14,9,3,7);
 /* размеры */
 var yd=Yb(d.nodes[0].y)+36;s+=dH(X(0),X(W),yd+8,String(W));
 for(i=0;i<d.N;i++)s+=dH(X(i*d.p),X((i+1)*d.p),yd,String(d.p));
 var ymid=d.nodes[half].y;s+=dV(Yb(ymid-d.hd),Yb(ymid),X(W)+14,String(d.hd));
 s+=dV(Yb(d.nodes[0].y),Yb(ymid),X(W)+24,String(Math.round(ymid-d.nodes[0].y)));
 s+=T(46,36,'уклон верхнего пояса '+c.slope+'°; нижний пояс ломаный: в середине каждой панели на '+d.hd+' мм ниже верхнего. Пролёт по осям колонн (Б–А); опорный фланец — на внутренней грани колонны, пояс короче на половину высоты колонны',{sz:2.6});
 /* таблица марок: два блока */
 var hd=['Марка','Сечение','L, мм','N сж., кН','N раст., кН','Исп.','Шт.'],col=[0,14,52,70,88,108,122,132],half2=Math.ceil(d.marks.length/2);
 [0,1].forEach(function(bi){var tx=25+bi*140,ty=160,rows=d.marks.slice(bi*half2,(bi+1)*half2);
  s+=L(tx,ty,tx+132,ty,0.4);hd.forEach(function(h,j){s+=T(tx+col[j]+1,ty+3.6,h,{sz:2.1})});ty+=5;s+=L(tx,ty,tx+132,ty,0.3);
  rows.forEach(function(o){var cnt=d.members.filter(function(m){return m.mark===o.mark}).length;
   [o.mark,o.prof.name,Math.round(o.L),o.Nc?fm(o.Nc,0):'—',o.Nt?fm(o.Nt,0):'—',fm(o.u,2),cnt].forEach(function(t,j){s+=T(tx+col[j]+1,ty+3.4,String(t),{sz:2.1})});ty+=4.2});
  s+=L(tx,ty,tx+132,ty,0.4)});
var nx=25,ny=212,sn=(c.snow!=null?fm(c.snow,1):'')+' кПа';
 var notes=['Допущения (проверить конструктором):','• Ферма с треугольной решёткой и опорными раскосами, панель '+fm(d.p/1000,1)+' м. Пролёт '+c.span+' м — по осям колонн; ферма крепится к колоннам фланцем на столик (узел 1), длины поясов у опор уменьшаются на половину высоты колонны (учитывает конструктор).','• Нагрузки: снег нормативный '+sn+' (значение калькулятора) ×1,4; постоянная 0,45 кПа ×1,2. Усилия — шарнирная ферма, нагрузка в узлах; изгиб верхнего пояса от прогонов между узлами учтён упрощённо.','• Сечения — трубы по СП 16 (прочность, устойчивость, гибкость); сталь '+c.steel+'. Стыки труб, фланцы, болты и швы не рассчитаны; прогиб не проверен.','• Не проверены: снег на половине пролёта, отсос ветра, подвесные нагрузки. Связи по нижним поясам обязательны не реже чем через 6 м.','• Колонны и фундаменты под шарнирное опирание фермы не пересчитаны (в калькуляторе взяты от рамной схемы); отметку низа фермы у опоры брать по АР-7 и КМ-8 (высота в свету).','• Масса фермы с пластинами и болтами (+12 %): '+Math.round(d.trussKg)+' кг; опорная реакция '+fm(d.R,0)+' кН.'];
 notes.forEach(function(t,j){s+=T(nx,ny+j*4.2,t,{sz:j?2.0:2.5})});
 return s}
/* узел: указанный узел фермы в масштабе 1:10, брусья входят в узел по осям */
function nodeDraw(d,key,ox,oy,k,Len){var n=d.nodes.filter(function(q){return q.k===key})[0],ni=d.nodes.indexOf(n),X=function(v){return ox+(v-n.x)*k},Y=function(v){return oy-(v-n.y)*k},s='';
 var inc=d.members.filter(function(m){return m.a===ni||m.b===ni}),Len=Len||450;
 var parts=inc.map(function(m){var o=m.a===ni?d.nodes[m.b]:d.nodes[m.a],dx=o.x-n.x,dy=o.y-n.y,l=Math.hypot(dx,dy),sec=secOf(d,m.mark);return {m:m,to:[n.x+dx/l*Math.min(Len,l*0.5),n.y+dy/l*Math.min(Len,l*0.5)],w:sec?sec.b:80,t:m.type,mark:m.mark,sec:sec}});
 parts.sort(function(a,b){return (a.t==='web'?0:1)-(b.t==='web'?0:1)});
 /* на узле раскосы подходят к боковой грани пояса: рисуем раскосы первыми, пояс сверху */
 parts.forEach(function(p){var ext=p.t==='web'?0:0;s+=bar([n.x,n.y],p.to,p.w,k,X,Y,p.t==='web'?0:0,0)});
 parts.forEach(function(p){var pa=[n.x+(p.to[0]-n.x)*0.0,n.y],ln=Math.hypot(p.to[0]-n.x,p.to[1]-n.y);var mx=(n.x+p.to[0])/2,my=(n.y+p.to[1])/2;s+=T(X(mx)+3,Y(my)-3,p.mark+' '+(p.sec?p.sec.name:''),{sz:2.1})});
 s+=L(X(n.x)-5,Y(n.y),X(n.x)+5,Y(n.y),0.15,'3 1')+L(X(n.x),Y(n.y)-5,X(n.x),Y(n.y)+5,0.15,'3 1');
 return s}
function wrap(t,n){var w=t.split(' '),l='',o=[];w.forEach(function(x){if((l+' '+x).length>n){o.push(l);l=x}else l=l?l+' '+x:x});if(l)o.push(l);return o}
function para(x,y,t,n){return wrap(t,n).map(function(l,i){return T(x,y+i*3.6,l,{sz:2.1})}).join('')}
function nodes(c,d){var half=d.N/2,s=T(220,24,'Ферма Ф1. Узлы (эскизы)',{a:'middle',sz:4.5})+T(220,29,'Масштаб 1:10; оси стержней сходятся в одной точке (центровка). Сварные швы, болты и фланцы — условно, не рассчитаны',{a:'middle',sz:2.8});
 var k=0.1,top=d.members.filter(function(m){return m.type==='top'})[0],sT=secOf(d,top.mark),hb=sT.b*k,al=c.slope*Math.PI/180,bs=secOf(d,'Н1'),Lc=400,cw=(c.col&&c.col.h)||400,oy=100;
 /* 1: опорный — ферма примыкает к внутренней грани колонны, на столик */
 var o1=[72,oy],cwd=Math.min(cw*k,30);
 s+=T(30,40,'Узел 1. Опорный',{sz:3.4})+nodeDraw(d,'T0',o1[0],o1[1],k,Lc);
 var fx=o1[0]-6,yc=o1[1]-hb*0.5-18,yb=o1[1]+26;
 s+=POLY([[fx-cwd,yc],[fx,yc],[fx,yb+16],[fx-cwd,yb+16]],0.4)+L(fx-cwd,yb+16,fx,yb+16,0.2,'2 1')+L(fx-cwd,yc+22,fx,yc+24,0.4);
 /* фланец на торце фермы + столик с ребром под ним */
 s+=POLY([[fx+0.5,o1[1]-hb*0.5-2],[fx+2.7,o1[1]-hb*0.5-2],[fx+2.7,yb],[fx+0.5,yb]],0.4)+CI(fx-0.2,o1[1]-hb*0.5+1,0.7,'#fff')+CI(fx-0.2,yb-3,0.7,'#fff');
 s+=POLY([[fx,yb],[fx+12,yb],[fx+12,yb+2],[fx,yb+2]],0.4)+POLY([[fx,yb+2],[fx+9,yb+2],[fx,yb+14]],0.35);
 s+=T(fx-cwd/2,yc+8,'колонна',{a:'middle',sz:2.4})+T(fx-cwd/2,yc+11.5,'(показана частично)',{a:'middle',sz:1.8});
 s+=para(30,150,'На торце фермы — вертикальный фланец t20, к нему приварены верхний пояс В1 и раскос Р1; фланец притянут болтами М20 к полке колонны и стоит на столике t20 с ребром, приваренном к колонне. Размеры, швы и болты — по расчёту конструктора.',52);
 /* 2: коньковый */
 var o2=[168,oy];
 s+=T(125,40,'Узел 2. Коньковый',{sz:3.4})+nodeDraw(d,'T'+half,o2[0],o2[1],k,Lc);
 [-1,1].forEach(function(sg){s+=POLY([[o2[0]+(sg<0?-2:0),o2[1]-hb*0.5-3],[o2[0]+(sg<0?0:2),o2[1]-hb*0.5-3],[o2[0]+(sg<0?0:2),o2[1]+hb*0.5+3],[o2[0]+(sg<0?-2:0),o2[1]+hb*0.5+3]],0.4)+CI(o2[0]+sg*1,o2[1]-hb*0.5-1.6,0.6,'#fff')+CI(o2[0]+sg*1,o2[1]+hb*0.5+1.6,0.6,'#fff')});
 s+=para(125,150,'Фланцевый монтажный стык верхнего пояса: 2 фланца t20 по торцам, болты М20 кл. 8.8 (число — по расчёту, на схеме условно). Полуфермы по '+fm(d.p*half/1000,0)+' м.',52);
 /* 3: решётка на нижнем поясе */
 var o3=[258,oy];
 s+=T(215,40,'Узел 3. Нижний пояс и раскосы',{sz:3.4})+nodeDraw(d,'B2',o3[0],o3[1],k,Lc);
 s+=para(215,150,'Раскосы Р3 и Р4 подходят к верхней грани нижнего пояса и приварены по контуру; оси сходятся на оси пояса. Зазор или нахлёст раскосов и проверка узла по СП 16 (труба к трубе) — расчётом конструктора.',52);
 /* 4: стык нижнего пояса */
 var o4=[350,oy],bb=bs.b*k,ln=45;
 s+=T(300,40,'Узел 4. Стык нижнего пояса',{sz:3.4});
 s+=POLY([[o4[0]-ln,o4[1]-bb/2],[o4[0]-1,o4[1]-bb/2],[o4[0]-1,o4[1]+bb/2],[o4[0]-ln,o4[1]+bb/2]],0.35)+POLY([[o4[0]+1,o4[1]-bb/2],[o4[0]+ln,o4[1]-bb/2],[o4[0]+ln,o4[1]+bb/2],[o4[0]+1,o4[1]+bb/2]],0.35);
 s+=POLY([[o4[0]-2,o4[1]-bb/2-2.5],[o4[0],o4[1]-bb/2-2.5],[o4[0],o4[1]+bb/2+2.5],[o4[0]-2,o4[1]+bb/2+2.5]],0.4)+POLY([[o4[0],o4[1]-bb/2-2.5],[o4[0]+2,o4[1]-bb/2-2.5],[o4[0]+2,o4[1]+bb/2+2.5],[o4[0],o4[1]+bb/2+2.5]],0.4);
 [-1,1].forEach(function(sg){s+=CI(o4[0]+sg*1,o4[1]-bb/2-1.4,0.6,'#fff')+CI(o4[0]+sg*1,o4[1]+bb/2+1.4,0.6,'#fff')});
 s+=T(o4[0]-ln,o4[1]-bb/2-6,'Н'+half+' '+bs.name,{sz:2.1})+L(o4[0],o4[1]-bb/2-8,o4[0],o4[1]+bb/2+8,0.15,'3 1');
 s+=para(300,150,'Монтажный стык нижнего пояса посередине средней панели (растяжение '+fm((d.marks.filter(function(o){return o.mark==='Н'+half})[0]||{Nt:0}).Nt,0)+' кН): 2 фланца t20, болты М20 кл. 8.8, число по расчёту.',52);
 s+=T(30,185,'Узлы 1…4 отмечены на листе «Схема». Чертежи предварительные: оценка массы и состава, не для изготовления. Эскизы без размеров, швов и спецификации болтов (ГОСТ 21.502 — требуют разработки).',{sz:2.4});
 return s}
root.RSKTrussSheets={scheme:scheme,nodes:nodes}})(typeof window!=='undefined'?window:this);
