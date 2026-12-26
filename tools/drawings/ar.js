/* Архитектурные решения (АР): план, продольный фасад, торцевой фасад, разрез. Предварительно. */
(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'" stroke="#fff" stroke-width="0.9" paint-order="stroke" stroke-linejoin="round">'+esc(s)+'</text>'}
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
function colWarn(c,op){var st=c.step*1000,r=[],cw=((c.col&&c.col.b)||200)/2;op.forEach(function(o){if((o.wall!=='S'&&o.wall!=='N')||(o.t!=='w'&&o.t!=='v'))return;for(var i=0;i<c.nax;i++){var x=i*st;if(x>o.cx-o.w/2-cw&&x<o.cx+o.w/2+cw){r.push(o.mark+' (ось '+(i+1)+')');break}}});return r.length?'ВНИМАНИЕ: окно перед колонной: '+r.join(', ')+' — положение уточняется в проекте.':''}
function postWarn(c,op){var m=Math.max(0,Math.round((c.nPost||0)/2)),W=c.span*1000,r=[];if(!m)return '';op.forEach(function(o){if(o.wall!=='E'&&o.wall!=='W')return;for(var j=1;j<=m;j++){var v=j*W/(m+1);if(v>o.cx-o.w/2-100&&v<o.cx+o.w/2+100)r.push(o.mark)}});return r.length?'Проём '+r.join(', ')+' попадает на стойку торцевого фахверка:|стойка учтена по центру; её положение у проёма|уточняет конструктор (КМ-11); ригель проёма — на стойках обрамления.':''}
function missNote(op){var m=op.miss||{},p=[];if(m.g)p.push('ворот '+m.g);if(m.d)p.push('дверей '+m.d);if(m.w)p.push('окон '+m.w);return p.length?'ВНИМАНИЕ: не размещено в торце (нет места между стойками): '+p.join(', ')+'. Расположение уточняется в проекте.':''}
var LET={g:'В',d:'Д',w:'О',v:'Вт'};
function ops(c){var g=geo(c),W=g.W,Ln=c.length*1000,out=[],cnt={},seen={};
 if(c.items&&c.items.length){c.items.forEach(function(it){var t=it.kind==='gate'?'g':it.kind==='door'?'d':it.kind==='vit'?'v':'w',wl=it.wall,cx=(wl==='S'||wl==='N')?Math.round((it.c+c.length/2)*1000):Math.round((c.span/2-it.c)*1000);out.push({t:t,wall:wl,cx:cx,w:Math.round(it.w*1000),h:Math.round(it.h*1000),y:Math.round((it.y0||0)*1000)})});out.miss={g:0,d:0,w:0};out.fromSite=1}
 else{var a=openings(c);a.forEach(function(o){out.push({t:o.t,wall:'W',cx:Math.round(W-(o.x+o.w/2)),w:o.w,h:o.h,y:o.y||0})});out.miss=a.miss}
 var m=out.miss,fs=out.fromSite;
 out.sort(function(p,q){return p.wall<q.wall?-1:p.wall>q.wall?1:p.cx-q.cx});
 out.forEach(function(o){o.key=o.t+'|'+o.w+'|'+o.h+'|'+o.y;if(!seen[o.key]){cnt[o.t]=(cnt[o.t]||0)+1;seen[o.key]=LET[o.t]+cnt[o.t]}o.mark=seen[o.key]});
 out.miss=m;out.fromSite=fs;return out}
