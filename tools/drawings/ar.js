/* Архитектурные решения (АР): план, продольный фасад, торцевой фасад, разрез. Предварительно. */
(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'">'+esc(s)+'</text>'}
function L(a,b,c,d,w,dash){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
function R(x,y,w,h,fill,sw){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="'+(sw||0.25)+'"/>'}
function C(x,y,r){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="#fff" stroke="#000" stroke-width="0.25"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dh(x1,x2,y,lab,e){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+L(x1,e,x1,y+(y>e?1.5:-1.5),0.15)+L(x2,e,x2,y+(y>e?1.5:-1.5),0.15)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.4})}
function dv(y1,y2,x,lab,e){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+L(e,y1,x+(x>e?-1.5:1.5),y1,0.15)+L(e,y2,x+(x>e?-1.5:1.5),y2,0.15)+'<text x="'+f(x-0.8)+'" y="'+f((y1+y2)/2)+'" font-size="2.4" text-anchor="middle" transform="rotate(-90 '+f(x-0.8)+' '+f((y1+y2)/2)+')">'+esc(lab)+'</text>'}
function ld(px,py,ex,ey,up,dn,dir){dir=dir||1;var w=Math.max((up||'').length,(dn||'').length)*1.3+2;return L(px,py,ex,ey,0.18)+L(ex,ey,ex+dir*w,ey,0.18)+T(dir>0?ex+0.8:ex-0.8,ey-0.8,up,{sz:2.4,a:dir>0?'start':'end'})+(dn?T(dir>0?ex+0.8:ex-0.8,ey+2.6,dn,{sz:2.4,a:dir>0?'start':'end'}):'')}
function num(v){return String(v).replace('.',',')}
function lvlm(x,y,t){return L(x,y,x+9,y,0.2)+'<polygon points="'+f(x+4.5)+','+f(y)+' '+f(x+3)+','+f(y-1.6)+' '+f(x+6)+','+f(y-1.6)+'" fill="#000"/>'+T(x+10,y-0.6,t,{sz:2.5})}
function lev(v){return (v<0?'−':'+')+(Math.abs(v)/1000).toFixed(3).replace('.',',')}
/* проёмы торца: x — от оси Б (при взгляде на торец снаружи Б слева); между стойками фахверка */
function openings(c){var W=c.span*1000,np=Math.max(1,Math.round(c.nPost/2)),nb=np+1,bw=W/nb,GW=4000,GH=4000,DW=900,DH=2000,WW=2400,WH=1500,op=[],used={},i,ng=c.gates||0,nd=c.doors||0,nw=c.windows||0,miss={g:0,d:0,w:0};
 for(i=0;i<ng;i++){var j=Math.max(0,Math.min(nb-1,Math.round((i+0.5)*nb/Math.max(1,ng)-0.5)));while(used[j]&&j<nb-1)j++;if(used[j]){miss.g++;continue}used[j]=1;op.push({t:'g',x:j*bw+(bw-GW)/2,w:GW,h:GH,bay:j})}
 var fb=[];for(i=0;i<nb;i++)if(!used[i])fb.push(i);
 for(i=0;i<nd;i++){if(!fb.length){miss.d++;continue}var jb=fb[i%fb.length],k2=Math.floor(i/fb.length),dx=jb*bw+(jb===0?1000:400)+k2*1100;if(dx+DW>(jb+1)*bw-300){miss.d++;continue}op.push({t:'d',x:dx,w:DW,h:DH,bay:jb})}
 var wi=0;for(i=0;i<nb&&wi<nw;i++){if(used[i])continue;var wx=i*bw+(bw-WW)/2,dd=op.filter(function(o){return o.t==='d'&&o.bay===i})[0];if(dd)wx=Math.max(wx,dd.x+dd.w+300);if(wx+WW<(i+1)*bw-300){op.push({t:'w',x:wx,w:WW,h:WH,y:2200,bay:i});wi++}}
 miss.w=nw-wi;op.miss=miss;return op}
function missNote(op){var m=op.miss,p=[];if(m.g)p.push('ворот '+m.g);if(m.d)p.push('дверей '+m.d);if(m.w)p.push('окон '+m.w);return p.length?'ВНИМАНИЕ: не размещено в торце (нет места между стойками): '+p.join(', ')+'. Расположение уточняется в проекте.':''}
function geo(c){var W=c.span*1000,H=c.eave*1000,al=c.slope*Math.PI/180,rise=(W/2)*Math.tan(al),dTop=Math.round(((c.raf?c.raf.h:400)/2+20+300+150)/Math.cos(al)),tw=120,dc=Math.round((c.col?c.col.h:400)/2);var pb=(c.plH>0)?Math.round(c.plH*1000):0;return {pb:pb,W:W,H:H,al:al,rise:rise,dTop:dTop,tw:tw,dc:dc,Hr:H+dTop,Rr:H+rise+dTop}}
function plan(c){var g=geo(c),W=g.W,Ln=c.length*1000,k=(Ln*0.005<=300&&W*0.005<=120)?0.005:0.0025,x0=70,y0=60,s='',n=c.nax,st=c.step*1000;
 var X=function(v){return x0+v*k},Y=function(v){return y0+(W-v)*k},ex=Math.round((c.col?c.col.b:200)/2)+g.tw,dd=g.dc+g.tw;
 s+=T(220,24,'План на отм. 0,000',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 /* стены снаружи колонн: наружный и внутренний контур */
 s+=R(X(-ex),Y(W+dd),(Ln+2*ex)*k,(W+2*dd)*k,'none',0.8)+R(X(-ex+g.tw),Y(W+dd-g.tw),(Ln+2*ex-2*g.tw)*k,(W+2*dd-2*g.tw)*k,'none',0.3);
 var i;for(i=0;i<n;i++){var cs=Math.max(c.col.b*k,0.8),cd=Math.max(c.col.h*k,0.8);[0,W].forEach(function(yy){s+=R(X(i*st)-cs/2,Y(yy)-cd/2,cs,cd,'#000',0.2)})}
 for(i=0;i<n;i++)s+=L(X(i*st),Y(W)-12,X(i*st),Y(0)+12,0.18,'9 1.5 1.5 1.5')+C(X(i*st),Y(W)-15,3)+T(X(i*st),Y(W)-14,String(i+1),{a:'middle',sz:3});
 [['А',0],['Б',W]].forEach(function(a){s+=L(X(0)-12,Y(a[1]),X(Ln)+8,Y(a[1]),0.18,'9 1.5 1.5 1.5')+C(X(0)-15,Y(a[1]),3)+T(X(0)-15,Y(a[1])+1,a[0],{a:'middle',sz:3})});
 var op=openings(c);op.forEach(function(o){var t=o.t==='g'?'В1':o.t==='d'?'Д1':'О1',yy=Y(W-o.x),hh=o.w*k,xo=X(-ex),wt=g.tw*k;
  s+=R(xo-0.01,yy,wt+0.02,hh,'#fff',0.15)+L(xo,yy,xo+wt,yy,0.5)+L(xo,yy+hh,xo+wt,yy+hh,0.5);
  if(o.t==='d')s+=L(xo+wt,yy,xo+wt+o.w*k,yy+0.01,0.2);
  s+=T(xo-2,yy+hh/2+1,t,{a:'end',sz:2.4})});
 var yb=Y(0)+22;for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),yb,String(st),Y(0)+8);
 s+=dh(X(0),X(Ln),yb+8,String(Ln),Y(0)+8)+dv(Y(W),Y(0),X(0)-24,String(W),X(0)-6);
 var gx=60,gy=224,rows=[['Поз.','Наименование','Кол.'],['В1','Ворота секционные 4000×4000',String(c.gates||0)],['Д1','Дверь наружная 900×2000',String(c.doors||0)],['О1','Окно 2400×1500, низ +2,200',String(c.windows||0)]];
 s+=T(gx+40,gy-3,'Ведомость проёмов',{a:'middle',sz:3.2});
 rows.forEach(function(r,j){var yy=gy+j*6;s+=L(gx,yy,gx+80,yy,j?0.2:0.4)+T(gx+2,yy+4,r[0],{sz:2.8})+T(gx+12,yy+4,r[1],{sz:2.8})+T(gx+72,yy+4,r[2],{sz:2.8})});
 s+=L(gx,gy+24,gx+80,gy+24,0.4)+L(gx,gy,gx,gy+24,0.4)+L(gx+80,gy,gx+80,gy+24,0.4)+L(gx+10,gy,gx+10,gy+24,0.2)+L(gx+70,gy,gx+70,gy+24,0.2);
 var ex2=gx+90;s+=T(ex2+35,gy-3,'Экспликация помещений',{a:'middle',sz:3.2})+L(ex2,gy,ex2+70,gy,0.4)+T(ex2+2,gy+4,'1  Производственно-складское',{sz:2.8})+T(ex2+2,gy+9,'Площадь по осям: '+num((c.length*c.span).toFixed(0))+' м²',{sz:2.8})+L(ex2,gy+11,ex2+70,gy+11,0.4);
 s+=T(ex2,gy+17,'Стены — сэндвич-панели толщиной 120 мм',{sz:2.5})+T(ex2,gy+21,'снаружи колонн (узел 4 листа КМ-9); низ панели −0,150.',{sz:2.5})+T(ex2,gy+25,'Ворота и двери — в торце по оси 1 (лист 4).',{sz:2.5});
 var mn=missNote(op);if(mn)s+=T(gx,gy+34,mn,{sz:2.5});
 return s}
