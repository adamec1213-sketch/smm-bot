(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'"'+(o.rot?' transform="rotate('+o.rot+' '+f(x)+' '+f(y)+')"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,w,da){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(da?' stroke-dasharray="'+da+'"':'')+'/>'}
function R(x,y,w,h,w2,fill){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="'+(w2||0.3)+'"/>'}
function CI(x,y,r,fill){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="0.3"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dH(x1,x2,y,lab){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.3})}
function dV(y1,y2,x,lab){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+T(x-0.8,(y1+y2)/2,lab,{a:'middle',sz:2.3,rot:-90})}
function fm(v,d){return (+v).toFixed(d||0).replace('.',',')}
function wrap(t,n){var w=t.split(' '),l='',o=[];w.forEach(function(x){if((l+' '+x).length>n){o.push(l);l=x}else l=l?l+' '+x:x});if(l)o.push(l);return o}
function para(x,y,t,n,sz){return wrap(t,n).map(function(l,i){return T(x,y+i*3.5,l,{sz:sz||2.1})}).join('')}
function sheet(c,d){var Bm=d.B*1000,Lm=d.la*1000,k=(function(w){var l=[0.01,0.0067,0.005,0.004,0.0033,0.0025,0.002];for(var i=0;i<l.length;i++)if(l[i]<=w)return l[i];return 0.002})(Math.min(0.01,330/Bm,80/Lm)),x0=45,y0=45,X=function(v){return x0+v*k},Y=function(v){return y0+v*k},s='';
 s+=T(220,24,'Антресоль. Схема балок и колонн (площадь '+fm(c.area,0)+' м², полезная нагрузка '+fm(c.load,0)+' кг/м²)',{a:'middle',sz:4})+T(220,29,'План, масштаб 1:'+Math.round(1/k)+'. Балки Б1 — главные, Б2 — второстепенные, К1 — колонны',{a:'middle',sz:2.8});
 var i,j;
 /* второстепенные */
 for(i=0;i<d.nb;i++)for(j=0;j<d.na;j++){var n=Math.max(1,Math.round(d.ba/d.sp)-1);for(var q=1;q<=n;q++){var y=(j+q/(n+1))*d.ba*1000;s+=L(X(i*d.bb*1000),Y(y),X((i+1)*d.bb*1000),Y(y),0.35)}}
 /* главные */
 for(i=0;i<=d.nb;i++)s+=L(X(i*d.bb*1000),Y(0),X(i*d.bb*1000),Y(Lm),1.1);
 /* колонны и оси */
 for(i=0;i<=d.nb;i++)for(j=0;j<=d.na;j++){var cx=X(i*d.bb*1000),cy=Y(j*d.ba*1000);s+=R(cx-1.2,cy-1.2,2.4,2.4,0.3,'#000')}
 for(i=0;i<=d.nb;i++)s+=CI(X(i*d.bb*1000),y0-6,3)+T(X(i*d.bb*1000),y0-4.8,String(i+1),{a:'middle',sz:2.8});
 for(j=0;j<=d.na;j++)s+=CI(x0-7,Y(j*d.ba*1000),3)+T(x0-7,Y(j*d.ba*1000)+1,String.fromCharCode(1040+j),{a:'middle',sz:2.8});
 for(i=0;i<d.nb;i++)s+=dH(X(i*d.bb*1000),X((i+1)*d.bb*1000),Y(Lm)+8,String(Math.round(d.bb*1000)));
 for(j=0;j<d.na;j++)s+=dV(Y(j*d.ba*1000),Y((j+1)*d.ba*1000),X(Bm)+8,String(Math.round(d.ba*1000)));
 s+=dH(X(0),X(Bm),Y(Lm)+15,String(Math.round(Bm)));
 s+=T(X(Bm/2),Y(Lm/2)-0*1,'',{});
 /* разрез 1–1 */
 var s2='',yb=105,Hm=d.Hm*1000,ks=0.01,Xs=function(v){return 50+v*ks},Ys=function(v){return yb-v*ks};
 s2+=T(50,yb-Hm*ks-14,'Разрез 1–1 (вдоль оси 1), масштаб 1:100',{sz:3.2});
 s2+=L(Xs(-800),Ys(0),Xs(Math.min(Lm,9000)+800),Ys(0),0.5);
 var n2=d.na,lw=Math.min(Lm,9000)/n2;
 for(j=0;j<=n2;j++){var xx=Xs(j*lw);s2+=R(xx-1.5,Ys(Hm),3,Hm*ks,0.3)}
 s2+=R(Xs(0),Ys(Hm)-3.2,Math.min(Lm,9000)*ks,1.2,0.3)+R(Xs(0),Ys(Hm)-2,Math.min(Lm,9000)*ks,2,0.3,'#ddd');
 s2+=L(Xs(-800),Ys(Hm),Xs(Math.min(Lm,9000)+800),Ys(Hm),0.2,'6 1.5 1.5 1.5')+T(Xs(-900),Ys(Hm)-0.8,'+'+fm(d.Hm,3)+' (верх настила)',{a:'end',sz:2.3})+T(Xs(-900),Ys(0)-0.8,'0,000',{a:'end',sz:2.3});
 s2+=dV(Ys(Hm),Ys(0),Xs(Math.min(Lm,9000)+800)+6,String(Math.round(Hm)));
 s2+=para(50,yb+9,'Настил — профлист Н60 по балкам Б2 с бетонной стяжкой 80 мм. Колонны К1 крепятся к плите пола анкерами (база t12, 400×400), без связей: жёсткость антресоли по горизонтали не проверена.',90);
 /* узел */
 var nx=250,ny=yb+48;
 s2+=T(nx-10,yb-Hm*ks-14,'Узел А. Опирание балки Б1 на колонну К1 (1:10)',{sz:3.2});
 var cs=d.col.s,kk=0.1,ch=cs.h_mm*kk,cb=cs.b_mm*kk,bs=d.main.s,bh=bs.h_mm*kk,bbb=bs.b_mm*kk,cx=nx+25,top=ny-40;
 s2+=R(cx-cb/2,top,cb,45,0.4)+L(cx-cb/2+cb*0.35,top,cx-cb/2+cb*0.35,top+45,0.25)+L(cx-cb/2+cb*0.65,top,cx-cb/2+cb*0.65,top+45,0.25);
 s2+=R(cx-20,top-1.2,40,1.2,0.4,'#000')+R(cx-bbb/2,top-1.2-bh,bbb,bh,0.35)+R(cx-bbb/2,top-1.2-bh,bbb,bs.tf_mm*kk,0.3)+R(cx-bbb/2,top-1.2-bs.tf_mm*kk,bbb,bs.tf_mm*kk,0.3);
 s2+=T(cx+22,top-bh/2,'Б1 '+bs.profile,{sz:2.2})+T(cx+22,top+10,'К1 '+cs.profile,{sz:2.2})+T(cx+22,top-2.5,'оголовок t12',{sz:2.0})+[-1,1].map(function(sg){return CI(cx+sg*12,top-0.6,0.5,'#fff')}).join('');
 s2+=para(nx-10,ny+10,'Балка Б1 опирается на оголовок колонны (пластина t12, 4 болта М16, число и швы — по расчёту); Б2 крепятся к стенкам Б1 на ребрах с болтами. Эскиз, не рассчитан.',55);
 /* спецификация */
 var tx=25,ty=Y(Lm)+24,rows=[['Марка','Профиль','Длина, мм','Шт.','Масса, кг'],['Б1 (главная)',d.main.s.profile,String(Math.round(d.ba*1000)),String(d.nm),fm(d.mM,0)],['Б2 (второстепенная)',d.sec.s.profile,String(Math.round(d.bb*1000)),String(d.ns),fm(d.mS,0)],['К1 (колонна)',d.col.s.profile,String(Math.round(d.Hm*1000)),String(d.ncol),fm(d.mC,0)],['Пластины оголовков и баз t12','пл. 400×400','—',String(d.ncol*2),fm(d.plates,0)],['Итого с запасом 5 % на метизы и швы','','','',fm(d.steelKg,0)]];

 var cw=[0,62,100,128,142];rows.forEach(function(r,ri){r.forEach(function(t,ci){s+=T(tx+cw[ci]+1,ty+3.4,t,{sz:2.2})});s+=L(tx,ty+4.6,tx+175,ty+4.6,ri==0||ri==rows.length-2?0.4:0.15);ty+=4.6});
 s+=L(tx,ty,tx+175,ty,0.4);
 d.assumptions.concat(['Масса стали по расчёту '+fm(d.steelKg/c.area,0)+' кг/м², в калькуляторе грубо '+fm(10+0.04*c.load,0)+' кг/м² (сталь только балок и колонн, без настила).']).forEach(function(t,i){s+=para(25,ty+8+i*8.5,'• '+t,120,2.0)});
 return {body:s,body2:s2,rows:rows}}
root.RSKMezzSheets={sheet:sheet}})(typeof window!=='undefined'?window:this);