function wallOps(c,wall){var g=geo(c),W=g.W,Ln=c.length*1000;return ops(c).filter(function(o){return o.wall===wall}).map(function(o){var xl=wall==='S'?o.cx-o.w/2:wall==='N'?Ln-o.cx-o.w/2:wall==='W'?W-o.cx-o.w/2:o.cx-o.w/2;var r={};for(var k in o)r[k]=o[k];r.xl=xl;return r}).sort(function(p,q){return p.xl-q.xl})}
function panelLines(g,X,Y,k,x1,x2,s){for(var h=g.pb+1000;h<g.Hr;h+=1000)s+=L(X(x1),Y(h),X(x2),Y(h),0.08);return s}
function drawOps(arr,X,Y,k,total,yd,s){var seen={};
 arr.forEach(function(o,ix){var y0=o.y;s+=R(X(o.xl),Y(y0+o.h),o.w*k,o.h*k,'#fff',0.6);
  if(o.t==='g'||o.t==='d')s+=L(X(o.xl),Y(y0+o.h),X(o.xl+o.w),Y(y0),0.18)+L(X(o.xl),Y(y0),X(o.xl+o.w),Y(y0+o.h),0.18);
  else s+=L(X(o.xl),Y(y0+o.h/2),X(o.xl+o.w),Y(y0+o.h/2),0.18)+L(X(o.xl+o.w/2),Y(y0),X(o.xl+o.w/2),Y(y0+o.h),0.18);
  s+=T(X(o.xl+o.w/2),Y(y0+o.h)-2-(ix%2)*4.2,o.mark+(o.t==='w'||o.t==='v'?'  '+o.w+'×'+o.h+', низ '+lev(y0):''),{a:'middle',sz:2.4});
  if(!seen[o.key]){seen[o.key]=1;s+=dv(Y(y0),Y(y0+o.h),X(o.xl)-3,String(o.h),X(o.xl)-1)}});
 if(arr.length){var pts=[0];arr.forEach(function(o){pts.push(o.xl,o.xl+o.w)});pts.push(total);for(var i=0;i<pts.length-1;i++){if(pts[i+1]-pts[i]>1)s+=dh(X(pts[i]),X(pts[i+1]),yd,String(Math.round(pts[i+1]-pts[i])),yd-6)}}
 return s}