function side(c,v){v=v||'A';var g=geo(c),Ln=c.length*1000,k=(Ln*0.005<=330)?0.005:0.0025,x0=210-Ln*k/2,yg=175,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},n=c.nax,st=c.step*1000,i;
 s+=T(220,24,(v==='B'?'Фасад '+n+'–1 (продольный, по оси Б)':'Фасад 1–'+n+' (продольный, по оси А)'),{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=L(X(-1500),Y(-150),X(Ln+1500),Y(-150),0.6)+R(X(-g.tw),Y(g.Hr),(Ln+2*g.tw)*k,(g.Hr+150)*k,'#fff',0.7)+R(X(-g.tw),Y(g.pb),(Ln+2*g.tw)*k,(g.pb+150)*k,'#d8d8d8',0.3);
 s+=L(X(-g.tw),Y(g.Hr),X(Ln+g.tw),Y(g.Hr),0.5)+L(X(0),Y(g.Rr),X(Ln),Y(g.Rr),0.3,'6 1.2');
 s+=L(X(-g.tw),Y(0),X(Ln+g.tw),Y(0),0.25);
 for(i=0;i<n;i++)s+=L(X(i*st),Y(g.Rr)-3,X(i*st),Y(0)+3,0.12,'2 1.2')+C(X(i*st),Y(g.Rr)-9,3)+T(X(i*st),Y(g.Rr)-8,String(v==='B'?n-i:i+1),{a:'middle',sz:3});
 s+=lvlm(X(Ln)+8,Y(0),'±0,000 (пол)')+lvlm(X(Ln)+8,Y(-150),'−0,150 (планировка, условно)')+lvlm(X(Ln)+8,Y(g.Hr),lev(g.Hr)+' (карниз)')+lvlm(X(Ln)+8,Y(g.Rr),lev(g.Rr)+' (конёк)')+(g.pb?lvlm(X(Ln)+8,Y(g.pb),lev(g.pb)+' (верх цоколя, низ панели)'):'');
 for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),Y(-150)+8,String(st),Y(-150)+2);
 s+=dh(X(0),X(Ln),Y(-150)+16,String(Ln),Y(-150)+2);
 s+=ld(X(st*1.5),Y(g.H*0.5),X(st*1.5)+10,Y(g.Hr)-26,'Стеновые сэндвич-панели, горизонтальная раскладка','',1)+ld(X(st*4.5),Y(-60),X(st*4.5)+12,Y(-150)+36,(g.pb?'Цоколь монолитный до '+lev(g.pb)+', панель выше; нижний отлив':'Низ панели ±0,000 (край плиты), нижний отлив'),'',1);
 s+=T(40,230,'Фасад по оси '+(v==='B'?'Б':'А')+' без проёмов; ворота, двери и окна — в торце по оси 1 (лист 4). Отметки кровли — по верху кровельной панели.',{sz:2.6});
 s+=T(40,234,'Цвет и тип панелей уточняются заказчиком. Кровля — сэндвич-панели 150 мм по прогонам.',{sz:2.6});
 return s}
