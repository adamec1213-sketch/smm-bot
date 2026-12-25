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
/* места проёмов в торце: по пролётам между стойками (как на листе КМ-11) */
function openings(c){var W=c.span*1000,np=Math.max(1,Math.round(c.nPost/2)),nb=np+1,bw=W/nb,GW=4000,GH=4000,DW=900,DH=2000,WW=2400,WH=1500,op=[],used={},i,ng=c.gates||0,nd=c.doors||0,nw=c.windows||0;
 for(i=0;i<ng;i++){var j=Math.max(0,Math.min(nb-1,Math.round((i+0.5)*nb/Math.max(1,ng)-0.5)));while(used[j]&&j<nb-1)j++;used[j]=1;op.push({t:'g',x:j*bw+(bw-GW)/2,w:GW,h:GH,bay:j})}
 var fb=[];for(i=0;i<nb;i++)if(!used[i])fb.push(i);
 for(i=0;i<nd;i++){var jb=fb.length?fb[i%fb.length]:i%nb;op.push({t:'d',x:jb*bw+400+Math.floor(i/Math.max(1,fb.length))*1100,w:DW,h:DH,bay:jb})}
 var wi=0;for(i=0;i<nb&&wi<nw;i++){if(used[i])continue;var wx=i*bw+(bw-WW)/2,dd=op.filter(function(o){return o.t==='d'&&o.bay===i})[0];if(dd)wx=Math.max(wx,dd.x+dd.w+300);if(wx+WW<(i+1)*bw-300){op.push({t:'w',x:wx,w:WW,h:WH,y:2200,bay:i});wi++}}
 return op}
function plan(c){var W=c.span*1000,Ln=c.length*1000,k=(Ln*0.005<=300&&W*0.005<=120)?0.005:0.0025,x0=70,y0=60,s='',n=c.nax,st=c.step*1000;
 var X=function(v){return x0+v*k},Y=function(v){return y0+(W-v)*k}; /* ось А снизу (v=0), Б сверху */
 s+=T(220,24,'План на отм. 0,000',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=R(X(-100),Y(W+100),Ln*k+200*k,W*k+200*k,'none',0.8)+R(X(0),Y(W),Ln*k,W*k,'none',0.25);
 var i;for(i=0;i<n;i++){var cs=Math.max(c.col.b*k,0.8),cd=Math.max(c.col.h*k,0.8);[0,W].forEach(function(yy){s+=R(X(i*st)-cs/2,Y(yy)-cd/2,cs,cd,'#000',0.2)})}
 for(i=0;i<n;i++)s+=L(X(i*st),Y(W)-8,X(i*st),Y(0)+8,0.18,'9 1.5 1.5 1.5')+C(X(i*st),Y(W)-11,3)+T(X(i*st),Y(W)-10,String(i+1),{a:'middle',sz:3});
 [['А',0],['Б',W]].forEach(function(a){s+=L(X(0)-8,Y(a[1]),X(Ln)+8,Y(a[1]),0.18,'9 1.5 1.5 1.5')+C(X(0)-11,Y(a[1]),3)+T(X(0)-11,Y(a[1])+1,a[0],{a:'middle',sz:3})});
 /* проёмы в торце по оси 1 */
 var op=openings(c);op.forEach(function(o){var t=o.t==='g'?'В1':o.t==='d'?'Д1':'О1';var yy=Y(o.x+o.w),hh=o.w*k;s+=R(X(-100),yy,200*k,hh,'#fff',0.5)+T(X(0)-14,yy+hh/2+1,t,{a:'end',sz:2.4});
  if(o.t==='g')s+=L(X(0)-3,yy,X(0)+6,yy+hh/2,0.15)+L(X(0)-3,yy+hh,X(0)+6,yy+hh/2,0.15)});
 var yb=Y(0)+16;for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),yb,String(st),Y(0)+4);
 s+=dh(X(0),X(Ln),yb+8,String(Ln),Y(0)+4)+dv(Y(W),Y(0),X(0)-20,String(W),X(0)-6);
 /* экспликация и ведомость проёмов */
 var gx=60,gy=224,rows=[['Поз.','Наименование','Кол.']];
 rows.push(['В1','Ворота секционные 4000×4000',String(c.gates||0)],['Д1','Дверь наружная 900×2000',String(c.doors||0)],['О1','Окно 2400×1500, низ +2,200',String(c.windows||0)]);
 s+=T(gx+40,gy-3,'Ведомость проёмов',{a:'middle',sz:3.2});
 rows.forEach(function(r,j){var yy=gy+j*6;s+=L(gx,yy,gx+80,yy,j?0.2:0.4)+T(gx+2,yy+4,r[0],{sz:2.8})+T(gx+12,yy+4,r[1],{sz:2.8})+T(gx+72,yy+4,r[2],{sz:2.8})});
 s+=L(gx,gy+24,gx+80,gy+24,0.4)+L(gx,gy,gx,gy+24,0.4)+L(gx+80,gy,gx+80,gy+24,0.4)+L(gx+10,gy,gx+10,gy+24,0.2)+L(gx+70,gy,gx+70,gy+24,0.2);
 var ex=gx+90;s+=T(ex+40,gy-3,'Экспликация помещений',{a:'middle',sz:3.2})+L(ex,gy,ex+80,gy,0.4)+T(ex+2,gy+4,'1  Производственно-складское помещение',{sz:2.8})+T(ex+2,gy+10,'Площадь по осям: '+num((c.length*c.span).toFixed(0))+' м²',{sz:2.8})+L(ex,gy+13,ex+80,gy+13,0.4);
 s+=T(ex,gy+20,'Стены — сэндвич-панели на цокольной панели.',{sz:2.6})+T(ex,gy+24,'Колонны К1 — стальные двутавры.',{sz:2.6})+T(ex,gy+28,'Проёмы — в торце по оси 1.',{sz:2.6});
 return s}