function geo(c){var W=c.span*1000,H=c.eave*1000,al=c.slope*Math.PI/180,rise=(W/2)*Math.tan(al),dTop=Math.round(((c.raf?c.raf.h:400)/2+20+300+(c.roofT||150))/Math.cos(al)),tw=(c.wallT||120),dc=Math.round((c.col?c.col.h:400)/2)+260;var pb=(c.plH>0)?Math.round(c.plH*1000):0;return {ex:Math.round((c.col?c.col.b:200)/2)+260+tw,pb:pb,W:W,H:H,al:al,rise:rise,dTop:dTop,tw:tw,dc:dc,Hr:H+dTop,Rr:H+rise+dTop}}
function plan(c){var g=geo(c),W=g.W,Ln=c.length*1000,k=(Ln*0.005<=300&&W*0.005<=120)?0.005:0.0025,x0=70,y0=60,s='',n=c.nax,st=c.step*1000;
 var X=function(v){return x0+v*k},Y=function(v){return y0+(W-v)*k},ex=Math.round((c.col?c.col.b:200)/2)+260+g.tw,dd=g.dc+g.tw;
 s+=T(220,24,'План на отм. 0,000',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 /* стены снаружи колонн: наружный и внутренний контур */
 s+=R(X(-ex),Y(W+dd),(Ln+2*ex)*k,(W+2*dd)*k,'none',0.8)+R(X(-ex+g.tw),Y(W+dd-g.tw),(Ln+2*ex-2*g.tw)*k,(W+2*dd-2*g.tw)*k,'none',0.3);
 var i;for(i=0;i<n;i++){var cs=Math.max(c.col.b*k,0.8),cd=Math.max(c.col.h*k,0.8);[0,W].forEach(function(yy){s+=R(X(i*st)-cs/2,Y(yy)-cd/2,cs,cd,'#000',0.2)})}
 for(i=0;i<n;i++)s+=L(X(i*st),Y(W)-12,X(i*st),Y(0)+12,0.18,'9 1.5 1.5 1.5')+C(X(i*st),Y(W)-15,3)+T(X(i*st),Y(W)-14,String(i+1),{a:'middle',sz:3});
 [['А',0],['Б',W]].forEach(function(a){s+=L(X(0)-12,Y(a[1]),X(Ln)+8,Y(a[1]),0.18,'9 1.5 1.5 1.5')+C(X(0)-15,Y(a[1]),3)+T(X(0)-15,Y(a[1])+1,a[0],{a:'middle',sz:3})});
 var op=ops(c);
 op.forEach(function(o){var hw=o.w*k,tw=g.tw*k,ln=0.5;
  if(o.wall==='S'||o.wall==='N'){var yB=o.wall==='S'?Y(-dd)-tw:Y(W+dd),xx=X(o.cx-o.w/2);s+=R(xx,yB-0.01,hw,tw+0.02,'#fff',0.15)+L(xx,yB,xx,yB+tw,ln)+L(xx+hw,yB,xx+hw,yB+tw,ln);
   if(o.t==='d')s+=L(xx,o.wall==='S'?yB+tw:yB,xx,o.wall==='S'?yB+tw+hw:yB-hw,0.2)+'<path d="M'+f(xx)+' '+f(o.wall==='S'?yB+tw+hw:yB-hw)+' A'+f(hw)+' '+f(hw)+' 0 0 1 '+f(xx+hw)+' '+f(o.wall==='S'?yB+tw:yB)+'" fill="none" stroke="#000" stroke-width="0.15"/>';
   s+=T(X(o.cx),o.wall==='S'?yB+tw+(o.t==='d'?hw+3:4):yB-(o.t==='d'?hw+2:2),o.mark,{a:'middle',sz:2.4})}
  else{var xB=o.wall==='W'?X(-ex):X(Ln+ex)-tw,yy=Y(o.cx+o.w/2);s+=R(xB-0.01,yy,tw+0.02,hw,'#fff',0.15)+L(xB,yy,xB+tw,yy,ln)+L(xB,yy+hw,xB+tw,yy+hw,ln);
   s+=T(o.wall==='W'?xB-2:xB+tw+2,yy+hw/2+1,o.mark,{a:o.wall==='W'?'end':'start',sz:2.4});
   if(o.t==='d')s+=L(o.wall==='W'?xB:xB+tw,yy,(o.wall==='W'?xB-hw:xB+tw+hw),yy,0.2)}});
 /* привязки проёмов к осям */
 var pS=op.filter(function(o){return o.wall==='S'}),pN=op.filter(function(o){return o.wall==='N'});
 function chainH(arr,yline,ext){if(!arr.length)return '';var pts=[0];arr.forEach(function(o){pts.push(o.cx-o.w/2,o.cx+o.w/2)});pts.push(Ln);var r='';for(var q=0;q<pts.length-1;q++)if(pts[q+1]-pts[q]>1)r+=dh(X(pts[q]),X(pts[q+1]),yline,String(Math.round(pts[q+1]-pts[q])),ext);return r}
 function chainV(arr,xline,ext){if(!arr.length)return '';var pts=[0];arr.sort(function(p,q){return p.cx-q.cx});arr.forEach(function(o){pts.push(o.cx-o.w/2,o.cx+o.w/2)});pts.push(W);var r='';for(var q=0;q<pts.length-1;q++)if(pts[q+1]-pts[q]>1)r+=dv(Y(pts[q+1]),Y(pts[q]),xline,(pts[q+1]-pts[q]>=950?String(Math.round(pts[q+1]-pts[q])):''),ext);return r}
 s+=chainH(pS,Y(0)+38,Y(0)+30)+chainH(pN,Y(W)-26,Y(W)-18)+chainV(op.filter(function(o){return o.wall==='W'}),X(0)-36,X(0)-32)+chainV(op.filter(function(o){return o.wall==='E'}),X(Ln)+40,X(Ln)+36);
 /* стойки фахверка торцов */
 var mP=Math.max(0,Math.round((c.nPost||0)/2));for(var jP=1;jP<=mP;jP++){var vP=jP*W/(mP+1);[X(0)-1,X(Ln)-1].forEach(function(xp){s+=R(xp,Y(vP)-1,2,2,'#000',0.15)})}
 /* линия разреза 1–1 по оси 2 */
 var xs=X(st);s+=L(xs,Y(W)-24,xs,Y(W)-16,1)+L(xs,Y(0)+16,xs,Y(0)+24,1)+T(xs+2,Y(W)-18,'1',{sz:3})+T(xs+2,Y(0)+22,'1',{sz:3});
var yb=Y(0)+22;for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),yb,String(st),Y(0)+8);
 s+=dh(X(0),X(Ln),yb+8,String(Ln),Y(0)+8)+dv(Y(W),Y(0),X(0)-24,String(W),X(0)-6);
