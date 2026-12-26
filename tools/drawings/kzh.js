(function(root){'use strict';
var K=root.RSKKM, f=function(x){return (+x).toFixed(2)};
var T=K.T,L=K.L,R=K.R,PL=K.PL,dH=K.dH,dV=K.dV,hatch=K.hatch,lead=K.lead,C=K.C,axis=K.axis,lvl=K.lvl;
function slab(c){var z=c.kzh,s='',Lm=z.length*1000,B=z.span*1000;
 var k=(Lm*0.005<=140)?0.005:0.002,x0=45,y0=60,W=Lm*k,H=B*k;
 s+=T(x0,y0-24,'План плиты пола на отм. 0.000',{sz:4.5})+T(x0,y0-19,'Масштаб 1:'+Math.round(1/k),{sz:3});
 var chh=(c.col&&c.col.h)||400,cbb=(c.col&&c.col.b)||200,hp=z.plinth_h>0,wt=(c.wallT||120),oT=hp?(chh/2+180+wt):(chh/2+260),oL=hp?(cbb/2+180+wt):(cbb/2+260),eT=oT*k,eL=oL*k;
 s+=R(x0-eL,y0-eT,W+2*eL,H+2*eT,{w:0.6});
 s+=T(x0+W/2,y0-eT-1.5,(hp?'внутренняя грань цоколя: ':'внутренняя грань стены: ')+Math.round(oT)+' мм от оси по длинным сторонам, '+Math.round(oL)+' мм по торцам; плита доходит до неё',{a:'middle',sz:2.2});
 /* оси колонн */
 var n=z.frames,st=Lm/(n-1);
 for(var i=0;i<n;i++){var x=x0+i*st*k;s+=axis(x,y0-6,x,y0+H+6)+C(x,y0-9,2.5,{w:0.25})+T(x,y0-8.2,String(i+1),{a:'middle',sz:2.6});}
 s+=axis(x0-6,y0,x0+W+6,y0)+axis(x0-6,y0+H,x0+W+6,y0+H)+C(x0-9,y0,2.5,{w:0.25})+T(x0-9,y0+0.9,'Б',{a:'middle',sz:2.6})+C(x0-9,y0+H,2.5,{w:0.25})+T(x0-9,y0+H+0.9,'А',{a:'middle',sz:2.6});
 /* карты бетонирования (швы) каждые ~6 м вдоль, через пролёт 6 м */
 var jx=Math.round(Lm/ (Math.round(Lm/6000)))*k;
 for(var j=1;j<Math.round(Lm/6000);j++)s+=L(x0+j*jx,y0,x0+j*jx,y0+H,{w:0.2,d:'3 1.5'});
 var nb=Math.max(1,Math.round(B/6000));for(j=1;j<nb;j++)s+=L(x0,y0+j*H/nb,x0+W,y0+j*H/nb,{w:0.2,d:'3 1.5'});
 /* колонны (квадраты) */
 for(var i=0;i<n;i++){var x=x0+i*st*k;[y0,y0+H].forEach(function(y){s+=R(x-1,y-1,2,2,{w:0.35,fill:'#000'})})}
 s+=dH(x0,x0+W,y0+H+16,String(Lm),y0+H,y0+H)+dV(y0,y0+H,x0-18,String(B),x0,x0);
 s+=lead(x0+jx,y0+H*0.75,x0+jx+4,y0+H+9,'Шов (карта бетонирования), нарезка в первые сутки','');
 s+=T(x0,y0+H+24,'Усадочные швы картами ≈'+(Lm/Math.round(Lm/6000)/1000).toFixed(1)+'×'+(B/nb/1000).toFixed(1)+' м (нарезка в первые сутки); арматура А500С '+z.rebar+'; защитный слой 40 мм.',{sz:2.8});
 s+=T(x0,y0+H+29,'Колонны каркаса показаны по осям; фундаменты под колонны — лист КЖ-2.',{sz:2.8});s+=T(x0,y0+H+34,'Объёмы в ведомости (КЖ-6) — по расчёту калькулятора для плиты в осях; плита до наружной грани стены больше ≈ на 8 % — уточняет конструктор.',{sz:2.8});
 /* разрез по слоям */
 var sx=200,sy=60,w=90,k2=0.1,layers=[['Бетон B25 F150 W6, плита t='+z.slab_mm,z.slab_mm,1],['Мембрана (гидроизоляция)',2,0],['Утеплитель XPS t='+z.xps_mm,z.xps_mm,2],['Щебень фр. 20–40 t='+z.gravel_mm,z.gravel_mm,3],['Геотекстиль',2,0],['Песок t='+z.sand_mm,z.sand_mm,4],['Грунт основания',100,5]];
 s+=T(sx,sy-24,'Разрез 3–3. Пирог пола',{sz:4.5})+T(sx,sy-19,'Масштаб 1:'+Math.round(1/k2),{sz:3});
 var y=sy,tot=0;
 layers.forEach(function(l,i){var h=Math.max(l[1]*k2,1.2);s+=R(sx,y,w,h,{w:0.35});if(l[2]==1){s+=hatch(sx,y,w,h,2.2)}if(l[2]==3){for(var q=0;q<Math.floor((w-8)/3.8);q++)s+=C(sx+4+q*3.8,y+h/2+((q%2)?1.5:-1.5),0.9,{w:0.12})}
  if(l[2]==4){for(var q=0;q<Math.floor((w-4)/1.9);q++)s+=C(sx+2+q*1.9,y+h/2+((q%3)-1)*2,0.18,{w:0.1})}
  if(l[2]==2){s+=PL([[sx,y+h/2],[sx+w,y+h/2]],{w:0.1})}
  s+=lead(sx+w*0.7,y+h/2,sx+w+6,y+(i*4.5)-2,l[0],'',1);y+=h;tot+=l[1]});
 s+=dV(sy,y-100*k2,sx-8,String(layers.slice(0,6).reduce(function(a,l){return a+l[1]},0)),sx,sx);
 /* спецификация материалов */
 var yy=150,xx=250;s+=T(xx,yy-4,'Ведомость материалов плиты',{sz:3.6});
 var rows=[['Материал','Ед.','Кол-во'],['Бетон плиты B25',' м³',z.slab_m3],['Песок',' м³',z.sand_m3],['Щебень',' м³',z.gravel_m3],['XPS t='+z.xps_mm,' м²',z.xps_m2],['Арматура '+z.rebar,' кг',z.rebar_kg],['Геотекстиль',' м²',z.geotextile_m2],['Мембрана',' м²',z.membrane_m2],['Проволока вязальная',' кг',z.wire_kg],['Фиксаторы',' шт',z.fixators_pcs],['Лента краевая',' м',z.edge_tape_m]];
 rows.forEach(function(r,i){s+=L(xx,yy,xx+155,yy,{w:i?0.25:0.5})+T(xx+2,yy+4,r[0],{sz:2.8})+T(xx+110,yy+4,r[1],{sz:2.8})+T(xx+153,yy+4,String(r[2]),{a:'end',sz:2.8});yy+=5.6});
 s+=L(xx,yy,xx+155,yy,{w:0.5});
 return s}
var dH=K.dH;function footing(c){var z=c.kzh,s='',n=z.cols,Vf=z.found_m3/n,hf=0.9,a=z.fndA||Math.max(1.0,Math.ceil(Math.sqrt(Vf/hf)*10)/10)*1000,H=hf*1000,k=0.05,x0=45,y0=75;
 var p1=c.p1,a1=c.a1,P=function(x,y){return [x0+x*k,y0+y*k]};
 s+=T(x0,y0-30,'Фундамент под колонну Ф1 (план)',{sz:4.5})+T(x0,y0-25,'Масштаб 1:'+Math.round(1/k),{sz:3});
 var cx=x0+a*k/2,cy=y0+a*k/2;
 s+=R(x0,y0,a*k,a*k,{w:0.7})+R(cx-p1.x*k/2,cy-p1.y*k/2,p1.x*k,p1.y*k,{w:0.4,d:'3 1.5'});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){s+=C(cx+q[0]*a1[0]*k,cy+q[1]*a1[1]*k,p1.bolt*k/2,{w:0.4})});
 s+=axis(cx,y0-6,cx,y0+a*k+6)+axis(x0-6,cy,x0+a*k+6,cy);
 s+=dH(x0,x0+a*k,y0+a*k+10,String(a),y0+a*k)+dV(y0,y0+a*k,x0-10,String(a),x0);
 s+=lead(x0+3,y0+3,x0+a*k+14,y0-4,'Ф1, бетон В25 F150 W6','Армирование: нижняя сетка Ø12/200 в обе стороны',1);
 s+=lead(cx+a1[0]*k,cy+a1[1]*k,x0+a*k+14,cy+a1[1]*k+6,'Анкеры М'+p1.bolt+', 4 шт., L=800','заделка в бетон ≈545 мм (лист КМ-5)',1);
 /* разрез */
 var sx=200,sy=75,w=a*k,h=H*k;s+=T(sx,sy-30,'Разрез 2–2',{sz:4.5})+T(sx,sy-25,'Масштаб 1:'+Math.round(1/k),{sz:3});
 var top=sy,pl=p1.t*k,gr=30*k;
 s+=R(sx,top+pl+gr,w,h,{w:0.7})+hatch(sx,top+pl+gr,w,h,4);
 s+=R(sx+w/2-p1.x*k/2,top,p1.x*k,pl,{w:0.6})+R(sx+w/2-p1.x*k/2-3,top+pl,p1.x*k+6,gr,{w:0.3,d:'0.6 0.6'});
 s+=R(sx-100*k,top+pl+gr+h,w+200*k,100*k,{w:0.4});
 [-1,1].forEach(function(q){var x=sx+w/2+q*a1[0]*k;s+=R(x-p1.bolt*k/2,top-9.5,p1.bolt*k,800*k,{w:0.35})});
 s+=L(sx+50*k,top+pl+gr+h-50*k,sx+w-50*k,top+pl+gr+h-50*k,{w:0.5})+L(sx+50*k,top+pl+gr+h-62*k,sx+w-50*k,top+pl+gr+h-62*k,{w:0.5});
 s+=axis(sx+w/2,top-8,sx+w/2,top+pl+gr+h+16);
 s+=lvl(sx-6,top+pl+gr,'',-1)+T(sx-30,top+pl+gr-1.2,'−0,'+Math.round(200+p1.t+30),{sz:2.4});
 s+=dV(top+pl+gr,top+pl+gr+h,sx+w+22,String(Math.round(H)),sx+w+12)+dH(sx,sx+w,top+pl+gr+h+22,String(a),top+pl+gr+h+5);
 s+=lead(sx+w-3,top+pl+gr+h+50*k,sx+w+26,top+pl+gr+h+30,'Подготовка бетон В7,5 t100','на уплотнённом основании',1);
 s+=lead(sx+w/2+6,top+pl+gr+h-50*k,sx+w+26,top+pl+gr+h-18,'Нижняя арматурная сетка Ø12/200, защитный слой 50','',1);
 /* ведомость */
 var yy=190,xx=50;s+=T(xx,yy-4,'Ведомость фундаментов под колонны',{sz:3.6});
 var rows=[['Позиция','Наименование','Кол-во'],['Ф1','Фундамент '+a+'×'+a+'×'+H+', бетон В25',n+' шт.'],['','Бетон В25, всего',(a*a*H*n/1e9).toFixed(1)+' м³'],['','Подготовка бетон В7,5 t100',(((a+200)/1000)*((a+200)/1000)*0.1*n).toFixed(1)+' м³'],['','Арматура А500С: сетка Ø12/200 + каркасы и выпуски (укрупнённо)',(z.piles?'—':String(Math.round(90*(n*a*a*H/1e9))))+' кг (90 кг/м³, Ф2 — КЖ-6)']];
 rows.forEach(function(r,i){s+=L(xx,yy,xx+190,yy,{w:i?0.25:0.5})+T(xx+2,yy+4,r[0],{sz:2.8})+T(xx+22,yy+4,r[1],{sz:2.8})+T(xx+188,yy+4,r[2],{a:'end',sz:2.8});yy+=5.6});
 s+=L(xx,yy,xx+190,yy,{w:0.5});
 var wr=function(t,n){var w=t.split(' '),l='',o=[];w.forEach(function(q){if((l+' '+q).length>n){o.push(l);l=q}else l=l?l+' '+q:q});if(l)o.push(l);return o};
 wr('Сторона подошвы взята из расчёта калькулятора (вертикальная нагрузка + ветровой момент у базы); '+(c.truss?'опорная реакция фермы и момент в колонне от шарнирного опирания фермы не пересчитаны (в калькуляторе колонны и фундаменты взяты от рамной схемы) — проверяет конструктор.':'распор рамы от снега и веса не учтён — проверяет конструктор.')+' Подготовка В7,5 в ведомость КЖ-6 не входит. Фундаменты под стойки СТ1 торцевого фахверка (Ф2) и схема расположения фундаментов — на листе КЖ-3; уточняет конструктор по грунтам.',120).forEach(function(l,ii){s+=T(xx,yy+8+ii*3.8,l,{sz:2.6})});
 return s}
root.RSKKZh={slab:slab,footing:footing};
})(typeof window!=='undefined'?window:this);
