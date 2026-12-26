(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'">'+esc(s)+'</text>'}
function L(a,b,c,d,w,dash){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
function R(x,y,w,h,w2,fill){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="'+(w2||0.5)+'"/>'}
function C(x,y,r,fill){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="0.3"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dh(x1,x2,y,lab){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.4})}
function dv(y1,y2,x,lab){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+'<text x="'+f(x-0.8)+'" y="'+f((y1+y2)/2)+'" font-size="2.4" text-anchor="middle" transform="rotate(-90 '+f(x-0.8)+' '+f((y1+y2)/2)+')">'+esc(lab)+'</text>'}
var uid=0;
function wool(x,y,w,h){uid++;var id='pw'+uid,o='<clipPath id="'+id+'"><rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'"/></clipPath><g clip-path="url(#'+id+')">';for(var d=-h;d<w;d+=1.8)o+=L(x+d,y+h,x+d+h,y,0.1);return o+'</g>'}
function conc(x,y,w,h){uid++;var id='pc'+uid,o='<clipPath id="'+id+'"><rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'"/></clipPath><g clip-path="url(#'+id+')">';for(var d=-h;d<w;d+=3)o+=L(x+d,y+h,x+d+h,y,0.12);return o+'</g>'}
/* выноска: точка на детали (px,py), полка в (ex,ey) */
function ld(px,py,ex,ey,up,dn,dir){dir=dir||1;var w=Math.max((up||'').length,(dn||'').length)*1.25+2;return L(px,py,ex,ey,0.18)+C(px,py,0.45,'#000')+L(ex,ey,ex+dir*w,ey,0.18)+T(dir>0?ex+0.8:ex-0.8,ey-0.8,up,{sz:2.4,a:dir>0?'start':'end'})+(dn?T(dir>0?ex+0.8:ex-0.8,ey+2.6,dn,{sz:2.4,a:dir>0?'start':'end'}):'')}
function num(x,y,n){return C(x,y,4)+T(x,y+1.1,String(n),{a:'middle',sz:3.2})}
function head(x,y,n,t,sc){return C(x,y,4)+T(x,y+1.1,String(n),{a:'middle',sz:3.2})+T(x+7,y+1.1,t,{sz:3.4})+T(x+7,y+5.2,'Масштаб '+sc,{sz:2.6})}

/* Z-прогон на кронштейне поверх ригеля, в профиль, k = мм→мм листа; координаты: полка ригеля сверху в y=0, x вдоль ската */
function purlin(c,k,cx,withPanel,panelRight,ext){var s='',tf=c.raf.tf,zh=300,zb=80,tz=3,bw=c.raf.b;
 var half=bw*k/2;
 /* верхняя полка ригеля (вид в профиль: линия + толщина) */
 if(ext&&c.truss){s+=R(cx-50,0,100,160*k,0.6)+L(cx-50,6*k,cx+50,6*k,0.25)+L(cx-50,154*k,cx+50,154*k,0.25)}else if(ext){s+=R(cx-50,0,100,tf*k,0.6)+R(cx-c.raf.tw*k/2,tf*k,c.raf.tw*k,26,0.6)+'<polyline points="'+f(cx-50)+',0 '+f(cx-52)+','+f(tf*k/2)+' '+f(cx-48)+','+f(tf*k)+'" fill="none" stroke="#000" stroke-width="0.3"/>'}else s+=R(cx-bw*k/2*1.0-6,0,bw*k+12,tf*k,0.6);
 /* кронштейн: пластина t6, приварена к полке, h=180 */
 var cl=cx-tz*k-6*k;s+=R(cx-3*k-6*k*0,-180*k,6*k,180*k,0.5);
 /* Z-прогон: стенка слева от кронштейна, полки разнонаправленные */
 var zx=cx-3*k-tz*k;s+=R(zx,-(20+zh)*k,tz*k,zh*k,0.6);
 s+=R(zx-zb*k,-(20+zh)*k,zb*k+tz*k,tz*k,0.6)+R(zx,-20*k-tz*k,zb*k+tz*k,tz*k,0.6);
 /* болт М12 через стенку и кронштейн */
 var by=-120*k;s+=L(zx-3,by,cx+3*k+4,by,0.5)+R(zx-4,by-1.6,1.2,3.2,0.4)+R(cx+3*k,by-1.6,2,3.2,0.4);
 /* шов кронштейна */
 s+=L(cx-3*k,-1,cx-3*k,0.5,0.3)+L(cx+3*k,-1,cx+3*k,0.5,0.3);
 if(withPanel){var py=-(20+zh)*k-tz*0,ph=c.roofT||150;var pr=(panelRight!=null)?panelRight:zx+tz*k+60,pl=zx-zb*k-30,pw=pr-pl;s+=R(pl,py-ph*k,pw,ph*k,0.3);s+=wool(pl,py-ph*k,pw,ph*k)+L(pl,py-ph*k,pr,py-ph*k,0.8)+L(pl,py,pr,py,0.8);
  [zx-zb*k/2,zx+tz*k+zb*k/2].forEach(function(x){});
  s+=L(zx-zb*k*0.4,py-ph*k-1.5,zx-zb*k*0.4,py+tz*k,0.45)+L(zx-zb*k*0.4-1.5,py-ph*k-1.5,zx-zb*k*0.4+1.5,py-ph*k-1.5,0.5)}
 return {svg:s,zx:zx,zy:-(20+zh)*k,zt:-(20+zh)*k-tz*k,cx:cx}}

function nodes(c){var s='',t=c.wallT||120,al=(c.slope||8);
 s+=T(26,15,'Узлы ограждающих конструкций (сэндвич-панели) и прогонов',{sz:5})+T(26,20,'Узлы типовые; раскладку и фасонные изделия уточнять у производителя панелей. Размеры — мм.',{sz:2.8});
 /* ---- узел 1: стена у колонны, горизонтальный разрез, масштаб 1:5 ---- */
 (function(){var k=0.1,X0=62,Y0=48;s+=head(30,36,4,'Ригель стены у колонны (вертикальный разрез ⟂ стене)','1:10');
  var tf=c.col.tf,pt=t*k,yw=Y0+30,xo=X0+pt,xc=xo+260*k;/* xo — внутренняя грань панели, xc — наружная грань полки колонны */
  s+=R(X0,Y0,pt,60,0.3)+wool(X0,Y0,pt,60)+L(X0,Y0,X0,Y0+60,0.8)+L(xo,Y0,xo,Y0+60,0.8);
  /* ригель стены С200: стенка горизонтальна (200), полки вертикальны (70), открыт вверх */
  s+=R(xo,yw,200*k,0.3,0.6)+R(xo,yw-7,0.3,7,0.6)+R(xo+200*k-0.3,yw-7,0.3,7,0.6)+R(xo+0.3,yw-7,3,0.3,0.4)+R(xo+200*k-3.3,yw-7,3,0.3,0.4);
  /* колонна: полка (в разрезе — вертикальная полоса) */
  s+=R(xc,Y0,tf*k,60,0.7)+L(xc+tf*k,Y0,xc+tf*k,Y0+60,0.3);
  /* кронштейн: пластина t8 горизонтально под стенкой ригеля, приварена торцом к полке колонны */
  s+=R(xo+110*k,yw+0.3,xc-(xo+110*k),0.8,0.6)+L(xc-0.2,yw+1.1,xc-1.8,yw+2.6,0.4)+L(xc-1.8,yw+2.6,xc-0.2,yw+2.6,0.4);
  /* 2 болта М12 вертикально через стенку и пластину (виден один) и саморезы панели в наружную полку */
  var bx=xo+160*k;s+=L(bx,yw-2.4,bx,yw+3.4,0.5)+R(bx-1.2,yw-3.3,2.4,0.9,0.4)+R(bx-1.2,yw+1.2,2.4,0.9,0.4);
  [yw-2,yw-5].forEach(function(y){s+=L(X0-1.5,y,xo+0.3,y,0.45)+L(X0-1.5,y-1.2,X0-1.5,y+1.2,0.5)});
  s+=dh(xo,xc,Y0+68,'260',Y0+60)+dh(xo,xo+200*k,Y0+78,'200',Y0+70);
  s+=ld(X0+pt/2,Y0+8,xc+26,Y0+4,'Стеновая панель t='+t,'ТСП, утеплитель — минвата',1);
  s+=ld(X0-1.2,yw-2,xc+26,Y0+22,'Саморез 5,5×'+(t+30),'через панель в наружную полку ригеля',1);
  s+=ld(xo+100*k,yw-7,xc+26,Y0+36,'Ригель стены С200','С390; стенка горизонтальна, полки вертикальны',1);
  s+=ld(xo+130*k,yw+0.7,xc+26,Y0+46,'Кронштейн: пластина t8, приварена торцом к полке колонны','2 болта М12 вертикально через стенку ригеля',1);
  s+=ld(xc+tf*k/2,Y0+52,xc+26,Y0+58,'Полка колонны '+c.col.name,'(вид на наружную полку, колонна — КМ-3)',1);
  s+=T(X0-8,Y0+86,'Вынос стены от колонны 260 = ригель 200 + зазор 60 (кронштейн и болт в зазоре).',{sz:2.4});
 })();
 /* ---- узел 2: кровельная панель на прогоне, масштаб 1:5, повёрнут на уклон ---- */
 (function(){var k=0.1,X=300,Y=112;s+=head(215,36,5,'Кровельная панель на прогоне','1:10');
  var g='<g transform="translate('+f(X)+' '+f(Y)+') rotate('+(-al)+')">';var p=purlin(c,k,0,true,null,true);g+=p.svg+'</g>';s+=g;
  s+=L(X-60,Y,X+60,Y,0.18,'9 1.5 1.5 1.5');
  var ang=al*Math.PI/180;
  s+=ld(X+8,Y-40,X+30,Y-58,'Кровельная панель t='+(c.roofT||150),'ТСП, минвата',1);
  var cz=Math.cos(al*Math.PI/180),sz=Math.sin(al*Math.PI/180),zlx=-3*k-3*k+0.15,zly=-(20+150)*k;s+=ld(X+zlx*cz+zly*sz,Y-zlx*sz+zly*cz,X-40,Y-46,'Прогон Z300','С390',-1);
  s+=ld(X+1,Y-12,X+30,Y-14,'Кронштейн t6, болт М12','',1);
  s+=ld(X+2,Y+0.8,X+26,Y+14,(c.truss?'Верхний пояс фермы □160×160×6':'Ригель '+c.raf.name),(c.truss?'вдоль ската':'верхняя полка'),1);
  s+=T(X-60,Y+8,'уклон '+al+'°',{sz:2.6});
 })();
 /* ---- узел 3: цоколь, масштаб 1:5 ---- */
 (function(){var k=0.2,X=100,Y=215;s+=head(30,144,6,'Стеновая панель у цоколя','1:5');
  var fl=Y;s+=R(X-30,fl,40,28,0.7)+conc(X-30,fl,40,28);
  var px=X-30;
  s+=R(px,fl-52,t*k,52,0.3)+wool(px,fl-52,t*k,52)+L(px,fl-52,px,fl,0.8)+L(px+t*k,fl-52,px+t*k,fl,0.8);
  /* цокольный уголок L75×6: горизонтальная полка под панелью, вертикальная снаружи; анкер через полку */
  s+=R(px,fl-6*k-0.01,t*k,6*k,0.6)+R(px-6*k,fl-75*k-6*k,6*k,75*k+6*k,0.6)+L(px+t*k/2,fl-6*k,px+t*k/2,fl+14,0.5)+R(px+t*k/2-2,fl-6*k-1.2,4,1.2,0.4);
  s+=L(X-36,fl,X+46,fl,0.5)+T(X+14,fl-1,(c.plH>0?'+'+c.plH.toFixed(3).replace('.',','):'−0,150'),{sz:2.4});
  s+=ld(px+t*k/2,fl-30,X+34,fl-44,'Стеновая панель','',1);
  s+=ld(px+t*k-2,fl-0.3,X+34,fl-24,'Опорный уголок L75×6','с уплотнителем; наружные грани панели и цоколя — в одной плоскости',1);
  s+=ld(X-10,fl+12,X-42,fl+22,(c.plH>0?'Ж.б. цоколь B25 (КЖ-4)':'Ж.б. фундамент (цоколь)'),'',-1);
  s+=ld(px+t*k/2,fl+9,X+30,fl+32,'Анкер М12 (дюбель), шаг по проекту','',1);
 })();
 /* ---- узел 4: прогоны у конька, масштаб 1:10 ---- */
 (function(){var k=0.1,X=315,Y=(c.truss?192:205);s+=head(215,144,7,'Прогоны у конька','1:10');
  var half=function(){var g=purlin(c,k,-45,true,-1.2).svg;
   /* ригель: верхняя линия и нижняя полка */
   g+=L(-90,0,0,0,0.8)+L(-90,(c.truss?160:c.raf.tf)*k,0,(c.truss?160:c.raf.tf)*k,0.5);
   return g};
  s+='<g transform="translate('+f(X)+' '+f(Y)+') rotate('+(-al)+')">'+half()+'</g>';
  s+='<g transform="translate('+f(X)+' '+f(Y)+') scale(-1 1) rotate('+(-al)+')">'+half()+'</g>';
  /* нащельник над коньком */
  var top=-(20+300)*k-(c.roofT||150)*k-1;
  s+='<polygon points="'+f(X-16)+','+f(Y+top+2)+' '+f(X)+','+f(Y+top-3)+' '+f(X+16)+','+f(Y+top+2)+' '+f(X+14)+','+f(Y+top+3.5)+' '+f(X)+','+f(Y+top-1.5)+' '+f(X-14)+','+f(Y+top+3.5)+'" fill="#fff" stroke="#000" stroke-width="0.5"/>';
  s+=ld(X,Y+top-2.5,X+30,Y+top-14,'Конёк, нащельник','на кровельной панели',1);
  var ca=Math.cos(al*Math.PI/180),sa=Math.sin(al*Math.PI/180),zl=-45*1-3*k-3*k,zy=-(20+150)*k;s+=ld(X+zl*ca+zy*sa,Y-zl*sa+zy*ca,X-86,Y-52,'Прогон Z300 (2 шт.)','С390, у конька парные',-1);
  s+=ld(X+45,Y+8,X+60,Y+24,(c.truss?'Верхний пояс фермы □160×160×6':'Ригель '+c.raf.name),'',1);
  s+=L(X,Y-60,X,Y+10,0.18,'9 1.5 1.5 1.5');
 })();
 return s}
root.RSKPanels={nodes:nodes};
})(typeof window!=='undefined'?window:this);