var gx=60,gy=230,seenK={},rows=[['Поз.','Наименование','Кол.']];
 op.forEach(function(o){var r=seenK[o.key];if(!r){r=seenK[o.key]=[o.mark,(o.t==='g'?'Ворота секционные ':o.t==='d'?'Дверь наружная ':o.t==='v'?'Витраж ':'Окно ')+o.w+'×'+o.h+(o.y?', низ '+lev(o.y):''),0];rows.push(r)}r[2]++});
 if(rows.length===1)rows.push(['—','Проёмов нет','0']);
 s+=T(gx+40,gy-3,'Ведомость проёмов',{a:'middle',sz:3.2});
 rows.forEach(function(r,j){var yy=gy+j*6;s+=L(gx,yy,gx+80,yy,j?0.2:0.4)+T(gx+2,yy+4,r[0],{sz:2.8})+T(gx+12,yy+4,r[1],{sz:2.6})+T(gx+72,yy+4,String(r[2]),{sz:2.8})});
 var th=rows.length*6;s+=L(gx,gy+th,gx+80,gy+th,0.4)+L(gx,gy,gx,gy+th,0.4)+L(gx+80,gy,gx+80,gy+th,0.4)+L(gx+10,gy,gx+10,gy+th,0.2)+L(gx+70,gy,gx+70,gy+th,0.2);
 var ex2=gx+90;s+=T(ex2+35,gy-3,'Экспликация помещений',{a:'middle',sz:3.2})+L(ex2,gy,ex2+70,gy,0.4)+T(ex2+2,gy+4,'1  Производственно-складское',{sz:2.8})+T(ex2+2,gy+9,'Площадь по осям: '+num((c.length*c.span).toFixed(0))+' м²',{sz:2.8})+L(ex2,gy+11,ex2+70,gy+11,0.4);
 s+=T(ex2,gy+17,'Стены — сэндвич-панели толщиной '+g.tw+' мм',{sz:2.5})+T(ex2,gy+21,'снаружи колонн (КМ-9); низ панели '+(g.pb?lev(g.pb)+' (на цоколе)':'±0,000')+'.',{sz:2.5})+T(ex2,gy+25,'Проёмы — по расположению в проекте: юг = ось А, север = ось Б,',{sz:2.3})+T(ex2,gy+29,'восток = ось '+c.nax+', запад = ось 1. ■ — стойки фахверка.',{sz:2.3});
 var mn=missNote(op);if(mn)s+=T(gx,gy+rows.length*6+6,mn,{sz:2.5});var pw=postWarn(c,op);if(pw)pw.split('|').forEach(function(q,qi){s+=T(gx,gy+rows.length*6+10+qi*3.6,q,{sz:2.5})});var cwn=colWarn(c,op);if(cwn)s+=T(gx,gy+rows.length*6+18,cwn,{sz:2.5});
 return s}