function end(c,far){var g=geo(c),W=g.W,k=(W*0.01<=300)?0.01:0.005,x0=210-W*k/2,yg=190,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},op=far?[]:openings(c),i;if(far)op.miss={g:0,d:0,w:0};
 s+=T(220,24,far?'Торцевой фасад по оси '+c.nax:'Торцевой фасад по оси 1',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 var ow=g.dc+g.tw,pp=[[-ow,-150],[-ow,g.Hr],[W/2,g.Rr],[W+ow,g.Hr],[W+ow,-150]];
 for(i=0;i<4;i++)s+=L(X(pp[i][0]),Y(pp[i][1]),X(pp[i+1][0]),Y(pp[i+1][1]),0.7);
 s+=R(X(-ow),Y(g.pb),(W+2*ow)*k,(g.pb+150)*k,'#d8d8d8',0.3)+L(X(-ow),Y(-150),X(W+ow),Y(-150),0.7)+L(X(-1500),Y(-150),X(W+1500),Y(-150),0.5)+L(X(-1500),Y(0),X(-ow),Y(0),0.15,'4 2')+L(X(-ow),Y(g.Hr),X(W+ow),Y(g.Hr),0.18,'9 1.5 1.5 1.5');
 s+=T(X(-1700),Y(0)-0.8,'±0,000',{a:'end',sz:2.6})+T(X(-ow)-4,Y(g.Hr)-0.8,lev(g.Hr)+' (по оси колонны)',{a:'end',sz:2.6})+T(X(W/2),Y(g.Rr)-2,lev(g.Rr)+' (верх кровли)',{a:'middle',sz:2.6});
 op.forEach(function(o){var y0=o.y||0;s+=R(X(o.x),Y(y0+o.h),o.w*k,o.h*k,'#fff',0.6);
  if(o.t==='g')s+=L(X(o.x),Y(o.h),X(o.x+o.w),Y(0),0.18)+L(X(o.x),Y(0),X(o.x+o.w),Y(o.h),0.18);
  if(o.t==='d')s+=L(X(o.x),Y(o.h),X(o.x+o.w),Y(0),0.18)+L(X(o.x),Y(0),X(o.x+o.w),Y(o.h),0.18);
  if(o.t==='w')s+=L(X(o.x),Y(y0+o.h/2),X(o.x+o.w),Y(y0+o.h/2),0.18)+L(X(o.x+o.w/2),Y(y0),X(o.x+o.w/2),Y(y0+o.h),0.18)});
 /* оси Б (слева) и А (справа) */
 (far?[['А',0],['Б',W]]:[['Б',0],['А',W]]).forEach(function(a){s+=L(X(a[1]),Y(g.Rr)-8,X(a[1]),Y(0)+4,0.18,'9 1.5 1.5 1.5')+C(X(a[1]),Y(g.Rr)-11,3)+T(X(a[1]),Y(g.Rr)-10,a[0],{a:'middle',sz:3})});
 s+=dh(X(0),X(W),Y(0)+16,String(W),Y(0)+2);
 var g0=op.filter(function(o){return o.t==='g'})[0],d0=op.filter(function(o){return o.t==='d'})[0],w0=op.filter(function(o){return o.t==='w'})[0];
 if(g0)s+=dh(X(g0.x),X(g0.x+g0.w),Y(0)+8,String(g0.w),Y(0)+2)+dv(Y(0),Y(g0.h),X(g0.x)-4,String(g0.h),X(g0.x)-1)+T(X(g0.x+g0.w/2),Y(g0.h)-2,'В1',{a:'middle',sz:2.6});
 if(d0)s+=dh(X(d0.x),X(d0.x+d0.w),Y(0)+8,String(d0.w),Y(0)+2)+dv(Y(0),Y(d0.h),X(d0.x+d0.w)+4,String(d0.h),X(d0.x+d0.w)+1)+T(X(d0.x+d0.w/2),Y(d0.h)-2,'Д1',{a:'middle',sz:2.6});
 if(w0)s+=dv(Y(w0.y),Y(w0.y+w0.h),X(w0.x)-4,String(w0.h),X(w0.x)-1)+T(X(w0.x+w0.w/2),Y(w0.y+w0.h)-2,'О1  '+w0.w+'×'+w0.h+', низ +2,200',{a:'middle',sz:2.4});
 var nt=far?['Вид снаружи: слева ось А, справа ось Б. Глухой торец без проёмов; стойки фахверка — по КМ.',(g.pb?'Цоколь до '+lev(g.pb)+', панели выше.':'Панели стоят на краю плиты (±0,000).')+' Планировка −0,150 (условно). Отметки кровли — по верху кровельной панели.']:['Вид снаружи: слева ось Б, справа ось А. Проёмы размещены между стойками фахверка.','Размеры ворот 4,0×4,0 м, дверей 0,9×2,0 м, окон 2,4×1,5 м — типовые значения калькулятора; уточняются в проекте.','Ворота секционные; направляющие и привод не показаны. '+(g.pb?'Цоколь до '+lev(g.pb)+'.':'Панели от ±0,000.')+' Планировка −0,150 (условно).','Количество: ворот — '+(c.gates||0)+' шт., дверей — '+(c.doors||0)+' шт., окон — '+(c.windows||0)+' шт.'];
 var mn=missNote(op);if(mn)nt.push(mn);
 nt.forEach(function(q,j){s+=T(40,214+j*4.4,q,{sz:2.6})});
 return s}