function side(c){var W=c.span*1000,H=c.eave*1000,Ln=c.length*1000,al=c.slope*Math.PI/180,rise=(W/2)*Math.tan(al),k=(Ln*0.005<=330)?0.005:0.0025,x0=210-Ln*k/2,yg=170,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},n=c.nax,st=c.step*1000,i;
 s+=T(220,24,'Фасад 1–'+n+' (продольный, по оси А)',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=L(X(-1500),Y(0),X(Ln+1500),Y(0),0.6)+R(X(0),Y(H),Ln*k,H*k,'#fff',0.7);
 s+=L(X(0),Y(H+rise),X(Ln),Y(H+rise),0.3,'6 1.2')+T(X(Ln)+2,Y(H+rise)+1,'конёк '+lev(H+rise),{sz:2.5});
 s+=R(X(0),Y(600),Ln*k,600*k,'#fff',0.4);/* цокольная панель */
 for(i=0;i<n;i++)s+=L(X(i*st),Y(0),X(i*st),Y(H),0.12,'2 1.2')+C(X(i*st),Y(H)-11,3)+T(X(i*st),Y(H)-10,String(i+1),{a:'middle',sz:3});
 s+=lvlm(X(Ln)+6,Y(0),'±0,000')+lvlm(X(Ln)+6,Y(H),lev(H))+lvlm(X(Ln)+6,Y(600),lev(600));
 for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),Y(0)+10,String(st),Y(0)+2);
 s+=dh(X(0),X(Ln),Y(0)+18,String(Ln),Y(0)+2);
 s+=ld(X(st*1.5),Y(H*0.5),X(st*1.5)+10,Y(H)-22,'Стеновые сэндвич-панели, горизонтальная раскладка','цвет по согласованию',1)+ld(X(st*2.5),Y(300),X(st*2.5)+12,Y(0)+30,'Цокольная панель до отм. '+lev(600),'',1);
 s+=T(40,236,'Ворота и двери — в торцах (см. лист 3). Цвет и тип панелей уточняются заказчиком. Кровля — сэндвич-панели по прогонам.',{sz:2.8});
 return s}
function end(c){return RSKSheets.openings(c).replace('Торцевой фасад по оси 1 с проёмами (ворота, двери, окна)','Торцевой фасад по оси 1')}
function section(c){var W=c.span*1000,H=c.eave*1000,al=c.slope*Math.PI/180,rise=(W/2)*Math.tan(al),k=(W*0.01<=300)?0.01:0.005,x0=210-W*k/2,yg=185,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},tw=120;
 s+=T(220,24,'Разрез 1–1',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=L(X(-3000),Y(0),X(W+3000),Y(0),0.6);
 /* стены (панели) и покрытие */
 s+=R(X(-tw),Y(H),tw*k,H*k,'#fff',0.5)+R(X(W),Y(H),tw*k,H*k,'#fff',0.5);
 var pt=[[ -tw,H],[W/2,H+rise],[W+tw,H]],th=150/Math.cos(al),a1=[X(-tw),Y(H)],a2=[X(W/2),Y(H+rise)],a3=[X(W+tw),Y(H)];
 s+=L(a1[0],a1[1],a2[0],a2[1],0.7)+L(a2[0],a2[1],a3[0],a3[1],0.7)+L(a1[0],a1[1]+th*k,a2[0],a2[1]+th*k,0.3)+L(a2[0],a2[1]+th*k,a3[0],a3[1]+th*k,0.3);
 s+=R(X(-tw),Y(600),tw*k,600*k,'#ddd',0.4)+R(X(W),Y(600),tw*k,600*k,'#ddd',0.4);
 s+=lvlm(X(W)+tw*k+8,Y(0),'±0,000')+lvlm(X(W)+tw*k+8,Y(H),lev(H))+lvlm(X(W)+tw*k+8,Y(H+rise),lev(H+rise))+lvlm(X(W)+tw*k+8,Y(600),lev(600));
 s+=dh(X(0),X(W),Y(0)+10,String(W),Y(0)+2)+dv(Y(0),Y(H),X(-tw)-10,String(H),X(-tw)-2)+dv(Y(H),Y(H+rise),X(W/2)-12,String(Math.round(rise)),X(W/2)-1);
 s+=T(X(W/2),Y(H+rise)-6,'уклон кровли '+c.slope+'°',{a:'middle',sz:3});
 s+=ld(X(-tw/2),Y(H*0.55),X(-tw)-22,Y(H*0.55)-14,'Стеновая сэндвич-панель','',-1)+ld(X(W/2)+10,Y(H+rise)+th*k/2,X(W/2)+34,Y(H+rise)-22,'Кровельная сэндвич-панель','',1)+ld(X(W)+tw*k/2,Y(300),X(W)+tw*k+12,Y(300)+10,'Цокольная панель','',1);
 s+=T(40,236,'Конструкции каркаса показаны на листах КМ; пол — монолитная плита (КЖ-1). Толщины панелей условные, по расчёту калькулятора.',{sz:2.8});
 return s}
root.RSKAR={plan:plan,side:side,end:end,section:section}})(typeof window!=='undefined'?window:this);