function side(c,v){v=v||'A';var g=geo(c),Ln=c.length*1000,k=(Ln*0.005<=330)?0.005:0.0025,x0=210-Ln*k/2,yg=150,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},n=c.nax,st=c.step*1000,i;
 s+=T(220,24,(v==='B'?'Фасад '+n+'–1 (продольный, по оси Б)':'Фасад 1–'+n+' (продольный, по оси А)'),{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=L(X(-1500),Y(-150),X(Ln+1500),Y(-150),0.6)+R(X(-g.ex),Y(g.Hr),(Ln+2*g.ex)*k,(g.Hr+150)*k,'#fff',0.7)+R(X(-g.ex),Y(g.pb),(Ln+2*g.ex)*k,(g.pb+150)*k,'#d8d8d8',0.3);
 s+=L(X(-g.ex),Y(g.Hr),X(Ln+g.ex),Y(g.Hr),0.5)+L(X(0),Y(g.Rr),X(Ln),Y(g.Rr),0.3,'6 1.2');
 s+=L(X(-g.ex),Y(0),X(Ln+g.ex),Y(0),0.25);
 for(i=0;i<n;i++)s+=L(X(i*st),Y(g.Rr)-3,X(i*st),Y(0)+3,0.12,'2 1.2')+C(X(i*st),Y(g.Rr)-9,3)+T(X(i*st),Y(g.Rr)-8,String(v==='B'?n-i:i+1),{a:'middle',sz:3});
 s+=lvlm(X(Ln)+8,Y(0),'±0,000 (пол)')+T(X(Ln)+8,Y(-150)+4,'−0,150 (планировка, условно)',{sz:2.2})+lvlm(X(Ln)+8,Y(g.Hr),lev(g.Hr)+' (карниз)')+lvlm(X(Ln)+8,Y(g.Rr),lev(g.Rr)+' (конёк)');
 for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),Y(-150)+8,String(st),Y(-150)+2);
 s+=dh(X(0),X(Ln),Y(-150)+16,String(Ln),Y(-150)+2);
 s+=panelLines(g,X,Y,k,-g.ex,Ln+g.ex,'');
 s+=drawOps(wallOps(c,v==='B'?'N':'S'),X,Y,k,Ln,Y(-150)+24,'');
 s+=ld(X(st*1.5),Y(g.H*0.5),X(st*1.5)+10,Y(g.Hr)-26,'Стеновые сэндвич-панели, горизонтальная раскладка','',1)+ld(X(st*4.5),Y(-60),X(st*4.5)+12,Y(-150)+36,(g.pb?'Цоколь монолитный до '+lev(g.pb)+', панель выше; нижний отлив':'Низ панели ±0,000 (край плиты), нижний отлив'),'',1);
 s+=T(40,230,'Фасад по оси '+(v==='B'?'Б':'А')+(wallOps(c,v==='B'?'N':'S').length?': проёмы по расположению в проекте. Рабочая ширина панели ≈1000 мм (раскладка условно, уточняется по каталогу завода); свес кровли не предусмотрен.':' без проёмов. Рабочая ширина панели ≈1000 мм (раскладка условно); свес кровли не предусмотрен.')+' Ворота, двери и окна на торцах — листы 4 и 5. Отметки кровли — по верху кровельной панели.',{sz:2.6});
 s+=T(40,234,'Цвет и тип панелей уточняются заказчиком. Кровля — сэндвич-панели 150 мм по прогонам.',{sz:2.6});
 var cwn=colWarn(c,ops(c));if(cwn)s+=T(40,239,cwn,{sz:2.6});
 return s}