function roof(c){var g=geo(c),W=g.W,Ln=c.length*1000,k=(Ln*0.005<=300&&W*0.005<=120)?0.005:0.0025,x0=70,y0=60,s='',n=c.nax,st=c.step*1000;
 var X=function(v){return x0+v*k},Y=function(v){return y0+(W-v)*k},ex=Math.round((c.col?c.col.b:200)/2)+g.tw,dd=g.dc+g.tw;
 s+=T(220,24,'План кровли',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=R(X(-ex),Y(W+dd),(Ln+2*ex)*k,(W+2*dd)*k,'none',0.8);
 s+=L(X(-ex),Y(W/2),X(Ln+ex),Y(W/2),0.6)+T(X(Ln+ex)+2,Y(W/2)+1,'конёк '+lev(g.Rr),{sz:2.5});
 var i,m=Math.max(1,Math.round(Ln/st));
 for(i=0;i<n;i++)s+=L(X(i*st),Y(W)-12,X(i*st),Y(0)+12,0.18,'9 1.5 1.5 1.5')+C(X(i*st),Y(W)-15,3)+T(X(i*st),Y(W)-14,String(i+1),{a:'middle',sz:3});
 [['А',0],['Б',W]].forEach(function(a){s+=L(X(0)-12,Y(a[1]),X(Ln)+8,Y(a[1]),0.18,'9 1.5 1.5 1.5')+C(X(0)-15,Y(a[1]),3)+T(X(0)-15,Y(a[1])+1,a[0],{a:'middle',sz:3})});
 /* стрелки скатов: от конька к карнизу */
 [[0.45,0.08],[0.55,0.92]].forEach(function(p){var xa=X(Ln*0.3),y1=Y(W*p[0]),y2=Y(W*p[1]),sg=y2>y1?1:-1;s+=L(xa,y1,xa,y2,0.3)+'<polygon points="'+f(xa)+','+f(y2)+' '+f(xa-1.2)+','+f(y2-sg*4)+' '+f(xa+1.2)+','+f(y2-sg*4)+'" fill="#000"/>'+T(xa+3,(y1+y2)/2,'уклон '+c.slope+'° (≈'+Math.round(Math.tan(g.al)*100)+'%)',{sz:2.6})});
 /* прогоны: линии через 1,5 м по скату */
 var Ls=(W/2)/Math.cos(g.al),nz=Math.ceil(Ls/1500)+1,dyp=Ls/(nz-1)*Math.cos(g.al);for(i=1;i<nz-1;i++){var yy=i*dyp;s+=L(X(-ex),Y(yy),X(Ln+ex),Y(yy),0.12,'3 1.5')+L(X(-ex),Y(W-yy),X(Ln+ex),Y(W-yy),0.12,'3 1.5')}
 var yb=Y(0)+22;for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),yb,String(st),Y(0)+8);
 s+=dh(X(0),X(Ln),yb+8,String(Ln),Y(0)+8)+dv(Y(W),Y(0),X(0)-24,String(W),X(0)-6)+dv(Y(W),Y(W/2),X(Ln)+30,String(W/2),X(Ln)+12);
 s+=ld(X(Ln*0.7),Y(W*0.8),X(Ln*0.7)+8,Y(W*0.8)-10,'Кровельные сэндвич-панели 150 мм, длинной стороной по скату','',1)+ld(X(Ln*0.55),Y(W*0.5),X(Ln*0.55)+10,Y(W*0.5)+30,'Коньковый узел: нащельник, герметизация','',1);
 s+=T(40,230,'Отметка карниза '+lev(g.Hr)+' (по оси колонны), конька '+lev(g.Rr)+' (по верху кровельной панели). Прогоны Z300 — по КМ-10 (пунктир, шаг не более 1,5 м по скату, как на КМ-10).',{sz:2.6});
 s+=T(40,234,'Водосток, снегозадержатели и кровельное ограждение — по проекту заказчика; на схеме не показаны. Предварительно.',{sz:2.6});
 return s}
