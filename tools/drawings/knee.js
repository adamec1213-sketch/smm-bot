/* карниз и конёк: прямой геометрический вывод (оси в мм, y вверх) */
(function(root){'use strict';
var K='#000',f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'"'+(o.rot?' transform="rotate('+o.rot+' '+f(x)+' '+f(y)+')"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,o){o=o||{};return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="'+K+'" stroke-width="'+(o.w||0.25)+'"'+(o.d?' stroke-dasharray="'+o.d+'"':'')+'/>'}
function PG(pts,o){o=o||{};return '<polygon points="'+pts.map(function(p){return f(p[0])+','+f(p[1])}).join(' ')+'" fill="#fff" stroke="'+K+'" stroke-width="'+(o.w||0.5)+'" stroke-linejoin="round"/>'}
function C(x,y,r,o){o=o||{};return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(o.fill||'none')+'" stroke="'+K+'" stroke-width="'+(o.w||0.25)+'"/>'}
function R(x,y,w,h,o){o=o||{};return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(o.fill||'none')+'" stroke="'+K+'" stroke-width="'+(o.w||0.25)+'"'+(o.d?' stroke-dasharray="'+o.d+'"':'')+'/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,{w:0.45})}
var AX='9 1.5 1.5 1.5';
function lead(px,py,ex,ey,up,dn,dir){dir=dir||1;var w=Math.max((up||'').length,(dn||'').length)*1.3+2;return L(px,py,ex,ey,{w:0.18})+C(px,py,0.45,{fill:K,w:0.1})+L(ex,ey,ex+dir*w,ey,{w:0.18})+T(dir>0?ex+0.8:ex-0.8,ey-0.8,up,{sz:2.4,a:dir>0?'start':'end'})+(dn?T(dir>0?ex+0.8:ex-0.8,ey+2.6,dn,{sz:2.4,a:dir>0?'start':'end'}):'')}
function dimAl(a,b,off,lab,nrm){/* размер вдоль отрезка ab, сдвиг off по нормали nrm (в мм листа) */var ax=a[0]+nrm[0]*off,ay=a[1]+nrm[1]*off,bx=b[0]+nrm[0]*off,by=b[1]+nrm[1]*off,ang=Math.atan2(by-ay,bx-ax)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;var mx=(ax+bx)/2,my=(ay+by)/2,ex=-Math.sin(ang*Math.PI/180),ey=Math.cos(ang*Math.PI/180);
 return L(a[0],a[1],ax+nrm[0]*1.5,ay+nrm[1]*1.5,{w:0.14})+L(b[0],b[1],bx+nrm[0]*1.5,by+nrm[1]*1.5,{w:0.14})+L(ax,ay,bx,by,{w:0.18})+tk(ax,ay)+tk(bx,by)+T(mx+ex*-0.9,my+ey*-0.9,lab,{a:'middle',sz:2.5,rot:ang})}
function xs(x1,y1,x2,y2){var n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/1.4)),s='';for(var i=0;i<=n;i++){var x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n;s+=L(x-0.5,y-0.5,x+0.5,y+0.5,{w:0.18})+L(x-0.5,y+0.5,x+0.5,y-0.5,{w:0.18})}return s}
function isect(p,d,q,e){var den=d[0]*e[1]-d[1]*e[0],t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/den;return [p[0]+d[0]*t,p[1]+d[1]*t]}
function brk(x,y,w){return '<polyline points="'+f(x)+','+f(y)+' '+f(x+w*0.35)+','+f(y)+' '+f(x+w*0.45)+','+f(y-2.2)+' '+f(x+w*0.55)+','+f(y+2.2)+' '+f(x+w*0.65)+','+f(y)+' '+f(x+w)+','+f(y)+'" fill="none" stroke="'+K+'" stroke-width="0.3"/>'}
function table(tx,ty,rows,W){var s='',y=ty;rows.forEach(function(r,i){var t=String(r[1]),ln=[],cur='';t.split(' ').forEach(function(w){if((cur+' '+w).trim().length>74){ln.push(cur);cur=w}else cur=(cur+' '+w).trim()});ln.push(cur);var h=5.4+(ln.length-1)*3.2;s+=L(tx,y,tx+W,y,{w:i==0?0.5:0.2})+T(tx+2,y+3.9,r[0],{sz:2.6})+T(tx+W-6,y+3.9,r[2],{sz:2.6,a:'middle'});ln.forEach(function(l,k){s+=T(tx+14,y+3.9+k*3.2,l,{sz:2.5})});y+=h});return s+L(tx,y,tx+W,y,{w:0.5})+L(tx,ty,tx,y,{w:0.5})+L(tx+12,ty,tx+12,y,{w:0.2})+L(tx+W-12,ty,tx+W-12,y,{w:0.2})+L(tx+W,ty,tx+W,y,{w:0.5})}
function notes(a,x,y){var s=T(x,y,'Примечания:',{sz:3});a.forEach(function(t,i){s+=T(x,y+5+i*4,(i+1)+'. '+t,{sz:2.5})});return s}
/* фланцевый стык: вид на пластину, длина вдоль линии стыка */
function flangeView(X,Y,k,len,bp,rows,gauge,hole,prof,tfTop,tfBot,webOff,lab){var s='',y0=Y-len*k/2;
 s+=T(X,y0-9,lab||'Вид А',{a:'middle',sz:3.2})+R(X-bp*k/2,y0,bp*k,len*k,{w:0.6});
 var ry=function(v){return y0+v*k};
 s+=R(X-prof.b*k/2,ry(webOff),prof.b*k,tfTop*k,{w:0.3,d:'1.6 1'});
 rows.forEach(function(v){[-1,1].forEach(function(e){s+=C(X+e*gauge*k/2,ry(v),hole*k/2,{w:0.35})+L(X+e*gauge*k/2-2,ry(v),X+e*gauge*k/2+2,ry(v),{w:0.12})+L(X+e*gauge*k/2,ry(v)-2,X+e*gauge*k/2,ry(v)+2,{w:0.12})})});
 s+=L(X,y0-3,X,y0+len*k+3,{w:0.18,d:AX});
 var xr=X+bp*k/2+8;for(var i=0;i<rows.length-1;i++){var a=ry(rows[i]),b=ry(rows[i+1]);s+=L(xr,a,xr,b,{w:0.18})+tk(xr,a)+tk(xr,b)+T(xr-0.9+((b-a)<4.2&&i%2?4.2:0),(a+b)/2,String(Math.round(rows[i+1]-rows[i])),{a:'middle',sz:2.4,rot:-90})}
 s+=L(xr,y0,xr,ry(rows[0]),{w:0.18})+tk(xr,y0)+tk(xr,ry(rows[0]))+T(xr-0.9+(rows[0]*k<4.2?4.2:0),(y0+ry(rows[0]))/2,String(Math.round(rows[0])),{a:'middle',sz:2.4,rot:-90});
 var yl=ry(rows[rows.length-1]);s+=L(xr,yl,xr,y0+len*k,{w:0.18})+tk(xr,yl)+tk(xr,y0+len*k)+T(xr-0.9+((len-rows[rows.length-1])*k<4.2?4.2:0),(yl+y0+len*k)/2,String(Math.round(len-rows[rows.length-1])),{a:'middle',sz:2.4,rot:-90});
 var xl=X-bp*k/2-8;s+=L(xl,y0,xl,y0+len*k,{w:0.18})+tk(xl,y0)+tk(xl,y0+len*k)+T(xl-0.9,Y,String(Math.round(len)),{a:'middle',sz:2.4,rot:-90});
 var yb=y0+len*k+8;s+=L(X-bp*k/2,yb,X+bp*k/2,yb,{w:0.18})+tk(X-bp*k/2,yb)+tk(X+bp*k/2,yb)+T(X,yb-0.8,String(bp),{a:'middle',sz:2.5});
 yb+=7;s+=L(X-gauge*k/2,yb,X+gauge*k/2,yb,{w:0.18})+tk(X-gauge*k/2,yb)+tk(X+gauge*k/2,yb)+T(X,yb-0.8,String(gauge),{a:'middle',sz:2.5});
 s+=lead(X+gauge*k/2,ry(rows[0]),X+bp*k/2+20,y0-12,'Отв. ⌀'+hole,'',1);
 return s}
function rowsFor(len,tfr,ext,hr,bd){var e0=Math.ceil(2.2*(bd||24)/5)*5,r=[e0,ext+tfr+110],a=ext+tfr+110,b=len-ext-tfr-65;var n=Math.max(1,Math.ceil((b-a)/150));r=[e0,Math.round(a)];for(var i=1;i<n;i++)r.push(Math.round(a+(b-a)*i/n));r.push(Math.round(b),Math.round(len)-e0);return r}
/* ============ карниз ============ */
function pickK(w){var a=[0.2,0.1,0.0667,0.05,0.04,0.02];for(var i=0;i<a.length;i++)if(a[i]<=w+1e-9)return a[i];return 0.02}
function isec(cx,cy,h,b,tw,tf,k,up){/* двутавр в сечении; up — стенка вертикальна (ригель), иначе стенка горизонтальна (колонна) */
 var p=[[-b/2,-h/2],[b/2,-h/2],[b/2,-h/2+tf],[tw/2,-h/2+tf],[tw/2,h/2-tf],[b/2,h/2-tf],[b/2,h/2],[-b/2,h/2],[-b/2,h/2-tf],[-tw/2,h/2-tf],[-tw/2,-h/2+tf],[-b/2,-h/2+tf]];
 return PG(p.map(function(q){var x=up?q[0]:q[1],y=up?q[1]:q[0];return [cx+x*k,cy+y*k]}),{w:0.5})}
function cutMark(a,b,lab,dir){/* линия разреза a–b (лист), стрелки в сторону dir */return L(a[0],a[1],b[0],b[1],{w:0.4,d:'5 1 1 1'})+[a,b].map(function(p){var q=[p[0]+dir[0]*5,p[1]+dir[1]*5];return L(p[0],p[1],q[0],q[1],{w:0.5})+'<polygon points="'+f(q[0])+','+f(q[1])+' '+f(q[0]-dir[0]*2+dir[1]*0.8)+','+f(q[1]-dir[1]*2-dir[0]*0.8)+' '+f(q[0]-dir[0]*2-dir[1]*0.8)+','+f(q[1]-dir[1]*2+dir[0]*0.8)+'" fill="#000"/>'+T(q[0]+dir[0]*3-1,q[1]+dir[1]*3+1,lab,{sz:3.2})}).join('')}
function nodeNo(x,y,n){return C(x,y,3.2,{w:0.35})+T(x,y+1.1,String(n),{a:'middle',sz:3.2})}
function eave(ctx){var col=ctx.col,raf=ctx.raf,al=ctx.slope*Math.PI/180,c=Math.cos(al),u=[Math.cos(al),Math.sin(al)],n=[-Math.sin(al),Math.cos(al)],hc=col.h,hr=raf.h,s='';
 var Lc=Math.round(Math.max(hc*0.9,600)/50)*50,Lr=Math.round((hr*1.3+250)/50)*50,up=hr/2/c+(Lr+hc/2)*Math.tan(al)+60;
 var k=pickK(Math.min(215/(hc+Lr*c+80),132/(up+Lc)));ctx.ke=k;var scL='1:'+Math.round(1/k);
 var X0=52+hc/2*k,Y0=34+up*k,P=function(p){return [X0+p[0]*k,Y0-p[1]*k]};
 s+='<text x="26" y="15" font-size="5">Узел карниза (колонна — ригель)</text>'+T(26,20,'Фланцевое соединение на высокопрочных болтах, вута. Масштаб '+scL,{sz:2.8});
 var cx0=-hc/2,cx1=hc/2;/* внешняя и внутренняя грани колонны */
 var Oup=[cx0,cx0*Math.tan(al)+(hr/2)/c];/* верхняя линия ригеля у внешней грани колонны */
 var Ilo=[cx1,cx1*Math.tan(al)-(hr/2)/c];/* нижняя линия ригеля у внутренней грани */
 var col_=col,raf_=raf;
 /* колонна */
 s+=PG([[cx0,-Lc],[cx1,-Lc],Ilo,Oup].map(P));
 var brkC=function(y){var a=P([cx0,y]),b=P([cx1,y]);return '<rect x="'+f(a[0]-1)+'" y="'+f(a[1]-1.2)+'" width="'+f(b[0]-a[0]+2)+'" height="2.4" fill="#fff" stroke="none"/>'+brk(a[0]-2,a[1]-1.4,b[0]-a[0]+4)+brk(a[0]-2,a[1]+1.4,b[0]-a[0]+4)};
 s+=brkC(-Lc+0);
 /* ригель */
 var m0=[Math.abs(Math.cos(Math.atan2(Ilo[1]-Oup[1],Ilo[0]-Oup[0])+Math.PI/2)),0];m0=(function(){var dx=Ilo[0]-Oup[0],dy=Ilo[1]-Oup[1],l=Math.hypot(dx,dy),q=[dy/l,-dx/l];return q[0]<0?[-q[0],-q[1]]:q})();
 var topP=function(t){return [Oup[0]+u[0]*t,Oup[1]+u[1]*t]},botP=function(t){return [Ilo[0]+u[0]*t,Ilo[1]+u[1]*t]};
 var sh=ctx.tpE+2,t0=sh/(m0[0]*u[0]+m0[1]*u[1]),Tend=(Ilo[0]*u[0]+Ilo[1]*u[1])+t0+900+330,tEndTop=[u[0]*Tend+n[0]*hr/2,u[1]*Tend+n[1]*hr/2],tEndBot=[u[0]*Tend-n[0]*hr/2,u[1]*Tend-n[1]*hr/2];
 s+=PG([Oup,tEndTop,tEndBot,Ilo].map(P));
 var a1=P(tEndTop),a2=P(tEndBot);s+='<line x1="'+f(a1[0])+'" y1="'+f(a1[1])+'" x2="'+f(a2[0])+'" y2="'+f(a2[1])+'" stroke="#000" stroke-width="0.3" stroke-dasharray="4 0.8 0.8 0.8"/>';
 /* торцевые пластины (две) по линии Oup–Ilo */
 var d=[Ilo[0]-Oup[0],Ilo[1]-Oup[1]],dl=Math.hypot(d[0],d[1]),dd=[d[0]/dl,d[1]/dl],m=[dd[1],-dd[0]];if(m[0]<0)m=[-m[0],-m[1]];
 var ext=130,A=[Oup[0]-dd[0]*ext,Oup[1]-dd[1]*ext],B=[Ilo[0]+dd[0]*ext,Ilo[1]+dd[1]*ext],tp=ctx.tpE;
 var plL=[A,B,[B[0]-m[0]*tp,B[1]-m[1]*tp],[A[0]-m[0]*tp,A[1]-m[1]*tp]],plR=[A,B,[B[0]+m[0]*tp,B[1]+m[1]*tp],[A[0]+m[0]*tp,A[1]+m[1]*tp]];
 s+=PG(plL.map(P),{w:0.7})+PG(plR.map(P),{w:0.7});
 /* вута: нижняя полка, треугольный отсек под ригелем */
 
 var S0=[Ilo[0]+m[0]*sh,Ilo[1]+m[1]*sh],tS=sh/(m[0]*u[0]+m[1]*u[1]),Sv=botP(tS),Ev=botP(tS+900),Bv=[Sv[0]+dd[0]*100,Sv[1]+dd[1]*100],hv=[Sv,Ev,Bv];s+=PG(hv.map(P),{w:0.6});
 /* рёбра колонны на уровне полок ригеля (по грани полок) */
 var tfc=col.tf,tfr=raf.tf,cutY=function(x){return Oup[1]+(x-cx0)*(Ilo[1]-Oup[1])/(cx1-cx0)};
 var rib=[Ilo[1]-60,cutY(cx0+tfc+0.5*(hc-2*tfc))-22];
 rib.forEach(function(yy,ri){var xe=Math.min(cx1-tfc,cx0+(yy+5-Oup[1])*(cx1-cx0)/(Ilo[1]-Oup[1])-85),a=P([cx0+tfc,yy+5]);s+=R(a[0],a[1],(xe-cx0-tfc)*k,10*k,{w:0.5,fill:'#fff'});if(ri==1){var pq=P([cx0+tfc,yy]);s+=lead(pq[0],pq[1],pq[0]-5,pq[1]+13,'Ребро t10','поз. 5, шаг '+Math.round(rib[1]-rib[0]),-1)}});
 /* болты: ряды вдоль стыка */
 ctx.lenE=Math.round(dl+2*ext);var L0=ctx.lenE,bd=ctx.bdE,hole=bd+2,Sx=function(v){return [A[0]+dd[0]*v,A[1]+dd[1]*v]};
 var rows=rowsFor(L0,tfr,ext,hr,bd);ctx.nRowsE=rows.length;
 var phi=Math.atan2(-dd[1],dd[0])+al,wOff=Math.round(ext+tp/Math.tan(phi));
 rows.forEach(function(v){var c0=Sx(v),w=[dd[0]*bd/2,dd[1]*bd/2],a=[c0[0]-m[0]*(tp+4+10+3),c0[1]-m[1]*(tp+4+10+3)],b=[c0[0]+m[0]*(tp+4+14+4),c0[1]+m[1]*(tp+4+14+4)];
  s+=PG([[a[0]-w[0],a[1]-w[1]],[a[0]+w[0],a[1]+w[1]],[b[0]+w[0],b[1]+w[1]],[b[0]-w[0],b[1]-w[1]]].map(P),{w:0.3});
  [[-1,10],[1,14]].forEach(function(e){var sg=e[0],p0=[c0[0]+m[0]*sg*tp,c0[1]+m[1]*sg*tp],p1=[c0[0]+m[0]*sg*(tp+4),c0[1]+m[1]*sg*(tp+4)],p2=[c0[0]+m[0]*sg*(tp+4+e[1]),c0[1]+m[1]*sg*(tp+4+e[1])],ww=[dd[0]*bd*0.95,dd[1]*bd*0.95],wh=[dd[0]*bd*0.8,dd[1]*bd*0.8];
   s+=PG([[p0[0]-ww[0],p0[1]-ww[1]],[p0[0]+ww[0],p0[1]+ww[1]],[p1[0]+ww[0],p1[1]+ww[1]],[p1[0]-ww[0],p1[1]-ww[1]]].map(P),{w:0.3})+PG([[p1[0]-wh[0],p1[1]-wh[1]],[p1[0]+wh[0],p1[1]+wh[1]],[p2[0]+wh[0],p2[1]+wh[1]],[p2[0]-wh[0],p2[1]-wh[1]]].map(P),{w:0.3})});});
 /* ось колонны */
 s+=L.apply(null,P([0,-Lc+60]).concat(P([0,Oup[1]+60])).concat([{w:0.18,d:AX}]));
 /* ось ригеля */
 var ax0=P([-hc/2-40,(-hc/2-40)*Math.tan(al)]),ax1=P([cx0+(Lr+hc/2)*c-60,(cx0+(Lr+hc/2)*c-60)*Math.tan(al)]);s+=L(ax0[0],ax0[1],ax1[0],ax1[1],{w:0.18,d:AX});
 /* номер узла и линии разрезов */
 s+=nodeNo(210,17,1)+T(215,18,'— узел карниза (поз. 1–6)',{sz:2.6});
 var ycut=-Lc*0.8,c1a=P([cx0-70,ycut]),c1b=P([cx1+260,ycut]);s+=cutMark(c1a,c1b,'1',[0,-1]);
 var tcut=Tend-165,Cc=[u[0]*tcut,u[1]*tcut],q0=[Cc[0]+n[0]*(hr/2+70),Cc[1]+n[1]*(hr/2+70)],q1=[Cc[0]-n[0]*(hr/2+70),Cc[1]-n[1]*(hr/2+70)];s+=cutMark(P(q0),P(q1),'2',[u[0],-u[1]]);
 var aS=Sx(ext*0.5),aP=P([aS[0]-m[0]*330,aS[1]-m[1]*330]),aQ=P([aS[0]-m[0]*90,aS[1]-m[1]*90]);s+=L(aP[0],aP[1],aQ[0],aQ[1],{w:0.5})+'<polygon points="'+f(aQ[0])+','+f(aQ[1])+' '+f(aQ[0]-2.4*m[0]+0.8*m[1])+','+f(aQ[1]+2.4*m[1]+0.8*m[0])+' '+f(aQ[0]-2.4*m[0]-0.8*m[1])+','+f(aQ[1]+2.4*m[1]-0.8*m[0])+'" fill="#000"/>'+T(aP[0]-4,aP[1]-1,'А',{sz:3.4});
 /* выноски */
 var pc=P([cx0+tfc/2,-Lc*0.9]);s+=lead(pc[0],pc[1],pc[0]-7,pc[1]+14,'Колонна '+col.name,'ГОСТ 35087',-1);
 var pr=P(topP(Lr*0.85));s+=lead(pr[0],pr[1],pr[0]-4,pr[1]-16,'Ригель '+raf.name,'ГОСТ 35087',1);
 var pa=P(Sx(rows[1]));var pa2=P([A[0]-m[0]*tp/2,A[1]-m[1]*tp/2]);s+=lead(pa2[0],pa2[1],pa2[0]-4,pa2[1]-14,'2 пластины t'+tp+', С345','поз. 3',1);
 var sb=Sx(rows[rows.length-2]),pb=P([sb[0]+m[0]*(tp+8),sb[1]+m[1]*(tp+8)]);s+=lead(pb[0],pb[1],pb[0]+8,pb[1]+38,'Болты М'+bd+' кл. 10.9 ('+(rows.length*2)+' шт.)','ГОСТ Р 52644, поз. 4',1);
 var Hh5=Math.round(Math.hypot(Sv[0]-Bv[0],Sv[1]-Bv[1])/5)*5;var ph=P([(Sv[0]+Ev[0]+Bv[0])/3,(Sv[1]+Ev[1]+Bv[1])/3]);s+=lead(ph[0],ph[1],ph[0]+14,ph[1]+30,'Вута t8, С255','поз. 6: стороны 900 (по полке) и 100 (по пластине)',1);

 /* размеры */
 var yb=P([0,-Lc])[1]+9;s+=L(P([cx0,-Lc])[0],yb,P([cx1,-Lc])[0],yb,{w:0.18})+tk(P([cx0,-Lc])[0],yb)+tk(P([cx1,-Lc])[0],yb)+T(P([0,-Lc])[0],yb-1,String(hc),{a:'middle',sz:2.5});
 s+=dimAl(P(Sv),P(Ev),9,'900',[0,1]);
  var pu=P([u[0]*900,u[1]*900+60]);s+=T(pu[0],pu[1],'уклон '+ctx.slope+'°',{sz:2.5});
 /* вид А: пластина по линии стыка */
 ctx.fvE=[L0,Math.round(Math.max(col.b,raf.b)+30),rows,Math.round(raf.b*0.55/10)*10,hole,raf,tfr,0,wOff];
 var kv=Math.min(k,0.05);s+=flangeView(345,122,kv,L0,Math.round(Math.max(col.b,raf.b)+30),rows,Math.round(raf.b*0.55/10)*10,hole,raf,tfr,0,wOff);
 /* сечения */
 var ks=Math.min(k,0.05);
 s+=T(232,172,'Сечение 1–1',{sz:3.2})+isec(232+hc*ks/2,172+8+col.b*ks/2,hc,col.b,col.tw,col.tf,ks,false)+T(232,172+10+col.b*ks+4,col.name+': h='+hc+', b='+col.b+', tw='+col.tw+', tf='+col.tf,{sz:2.2});
 s+=T(290,172,'Сечение 2–2',{sz:3.2})+isec(290+raf.b*ks/2+16,172+8+hr*ks/2,hr,raf.b,raf.tw,raf.tf,ks,true)+T(290,172+10+hr*ks+4,raf.name+': h='+hr+', b='+raf.b+', tw='+raf.tw+', tf='+raf.tf,{sz:2.2});
 var tb=[['Поз.','Наименование','Кол.'],['1','Колонна '+col.name+' ГОСТ 35087-2024','1'],['2','Ригель '+raf.name+' ГОСТ 35087-2024','1'],['3','Пластина торцевая t'+tp+', сталь С345','2'],['4','Болт М'+bd+' кл. 10.9 ГОСТ Р 52644-2006, гайка ГОСТ Р 52643-2006, шайбы ГОСТ Р 52646-2006',String(rows.length*2)],['5','Ребро жёсткости колонны t10, сталь С255','4'],['6','Вута, t8, сталь С255','1']];
 s+=table(26,178,tb,175)+notes(['Сварка ручная дуговая по ГОСТ 5264-80, электроды Э50А; катеты — по расчёту.','Высокопрочные болты затягивать на усилие по проекту; контактные поверхности очистить.','Узел типовой: размеры пластин, число болтов и швы уточняет конструктор.','Вута поз. 6 показана условно, в расчёте не учтена; необходимость, высоту и нижний пояс назначает конструктор.','Швы приварки пластин: стенка — ГОСТ 5264-80-Т3-Δ6, полки — полный провар.','Верхнее ребро поз. 5 срезается по плоскости стыка (подрезка по месту); в спецификации — полная длина.'],26,226);
 return s}
function ridge(ctx){var raf=ctx.raf,al=ctx.slope*Math.PI/180,c=Math.cos(al),sn=Math.sin(al),hr=raf.h,tfr=raf.tf,Lr0=Math.round((hr*1.3+150)/50)*50,k=pickK(Math.min(235/(2*Lr0*c+200),120/(hr/c+2*Lr0*sn+300))),X0=150,Y0=102,P=function(p){return [X0+p[0]*k,Y0-p[1]*k]},s='';
 s+='<text x="26" y="15" font-size="5">Узел конька (ригель — ригель)</text>'+T(26,20,'Фланцевое соединение на высокопрочных болтах. Масштаб 1:'+Math.round(1/k),{sz:2.8});
 var yu=hr/2/c,yl=-hr/2/c,tp=ctx.tpR,ext=80,Lr=Lr0,bd=ctx.bdR,hole=bd+2;
 var rafter=function(sg){var dir=[sg*c,-sn],n=[sg*sn,c];/* n — вверх от оси */
  var up=[0,yu],lo=[0,yl],E=function(p,t){return [p[0]+dir[0]*t,p[1]+dir[1]*t]};
  var o=sg*tp; var sh=function(p){return [p[0]+o,p[1]]};
  var poly=[up,E(up,Lr),E(lo,Lr),lo].map(sh);var out=PG(poly.map(P));var z0=P(poly[1]),z1=P(poly[2]),zn=[(z1[1]-z0[1]),-(z1[0]-z0[0])],zl=Math.hypot(zn[0],zn[1]);zn=[zn[0]/zl,zn[1]/zl];var zp=[z0];for(var zi=1;zi<=8;zi++){var zt=zi/8,zq=[z0[0]+(z1[0]-z0[0])*zt,z0[1]+(z1[1]-z0[1])*zt],zo=(zi%2?1:-1)*1.3*(zi<8?1:0);zp.push([zq[0]+zn[0]*zo,zq[1]+zn[1]*zo])}out+='<polygon points="'+zp.map(function(q){return f(q[0])+','+f(q[1])}).join(' ')+' '+f(z1[0])+','+f(z1[1])+'" fill="#fff" stroke="none"/><polyline points="'+zp.map(function(q){return f(q[0])+','+f(q[1])}).join(' ')+'" fill="none" stroke="#000" stroke-width="0.4"/>';
  var upI=function(t){var q=E(up,t);return [q[0]+o-n[0]*tfr*0,q[1]-tfr/c]},loI=function(t){var q=E(lo,t);return [q[0]+o,q[1]+tfr/c]};
  out+=L.apply(null,P(upI(0)).concat(P(upI(Lr))))+L.apply(null,P(loI(0)).concat(P(loI(Lr))));return out};
 s+=rafter(-1)+rafter(1);
 /* пластины */
 var A=yu+ext,B=yl-ext;ctx.lenR=Math.round(A-B);
 [[-tp,0],[0,tp]].forEach(function(r){var p=P([r[0],A]),q=P([r[1],B]);s+=R(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]),{w:0.7})});
 var rows=rowsFor(A-B,tfr/c,ext,hr,bd);ctx.nRowsR=rows.length;
 rows.forEach(function(v){var y=A-v,a=P([-tp-50,y]),b=P([tp+50,y]);
  var xa=P([-tp-4-10-3,y]),xb=P([tp+4+14+4,y]);s+=R(xa[0],xa[1]-bd*k/2,xb[0]-xa[0],bd*k,{w:0.3});
  [[-1,'head'],[1,'nut']].forEach(function(e){var sg=e[0],p0=P([sg*tp,y]),p1=P([sg*(tp+4),y]),p2=P([sg*(tp+4+(e[1]=='head'?10:14)),y]);
   s+=R(Math.min(p0[0],p1[0]),p0[1]-bd*0.95*k,Math.abs(p1[0]-p0[0]),bd*1.9*k,{w:0.3})+R(Math.min(p1[0],p2[0]),p1[1]-bd*0.8*k,Math.abs(p2[0]-p1[0]),bd*1.6*k,{w:0.3})})});
 s+=L.apply(null,P([0,A+30]).concat(P([0,B-30])).concat([{w:0.18,d:AX}])).replace('[object Object]','');
 /* выноски */
 var pr=P([300*c+tp,yu-300*sn]);s+=lead(pr[0],pr[1]-1,pr[0]+40,pr[1]-50,'Ригель '+raf.name,'ГОСТ 35087',1);
 var pp=P([tp/2,A-20]);s+=lead(pp[0],pp[1],pp[0]-30,pp[1]-30,'t'+tp+', С345 (2 шт.)','',-1);
 var pb=P([tp+10,A-rows[1]]);s+=lead(pb[0],pb[1],pb[0]+20,pb[1]+60,'Болты М'+bd+' кл. 10.9','ГОСТ Р 52644 ('+(rows.length*2)+' шт.)',1);
 var aA=P([-tp-330,A-20]),aB=P([-tp-90,A-20]);s+=L(aA[0],aA[1],aB[0],aB[1],{w:0.5})+'<polygon points="'+f(aB[0])+','+f(aB[1])+' '+f(aB[0]-2.4)+','+f(aB[1]+0.8)+' '+f(aB[0]-2.4)+','+f(aB[1]-0.8)+'" fill="#000"/>'+T(aA[0]-4,aA[1]-1,'А',{sz:3.4});var pw=P([-tp,yu]);s+=lead(pw[0],pw[1],pw[0]-24,pw[1]-18,'Шов: ГОСТ 5264-80-Т3-Δ6 (стенка), полки — полный провар','',-1);
 /* размеры */
 var a=P([-tp-70,A]),b=P([-tp-70,B]);s+=L(a[0],a[1],b[0],b[1],{w:0.18})+tk(a[0],a[1])+tk(b[0],b[1])+T(a[0]-0.9,(a[1]+b[1])/2,String(Math.round(A-B)),{a:'middle',sz:2.5,rot:-90});
 s+=T(P([-700,-200])[0],P([-700,-200])[1],'уклон '+ctx.slope+'°',{sz:2.5})+T(P([500,-200])[0],P([500,-200])[1],'уклон '+ctx.slope+'°',{sz:2.5});
 ctx.fvR=[A-B,Math.round(raf.b+30),rows,Math.round(raf.b*0.55/10)*10,hole,raf,tfr,0,ext];
 s+=flangeView(345,100,Math.min(k,0.05),A-B,Math.round(raf.b+30),rows,Math.round(raf.b*0.55/10)*10,hole,raf,tfr,0,ext);
 var tb=[['Поз.','Наименование','Кол.'],['1','Ригель '+raf.name+' ГОСТ 35087-2024','2'],['2','Пластина торцевая t'+tp+', сталь С345','2'],['3','Болт М'+bd+' кл. 10.9 ГОСТ Р 52644-2006, гайка ГОСТ Р 52643-2006, шайбы ГОСТ Р 52646-2006',String(rows.length*2)]];
 s+=table(26,178,tb,175)+notes(['Сварка ручная дуговая по ГОСТ 5264-80, катеты — по расчёту.','Плоскость стыка вертикальна; уклон кровли '+ctx.slope+'°.','Узел типовой: размеры пластин, число болтов и швы уточняет конструктор.'],26,214);
 return s}
root.RSKKnee={eave:eave,ridge:ridge,flangeView:flangeView}})(typeof window!=='undefined'?window:this);
