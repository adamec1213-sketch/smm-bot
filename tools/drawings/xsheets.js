/* Листы узлов антресоли, пристроя, крана, фермы (предварительные) */
(function(root){'use strict';
var X=root.RSKXN,T=X.T,hd=X.hd,para=X.para;
var NOTE='Узлы типовые, размеры уточняет конструктор по расчёту; катеты швов Kf — не менее 4 мм и не более 1,2t тонкой детали (если не указано иное), электроды Э50А. Болты — высокопрочные кл. 8.8/10.9.';
function foot(extra){return T(26,281,extra,{sz:2.4})+T(26,286,NOTE.slice(0,NOTE.lastIndexOf(' ',130)),{sz:2.4})+T(26,290,NOTE.slice(NOTE.lastIndexOf(' ',130)+1),{sz:2.4})}
function head(t,sub){return T(26,24,t,{sz:5})+T(26,29.5,sub,{sz:2.8})}
/* антресоль: Б1→К1, Б2 на Б1, база К1 */
function mezz(c,d){var col=d.col.s,b1=d.main.s,b2=d.sec.s,s=head('Узлы антресоли','Б1 — главная балка '+b1.profile+', Б2 — второстепенная '+b2.profile+', К1 — колонна '+col.profile+'. Масштаб 1:10 (вид на плиту 1:5).');
 s+=hd(32,40,1,'Узел 1. Б1 к колонне К1 на торцевой пластине (1:10)')+X.beamCol(82,100,col,b1,{tp:12,bolt:16});
 s+=hd(232,40,'1а','Вид А на пластину Б1 (1:5)')+X.plateView(290,100,b1,{bolt:16});
 s+=hd(32,160,2,'Узел 2. Б2 на Б1 (поперечный разрез по Б1, 1:10)')+X.beamOnBeam(108,192,b1,b2);
 s+=hd(232,158,3,'Узел 3. База К1 (1:10, заделка условно)')+X.base(285,200,col,{t:20,anchor:20,emb:500});
 s+=T(352,172,'Вид сверху (1:10)',{sz:2.6})+X.basePlan(378,205,col,{anchor:20});
 s+=foot('Усилия в узлах — по расчёту конструктора («Расчёты узлов», отдельно от чертежа). Пластины и болты приняты по конструктивным требованиям.');
 return s}
function crane(c,d,col){var bm=d.beam.s,s=head('Узлы подкрановых путей','Подкрановая балка '+bm.profile+', рельс КР70. Масштаб 1:10.');
 s+=hd(32,40,1,'Узел 1. Рельс КР70 на балке (поперечный разрез)')+X.railFix(85,100,bm);
 s+=hd(200,40,2,'Узел 2. Монтажный стык балки (вид сбоку)')+X.craneSplice(300,100,bm);
 s+=hd(32,163,3,'Узел 3. Опирание балки на консоль колонны')+X.craneSeat(60,205,col,bm);
 s+=para(200,170,'Стык балки — в зоне малых моментов, вне середины пролёта. Накладки и болты — по расчёту конструктора на М и Q в сечении стыка; стенку накладками перекрывают с обеих сторон. Рельс крепят пластинами с овальными отверстиями в плане (допуск ±5 мм по оси). Упор тупиковый — по паспорту крана.',70,2.4);
 s+=foot('Нагрузка на колонны и фундаменты от крана — отдельный расчёт (в калькуляторе упрощена: см. лист «Подкрановые пути»).');
 return s}
/* пристрой: те же узлы, что у антресоли, и примыкание к колонне ангара */
function annex(c,r,hall){var d=r.d,col=(r.col&&r.col.s)||r.col,b1=d.main.s,b2=d.sec.s,hc=hall;
 var s1=mezz(c,{col:{s:col},main:{s:b1},sec:{s:b2}}).replace('Узлы антресоли','Узлы пристроя');
 var s2=head('Узлы пристроя. Примыкание к ангару','Б1 — '+b1.profile+', колонна ангара '+hc.profile+'. Масштаб 1:10 (вид на пластину 1:5).');
 s2+=hd(32,40,4,'Узел 4. Б1 пристроя к колонне ангара (на торцевой пластине)')+X.beamCol(82,100,hc,b1,{tp:16,bolt:20});
 s2+=hd(232,40,'4а','Вид А на пластину (1:5)')+X.plateView(290,100,b1,{bolt:20});
 s2+=para(32,165,'Балки Б1 пристроя крепят к полке колонны ангара болтами М20 через торцевую пластину t16 (против полок балки в колонне ангара ставят рёбра t8 — приварить на месте). Колонны ангара пристрой нагружает дополнительно: нагрузку проверяет конструктор. Стеновые панели ангара в зоне пристроя снимают или сохраняют как перегородку — по проекту.',110,2.5);
 s2+=para(32,195,'Кровля пристроя односкатная, примыкание к стене ангара — планка с герметиком и сливом ≥ 120 мм; снеговой мешок у стены ангара учтён в КМ нагрузкой (калькулятор), узел не рассчитан.',110,2.5);
 s2+=foot('Усилия в узлах — по расчёту конструктора; пластины и болты приняты конструктивно.');
 return [s1,s2]}
/* ферма: узлы 1:10 с размерами */
function tubeP(x1,y1,x2,y2,w,t,fill){var dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),nx=-dy/l*w/2,ny=dx/l*w/2,pt=function(a,b){return f2(a)+','+f2(b)},ti=Math.max(t,0.4),ix=-dy/l*(w/2-ti),iy=dx/l*(w/2-ti);
 return '<polygon points="'+pt(x1+nx,y1+ny)+' '+pt(x2+nx,y2+ny)+' '+pt(x2-nx,y2-ny)+' '+pt(x1-nx,y1-ny)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="0.5"/>'+X.L(x1+ix,y1+iy,x2+ix,y2+iy,0.15)+X.L(x1-ix,y1-iy,x2-ix,y2-iy,0.15)}
function f2(v){return (+v).toFixed(2)}
function truss(c,d){var K=0.1,sT=d.topS,sB=d.botS,web=d.marks.filter(function(m){return m.grp==='Р'}).sort(function(a,b){return b.prof.b-a.prof.b})[0].prof,al=c.slope*Math.PI/180,s=head('Ферма Ф1. Узлы','Пояса: верхний '+sT.name+', нижний '+sB.name+'; раскосы до '+web.name+'. Масштаб 1:10. Оси стержней сходятся в узле (центровка).');
 var T=X.T,L=X.L,R=X.R,C=X.C,bt=sT.b*K,tt=sT.t*K,bb=sB.b*K,tb=sB.t*K,bw=web.b*K,tw=web.t*K,ang=50*Math.PI/180;
 /* 1: опорный */
 var ox=80,oy=100,Hp=sT.b+80,cx=ox-14;
 s+=hd(32,40,1,'Узел 1. Опорный (вид сбоку)')+R(cx-22,oy-44,22,92,0.4,'#f4f4f4')+R(cx-22,oy-44,2,92,0.5,'#ddd')+R(cx-2,oy-44,2,92,0.5,'#ddd');
 s+=tubeP(cx+3.5,oy,cx+68,oy,bt,tt)+R(cx,oy-Hp*K/2,3.5,Hp*K,0.6,'#bbb')+R(cx,oy+Hp*K/2+0.5,18,2,0.5,'#bbb')+'<polygon points="'+f2(cx)+','+f2(oy+Hp*K/2+2.5)+' '+f2(cx+14)+','+f2(oy+Hp*K/2+2.5)+' '+f2(cx)+','+f2(oy+Hp*K/2+16)+'" fill="#fff" stroke="#000" stroke-width="0.5"/>';
 [-1,1].forEach(function(sg){var y=oy+sg*(sT.b/2+22)*K;s+=X.bolt(cx-3,y,cx+6,y)});
 s+=tubeP(cx+3.5+bt/2*0.8,oy+bt/2,cx+3.5+bt/2*0.8+Math.cos(ang)*38,oy+bt/2+Math.sin(ang)*38,bw,tw);
 s+=X.dV(oy-Hp*K/2,oy+Hp*K/2,cx+14,String(Hp),cx+3.5)+X.dV(oy-(sT.b/2+22)*K,oy+(sT.b/2+22)*K,cx+22,String(sT.b+44),cx+6)+X.dH(cx,cx+3.5,oy-Hp*K/2-5,'t20',oy-Hp*K/2)+X.dV(oy-bt/2,oy+bt/2,cx+78,String(sT.b),cx+68);
 s+=X.ld(cx+1.7,oy-Hp*K/2+2,cx+40,oy-Hp*K/2-12,'Фланец t20 С345, '+Hp+'×'+Hp,'шов по контуру Kf8 (к трубе — полный провар)',1)+X.ld(cx+8,oy+Hp*K/2+3.4,cx+36,oy+Hp*K/2+22,'Столик t20 + ребро t12','шов Kf8 к колонне',1)+X.ld(cx+2,oy-(sT.b/2+22)*K,cx+78,oy-34,'Болты М20 кл. 8.8 — 4 шт.','2 в ряду, отв. ⌀22',1);
 s+=X.ld(cx+40,oy-bt/2+0.5,cx+50,oy-Hp*K/2-28,'Верхний пояс '+sT.name,'',1)+X.ld(cx+50,oy+bt/2+20,cx+62,oy+Hp*K/2+28,'Раскос '+web.name,'приварен к поясу по контуру, Kf4',1);
 /* 2: коньковый */
 var qx=275,qy=100,len=62;
 s+=hd(212,40,2,'Узел 2. Коньковый (монтажный стык)')+tubeP(qx-Math.cos(al)*len,qy+Math.sin(al)*len,qx,qy,bt,tt)+tubeP(qx,qy,qx+Math.cos(al)*len,qy+Math.sin(al)*len,bt,tt);
 [-1,1].forEach(function(sg){var ux=sg*Math.cos(al),uy=Math.sin(al),nx=-uy*sg*0,hp=Hp*K/2;/* фланец перпендикулярно оси */var ax=Math.sin(al)*sg*(-1)*0;});
 var hp=Hp*K/2;s+=R(qx-3.5,qy-hp-1,3.5,2*hp+2,0.6,'#bbb')+R(qx,qy-hp-1,3.5,2*hp+2,0.6,'#bbb');
 [-1,1].forEach(function(sg){[-1,0,1].forEach(function(r){var y=qy+r*(sT.b/2+22)*K;s+=X.bolt(qx-6,y,qx+6,y)})});
 s+=X.dV(qy-hp-1,qy+hp+1,qx+14,String(Hp),qx+3.5)+X.dH(qx-3.5,qx+3.5,qy-hp-6,'2×t20',qy-hp-1);
 s+=X.ld(qx+3.5,qy-hp,qx+28,qy-hp-16,'Фланцы t20 С345 ×2, '+Hp+'×'+Hp,'болты М20 кл. 8.8 — 6 шт.; шов Kf8',1)+X.ld(qx+30,qy+14,qx+42,qy+42,'Верхний пояс '+sT.name,'уклон '+c.slope+'°',1);
 /* 3: нижний пояс и раскосы */
 var rx=80,ry=215,g=Math.max(20,Math.round(2*web.t));
 s+=hd(32,163,3,'Узел 3. Нижний пояс и раскосы')+tubeP(rx-52,ry,rx+52,ry,bb,tb)+tubeP(rx-(bb/2+g*K/2)-Math.cos(ang)*40*0.0-0,ry-bb/2,rx-(bb/2+g*K/2)-Math.cos(ang)*40,ry-bb/2-Math.sin(ang)*40,bw,tw)+tubeP(rx+(bb/2+g*K/2),ry-bb/2,rx+(bb/2+g*K/2)+Math.cos(ang)*40,ry-bb/2-Math.sin(ang)*40,bw,tw);
 s+=X.L(rx,ry-18,rx,ry+18,0.12,'4 1');
 s+=X.dH(rx-g*K/2-bb/2,rx+g*K/2+bb/2,ry+bb/2+8,String(Math.round(bb*10+g)),ry+bb/2)+X.dV(ry-bb/2,ry+bb/2,rx+60,String(sB.b),rx+52)+X.dH(rx-g*K/2,rx+g*K/2,ry-bb/2-3,String(g),ry-bb/2);
 s+=X.ld(rx+14,ry-bb/2-14,rx+34,ry-bb/2-34,'Раскосы '+web.name+' под углом ≈50°','зазор между ними '+g+' мм; шов по контуру Kf4',1)+X.ld(rx-30,ry+1,rx-46,ry+bb/2+14,'Нижний пояс '+sB.name,'',1);
 /* 4: стык нижнего пояса */
 var sx=275,sy=215,Hs=sB.b+80;
 s+=hd(212,163,4,'Узел 4. Монтажный стык нижнего пояса')+tubeP(sx-60,sy,sx-3.5,sy,bb,tb)+tubeP(sx+3.5,sy,sx+60,sy,bb,tb)+R(sx-3.5,sy-Hs*K/2,3.5,Hs*K,0.6,'#bbb')+R(sx,sy-Hs*K/2,3.5,Hs*K,0.6,'#bbb');
 [-1,1].forEach(function(sg){s+=X.bolt(sx-6,sy+sg*(sB.b/2+22)*K,sx+6,sy+sg*(sB.b/2+22)*K)});
 s+=X.dV(sy-Hs*K/2,sy+Hs*K/2,sx+14,String(Hs),sx+3.5)+X.dV(sy-(sB.b/2+22)*K,sy+(sB.b/2+22)*K,sx+22,String(sB.b+44),sx+6)+X.dH(sx-3.5,sx+3.5,sy-Hs*K/2-5,'2×t20',sy-Hs*K/2)+X.dV(sy-bb/2,sy+bb/2,sx-68,String(sB.b),sx-60);
 s+=X.ld(sx+3.5,sy-Hs*K/2,sx+26,sy-Hs*K/2-14,'Фланцы t20 С345 ×2, '+Hs+'×'+Hs,'болты М20 кл. 8.8 — 4 шт.; шов Kf8',1);
 s+=X.para(32,250,'Стык нижнего пояса — в середине средней панели; усилие растяжения передаёт фланцевое соединение. Опорный узел: ферма крепится к колонне болтами через торцевой фланец и опирается на столик. Колонны под ферму и фундаменты в калькуляторе не пересчитаны (ферма шарнирная, распора нет, но момент в колонне и опорная реакция меняются) — расчёт конструктора.',100,2.4);
 s+=foot('Размеры фланцев, число болтов и катеты швов — по расчёту конструктора.');
 return s}
root.RSKXS={mezz:mezz,crane:crane,annex:annex,truss:truss}})(typeof window!=='undefined'?window:this);
