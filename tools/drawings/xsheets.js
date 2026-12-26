/* Листы узлов антресоли, пристроя, крана, фермы (предварительные) */
(function(root){'use strict';
var X=root.RSKXN,T=X.T,hd=X.hd,para=X.para;
var NOTE='Узлы типовые, размеры уточняет конструктор по расчёту; катеты швов Kf — не менее 4 мм и не более 1,2t тонкой детали (если не указано иное), электроды Э50А. Болты — высокопрочные кл. 8.8/10.9.';
function foot(extra){return T(26,281,extra,{sz:2.4})+T(26,286,NOTE.slice(0,NOTE.lastIndexOf(' ',130)),{sz:2.4})+T(26,290,NOTE.slice(NOTE.lastIndexOf(' ',130)+1),{sz:2.4})}
function head(t,sub){return T(26,24,t,{sz:5})+T(26,29.5,sub,{sz:2.8})}
/* антресоль: Б1→К1, Б2 на Б1, база К1 */
function mezz(c,d){var col=d.col.s,b1=d.main.s,b2=d.sec.s,s=head('Узлы антресоли','Б1 — главная балка '+b1.profile+', Б2 — второстепенная '+b2.profile+', К1 — колонна '+col.profile+'. Масштаб 1:10 (вид на плиту 1:5).');
 s+=hd(32,40,1,'Узел 1. Б1 к колонне К1 на торцевой пластине (1:10)')+X.beamCol(82,100,col,b1,{tp:12,bolt:16});
 s+=hd(232,40,'1а','Вид А на пластину Б1 (1:5)')+X.plateView(290,95,b1,{bolt:16,colb:col.b_mm});
 s+=hd(32,160,2,'Узел 2. Б2 на Б1 (поперечный разрез по Б1, 1:10)')+X.beamOnBeam(108,192,b1,b2);
 s+=hd(232,158,3,'Узел 3. База К1 (1:10, заделка условно)')+X.base(285,194,col,{t:20,anchor:20,emb:500});
 s+=T(352,168,'Вид сверху (1:10)',{sz:2.6})+X.basePlan(378,200,col,{anchor:20});
 s+=foot('Усилия в узлах — по расчёту конструктора («Расчёты узлов», отдельно от чертежа). Пластины и болты приняты по конструктивным требованиям.');
 return s}
function crane(c,d,col){var bm=d.beam.s,s=head('Узлы подкрановых путей','Подкрановая балка '+bm.profile+', рельс КР70. Масштаб 1:10.');
 s+=hd(32,40,1,'Узел 1. Рельс КР70 на балке (поперечный разрез)')+X.railFix(130,105,bm);
 s+=hd(200,40,2,'Узел 2. Монтажный стык балки (вид сбоку)')+X.craneSplice(300,100,bm);
 s+=hd(32,163,3,'Узел 3. Опирание балки на консоль колонны (прижимы рельса — см. узел 1)')+X.craneSeat(75,214,col,bm);
 s+=para(200,170,'Стык балки — в зоне малых моментов, вне середины пролёта. Накладки и болты — по расчёту конструктора на М и Q в сечении стыка; стенку накладками перекрывают с обеих сторон. Рельс крепят пластинами с овальными отверстиями в плане (допуск ±5 мм по оси). Упор тупиковый — по паспорту крана.',70,2.4);
 s+=foot('Нагрузка на колонны и фундаменты от крана — отдельный расчёт (в калькуляторе упрощена: см. лист «Подкрановые пути»).');
 return s}
/* пристрой: те же узлы, что у антресоли, и примыкание к колонне ангара */
function annex(c,r,hall){var d=r.d,col=(r.col&&r.col.s)||r.col,b1=d.main.s,b2=d.sec.s,hc=hall;
 var s1=mezz(c,{col:{s:col},main:{s:b1},sec:{s:b2}}).replace('Узлы антресоли','Узлы пристроя');
 var s2=head('Узлы пристроя. Примыкание к ангару','Б1 — '+b1.profile+', колонна ангара '+hc.profile+'. Масштаб 1:10 (вид на пластину 1:5).');
 s2+=hd(32,40,4,'Узел 4. Б1 пристроя к колонне ангара (на торцевой пластине)')+X.beamCol(125,100,hc,b1,{tp:16,bolt:20});
 s2+=hd(300,40,'4а','Вид А на пластину (1:5)')+X.plateView(345,95,b1,{bolt:20,colb:hc.b_mm});
 s2+=para(32,165,'Балки Б1 пристроя крепят к полке колонны ангара болтами М20 через торцевую пластину t16 (против полок балки в колонне ангара ставят рёбра t8 — приварить на месте). Колонны ангара пристрой нагружает дополнительно: нагрузку проверяет конструктор. Стеновые панели ангара в зоне пристроя снимают или сохраняют как перегородку — по проекту.',110,2.5);
 s2+=para(32,195,'Кровля пристроя односкатная, примыкание к стене ангара — планка с герметиком и сливом ≥ 120 мм; снеговой мешок у стены ангара учтён в КМ нагрузкой (калькулятор), узел не рассчитан.',110,2.5);
 s2+=foot('Усилия в узлах — по расчёту конструктора; пластины и болты приняты конструктивно.');
 return [s1,s2]}
/* ферма: узлы 1:10 с размерами */
function tubeP(x1,y1,x2,y2,w,t,fill){var dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),nx=-dy/l*w/2,ny=dx/l*w/2,pt=function(a,b){return f2(a)+','+f2(b)},ti=Math.max(t,0.4),ix=-dy/l*(w/2-ti),iy=dx/l*(w/2-ti);
 return '<polygon points="'+pt(x1+nx,y1+ny)+' '+pt(x2+nx,y2+ny)+' '+pt(x2-nx,y2-ny)+' '+pt(x1-nx,y1-ny)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="0.5"/>'+X.L(x1+ix,y1+iy,x2+ix,y2+iy,0.15)+X.L(x1-ix,y1-iy,x2-ix,y2-iy,0.15)}
function f2(v){return (+v).toFixed(2)}
function truss(c,d){var K=0.1,sT=d.topS,sB=d.botS,web=d.marks.filter(function(m){return m.grp==='Р'}).sort(function(a,b){return b.prof.b-a.prof.b||b.prof.t-a.prof.t})[0].prof,al=c.slope*Math.PI/180,s=head('Ферма Ф1. Узлы','Пояса: верхний '+sT.name+', нижний '+sB.name+'; раскосы до '+web.name+'. Масштаб 1:10. Опорный узел и узел 3 показаны по осевым схемам; эксцентриситеты — допущение, проверяет конструктор.');
 var T=X.T,L=X.L,R=X.R,C=X.C,f=function(x){return (+x).toFixed(2)},bt=sT.b*K,tt=sT.t*K,bb=sB.b*K,tb=sB.t*K,bw=web.b*K,tw=web.t*K,ang=50*Math.PI/180;
  /* 1: опорный */
 var ox=80,oy=105,Hp=sT.b+100,cx=ox-14,pm=d.members.filter(function(m){return m.mark==='Р1'})[0],angw=ang;
 if(pm){var na=d.nodes[pm.a],nb=d.nodes[pm.b];angw=Math.abs(Math.atan2(nb.y-na.y,nb.x-na.x));if(angw<0.5||angw>1.3)angw=ang}
 s+=hd(32,40,1,'Узел 1. Опорный (вид сбоку)')+R(cx-22,oy-44,22,92,0.4,'#f4f4f4')+R(cx-22,oy-44,2,92,0.5,'#ddd')+R(cx-2,oy-44,2,92,0.5,'#ddd');
 var dx0=cx+3.5+30,dy0=oy+bt/2+2;
 var p1=(d.marks.filter(function(q){return q.mark==='Р1'})[0]||{prof:web}).prof;s+=tubeP(dx0-Math.cos(angw)*14,dy0-3-Math.sin(angw)*14,dx0+Math.cos(angw)*40,dy0-3+Math.sin(angw)*40,p1.b*K,p1.t*K);
 s+=tubeP(cx+3.5,oy,cx+68,oy,bt,tt)+R(cx,oy-Hp*K/2,3.5,Hp*K,0.6,'#bbb')+R(cx,oy+Hp*K/2+0.5,16,2,0.5,'#bbb')+'<polygon points="'+f2(cx)+','+f2(oy+Hp*K/2+2.5)+' '+f2(cx+12)+','+f2(oy+Hp*K/2+2.5)+' '+f2(cx)+','+f2(oy+Hp*K/2+14)+'" fill="#fff" stroke="#000" stroke-width="0.5"/>';
 [-1,1].forEach(function(sg){var y=oy+sg*(sT.b/2+22)*K;s+=X.bolt(cx-3,y,cx+6,y)});
 s+=X.dV(oy-Hp*K/2,oy+Hp*K/2,cx+14,String(Hp),cx+3.5)+X.dV(oy-(sT.b/2+22)*K,oy+(sT.b/2+22)*K,cx+22,String(sT.b+44),cx+6)+X.T(cx+5,oy-Hp*K/2-2,'t20',{sz:2.4})+X.dV(oy-bt/2,oy+bt/2,cx+78,String(sT.b),cx+68);
 s+=X.ld(cx+1.7,oy-Hp*K/2+2,cx+82,oy-48,'Фланец t20 С355, '+Hp+'×'+Hp,'шов по контуру Kf8, к трубе — полный провар',1)+X.ld(cx+2,oy-(sT.b/2+22)*K,cx+82,oy-36,'Болты М20 кл. 10.9 — 4 шт.','2 в ряду, отв. ⌀22',1)+X.ld(cx+40,oy-bt/2+0.5,cx+82,oy-24,'Верхний пояс '+sT.name,'',1)+X.ld(dx0+Math.cos(angw)*20,dy0+Math.sin(angw)*20,cx+82,oy+30,'Раскос Р1 '+p1.name,'торец срезан по грани пояса, шов Kf4',1)+X.ld(cx+8,oy+Hp*K/2+3.4,cx+82,oy+44,'Столик t20 + ребро t12','шов Kf8 к колонне',1);
 /* 2: коньковый */
 var qx=275,qy=100,len=62;
 var t4=0;d.nodes.forEach(function(n,q){if(n.k==='T'+(d.N/2))t4=q});
 d.members.forEach(function(m){if(m.type!=='web'||(m.a!==t4&&m.b!==t4))return;var o=d.nodes[m.a===t4?m.b:m.a],T4=d.nodes[t4],vx=o.x-T4.x,vy=o.y-T4.y,sg=vx<0?-1:1,ag=Math.atan2(-vy,Math.abs(vx)),pr=(d.marks.filter(function(q){return q.mark===m.mark})[0]||{prof:web}).prof,x0=qx+sg*(Hp*K/2+3),y0=qy+bt/2+2;s+=tubeP(x0-sg*Math.cos(ag)*14,y0-Math.sin(ag)*14,x0+sg*Math.cos(ag)*34,y0+Math.sin(ag)*34,pr.b*K,pr.t*K)});
 s+=X.T(qx-46,qy+bt/2+36,'Раскосы '+d.members.filter(function(m){return m.type==='web'&&(m.a===t4||m.b===t4)}).map(function(m){return m.mark}).filter(function(v,i,a){return a.indexOf(v)===i}).join(', ')+' сходятся к коньку (показаны обрывом)',{sz:2.2});
 s+=hd(212,40,2,'Узел 2. Коньковый (монтажный стык)')+tubeP(qx-Math.cos(al)*len,qy+Math.sin(al)*len,qx,qy,bt,tt)+tubeP(qx,qy,qx+Math.cos(al)*len,qy+Math.sin(al)*len,bt,tt);
 var hp=Hp*K/2;s+=R(qx-3.5,qy-hp,3.5,2*hp,0.6,'#bbb')+R(qx,qy-hp,3.5,2*hp,0.6,'#bbb');
 [-1,0,1].forEach(function(r){var y=qy+r*(sT.b/2+22)*K;s+=X.bolt(qx-6,y,qx+6,y)});
 s+=X.dV(qy-hp,qy+hp,qx+68,String(Hp),qx+3.5)+X.T(qx-24,qy-hp-3,'2×t20',{sz:2.4});
 s+=X.ld(qx+3.5,qy-hp,qx+28,qy-hp-16,'Фланцы t20 С355 ×2, '+Hp+'×'+Hp,'болты М20 кл. 10.9 — 6 шт.; шов Kf8',1)+X.ld(qx+30,qy+14,qx+42,qy+42,'Верхний пояс '+sT.name,'уклон '+c.slope+'°',1);
 /* 3: нижний пояс и раскосы у узла В2 (реальные марки и углы) */
 var rx=80,ry=218,bi=0;d.nodes.forEach(function(n,q){if(n.k==='B2')bi=q});
 var b1n=d.nodes.filter(function(n){return n.k==='B1'})[0],b3n=d.nodes.filter(function(n){return n.k==='B3'})[0],ch=Math.atan2(b3n.y-b1n.y,b3n.x-b1n.x),side={};
 d.members.forEach(function(m){if(m.type!=='web'||(m.a!==bi&&m.b!==bi))return;var o=d.nodes[m.a===bi?m.b:m.a],B2=d.nodes[bi],vx=o.x-B2.x,vy=o.y-B2.y,sg=vx<0?-1:1,ux=Math.cos(ch)*sg,uy=Math.sin(ch)*sg,an=Math.acos((vx*ux+vy*uy)/Math.hypot(vx,vy)),pr=(d.marks.filter(function(q){return q.mark===m.mark})[0]||{prof:web}).prof;side[sg]={mark:m.mark,ang:an,w:pr.b,tt:pr.t,name:pr.name,bw:pr.b*K,tw:pr.t*K}});
 var g=20,xs=function(sg){return g/2+side[sg].w/(2*Math.sin(side[sg].ang))},tx=function(sg){return rx+sg*xs(sg)*K},dl=36;
 [-1,1].forEach(function(sg){var S=side[sg];s+=tubeP(tx(sg)-sg*Math.cos(S.ang)*14,ry-bb/2+Math.sin(S.ang)*14,tx(sg)+sg*Math.cos(S.ang)*dl,ry-bb/2-Math.sin(S.ang)*dl,S.bw,S.tw)});
 s+='<rect x="'+f2(rx-52)+'" y="'+f2(ry+bb/2)+'" width="104" height="16" fill="#fff"/>'+hd(32,163,3,'Узел 3. Нижний пояс и раскосы (стык Н1/Н2)')+tubeP(rx-52,ry,rx+52,ry,bb,tb);
 var dax=Math.round(xs(-1)+xs(1));
 s+=X.L(rx,ry-bb/2,rx,ry+18,0.12,'4 1')+X.dH(tx(-1),tx(1),ry-bb/2-3,String(dax),ry-bb/2)+X.dV(ry-bb/2,ry+bb/2,rx+60,String(sB.b),rx+52);
 s+=X.ld(rx+20,ry-bb/2-22,rx+36,ry-bb/2-36,'Раскосы: '+side[-1].mark+' '+side[-1].name+' (слева, '+Math.round(side[-1].ang*180/Math.PI)+'°), '+side[1].mark+' '+side[1].name+' (справа, '+Math.round(side[1].ang*180/Math.PI)+'°)','углы к оси пояса; зазор между торцами по грани пояса '+g+' мм; шов по контуру Kf4',1)+X.ld(rx-30,ry+1,rx-34,ry+bb/2+12,'Нижний пояс '+sB.name,'',1);
 s+=X.T(rx-52,ry+bb/2+19,'Расстояние между осями раскосов на грани пояса '+dax+' мм; оси сходятся вне оси пояса — допущение (СП 16, п. 15), проверяет конструктор.',{sz:2.2});
 /* 4: стык нижнего пояса */
 var sx=275,sy=218,Hs=sB.b+120;
 s+=hd(212,163,4,'Узел 4. Монтажный стык нижнего пояса')+tubeP(sx-60,sy,sx-3.5,sy,bb,tb)+tubeP(sx+3.5,sy,sx+60,sy,bb,tb)+R(sx-3.5,sy-Hs*K/2,3.5,Hs*K,0.6,'#bbb')+R(sx,sy-Hs*K/2,3.5,Hs*K,0.6,'#bbb');
 [-1,1].forEach(function(sg){s+=X.bolt(sx-6,sy+sg*(sB.b/2+22)*K,sx+6,sy+sg*(sB.b/2+22)*K)});
 s+=X.dV(sy-Hs*K/2,sy+Hs*K/2,sx+14,String(Hs),sx+3.5)+X.dV(sy-(sB.b/2+22)*K,sy+(sB.b/2+22)*K,sx+22,String(sB.b+44),sx+6)+X.T(sx-24,sy-Hs*K/2-3,'2×t20',{sz:2.4})+X.dV(sy-bb/2,sy+bb/2,sx-68,String(sB.b),sx-60);
 s+=X.ld(sx+3.5,sy-Hs*K/2,sx+26,sy-Hs*K/2-14,'Фланцы t20 С355 ×2, '+Hs+'×'+Hs,'болты М24 кл. 10.9 — 4 шт. (растяжение Н4 ≈ 540 кН); шов Kf8',1);
 s+=X.para(32,256,'Стык нижнего пояса — в середине средней панели; усилие растяжения передаёт фланцевое соединение. Опорный узел: ферма крепится к колонне болтами через торцевой фланец и опирается на столик. Колонны под ферму и фундаменты в калькуляторе не пересчитаны (ферма шарнирная, распора нет, но момент в колонне и опорная реакция меняются) — расчёт конструктора.',100,2.4);
 s+=foot('Размеры фланцев, число болтов и катеты швов — по расчёту конструктора.');
 return s}

function halfKg(d){var tot=0;d.marks.forEach(function(m){var q=m.n/2,Lm=m.L;if(m.n===1){q=1;Lm=m.L/2}if(q<=0)return;tot+=Math.round(m.prof.m*Lm/1000*q)});[[260,260,20],[260,260,20],[240,240,20],[200,160,20],[160,120,12]].forEach(function(p){tot+=Math.round(7.85e-6*p[0]*p[1]*p[2])});return tot}
/* КМД фермы Ф1: марка Ф1-1 (полуферма) и ведомость марок/метизов. ПРЕДВАРИТЕЛЬНО. */
function kmdTruss(c,d,nfr){var W=c.span*1000,half=W/2,k=Math.min(0.02,300/half),x0=52,y0=66,fx=function(v){return (+v).toFixed(2)};
 var X0=function(v){return x0+v*k},Y0=function(v){return y0-v*k},ok=d.nodes.map(function(n){return n.x<=half+1});
 var s=head('Марка Ф1-1. Полуферма (отправочный элемент)','Две полуфермы на пролёт '+c.span+' м, стык в коньке и нижнего пояса на фланцах. Масштаб 1:'+Math.round(1/k)+'. Позиции — по таблице ниже. ПРЕДВАРИТЕЛЬНО.');
 var ord=['web','bot','top'];
 ord.forEach(function(ty){d.members.forEach(function(m){if(m.type!==ty||!ok[m.a]||!ok[m.b])return;var A=d.nodes[m.a],B=d.nodes[m.b],w=(d.marks.filter(function(q){return q.mark===m.mark})[0]||{prof:{b:80}}).prof.b;
  s+=X.L(X0(A.x),Y0(A.y),X0(B.x),Y0(B.y),Math.max(0.6,w*k))+X.L(X0(A.x),Y0(A.y),X0(B.x),Y0(B.y),Math.max(0.3,w*k-0.9),'');}) });
 var b4=d.nodes.filter(function(n){return n.k==='B'+(d.N/2)})[0],t4n=d.nodes.filter(function(n){return n.k==='T'+(d.N/2)})[0],t0n=d.nodes[0],h4w=(d.marks.filter(function(q){return q.mark==='Н4'})[0]||{prof:{b:120}}).prof.b;
 s+=X.L(X0(b4.x),Y0(b4.y),X0(half),Y0(b4.y),Math.max(0.6,h4w*k))+X.L(X0(b4.x),Y0(b4.y),X0(half),Y0(b4.y),Math.max(0.3,h4w*k-0.9));
 var pl=function(xm,ym,hh,lab){return X.R(X0(xm)-0.8,Y0(ym)-hh*k/2,1.6,hh*k,0.5,'#999')+X.T(X0(xm)+2.2,Y0(ym)-hh*k/2-1,lab,{sz:2})};
 s+=pl(t0n.x,t0n.y,260,'ф.1')+pl(t4n.x,t4n.y,260,'ф.2')+pl(half,b4.y,240,'ф.3')+X.R(X0(t0n.x)-3.4,Y0(t0n.y)+260*k/2,3,200*k,0.4,'#bbb')+X.T(X0(t0n.x)-16,Y0(t0n.y)+260*k/2+10,'столик',{sz:2});
 var done={};d.members.forEach(function(m){if(!ok[m.a]||!ok[m.b]||done[m.mark])return;done[m.mark]=1;var A=d.nodes[m.a],B=d.nodes[m.b],mx=(A.x+B.x)/2,my=(A.y+B.y)/2;
  var ex=X0(B.x)-X0(A.x),ey=Y0(B.y)-Y0(A.y),el=Math.hypot(ex,ey)||1,nx=-ey/el,ny=ex/el;if(ny>0){nx=-nx;ny=-ny}var wo=m.type==='web'?4.2:0;s+=X.T(X0(mx)+nx*wo,Y0(my)+(m.type==='top'?-4.5:(m.type==='bot'?7:ny*wo+0.8)),m.mark,{sz:2.4,a:'middle'})});
 /* размеры: панели по верхнему поясу и общая длина */
 var tops=d.nodes.filter(function(n,i){return ok[i]&&/^T/.test(n.k)}).sort(function(a,b){return a.x-b.x});
 for(var i=0;i<tops.length-1;i++)s+=X.dH(X0(tops[i].x),X0(tops[i+1].x),Y0(-1639)+12,String(Math.round(tops[i+1].x-tops[i].x)),Y0(-1639)+7);
 s+=X.dH(X0(0),X0(half),Y0(-1639)+20,String(Math.round(half))+' (по оси; длина пояса у опоры короче на половину колонны)',Y0(-1639)+7);
 s+=X.dV(Y0(b4.y+d.hd),Y0(b4.y),X0(b4.x),String(Math.round(d.hd)),X0(b4.x)+8)+X.T(X0(half)+6,Y0(b4.y)+14,'1850 — по вертикали между осями поясов в середине панели',{sz:2.1,a:'end'});
 /* таблица позиций */
 var tx=26,ty=136,col=[0,14,52,84,104,122,142],hd0=['Поз.','Марка / сечение','Длина, мм','Шт.','Кг/м','Масса, кг'];
 s+=X.T(tx,ty-3,'Спецификация на отправочный элемент Ф1-1 (одна полуферма)',{sz:3});
 var rows=[],tot=0,pos=1;d.marks.forEach(function(m){var q=m.n/2,Lm=m.L;if(m.n===1){q=1;Lm=m.L/2}if(q<=0)return;var ms=Math.round(m.prof.m*Lm/1000*q);tot+=ms;rows.push([String(pos++),m.mark+' '+m.prof.name+' С355'+(m.n===1?' (половина, стык по оси)':''),String(Math.round(Lm)),String(q),(+m.prof.m).toFixed(1).replace('.',','),String(ms)])});
 var ppl=function(n,a,b,t_,cnt){var ms=Math.round(7.85e-6*a*b*t_*cnt);tot+=ms;rows.push([String(pos++),n,a+'×'+b+' t'+t_,String(cnt),'—',String(ms)])};
 ppl('Фланец опорного узла С355',260,260,20,1);ppl('Фланец конькового узла С355',260,260,20,1);ppl('Фланец стыка нижнего пояса С355',240,240,20,1);ppl('Столик опоры С355',200,160,20,1);ppl('Ребро столика С355',160,120,12,1);
 rows.push(['','Итого (без болтов и швов)','','','',String(tot)]);
 var cw=[10,70,40,14,16,22],xx=tx;hd0.forEach(function(h,i){s+=X.T(xx+1.5,ty+4,h,{sz:2.4});xx+=cw[i]});
 var y=ty+6;s+=X.L(tx,ty,tx+172,ty,0.4)+X.L(tx,ty+6,tx+172,ty+6,0.4);rows.forEach(function(r){var x=tx;r.forEach(function(v,i){s+=X.T(x+1.5,y+3.2,v,{sz:2.3});x+=cw[i]});y+=4.4;s+=X.L(tx,y,tx+172,y,0.12)});
 s+=X.L(tx,ty,tx,y,0.3)+X.L(tx+172,ty,tx+172,y,0.3);var xv=tx;cw.forEach(function(w){xv+=w;s+=X.L(xv,ty,xv,y,0.15)});
 /* углы реза раскосов */
 var an={};d.members.forEach(function(m){if(m.type!=='web'||!ok[m.a]||!ok[m.b]||an[m.mark])return;var A=d.nodes[m.a],B=d.nodes[m.b];an[m.mark]=Math.round(Math.abs(Math.atan2(B.y-A.y,B.x-A.x))*180/Math.PI*10)/10});
 var txt='Раскосы режутся под углом к оси: '+Object.keys(an).map(function(k2){return k2+' — '+String(an[k2]).replace('.',',')+'°'}).join(', ')+' (угол к горизонтали; торец срезается по грани пояса).';
 s+=X.para(26,y+8,txt+' Швы: раскос к поясу — по контуру Kf4; фланец к поясу — по контуру Kf8 (трубы — по ГОСТ 30245). Масса полуфермы по таблице — '+tot+' кг (с пластинами, без болтов и швов); в калькуляторе ферма — '+Math.round(d.trussKg)+' кг (трубы с надбавкой), расхождение уточняет конструктор.',125,2.4);
 var b1=s;
 /* лист 2: ведомость марок и метизов */
 var s2=head('Ферма Ф1. Ведомость отправочных марок и метизов','Количество ферм на здание: '+nfr+' шт. ('+(2*nfr)+' полуфермы). ПРЕДВАРИТЕЛЬНО.');
 var r2=[['Марка','Наименование','Кол-во на здание','Масса, кг','Всего, кг'],['Ф1-1','Полуферма (два зеркальных элемента на ферму)',String(2*nfr),String(tot),String(tot*2*nfr)]];
 var cw2=[18,86,34,24,24],x2=26,y2=44;r2.forEach(function(r,ri){var x=x2;r.forEach(function(v,i){s2+=X.T(x+1.5,y2+4,v,{sz:2.6});x+=cw2[i]});y2+=6;s2+=X.L(x2,y2,x2+186,y2,ri?0.12:0.4)});
 var bolts=[['Опорный узел 1 (две опоры)','М20 кл. 10.9 ГОСТ Р 52644','8 на ферму',8*nfr],['Коньковый узел 2','М20 кл. 10.9','6 на ферму',6*nfr],['Стык нижнего пояса, узел 4','М24 кл. 10.9','4 на ферму',4*nfr]];
 y2+=10;s2+=X.T(x2,y2,'Метизы фермы',{sz:3.2});y2+=6;s2+=X.L(x2,y2-4,x2+186,y2-4,0.4);bolts.forEach(function(r){var x=x2;[r[0],r[1],r[2],String(r[3])+' шт.'].forEach(function(v,i){s2+=X.T(x+1.5,y2,v,{sz:2.5});x+=[62,48,40,30][i]});y2+=6;s2+=X.L(x2,y2-4,x2+186,y2-4,0.12)});
 s2+=X.para(26,y2+10,'Гайки и шайбы — по ГОСТ Р 52645 и ГОСТ 22355, по 1 гайке и 2 шайбы на болт; запас 2 %. Стойки фахверка СТ1, СТ2 — КМД-3; прогоны и ригели стен — КМД-4. Колонны К1, К2 в этом комплекте отдельным листом КМД не выпускаются (вариант с фермами; лист колонны разрабатывает конструктор по КМ-3, КМ-5); связи ГС1, ВС1, РС1 — по КМ-14, КМ-15. Узлы фермы — листы КМ-6, КМ-7.',120,2.6);
 return [b1+foot(''),s2+foot('')]}

/* КМД допконструкций (антресоль, пристрой, подкрановые пути): марки с размерами, ведомость, метизы. ПРЕДВАРИТЕЛЬНО. */
function kmdSet(c,o){var mk=o.marks,s=head(o.title+'. Отправочные марки',o.sub),R=X.R,L=X.L,C=X.C,f=function(v){return (+v).toFixed(2)};
 var rows=[],tot=0,bolts=0,pos=1;
 mk.forEach(function(m,i){var yc=58+i*66,p=m.prof,h=p.h_mm,b=p.b_mm,tf=p.tf_mm,tw=p.tw_mm,k=Math.min(0.04,140/m.L),x0=40,Lw=m.L*k,hh=h*k;
  s+=X.T(26,yc-24,'Марка '+m.id+' — '+m.name+(m.kind==='bracket'?'':', '+p.profile+', L = '+m.L+' мм')+', '+m.n+' шт.',{sz:3});
  if(m.kind==='bracket'){var pl=m.pl,wd=m.wd;
   s+=R(x0,yc-12,pl*k*1.6,20*k*1.6,0.6,'#bbb')+'<polygon points="'+f(x0)+','+f(yc-12+20*k*1.6)+' '+f(x0+pl*k*1.6*0.8)+','+f(yc-12+20*k*1.6)+' '+f(x0)+','+f(yc-12+340*k*1.6)+'" fill="#fff" stroke="#000" stroke-width="0.5"/>';
   s+=X.dH(x0,x0+pl*k*1.6,yc-16,String(pl))+X.dV(yc-12,yc-12+340*k*1.6,x0-8,'340')+X.dH(x0,x0+pl*k*1.6*0.8,yc-12+340*k*1.6+6,String(Math.round(pl*0.8)))+X.ld(x0+pl*k*1.6*0.9,yc-12,x0+pl*k*1.6+8,yc-20,'Плита t20, '+pl+'×'+wd,'шов Kf8 к полке колонны (стык с колонной на сварке, К-образный шов)',1)+X.ld(x0+pl*k*1.6*0.35,yc-12+20*k*1.6+120*k*1.6,x0+pl*k*1.6+8,yc+22,'Рёбра t12 ×2, треугольные '+Math.round(pl*0.8)+'×320 (высота 340 с плитой)','шов Kf6 к плите и к колонне',1);
   var ms=Math.round(pl*wd*20*7.85e-6+2*0.5*pl*0.8*320*12*7.85e-6);rows.push([String(pos++),m.id,'плита t20 '+pl+'×'+wd+' + 2 ребра t12',String(m.n),'—',String(ms),String(ms*m.n)]);tot+=ms*m.n;return}
  s+=R(x0,yc-hh/2,Lw,tf*k,0.5,'#fff')+R(x0,yc+hh/2-tf*k,Lw,tf*k,0.5,'#fff')+R(x0,yc-hh/2+tf*k,Lw,hh-2*tf*k,0.4,'#fff');
  var ends=m.ends||[];
  ends.forEach(function(e,ei){var Wp=e.W,Hp=e.H,xx=ei?x0+Lw:x0-e.t*k,hp=Hp*k;
   s+=R(xx,yc-hp/2,Math.max(0.7,e.t*k),hp,0.5,'#999');
   var ms=Math.round(Wp*Hp*e.t*7.85e-6);rows.push([String(pos++),m.id+'-П'+(ei+1),'пл. t'+e.t+' '+Wp+'×'+Hp,String(m.n),'—',String(ms),String(ms*m.n)]);tot+=ms*m.n;if(e.cnt!==false)bolts+=e.nb*m.n});
  bolts+=(m.nbx||0);
  (m.ribs||[]).forEach(function(rx){[rx,m.L-rx].forEach(function(xr){s+=R(x0+xr*k-0.3,yc-hh/2+tf*k,0.6,hh-2*tf*k,0.4,'#999')})});
  (m.holes||[]).forEach(function(hx){[hx,m.L-hx].forEach(function(xr){[-0.32,0,0.32].forEach(function(rw){s+=C(x0+xr*k,yc+rw*hh,0.8,{w:0.3})})})});
  var yd=yc+hh/2+9;s+=X.dH(x0,x0+Lw,yd,String(m.L));
  if(ends[0]){var e0=ends[0];s+=X.ld(x0-e0.t*k,yc-e0.H*k/2,x0+Lw*0.35,yc-hh/2-8,'Пл. t'+e0.t+' '+e0.W+'×'+e0.H+(m.id.indexOf('К1')===0?' (база, внизу)':' (на оба торца)'),e0.nb+' отв. ⌀'+(e0.bd+2)+' — вид на пластину (узел 3); шов Kf6 по контуру',1)}
  if(m.note)s+=X.ld(x0+Lw*0.15,yc+hh/2,x0+Lw*0.17,yc+hh/2+22,m.note[0],m.note[1],1);
  if(m.ev){var ox=250,oy=yc,kk=0.1,W=m.ev.W,H=m.ev.H,rowsY=m.ev.rows;
   s+=R(ox-W*kk/2,oy-H*kk/2,W*kk,H*kk,0.5,'#e8e8e8')+X.iEnd(ox,oy,p,kk);
   rowsY.forEach(function(ry){[-1,1].forEach(function(sg){s+=C(ox+sg*m.ev.g/2*kk,oy+ry*kk,0.9,{w:0.3,fill:'#fff'})})});
   s+=X.dH(ox-W*kk/2,ox+W*kk/2,oy+H*kk/2+4,String(W))+X.dV(oy-H*kk/2,oy+H*kk/2,ox-W*kk/2-4,String(H))+X.dH(ox-m.ev.g*kk/2,ox+m.ev.g*kk/2,oy-H*kk/2-3,String(m.ev.g))+X.T(ox-12,oy-H*kk/2-9,'Вид на пластину',{sz:2.2})}
  if(m.detail){var dk=0.12,dx0=235,dh=h*dk,dl=260*dk;s+=X.T(dx0-6,yc-dh/2-12,'Конец балки (1:8)',{sz:2.2})+R(dx0,yc-dh/2,dl,dh,0.5,'#fff')+R(dx0,yc-dh/2,dl,tf*dk,0.5,'#eee')+R(dx0,yc+dh/2-tf*dk,dl,tf*dk,0.5,'#eee')+R(dx0+190*dk-0.5,yc-dh/2+tf*dk,1,dh-2*tf*dk,0.4,'#999');
   [45,125].forEach(function(hx){[-0.32,0,0.32].forEach(function(rw){s+=C(dx0+hx*dk,yc+rw*dh,0.9,{w:0.3})})});
   s+=X.dH(dx0,dx0+45*dk,yc+dh/2+5,'45')+X.dH(dx0+45*dk,dx0+125*dk,yc+dh/2+5,'80')+X.dV(yc-0.32*dh,yc,dx0-4,String(Math.round(0.32*h)))+X.dH(dx0,dx0+190*dk,yc-dh/2-3,'190')+X.T(dx0+dl+3,yc,'6 отв. ⌀22 (45 и 125 от торца); парные рёбра t10 — на 190 от торца',{sz:2})}
  var kg=Math.round(p.kg_m*m.L/1000);rows.push([String(pos++),m.id,p.profile+' L='+m.L,String(m.n),String(p.kg_m).replace('.',','),String(kg),String(kg*m.n)]);tot+=kg*m.n});
 s+=X.para(26,252,o.note,150,2.4);
 /* лист 2: ведомость */
 var s2=head(o.title+'. Ведомость марок и метизов','Масса по таблице — по маркам и пластинам, без болтов и швов. ПРЕДВАРИТЕЛЬНО.');
 var hd0=['Поз.','Марка','Сечение / деталь','Шт.','Кг/м','Масса 1 шт., кг','Всего, кг'],cw=[12,22,70,14,16,30,22],tx=26,ty=44,xx=tx;
 hd0.forEach(function(h,i){s2+=X.T(xx+1.5,ty+4,h,{sz:2.4});xx+=cw[i]});
 var y=ty+6;s2+=X.L(tx,ty,tx+186,ty,0.4)+X.L(tx,ty+6,tx+186,ty+6,0.4);
 (o.extra||[]).forEach(function(r){rows.push(r);tot+=parseInt(r[6],10)||0});
 rows.forEach(function(r,i){r[0]=String(i+1)});rows.push(['','Итого','','','','',String(tot)]);
 rows.forEach(function(r){var x=tx;r.forEach(function(v,i){s2+=X.T(x+1.5,y+3.2,v,{sz:2.3});x+=cw[i]});y+=4.6;s2+=X.L(tx,y,tx+186,y,0.12)});
 s2+=X.L(tx,ty,tx,y,0.3)+X.L(tx+186,ty,tx+186,y,0.3);var xv=tx;cw.forEach(function(w){xv+=w;s2+=X.L(xv,ty,xv,y,0.15)});
 var bt=o.boltTxt(bolts);s2+=X.T(26,y+10,'Метизы',{sz:3.2})+X.para(26,y+16,bt+' Гайки и шайбы — по ГОСТ Р 52645 и ГОСТ 22355, 1 гайка и 2 шайбы на болт, запас 2 %.',150,2.5);
 s2+=X.para(26,y+34,o.calcNote(tot),150,2.5);
 return [s+foot(''),s2+foot('')]}
function kmdMezz(c,d,o){o=o||{};var tp=o.tp||12,bd=o.bolt||16,pr=function(p){return {W:p.b_mm,H:p.h_mm}},lv=o.lv||1;
 var m1=d.main.s,m2=d.sec.s,cl=(d.col&&d.col.s)||d.col,p1=pr(m1),p2=pr(m2),L1x=Math.round(d.mM/d.nm/m1.kg_m*1000),L1=L1x-2*tp-10,L2=Math.round(d.mS/d.ns/m2.kg_m*1000)-30,Lc=(o.colH||(!o.hall&&d.Hm?d.Hm*1000:0))?Math.round((o.colH||d.Hm*1000)-m1.h_mm-tp-140):Math.round(d.mC/d.ncol/cl.kg_m*1000),J=Math.max(0,d.nm-(d.nb+1)*lv);
 var mkE=function(p,q){return {t:tp,W:q.W,H:q.H,nb:4,bd:bd,cnt:false}},rowsOf=function(p,q){return [-(p.h_mm/2-p.tf_mm-38),(p.h_mm/2-p.tf_mm-38)]};
 var marks=[{id:'Б1',name:'главная балка (по осям колонн '+L1x+' мм)',prof:m1,L:L1,n:d.nm,nbx:4*J,ends:[mkE(m1,p1),mkE(m1,p1)],note:['Пластины t'+tp+' вровень с полками, 4 болта М'+bd+' между полками на стык Б1–Б1 (зазор 10)','в нижней полке Б1 над К1 — 4 отв. ⌀'+(bd+2)+' под оголовок (узел А); к стенке — уголки Б2 (узел 2)'],ev:{W:p1.W,H:p1.H,g:Math.max(60,Math.min(p1.W-60,cl.b_mm-60)),rows:rowsOf(m1)}},
  {id:'Б2',name:'второстепенная балка (на уголках к стенке Б1, без торцевых пластин)',prof:m2,L:L2,n:d.ns,ends:[],nbx:4*d.ns,note:['Крепление к стенке Б1 на уголках L90×6 (узел 2): по 2 болта М'+bd+' на конец','отв. ⌀'+(bd+2)+' в стенке Б2: от торца 40, по высоте — на 50 ниже верха; Б2 вровень с верхом Б1'],holes:[]},
  {id:'К1',name:'колонна',prof:cl,L:Lc,n:d.ncol,nbx:4*d.ncol,ends:[{t:20,W:cl.b_mm+120,H:cl.h_mm+120,nb:4,bd:22,cnt:false},{t:12,W:300,H:300,nb:4,bd:bd+2,cnt:false}],ribs:[],note:['База t20 внизу (узел 3); оголовок вверху: t12 300×300, 4 отв. ⌀'+(bd+2)+' под нижнюю полку Б1 (узел А)','анкер М20 L=600; рёбра t8 против полок Б1 — в ведомости'+(o.hall?'. Кровля с уклоном 5°: у высокого края К1 длиннее на ≈87 мм на каждый метр ширины, длины по месту':'')]}];
 var lowX=[];if(o.hall&&o.slopeD){var k1=marks[2],nh=Math.floor(d.ncol/2),nl=d.ncol-nh,Ll=Lc-o.slopeD,mL=Math.round(cl.kg_m*Ll/1000),pb=Math.round((cl.b_mm+120)*(cl.h_mm+120)*20*7.85e-6),ph=Math.round(300*300*12*7.85e-6);k1.n=nh;k1.id='К1в';k1.name='колонна, высокий край кровли (К1н — низкий край, L = '+Ll+' мм, '+nl+' шт.)';lowX=[['','К1н',cl.profile+' L='+Ll,String(nl),String(cl.kg_m).replace('.',','),String(mL),String(mL*nl)],['','К1н-П1','пл. t20 '+(cl.b_mm+120)+'×'+(cl.h_mm+120),String(nl),'—',String(pb),String(pb*nl)],['','К1н-П2','пл. t12 300×300',String(nl),'—',String(ph),String(ph*nl)]]}
 return kmdSet(c,{title:o.title||'Антресоль',sub:'Б1 '+m1.profile+', Б2 '+m2.profile+', К1 '+cl.profile+'. Масштаб на листе произвольный (длины — по размерам). ПРЕДВАРИТЕЛЬНО.',marks:marks,
  note:'Торцевые пластины Б1 t'+tp+', болты М'+bd+' кл. 8.8 (отв. ⌀'+(bd+2)+') — уточняют узлы 1–2 листа узлов (число болтов, пластины вровень с полками, Б2 на уголках): при расхождении принимается этот КМД. База К1: плита t20 (b+120)×(h+120), анкеры М20 — как узел 3. Расстояния от отверстий до краёв и шаг — по виду на пластину; окончательно — по расчёту конструктора.'+(o.hall?' Б1, примыкающие к колонне ангара, — торцевая пластина t16 и болты М20 (лист «Пристрой. Примыкание к ангару»), в этой ведомости учтены как t12/М16.':'')+' Длина Б1 = шаг осей колонн (из массы расчёта) минус две пластины t'+tp+' и зазор 10 мм между пластинами соседних балок (Б1 лежит на оголовке К1). Б2 крепится уголками к стенке Б1 (узел 2), верх Б2 вровень с верхом Б1.',
  boltTxt:function(n){return 'Болты М'+bd+' кл. 8.8: '+n+' шт. ('+Math.ceil(n*1.02)+' с запасом 2 %): по 4 на каждый из '+J+' стыков Б1–Б1, по 4 на оголовок К1 и по 2 на каждый конец Б2 (уголки L90×6). Анкеры М20 L=600 — по 4 на колонну ('+4*d.ncol+' шт.), по КЖ.'},extra:lowX.concat([['','У1','уголок L90×6, L=100 (по 1 на конец Б2)',String(2*d.ns),'8,33','0,8',String(Math.round(0.8*2*d.ns))],['','К1-Р','ребро t8 '+Math.round((cl.b_mm-cl.tw_mm)/2)+'×'+(cl.h_mm-2*cl.tf_mm)+' (4 на колонну)',String(4*d.ncol),'—',String(Math.round((cl.b_mm-cl.tw_mm)/2*(cl.h_mm-2*cl.tf_mm)*8*7.85e-6*10)/10).replace('.',','),String(Math.round(4*d.ncol*(cl.b_mm-cl.tw_mm)/2*(cl.h_mm-2*cl.tf_mm)*8*7.85e-6))]]),
  calcNote:function(t){return 'Масса по таблице — '+t+' кг; в калькуляторе стальной каркас — '+Math.round(d.steelKg)+' кг (с учётом плит, связей и запаса); расхождение уточняет конструктор.'}})}
function kmdCrane(c,d,col){var bm=d.beam.s,n=Math.round(d.mBeams/(bm.kg_m*d.l)),pl=(750-col.h_mm/2)+bm.b_mm/2+40,wd=bm.b_mm+60,Lb=Math.round(d.l*1000)-10;
 var marks=[{id:'ПБ1',name:'подкрановая балка (разрезная)',prof:bm,L:Lb,n:n,ends:[],ribs:[190],holes:[45,125],detail:1,ev:{W:bm.b_mm,H:bm.h_mm,g:0,rows:[]},note:['Парные рёбра t10 на 190 от торцов (по 2 с двух сторон стенки на каждом конце); в стенке на каждом конце 6 отв. ⌀22 (узел 2)','в нижней полке 2 овальных отв. ⌀22×30 вдоль балки: от торца 65, шаг 60; М20 к консоли (узел 3)']},
  {id:'Км1',name:'консоль под балку',prof:bm,L:pl,n:d.ncons,kind:'bracket',pl:pl,wd:wd}];
 marks[0].ev=null;
 var ribM=Math.round(bm.h_mm*0.9*(bm.b_mm/2-bm.tw_mm/2)*10*7.85e-6),nj=Math.max(n-2,0),fpl=Math.round(440*bm.b_mm*12*7.85e-6),wpl=Math.round(340*(bm.h_mm-2*bm.tf_mm-40)*10*7.85e-6);
 return kmdSet(c,{title:'Подкрановые пути',sub:'Подкрановая балка '+bm.profile+' (L = '+Lb+' мм, '+n+' шт.), консоли Км1 ('+d.ncons+' шт.), рельс КР70. ПРЕДВАРИТЕЛЬНО.',marks:marks,
  extra:[[String(5),'Р1','Рельс КР70 (ГОСТ 4121), L=12 000, стыки на накладках',String(Math.round(d.mRail/d.rail/12)),'46,1',String(Math.round(46.1*12)),String(Math.round(46.1*12)*Math.round(d.mRail/d.rail/12))],[String(6),'Ребро','ребро t10, 190 от торца (4 на балку)',String(4*n),'—',String(ribM),String(ribM*4*n)],['','НП1','накладка верхней полки t12 440×'+bm.b_mm+' (по 1 на стык)',String(nj),'—',String(fpl),String(fpl*nj)],['','НС1','накладка стенки t10 340×'+(bm.h_mm-2*bm.tf_mm-40)+' (по 2 на стык)',String(2*nj),'—',String(wpl),String(wpl*2*nj)]],
  note:'Балки ПБ1 разрезные по шагу рам; на каждом конце 6 отверстий ⌀22 под накладки стенки и парные рёбра t10 на 190 от торца. Консоль Км1: плита t20 + два треугольных ребра t12, приварена к полке колонны. Рельс КР70 крепят прижимами (узел 1 листа узлов). Размеры плит и число болтов — условно, уточняет конструктор.',
  boltTxt:function(){var nj2=Math.max(n-2,0);return 'Болты М20 кл. 10.9 стыка балок: '+12*nj2+' шт. (по 12 на стык, '+nj2+' стыков); болты М20 кл. 8.8 крепления балки к консоли: '+4*n+' шт. (по 2 на опору); с запасом 2 %: '+Math.ceil(12*nj2*1.02)+' и '+Math.ceil(4*n*1.02)+' шт. Прижимы рельса (узел 1) — шаг 750 мм, пластина t12 + болт М20: '+Math.ceil(2*Lb/1000*n/0.75)+' шт. ориентировочно.'},
  calcNote:function(t){return 'Масса по таблице — '+t+' кг; в калькуляторе подкрановые пути — '+Math.round(d.mBeams+d.mRail+d.mBr)+' кг (балки '+Math.round(d.mBeams)+', рельс '+Math.round(d.mRail)+' (КР70, 46,1 кг/м по ГОСТ 4121-96)'+', консоли '+Math.round(d.mBr)+', по 66 кг на консоль).'}})}

root.RSKXS={kmdSet:kmdSet,kmdMezz:kmdMezz,kmdCrane:kmdCrane,halfKg:halfKg,mezz:mezz,crane:crane,annex:annex,truss:truss,kmdTruss:kmdTruss}})(typeof window!=='undefined'?window:this);
