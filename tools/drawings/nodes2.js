/* КМ-16…17: база колонны в связевом блоке (разрез б–б, обетонка), сечения элементов и привязка к осям. ПРЕДВАРИТЕЛЬНО, типовые решения. */
(function(root){'use strict';
var K=root.RSKKM,T=K.T,L=K.L,R=K.R,C=K.C,PL=K.PL,hatch=K.hatch,lead=K.lead,dH=K.dH,dV=K.dV,axis=K.axis,lvl=K.lvl;
function poly(pts,fill,w){return '<polygon points="'+pts.map(function(p){return p[0].toFixed(2)+','+p[1].toFixed(2)}).join(' ')+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="'+(w||0.4)+'"/>'}
function zz(x1,x2,y){return PL([[x1-2,y],[x1+(x2-x1)*0.35,y],[x1+(x2-x1)*0.45,y-2],[x1+(x2-x1)*0.55,y+2],[x1+(x2-x1)*0.65,y],[x2+2,y]],{w:0.3})}
function lev(v){return (v<0?'−':'+')+'0,'+String(Math.abs(Math.round(v))).padStart(3,'0')}
function isecU(cx,cy,h,b,tw,tf,k){var p=[[-b/2,-h/2],[b/2,-h/2],[b/2,-h/2+tf],[tw/2,-h/2+tf],[tw/2,h/2-tf],[b/2,h/2-tf],[b/2,h/2],[-b/2,h/2],[-b/2,h/2-tf],[-tw/2,h/2-tf],[-tw/2,-h/2+tf],[-b/2,-h/2+tf]];return poly(p.map(function(q){return [cx+q[0]*k,cy+q[1]*k]}),'#fff',0.5)}
function bases2(c){var s='',col=c.col,P=c.p1,a1=c.a1,k=0.1,B=col.b,tw=col.tw,tf=col.tf,t=P.t,grout=30,X=125,Yp=112;
 s+=T(26,15,'База колонны в связевом блоке. Разрез б–б, обетонка',{sz:5})+T(26,20,'Вид вдоль стены (на полку колонны). Масштаб 1:10. Колонна '+col.name+', плита '+P.x+'×'+P.y+'×'+t,{sz:2.8});
 var fa=(c.fndA||1200)*k,fy=Yp+(t+grout)*k,fh=620*k,px=P.x*k,enc=(B+200)*k;
 /* фундамент */
 s+=R(X-fa/2,fy,fa,fh,{w:0.5})+hatch(X-fa/2,fy,fa,fh,5)+zz(X-fa/2,X+fa/2,fy+fh);
 /* подливка и плита */
 s+=R(X-px/2-3,Yp+t*k,px+6,grout*k,{w:0.3,d:'0.6 0.6'})+R(X-px/2,Yp,px,t*k,{w:0.6,fill:'#fff'});
 /* обетонка колонны: от верха фундамента до +300 над плитой */
 var eTop=Yp-300*k;s+=R(X-enc/2,eTop,enc,fy-eTop,{w:0.35,d:'1.6 0.8'});
 /* колонна */
 s+=R(X-B*k/2,42,B*k,Yp-42,{w:0.6,fill:'#fff'})+zz(X-B*k/2,X+B*k/2,42);
 /* фасонка ВС1 на полке */
 var gw=320*k,gh=280*k,gy=Yp-150*k-gh,gx=X+B*k/2-20*k;
 s+=poly([[gx,gy],[gx+gw,gy+gh*0.35],[gx+gw,gy+gh],[gx,gy+gh]],'#fff',0.6)+C(gx+gw*0.55,gy+gh*0.62,1.1,{w:0.3})+C(gx+gw*0.55,gy+gh*0.3,1.1,{w:0.3});
 /* раскос ВС1 */
 var ang=Math.atan2(c.eave*1000-1900,c.step*1000),wv=100*k,ex=gx+gw+26,ey=gy+gh*0.62-26*Math.tan(ang);
 s+=poly([[gx+gw*0.55,gy+gh*0.62+wv/2/Math.cos(ang)],[ex,ey+wv/2/Math.cos(ang)],[ex,ey-wv/2/Math.cos(ang)],[gx+gw*0.55,gy+gh*0.62-wv/2/Math.cos(ang)]],'#fff',0.4);
 /* анкеры */
 [-1,1].forEach(function(sg){var x=X+sg*a1[0]*k,r=P.bolt*k/2,w=P.wash*k;
  s+=R(x-r,Yp-10,2*r,10+(t+grout+545)*k,{w:0.35,fill:'#fff'})+R(x-w/2,Yp-2,w,2,{w:0.35})+R(x-r*1.5,Yp-2-P.bolt*0.8*k,r*3,P.bolt*0.8*k,{w:0.35})+R(x-r*1.5,Yp-2-P.bolt*1.6*k-0.2,r*3,P.bolt*0.8*k,{w:0.35})+R(x-r*2.2,Yp+(t+grout+545)*k-2,r*4.4,2,{w:0.35})});
 s+=axis(X,36,X,fy+fh+6);
 /* отметки и размеры */
 s+=lvl(X-px/2-46,Yp,'',-1)+T(X-px/2-48,Yp-1.2,lev(-200),{sz:2.4,a:'end'});
 s+=lvl(X-px/2-46,fy,'',-1)+T(X-px/2-48,fy-1.2,lev(-(200+t+grout)),{sz:2.4,a:'end'});
 s+=lvl(X-enc/2-46,eTop,'',-1)+T(X-enc/2-48,eTop-1.2,lev(100),{sz:2.4,a:'end'});
 var yd=fy+fh+10;
 s+=dH(X-px/2,X+px/2,yd,String(P.x),fy+fh,fy+fh)+dH(X-a1[0]*k,X+a1[0]*k,yd+8,String(2*a1[0]));
 s+=dV(Yp,Yp+t*k,X+px/2+6,String(t),X+px/2);
 /* выноски */
 s+=lead(X-B*k/2+1,66,X-B*k/2-16,56,'Колонна '+col.name,'ГОСТ 35087',-1);
 s+=lead(gx+gw*0.9,gy+gh*0.85,gx+gw+26,gy+gh+10,'Фасонка ВС1 t12, С345','приварить к полке колонны',1);
 s+=lead(ex-4,ey,ex+6,ey-26,'Раскос ВС1 □100×100×4','(узел — лист 14)',1);
 s+=lead(X-enc/2,eTop+(fy-eTop)*0.4,X-enc/2-14,eTop+(fy-eTop)*0.4-8,'Обетонка В30','сетка Ø8 А240 шаг 150 (КЖ)',-1);
 s+=lead(X+px/2-1,Yp+t*k/2,X+px/2+16,Yp+t*k/2+22,'Плита t'+t+', '+P.steel,'',1);
 s+=lead(X+a1[0]*k+2,Yp-14,X+px/2+18,Yp-5,'Анкер М'+P.bolt+', L=800','шайба '+P.wash+'×'+P.wash+' t20',1);
 s+=lead(X-px/2+2,Yp+t*k+1,X-px/2-14,Yp+t*k+28,'Подливка t'+grout,'',-1);
 s+=lead(X-fa/4,fy+fh-8,X-fa/2+2,fy+fh+28,'Фундамент Ф1 (КЖ)','',1);
 /* правая часть: план базы с фасонкой */
 var cx=300,cy=92,pk=0.1,pw=P.x*pk,ph=P.y*pk;
 s+=T(cx,36,'План базы в связевом блоке',{a:'middle',sz:3.4});
 s+=R(cx-pw/2,cy-ph/2,pw,ph,{w:0.5});
 s+=R(cx-B*pk/2,cy-col.h*pk/2,B*pk,tf*pk,{w:0.5})+R(cx-B*pk/2,cy+col.h*pk/2-tf*pk,B*pk,tf*pk,{w:0.5})+R(cx-tw*pk/2,cy-col.h*pk/2+tf*pk,tw*pk,(col.h-2*tf)*pk,{w:0.5});
 s+=R(cx+B*pk/2,cy-col.h*pk/2-1,320*pk,12*pk,{w:0.5,fill:'#fff'});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){var x=cx+q[0]*a1[0]*pk,y=cy+q[1]*a1[1]*pk;s+=C(x,y,P.hole*pk/2,{w:0.3})+C(x,y,P.bolt*pk/2,{w:0.3})});
 s+=lead(cx+B*pk/2+16,cy-col.h*pk/2+0.6,cx+pw/2+10,cy-ph/2-8,'Фасонка t12','',1);
 s+=axis(cx,cy-ph/2-5,cx,cy+ph/2+5)+axis(cx-pw/2-5,cy,cx+pw/2+5,cy);
 s+=T(cx,cy+ph/2+10,'Плита и анкеры как у рядовой базы (лист 5)',{a:'middle',sz:2.4});
 var tb=[['Поз.','Наименование','Кол.'],['1','Колонна '+col.name+' ГОСТ 35087-2024','1'],['2','Плита базы t'+t+', '+P.steel+', '+P.x+'×'+P.y,'1'],['3','Анкерный болт М'+P.bolt+', L=800, ГОСТ 24379.1-2012','4'],['4','Фасонка ВС1 t12, С345, 320×280','1'],['5','Обетонка В30, по КЖ','—']];
 var y=172;tb.forEach(function(r,i){s+=L(230,y,395,y,{w:i==0?0.5:0.2})+T(232,y+3.9,r[0],{sz:2.5})+T(244,y+3.9,r[1],{sz:2.5})+T(385,y+3.9,r[2],{sz:2.5,a:'middle'});y+=5.4});s+=L(230,y,395,y,{w:0.5})+L(230,172,230,y,{w:0.5})+L(395,172,395,y,{w:0.5});
 s+=T(26,226,'Примечания: 1. Обетонку на высоту 300 мм над плитой выполнять после монтажа и выверки колонны. 2. Схема крепления раскоса ВС1 — лист 14.',{sz:2.5})+T(26,231,'3. Высоту и армирование обетонки, класс бетона уточняет КЖ. 4. Узел типовой: размеры уточняет конструктор.',{sz:2.5});
 return s}
function sections(c){var s='',col=c.col,raf=c.raf,post=c.post,k=0.2,wt=c.wallT||120;
 s+=T(26,15,'Сечения элементов и привязка колонны к осям',{sz:5})+T(26,20,'Масштаб 1:10',{sz:2.8});
 var items=[[col,'Колонна','К1'],[raf,'Ригель','Р1'],[post,'Стойка фахверка','СТ1']],x=52,y0=70,maxH=0;
 items.forEach(function(it){var p=it[0];maxH=Math.max(maxH,p.h)});
 items.forEach(function(it,i){var p=it[0],cx=50+i*72,cy=75;
  s+=T(cx,36,it[1]+' '+it[2],{a:'middle',sz:3.2})+T(cx,40,p.name+' ГОСТ 35087',{a:'middle',sz:2.6})+isecU(cx,cy,p.h,p.b,p.tw,p.tf,0.1);
  var kk=0.1;
  s+=dV(cy-p.h*kk/2,cy+p.h*kk/2,cx-p.b*kk/2-8,String(p.h),cx-p.b*kk/2,cx-p.b*kk/2)+dH(cx-p.b*kk/2,cx+p.b*kk/2,cy+p.h*kk/2+8,String(p.b),cy+p.h*kk/2,cy+p.h*kk/2)+T(cx,cy+p.h*kk/2+14,'tw='+p.tw+', tf='+p.tf+'; '+p.m+' кг/м',{a:'middle',sz:2.3})});
 /* ВС1 */
 var bx=266,by=75,q=0.1;s+=T(bx,36,'Раскос ВС1',{a:'middle',sz:3.2})+T(bx,40,'труба □100×100×4',{a:'middle',sz:2.6})+R(bx-50*q,by-50*q,100*q,100*q,{w:0.5,fill:'#fff'})+R(bx-46*q,by-46*q,92*q,92*q,{w:0.3})+dH(bx-50*q,bx+50*q,by+50*q+8,'100',by+50*q,by+50*q)+T(bx,by+50*q+14,'t=4; 11,7 кг/м',{a:'middle',sz:2.3});
 /* привязка колонны к оси A */
 var cx=110,cy=205,pk=0.1,h=col.h,ax=cy;
 s+=T(26,128,'Привязка колонны и стены к оси «А» (план, продольная стена)',{sz:3.4});
 var pan=wt,rail=260,half=h/2;
 /* ось A — горизонтальная; наружная сторона — вверх */
 s+=axis(cx-60,ax,cx+190,ax);
 s+=R(cx-B(col)*pk/2,ax-half*pk,B(col)*pk,col.tf*pk,{w:0.5})+R(cx-B(col)*pk/2,ax+half*pk-col.tf*pk,B(col)*pk,col.tf*pk,{w:0.5})+R(cx-col.tw*pk/2,ax-half*pk+col.tf*pk,col.tw*pk,(h-2*col.tf)*pk,{w:0.5});
 var yR=ax-half*pk-12*pk;/* ригель стены С200: стенка горизонтально, перпендикулярно стене */
 s+=R(cx-40*pk,ax-half*pk-200*pk,80*pk,200*pk,{w:0.5,fill:'#fff'})+R(cx-20*pk,ax-half*pk-200*pk+0,40*pk,0.0001,{w:0.1});
 s+=R(cx-B(col)*pk/2-0,ax-half*pk-8*pk,B(col)*pk,8*pk,{w:0.4,fill:'#fff'});
 s+=R(cx-150,ax-(half+rail+pan)*pk,300,pan*pk,{w:0.6,fill:'#fff'}).replace('x="'+(cx-150).toFixed(2)+'"','x="'+(cx-50).toFixed(2)+'"').replace('width="300.00"','width="200.00"')+hatch(cx-50,ax-(half+rail+pan)*pk,200,pan*pk,3);
 var xd=cx+B(col)*pk/2+14;
 s+=dV(ax-half*pk,ax,xd,String(Math.round(half)),cx+B(col)*pk/2,xd-3)+dV(ax-(half+rail)*pk,ax-half*pk,xd+8,String(rail),cx+70,xd+5)+dV(ax-(half+rail+pan)*pk,ax-(half+rail)*pk,xd+16,String(pan),cx+150,xd+13)+dV(ax-(half+rail+pan)*pk,ax,xd+26,String(Math.round(half+rail+pan)),cx+150,xd+23);
 s+=lead(cx-B(col)*pk/2,ax,cx-B(col)*pk/2-16,ax+14,'Колонна '+col.name,'ось «А» — по оси колонны',-1);
 s+=lead(cx-40*pk,ax-half*pk-100*pk,cx-30,ax-half*pk-100*pk-8,'Ригель стены С200 (t3)','+ кронштейн t8',-1);
 s+=lead(cx+100,ax-(half+rail+pan/2)*pk,cx+118,ax-(half+rail+pan)*pk-12,'Панель стеновая t'+pan,'наружная грань — '+Math.round(half+rail+pan)+' от оси',1);
 s+=T(26,258,'Привязка центральная: ось «А» совпадает с осью колонны. Размеры стены — по решению инженера (КМ, АР). Узлы типовые, уточняет конструктор.',{sz:2.5});
 return s}
function B(c){return c.b}
root.RSKN2={bases2:bases2,sections:sections}})(typeof window!=='undefined'?window:this);