function section(c){var g=geo(c),W=g.W,k=(W*0.01<=300)?0.01:0.005,x0=210-W*k/2,yg=185,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},tw=g.tw,dc=g.dc,pb=150/Math.cos(g.al);
 s+=T(220,24,'Разрез 1–1',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=L(X(-3000),Y(-150),X(W+3000),Y(-150),0.6)+R(X(-dc),Y(0),(W+2*dc)*k,150*k,'#eee',0.3)+R(X(-dc-tw),Y(g.pb),tw*k+dc*k,(g.pb+150)*k,'#d8d8d8',0.2)+R(X(W),Y(g.pb),tw*k+dc*k,(g.pb+150)*k,'#d8d8d8',0.2);
 /* колонны (контур), стены снаружи колонн, кровля по верху ригеля */
 [-dc,W-dc].forEach(function(p){s+=R(X(p),Y(g.H),dc*2*k,g.H*k,'none',0.2)});
 s+=R(X(-dc-tw),Y(g.Hr),tw*k,(g.Hr+150)*k,'#fff',0.5)+R(X(W+dc),Y(g.Hr),tw*k,(g.Hr+150)*k,'#fff',0.5);
 var a1=[X(-dc-tw),Y(g.Hr)],a2=[X(W/2),Y(g.Rr)],a3=[X(W+dc+tw),Y(g.Hr)];
 s+=L(a1[0],a1[1],a2[0],a2[1],0.7)+L(a2[0],a2[1],a3[0],a3[1],0.7)+L(a1[0],a1[1]+pb*k,a2[0],a2[1]+pb*k,0.3)+L(a2[0],a2[1]+pb*k,a3[0],a3[1]+pb*k,0.3);
 s+=L(X(0),Y(g.H),X(W/2),Y(g.H+g.rise),0.2,'9 1.5 1.5 1.5')+L(X(W/2),Y(g.H+g.rise),X(W),Y(g.H),0.2,'9 1.5 1.5 1.5');
 [['Б',0],['А',W]].forEach(function(a){s+=L(X(a[1]),Y(0),X(a[1]),Y(g.Rr)-8,0.18,'9 1.5 1.5 1.5')+C(X(a[1]),Y(g.Rr)-11,3)+T(X(a[1]),Y(g.Rr)-10,a[0],{a:'middle',sz:3})});
 var xr=X(W+dc+tw)+8;
 s+=lvlm(xr,Y(0),'±0,000')+lvlm(xr,Y(g.Hr),lev(g.Hr)+' (карниз, по оси колонны)')+lvlm(xr,Y(g.Rr),lev(g.Rr)+' (верх кровли по коньку)');
 s+=dh(X(0),X(W),Y(0)+10,String(W),Y(0)+2)+dv(Y(0),Y(g.H),X(-dc-tw)-10,String(g.H),X(-dc-tw)-2)+T(X(W/2),Y(g.Rr)-14,'уклон кровли '+c.slope+'°',{a:'middle',sz:3});
 s+=ld(X(-dc-tw/2),Y(g.H*0.55),X(-dc-tw)-22,Y(g.H*0.55)-14,'Стеновая сэндвич-панель 120 мм','',-1)+ld(X(W/2)+10,Y(g.Rr)+pb*k/2,X(W/2)+34,Y(g.Rr)-24,'Кровельная сэндвич-панель 150 мм','по прогонам Z300',1)+ld(X(-dc/2),Y(g.H*0.2),X(-dc)-24,Y(g.H*0.2)+12,'Колонна К1 (контур), см. КМ','',-1);
 s+=T(40,236,'Конструкции каркаса — на листах КМ; пол — монолитная плита (КЖ-1). Отметки кровли — по верху кровельной панели; оси ригеля — по КМ-4.',{sz:2.6});
 return s}
root.RSKAR={plan:plan,side:side,end:end,roof:roof,section:section}})(typeof window!=='undefined'?window:this);