function end(c,far){var g=geo(c),W=g.W,k=(W*0.01<=300)?0.01:0.005,x0=210-W*k/2,yg=190,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},op=ops(c),i,arr=wallOps(c,far?'E':'W');
 s+=T(220,24,far?'Торцевой фасад по оси '+c.nax:'Торцевой фасад по оси 1',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 var ow=g.dc+g.tw,pp=[[-ow,-150],[-ow,g.Hr],[W/2,g.Rr],[W+ow,g.Hr],[W+ow,-150]];
 for(i=0;i<4;i++)s+=L(X(pp[i][0]),Y(pp[i][1]),X(pp[i+1][0]),Y(pp[i+1][1]),0.7);
 s+=R(X(-ow),Y(g.pb),(W+2*ow)*k,(g.pb+150)*k,'#d8d8d8',0.3)+L(X(-ow),Y(-150),X(W+ow),Y(-150),0.7)+L(X(-1500),Y(-150),X(W+1500),Y(-150),0.5)+L(X(-1500),Y(0),X(-ow),Y(0),0.15,'4 2')+L(X(-ow),Y(g.Hr),X(W+ow),Y(g.Hr),0.18,'9 1.5 1.5 1.5');
 s=panelLines(g,X,Y,k,-ow,W+ow,s);
 s+=T(X(-1700),Y(0)-0.8,'±0,000',{a:'end',sz:2.6})+T(X(-ow)-4,Y(g.Hr)-0.8,lev(g.Hr)+' (карниз)',{a:'end',sz:2.6})+T(X(W/2),Y(g.Rr)-2,lev(g.Rr)+' (конёк)',{a:'middle',sz:2.6});
 s+=T(X(-1700),Y(-150)+3,'−0,150',{a:'end',sz:2.6})+(g.pb?T(X(-1700),Y(g.pb)-0.8,lev(g.pb),{a:'end',sz:2.6}):'');
 s+=drawOps(arr,X,Y,k,W,Y(0)+24,'');
 (far?[['А',0],['Б',W]]:[['Б',0],['А',W]]).forEach(function(a){s+=L(X(a[1]),Y(g.Rr)-8,X(a[1]),Y(0)+4,0.18,'9 1.5 1.5 1.5')+C(X(a[1]),Y(g.Rr)-11,3)+T(X(a[1]),Y(g.Rr)-10,a[0],{a:'middle',sz:3})});
 s+=dh(X(0),X(W),Y(0)+16,String(W),Y(0)+2)+dv(Y(-150),Y(g.Rr),X(W+ow)+14,String(Math.round(g.Rr+150)),X(W+ow)+2)+dv(Y(-150),Y(g.Hr),X(W+ow)+22,String(Math.round(g.Hr+150)),X(W+ow)+2);
 var nt=['Вид снаружи: слева ось '+(far?'А':'Б')+', справа ось '+(far?'Б':'А')+'. '+(arr.length?'Проёмы — по расположению в проекте; стойки фахверка — по КМ.':'Глухой торец без проёмов; стойки фахверка — по КМ.'),(g.pb?'Цоколь до '+lev(g.pb)+', панели выше.':'Панели стоят на краю плиты (±0,000).')+' Планировка −0,150 (условно). Рабочая ширина панели ≈1000 мм. Свес кровли не предусмотрен.','Размеры проёмов — по настройкам калькулятора; ворота секционные, направляющие и привод не показаны. Высоты отсчитаны от пола ±0,000.'];
 var mn=missNote(op);if(mn)nt.push(mn);var pw=postWarn(c,op);if(pw)pw.split('|').forEach(function(q){nt.push(q)});
 nt.forEach(function(q,j){s+=T(40,226+j*4.4,q,{sz:2.6})});
 return s}
