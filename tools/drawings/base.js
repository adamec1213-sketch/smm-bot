/* Лист «Базы колонн» в оформлении, принятом в проектах: чёрные тонкие линии, белый фон, ГОСТ 21.101 */
(function(root){'use strict';
var K='#000',f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'" stroke="#fff" stroke-width="'+f(Math.max(0.5,(o.sz||3)*0.28))+'" paint-order="stroke" stroke-linejoin="round"'+(o.rot?' transform="rotate('+o.rot+' '+f(x)+' '+f(y)+')"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,o){o=o||{};return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="'+K+'" stroke-width="'+(o.w||0.25)+'"'+(o.d?' stroke-dasharray="'+o.d+'"':'')+'/>'}
function R(x,y,w,h,o){o=o||{};return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(o.fill||'none')+'" stroke="'+K+'" stroke-width="'+(o.w||0.25)+'"'+(o.d?' stroke-dasharray="'+o.d+'"':'')+'/>'}
function C(x,y,r,o){o=o||{};return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(o.fill||'none')+'" stroke="'+K+'" stroke-width="'+(o.w||0.25)+'"/>'}
function PL(pts,o){o=o||{};return '<polyline points="'+pts.map(function(p){return f(p[0])+','+f(p[1])}).join(' ')+'" fill="none" stroke="'+K+'" stroke-width="'+(o.w||0.25)+'"/>'}
var AX='9 1.5 1.5 1.5';
function axis(a,b,c,d){return L(a,b,c,d,{w:0.18,d:AX})}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,{w:0.45})}
function dH(x1,x2,y,lab,e1,e2){var s=L(x1-0.1,y,x2+0.1,y,{w:0.18})+tk(x1,y)+tk(x2,y);if(e1!=null)s+=L(x1,e1,x1,y-(y>e1?-1:1)*1.5,{w:0.15})+L(x2,e2==null?e1:e2,x2,y-(y>(e2==null?e1:e2)?-1:1)*1.5,{w:0.15});return s+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.5})}
function dV(y1,y2,x,lab,e1,e2){var s=L(x,y1-0.1,x,y2+0.1,{w:0.18})+tk(x,y1)+tk(x,y2);if(e1!=null)s+=L(e1,y1,x-(x>e1?-1:1)*1.5,y1,{w:0.15})+L(e2==null?e1:e2,y2,x-(x>(e2==null?e1:e2)?-1:1)*1.5,y2,{w:0.15});return s+T(x-0.8,(y1+y2)/2,lab,{a:'middle',sz:2.5,rot:-90})}
/* выноска: точка на детали, полка, надпись над полкой (+ вторая строка под) */
function lead(px,py,ex,ey,up,dn,dir){dir=dir||1;var w=Math.max((up||'').length,(dn||'').length)*1.35+2;return L(px,py,ex,ey,{w:0.18})+C(px,py,0.45,{fill:K,w:0.1})+L(ex,ey,ex+dir*w,ey,{w:0.18})+T(dir>0?ex+0.8:ex-0.8,ey-0.8,up,{sz:2.4,a:dir>0?'start':'end'})+(dn?T(dir>0?ex+0.8:ex-0.8,ey+2.6,dn,{sz:2.4,a:dir>0?'start':'end'}):'')}
function xs(x1,y1,x2,y2){var n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/1.4)),s='';for(var i=0;i<=n;i++){var x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n;s+=L(x-0.5,y-0.5,x+0.5,y+0.5,{w:0.18})+L(x-0.5,y+0.5,x+0.5,y-0.5,{w:0.18})}return s}
function xrect(x,y,w,h){return xs(x,y,x+w,y)+xs(x+w,y,x+w,y+h)+xs(x+w,y+h,x,y+h)+xs(x,y+h,x,y)}
function axC(x,y,t){return C(x,y,4,{w:0.3})}
function hatch(x,y,w,h,step){var s='<clipPath id="c'+Math.round(x*10+y)+'"><rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'"/></clipPath><g clip-path="url(#c'+Math.round(x*10+y)+')">';for(var d=-h;d<w;d+=step)s+=L(x+d,y+h,x+d+h,y,{w:0.12});return s+'</g>'}
function lvl(x,y,lab,dir){dir=dir||1;return L(x,y,x+dir*14,y,{w:0.2})+PL([[x+dir*3,y],[x+dir*1,y-1.8]].concat([]),{w:0.2})+L(x+dir*3,y,x,y-0,{w:0})+T(x+dir*0.5,y-0.8,lab,{sz:2.4,a:dir>0?'start':'end'})}
function stamp(ctx,no,title){var x0=230,y0=237,s='',w=0.35,W=0.9;s+=R(20,5,395,287,{w:0.7});
/* слева ГОСТ: Согласовано / Взам. инв. № / Подп. и дата / Инв. № подл. */
[[292,262,'Инв. № подл.'],[262,222,'Подп. и дата'],[222,192,'Взам. инв. №'],[192,152,'Согласовано']].forEach(function(r){s+=R(5,r[1],15,r[0]-r[1],{w:0.4})+L(12.5,r[0],12.5,r[1],{w:0.25})+T(9.8,(r[0]+r[1])/2+1.2,r[2],{sz:2.5,a:'middle',rot:-90})});
s+=R(x0,y0,185,55,{w:W});
for(var i=1;i<=10;i++)s+=L(x0,y0+i*5,x0+65,y0+i*5,{w:w});
[7,17,27,42,52].forEach(function(a){s+=L(x0+a,y0,x0+a,a===7?y0+35:y0+55,{w:w})});
s+=L(x0+65,y0,x0+65,y0+55,{w:W});
['Изм.','Кол.уч','Лист','№ док.','Подп.','Дата'].forEach(function(t,k){var xs=[0,7,17,27,42,52,65];s+=T(x0+(xs[k]+xs[k+1])/2,y0+33.5,t,{a:'middle',sz:1.7})});
s+=L(x0,y0+35,x0+65,y0+35,{w:W});
[['Разраб.',ctx.dev||'',40],['Проверил','',45],['Н.контр.','',50]].forEach(function(r){s+=T(x0+1,y0+r[2]-1.2,r[0],{sz:2});s+=T(x0+19.5,y0+r[2]-1.2,r[1],{sz:2})});
s+=T(x0+54,y0+39,ctx.date||'',{sz:1.8});
s+=L(x0+65,y0+15,x0+185,y0+15,{w:w})+L(x0+65,y0+35,x0+185,y0+35,{w:w})+L(x0+138,y0+15,x0+138,y0+55,{w:w})+L(x0+138,y0+25,x0+185,y0+25,{w:w})+L(x0+138,y0+40,x0+185,y0+40,{w:w});
s+=L(x0+155,y0+15,x0+155,y0+25,{w:w})+L(x0+170,y0+15,x0+170,y0+25,{w:w});
s+=T(x0+125,y0+9,ctx.doc,{a:'middle',sz:5.5});
s+=T(x0+65+36,y0+22,ctx.obj1||'',{a:'middle',sz:2.6})+T(x0+65+36,y0+26,ctx.obj2||'',{a:'middle',sz:2.6})+T(x0+65+36,y0+30,ctx.obj3||'',{a:'middle',sz:2.6});
s+=T(x0+65+36,y0+46,title,{a:'middle',sz:3.4});
s+=T(x0+146.5,y0+19,'Стадия',{a:'middle',sz:1.8})+T(x0+162.5,y0+19,'Лист',{a:'middle',sz:1.8})+T(x0+177.5,y0+19,'Листов',{a:'middle',sz:1.8})+T(x0+146.5,y0+23.5,ctx.stage||'Р',{a:'middle',sz:3})+T(x0+162.5,y0+23.5,String(no),{a:'middle',sz:3})+T(x0+177.5,y0+23.5,String(ctx.total||''),{a:'middle',sz:3});
s+=T(x0+161.5,y0+32.6,'РСК Групп',{a:'middle',sz:4})+T(x0+161.5,y0+47,'rsk-47@bk.ru',{a:'middle',sz:2.4})+T(x0+161.5,y0+52,'+7 991 281-80-00',{a:'middle',sz:2.4});
s+=T(x0+161.5,y0+39,'ПРЕДВАРИТЕЛЬНО. Требует проверки конструктором',{a:'middle',sz:1.6});
return s}
/* ============ лист: базы колонн ============ */
function sheetBases(ctx){ctxFnd=ctx.fndA||1200;
var k=ctx.kb||0.1,s='',col=ctx.col,H=col.h,B=col.b,tw=col.tw,tf=col.tf;
function column(cx,cy,cc){cc=cc||col;var H=cc.h,B=cc.b,tw=cc.tw,tf=cc.tf;/* плана колонны: две полки горизонтально, стенка вертикально */
 return R(cx-B*k/2,cy-H*k/2,B*k,tf*k,{w:0.5})+R(cx-B*k/2,cy+H*k/2-tf*k,B*k,tf*k,{w:0.5})+R(cx-tw*k/2,cy-H*k/2+tf*k,tw*k,(H-2*tf)*k,{w:0.5})}
/* план базы */
function plan(cx,cy,P,anch,title,sub){
 var px=P.x*k,py=P.y*k,out='';
 out+=T(cx,34,title,{a:'middle',sz:3.6})+T(cx,38,sub,{a:'middle',sz:3});
 out+=R(cx-px/2,cy-py/2,px,py,{w:0.5});
 var cc=(P.post?ctx.post:col);out+=column(cx,cy,cc)+xrect(cx-cc.b*k/2-0.6,cy-cc.h*k/2-0.6,cc.b*k+1.2,cc.h*k+1.2).replace(/stroke-width="0.18"/g,'stroke-width="0.14"');
 anch.forEach(function(a){var x=cx+a[0]*k,y=cy+a[1]*k,w=P.wash*k;out+=R(x-w/2,y-w/2,w,w,{w:0.35})+C(x,y,P.hole*k/2,{w:0.3})+C(x,y,P.bolt*k/2,{w:0.3})+L(x-3,y,x+3,y,{w:0.12})+L(x,y-3,x,y+3,{w:0.12})+xrect(x-w/2-0.5,y-w/2-0.5,w+1,w+1)});
 out+=axis(cx,cy-py/2-6,cx,cy+py/2+6)+axis(cx-px/2-6,cy,cx+px/2+6,cy);
 /* размеры */
 var ax=Math.abs(anch[0][0]),ay=Math.abs(anch[0][1]);
 out+=dH(cx-ax*k,cx,cy+py/2+8,String(ax),cy+ay*k,cy+ay*k)+dH(cx,cx+ax*k,cy+py/2+8,String(ax),cy+ay*k,cy+ay*k)+dH(cx-px/2,cx,cy+py/2+15,String(P.x/2),cy+py/2,cy+py/2)+dH(cx,cx+px/2,cy+py/2+15,String(P.x/2),cy+py/2,cy+py/2);
 out+=dV(cy-ay*k,cy+ay*k,cx+px/2+9,String(2*ay),cx+ax*k+P.wash*k/2,cx+ax*k+P.wash*k/2)+dV(cy-py/2,cy+py/2,cx+px/2+16,String(P.y),cx+px/2,cx+px/2);
 out+=lead(cx+ax*k,cy-ay*k,cx+px/2+16,cy-py/2+4,'Отв. в плите '+P.hole+' мм','Отв. в шайбе '+(P.bolt+2)+' мм',1);
 out+=lead(cx+px/2-0.3,cy,cx+px/2+24,cy+8,'t'+P.t,P.steel,1);
 return out}
var P1=ctx.p1,ax1=ctx.a1,P2=ctx.p2;
s+=plan(70,86,P1,[[-ax1[0],-ax1[1]],[ax1[0],-ax1[1]],[-ax1[0],ax1[1]],[ax1[0],ax1[1]]],'База колонны '+ctx.colMark,'(рядовая)');
/* сечение а-а: вид сбоку по оси стенки */
function r0(P){return P.bolt*k/2}var ctxFnd;function section(cx,top,P,aN,title){var o='',x0=cx,pw=P.y*k,z0=top;
 o+=T(cx,top-24,title,{a:'middle',sz:3.4});
 var zPlate=top+ (0), tP=P.t*k, grout=30*k, fnd=top+tP+grout;
 /* колонна выше плиты (обрыв) */
 o+=R(cx-H*k/2,top-18,H*k,18,{w:0.5}).replace('fill="none"','fill="none"');
 o+=L(cx-H*k/2+tf*k,top-18,cx-H*k/2+tf*k,top,{w:0.2})+L(cx+H*k/2-tf*k,top-18,cx+H*k/2-tf*k,top,{w:0.2});
 o+=PL([[cx-H*k/2-2,top-18],[cx-H*k/2+2,top-20],[cx-H*k/2+6,top-16],[cx+H*k/2-6,top-20],[cx+H*k/2+2,top-17],[cx+H*k/2+3,top-18]],{w:0.3});
 /* плита */
 o+=R(cx-pw/2,top,pw,tP,{w:0.6}); 
 /* подливка */
 o+=R(cx-pw/2-3,top+tP,pw+6,grout,{w:0.3,d:'0.6 0.6'});
 /* бетон */
 var fh=900*k,fa=(ctxFnd||1200)*k; o+=R(cx-fa/2,fnd,fa,fh,{w:0.5})+hatch(cx-fa/2,fnd,fa,fh,5);
 aN.forEach(function(ay){var x=cx+ay*k,r=P.bolt*k/2;
  o+=R(x-r,top-9.5,2*r,800*k,{w:0.35}); /* шпилька */
  o+=R(x-P.wash*k/2,top-2,P.wash*k,2,{w:0.35}); /* шайба */
  o+=R(x-r*1.5,top-2-P.bolt*0.8*k,r*3,P.bolt*0.8*k,{w:0.35}); /* гайка */
  o+=R(x-r*1.5,top-2-P.bolt*0.8*k-P.bolt*0.8*k-0.2,r*3,P.bolt*0.8*k,{w:0.35});/* контргайка */
  o+=R(x-r*2.2,top-9.5+800*k-2,r*4.4,2,{w:0.35})+R(x-r*1.5,top-9.5+800*k-2-P.bolt*0.8*k,r*3,P.bolt*0.8*k,{w:0.35});/* анкерная шайба и гайка */
 });
 o+=axis(cx,top-24,cx,fnd+fh+6);o+=R(cx-fa/2-100*k,fnd+fh,fa+200*k,100*k,{w:0.3});
 o+=lvl(cx-pw/2-26,top+0.5,'',-1)+T(cx-pw/2-44,top-1.2,'−0,200',{sz:2.4});
 o+=lead(cx+aN[1]*k+r0(P),top-8.5,cx+pw/2+16,top-30,'Анкер М'+P.bolt+', L=800','заделка в бетон ≈545 мм (КЖ-2)',1);
 o+=lead(cx+pw/2-6,top+tP/2,cx+pw/2+16,top+tP/2+14,'t'+P.t+' '+P.steel,'',1);
 o+=lead(cx-pw/2+2,top+tP+grout/2,cx-pw/2-14,top+tP+28,'Подливка t30 (бетон В30','на мелком заполнителе)',-1);
 o+=lead(cx-fa/4,fnd+fh*0.6,cx-fa/2-12,fnd+fh+4,'Ж.б. фундамент Ф1 (КЖ, лист 2)','',-1);
 o+=dV(top,top+tP,cx-pw/2-20,String(P.t),cx-pw/2);
 return o}
s+=section(215,82,P1,[-ax1[1],ax1[1]],'а–а');
/* сечение рядом: вторая база К2 (малая) */
s+=plan(320,86,P2,[[-ctx.a2[0],-ctx.a2[1]],[ctx.a2[0],-ctx.a2[1]],[-ctx.a2[0],ctx.a2[1]],[ctx.a2[0],ctx.a2[1]]],'База торцевой стойки '+ctx.postMark,'(профиль '+ctx.post.name+')');
/* круглые оси и пояснения */
s+=axC(70,172,'')+L(70,128,70,168,{w:0.18})+T(78,172,'Цифровые оси',{sz:2.4})+axC(112,86,'')+L(104,86,108,86,{w:0.18});
s+=T(40,218,'Масштаб 1:'+Math.round(1/k),{sz:3})+T(40,225,'Примечания:',{sz:3})+T(40,230,'1. Анкерные болты — ГОСТ 24379.1-2012; глубину анкеровки, класс бетона и отметки принять по КЖ.',{sz:2.5})+T(40,234,'2. Сварка — ручная дуговая по ГОСТ 5264-80, электроды Э50А; катеты швов — по расчёту.',{sz:2.5})+T(40,238,'3. Узлы типовые: размеры плит и болтов уточняет конструктор по результатам расчёта каркаса.',{sz:2.5});
return s}
/* ключевая схема рамы: положение узла (КМ-5…7: 3 — база, 1 — карниз, 2 — конёк) */
function keyScheme(x,y,act){var w=64,h=22,r=7,s='';
 s+=L(x,y+r,x,y+h+r,{w:0.8})+L(x+w,y+r,x+w,y+h+r,{w:0.8})+L(x,y+r,x+w/2,y,{w:0.8})+L(x+w/2,y,x+w,y+r,{w:0.8})+L(x-9,y+h+r,x+w+5,y+h+r,{w:0.25})+T(x-9,y+h+r+7,'Схема рамы (без масштаба): положение узлов',{sz:2.4});
 [[x,y+r,1,-8,0],[x+w/2,y,2,0,-8],[x,y+h+r,3,-8,-2]].forEach(function(n){var on=n[2]===act,cx=n[0]+n[3],cy=n[1]+n[4];s+=C(n[0],n[1],on?2.2:1.2,{w:on?0.9:0.3,fill:on?'#888':'#fff'})+L(n[0],n[1],cx+(n[3]<0?3:0),cy+(n[4]<0?3:0),{w:0.2})+C(cx,cy,3,{w:on?0.9:0.25,fill:'#fff'})+T(cx,cy+1.1,String(n[2]),{a:'middle',sz:3})});
 return s}
function frame(ctx,no,title,body){var KS={5:3,6:1,7:2};if(KS[no]&&!(ctx.truss&&no>=5)&&/^РСК-КМ-\d/.test(ctx.doc||''))body=body+(no===6?keyScheme(330,40,KS[no]):keyScheme(no===5?300:260,170,KS[no]));body=body+T(300,13,'ПРЕДВАРИТЕЛЬНО. Не для производства работ',{sz:4.2})+T(300,18,'Требует проверки конструктором',{sz:3});return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" width="420mm" height="297mm" font-family="\'GOST type A\',\'ISOCPEUR\',\'Osifont\',\'Arial Narrow\',Arial,sans-serif" font-style="italic"><rect width="420" height="297" fill="#fff"/>'+body+stamp(ctx,no,title)+'</svg>'}
root.RSKKM={sheetBases:sheetBases,frame:frame,stamp:stamp,T:T,L:L,R:R,C:C,PL:PL,dH:dH,dV:dV,hatch:hatch,lead:lead,axis:axis,lvl:lvl,keyScheme:keyScheme}})(typeof window!=='undefined'?window:this);