function roof(c){var g=geo(c),W=g.W,Ln=c.length*1000,k=(Ln*0.005<=300&&W*0.005<=120)?0.005:0.0025,x0=70,y0=60,s='',n=c.nax,st=c.step*1000;
 var X=function(v){return x0+v*k},Y=function(v){return y0+(W-v)*k},ex=Math.round((c.col?c.col.b:200)/2)+260+g.tw,dd=g.dc+g.tw;
 s+=T(220,24,'План кровли',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=R(X(-ex),Y(W+dd),(Ln+2*ex)*k,(W+2*dd)*k,'none',0.8);
 s+=L(X(-ex),Y(W/2),X(Ln+ex),Y(W/2),0.6)+T(X(Ln*0.85),Y(W/2)-1.5,'конёк '+lev(g.Rr),{sz:2.5});
 var i,m=Math.max(1,Math.round(Ln/st));
 for(i=0;i<n;i++)s+=L(X(i*st),Y(W)-12,X(i*st),Y(0)+12,0.18,'9 1.5 1.5 1.5')+C(X(i*st),Y(W)-15,3)+T(X(i*st),Y(W)-14,String(i+1),{a:'middle',sz:3});
 [['А',0],['Б',W]].forEach(function(a){s+=L(X(0)-12,Y(a[1]),X(Ln)+8,Y(a[1]),0.18,'9 1.5 1.5 1.5')+C(X(0)-15,Y(a[1]),3)+T(X(0)-15,Y(a[1])+1,a[0],{a:'middle',sz:3})});
 /* стрелки скатов: от конька к карнизу */
 [[0.45,0.08],[0.55,0.92]].forEach(function(p){var xa=X(Ln*0.3),y1=Y(W*p[0]),y2=Y(W*p[1]),sg=y2>y1?1:-1;s+=L(xa,y1,xa,y2,0.3)+'<polygon points="'+f(xa)+','+f(y2)+' '+f(xa-1.2)+','+f(y2-sg*4)+' '+f(xa+1.2)+','+f(y2-sg*4)+'" fill="#000"/>'+T(xa+3,(y1+y2)/2,'уклон '+c.slope+'° (≈'+Math.round(Math.tan(g.al)*100)+'%)',{sz:2.6})});
 /* прогоны: линии через 1,5 м по скату */
 var Ls=(W/2)/Math.cos(g.al),nz=Math.ceil(Ls/1500)+1,dyp=Ls/(nz-1)*Math.cos(g.al);for(i=1;i<nz-1;i++){var yy=i*dyp;s+=L(X(0),Y(yy),X(Ln),Y(yy),0.12,'3 1.5')+L(X(0),Y(W-yy),X(Ln),Y(W-yy),0.12,'3 1.5')}
 var yb=Y(0)+22;for(i=0;i<n-1;i++)s+=dh(X(i*st),X((i+1)*st),yb,String(st),Y(0)+8);
 s+=dh(X(0),X(Ln),yb+8,String(Ln),Y(0)+8)+dv(Y(W),Y(0),X(0)-24,String(W),X(0)-6)+dv(Y(W),Y(W/2),X(Ln)+30,String(W/2),X(Ln)+12);
 s+=ld(X(Ln*0.7),Y(W*0.8),X(Ln*0.7)+8,Y(W*0.8)-10,'Кровельные сэндвич-панели 150 мм, длинной стороной по скату','',1)+ld(X(Ln*0.55),Y(W*0.5),X(Ln*0.55)+10,Y(W*0.5)+30,'Коньковый узел: нащельник, герметизация','',1);
 s+=T(40,230,'Отметка карниза '+lev(g.Hr)+' (по оси колонны), конька '+lev(g.Rr)+' (по верху кровельной панели).',{sz:2.6});
 s+=T(40,234,'Прогоны Z300 — по КМ-10 (пунктир, по осям 1–'+n+', шаг не более 1,5 м по скату). Кровельная панель выступает за оси 1 и '+n+' до наружной грани стены (свес '+ex+' мм по панели, опора — '+(c.truss?'верхний пояс торцевой фермы':'торцевой ригель')+').',{sz:2.6});
 s+=T(40,238,'Водосток, снегозадержатели и кровельное ограждение — по проекту заказчика; на схеме не показаны. Предварительно.',{sz:2.6});
 return s}
function section(c){var g=geo(c),W=g.W,k=(W*0.01<=300)?0.01:0.005,x0=210-W*k/2,yg=185,s='',X=function(v){return x0+v*k},Y=function(v){return yg-v*k},tw=g.tw,dc=g.dc,pb=(c.roofT||150)/Math.cos(g.al);
 s+=T(220,24,'Разрез 1–1',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:'+Math.round(1/k),{a:'middle',sz:3});
 s+=L(X(-3000),Y(-150),X(W+3000),Y(-150),0.6)+R(X(-dc),Y(0),(W+2*dc)*k,150*k,'#eee',0.3)+R(X(-dc-tw),Y(g.pb),200*k,(g.pb+150)*k,'#d8d8d8',0.2)+R(X(W+dc+tw-200),Y(g.pb),200*k,(g.pb+150)*k,'#d8d8d8',0.2);
 /* колонны (контур), стены снаружи колонн, кровля по верху ригеля */
 var ch=(c.col?c.col.h:400);[0,W].forEach(function(p){s+=R(X(p-ch/2),Y(g.H),ch*k,g.H*k,'#fff',0.4)});
 s+=R(X(-dc-tw),Y(g.Hr),tw*k,(g.Hr-g.pb)*k,'#fff',0.5)+R(X(W+dc),Y(g.Hr),tw*k,(g.Hr-g.pb)*k,'#fff',0.5);
 var a1=[X(-dc-tw),Y(g.Hr)],a2=[X(W/2),Y(g.Rr)],a3=[X(W+dc+tw),Y(g.Hr)];
 s+=L(a1[0],a1[1],a2[0],a2[1],0.7)+L(a2[0],a2[1],a3[0],a3[1],0.7)+L(a1[0],a1[1]+pb*k,a2[0],a2[1]+pb*k,0.3)+L(a2[0],a2[1]+pb*k,a3[0],a3[1]+pb*k,0.3);
 s+=L(X(0),Y(g.H),X(W/2),Y(g.H+g.rise),0.2,'9 1.5 1.5 1.5')+L(X(W/2),Y(g.H+g.rise),X(W),Y(g.H),0.2,'9 1.5 1.5 1.5');
 [['Б',0],['А',W]].forEach(function(a){s+=L(X(a[1]),Y(0),X(a[1]),Y(g.Rr)-8,0.18,'9 1.5 1.5 1.5')+C(X(a[1]),Y(g.Rr)-11,3)+T(X(a[1]),Y(g.Rr)-10,a[0],{a:'middle',sz:3})});
 if(c.truss&&c.truss.d){var td=c.truss.d,tn=td.nodes;td.members.forEach(function(m){var A=tn[m.a],B=tn[m.b];s+=L(X(A.x),Y(g.H+A.y),X(B.x),Y(g.H+B.y),m.type==='web'?0.2:0.5)});var bn=tn.filter(function(n){return n.k==='B1'})[0];s+=ld(X(bn.x),Y(g.H+bn.y),X(bn.x)+16,Y(g.H+bn.y)+22,'Ферма Ф1: низ нижнего пояса у опоры '+lev(g.H+bn.y-60),'свободная высота под фермой меньше высоты стены, см. КМ-6',1)}
 var xr=X(W+dc+tw)+8;
 s+=lvlm(xr,Y(0),'±0,000')+lvlm(xr,Y(g.Hr),lev(g.Hr)+' (карниз, по оси колонны)')+lvlm(xr,Y(g.Rr),lev(g.Rr)+' (верх кровли по коньку)');
 s+=dh(X(0),X(W),Y(0)+10,String(W),Y(0)+2)+dv(Y(0),Y(g.H),X(-dc-tw)-10,String(g.H),X(-dc-tw)-2)+T(X(W/2),Y(g.Rr)-14,'уклон кровли '+c.slope+'°',{a:'middle',sz:3});
 s+=ld(X(-dc-tw/2),Y(g.H*0.55),X(-dc-tw)-22,Y(g.H*0.55)-14,'Стеновая сэндвич-панель '+g.tw+' мм','',-1)+ld(X(W/2)+10,Y(g.Rr)+pb*k/2,X(W/2)+34,Y(g.Rr)-24,'Кровельная сэндвич-панель '+(c.roofT||150)+' мм','по прогонам Z300',1)+ld(X(-dc/2),Y(g.H*0.2),X(-dc)-24,Y(g.H*0.2)+12,'Колонна К1 (контур), см. КМ','',-1);
 s+=T(40,236,'Конструкции каркаса — на листах КМ; пол — монолитная плита (КЖ-1). Отметки кровли — по верху кровельной панели; оси '+(c.truss?'верхнего пояса фермы':'ригеля')+' — по КМ-4.',{sz:2.6});
 return s}
root.RSKAR={wallOps:wallOps,plan:plan,side:side,end:end,roof:roof,section:section}})(typeof window!=='undefined'?window:this);
