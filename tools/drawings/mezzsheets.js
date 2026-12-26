(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'"'+(o.halo?' stroke="#fff" stroke-width="0.9" paint-order="stroke"':'')+(o.rot?' transform="rotate('+o.rot+' '+f(x)+' '+f(y)+')"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,w,da){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(da?' stroke-dasharray="'+da+'"':'')+'/>'}
function R(x,y,w,h,w2,fill){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="'+(w2||0.3)+'"/>'}
function CI(x,y,r,fill){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="0.3"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dH(x1,x2,y,lab){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.5})}
function dV(y1,y2,x,lab){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+T(x-0.8,(y1+y2)/2,lab,{a:'middle',sz:2.5,rot:-90})}
function fm(v,d){return (+v).toFixed(d||0).replace('.',',')}
function wrap(t,n){var w=t.split(' '),l='',o=[];w.forEach(function(x){if((l+' '+x).length>n){o.push(l);l=x}else l=l?l+' '+x:x});if(l)o.push(l);return o}
function para(x,y,t,n,sz){return wrap(t,n).map(function(l,i){return T(x,y+i*3.5,l,{sz:sz||2.5})}).join('')}
function sheet(c,d){if(d.error)throw new Error(d.error);var Bm=d.B*1000,Lm=d.la*1000,k=(function(w){var l=[0.01,0.0067,0.005,0.004,0.0033,0.0025,0.002];for(var i=0;i<l.length;i++)if(l[i]<=w)return l[i];return 0.002})(Math.min(0.01,330/Bm,80/Lm)),x0=45,y0=45,X=function(v){return x0+v*k},Y=function(v){return y0+v*k},s='';
 s+=T(220,24,(c.title||'Антресоль')+'. Схема балок и колонн'+(c.title==='Пристрой'&&(c.floors||1)<2?' покрытия':'')+' (площадь '+fm(c.area,0)+' м², '+(c.roofQ?'расчётная нагрузка покрытия со снеговым мешком '+fm(c.qRoof,1)+' кПа':'полезная нагрузка '+fm(c.load,0)+' кг/м²')+')',{a:'middle',sz:4})+T(220,29,'План, масштаб 1:'+([100,150,200,250,300,400,500].filter(function(v){return Math.abs(v-1/k)<v*0.1})[0]||Math.round(1/k))+'. Балки Б1 — главные, Б2 — второстепенные, К1 — колонны',{a:'middle',sz:2.8});
 var i,j;
 if(c.title==='Пристрой'){s+=L(X(-450),Y(-300),X(-450),Y(Lm+300),1.6)+''}else{s+=L(X(-800),Y(-500),X(Bm+800),Y(-500),0.3,'6 1.5 1.5 1.5')+L(X(-800),Y(-500),X(-800),Y(Lm+500),0.3,'6 1.5 1.5 1.5')+L(X(Bm+800),Y(-500),X(Bm+800),Y(Lm+500),0.3,'6 1.5 1.5 1.5')+T(X(Bm/2),Y(-500)-9,'торцевая стена ангара; по бокам — колонны рам (отступ 800 мм)',{a:'middle',sz:2.5});}
 /* второстепенные */
 for(i=0;i<d.nb;i++)for(j=0;j<d.na;j++){var n=d.nint;for(var q=1;q<=n;q++){var y=(j+q/(n+1))*d.ba*1000;s+=L(X(i*d.bb*1000),Y(y),X((i+1)*d.bb*1000),Y(y),0.35)}}
 for(i=0;i<d.nb;i++)for(j=0;j<=d.na;j++)s+=L(X(i*d.bb*1000),Y(j*d.ba*1000),X((i+1)*d.bb*1000),Y(j*d.ba*1000),0.35);
 /* связи: панели (А,1–2), (В,1–2), (1,А–Б), (последняя ось, А–Б) */
 function xb(x1,y1,x2,y2){return L(X(x1),Y(y1),X(x2),Y(y2),1.0,'3 1.5')+T((X(x1)+X(x2))/2+2.5,(Y(y1)+Y(y2))/2-1.5,'СВ',{sz:2.2,halo:1})}
 var late=xb(0,300,d.bb*1000,300)+xb(0,Lm-300,d.bb*1000,Lm-300)+xb(350,0,350,d.ba*1000)+xb(Bm-350,0,Bm-350,d.ba*1000);
 /* главные */
 for(i=0;i<=d.nb;i++)s+=L(X(i*d.bb*1000),Y(0),X(i*d.bb*1000),Y(Lm),1.1);
 s+=late;
 /* колонны и оси */
 for(i=0;i<=d.nb;i++)for(j=0;j<=d.na;j++){var cx=X(i*d.bb*1000),cy=Y(j*d.ba*1000);s+=R(cx-1.2,cy-1.2,2.4,2.4,0.3,'#000')}
 for(i=0;i<=d.nb;i++)s+=CI(X(i*d.bb*1000),y0-6,3)+T(X(i*d.bb*1000),y0-4.8,String(i+1),{a:'middle',sz:2.8});
 for(j=0;j<=d.na;j++)s+=CI(x0-7,Y(j*d.ba*1000),3)+T(x0-7,Y(j*d.ba*1000)+1,String.fromCharCode(1040+j),{a:'middle',sz:2.8});
 for(i=0;i<d.nb;i++)s+=dH(X(i*d.bb*1000),X((i+1)*d.bb*1000),Y(Lm)+8,String(Math.round(d.bb*1000)));
 for(j=0;j<d.na;j++)s+=dV(Y(j*d.ba*1000),Y((j+1)*d.ba*1000),X(Bm)+11,String(Math.round(d.ba*1000)));
 s+=dH(X(0),X(Bm),Y(Lm)+15,String(Math.round(Bm)));
 s+=para(25,Y(Lm)+24,(c.title==='Пристрой'?((c.floors||1)>1?'Типовой этаж: ':'Покрытие: ')+(c.title==='Пристрой'?'жирная линия слева — стена ангара. ':''):'')+'Б2 — по осям колонн и шаг '+fm(d.ba*1000/(d.nint+1),0)+' мм. СВ (штриховые линии) — вертикальные крестовые связи ∟100×8 в плоскостях 4 панелей, показаны со смещением от оси: А и '+String.fromCharCode(1040+d.na)+' между осями 1–2, 1 и '+(d.nb+1)+' между А–Б',110,2.5)+T(X(Bm)+22,Y(Lm*0.4),'Б1 '+d.main.s.profile,{sz:2.5})+T(X(Bm)+22,Y(Lm*0.4)+4,'Б2 '+d.sec.s.profile,{sz:2.5})+T(X(Bm)+22,Y(Lm*0.4)+8,'К1 '+d.col.s.profile,{sz:2.5})+L(x0-21,Y(0),x0-11,Y(0),1.0)+L(X(Bm)+14,Y(0),X(Bm)+24,Y(0),1.0)+'<polygon points="'+f(x0-16)+','+f(Y(0)+4)+' '+f(x0-17.4)+','+f(Y(0)+1.5)+' '+f(x0-14.6)+','+f(Y(0)+1.5)+'" fill="#000"/>'+'<polygon points="'+f(X(Bm)+19)+','+f(Y(0)+4)+' '+f(X(Bm)+17.6)+','+f(Y(0)+1.5)+' '+f(X(Bm)+20.4)+','+f(Y(0)+1.5)+'" fill="#000"/>'+T(x0-16,Y(0)-6.5,'1',{a:'middle',sz:3})+T(X(Bm)+19,Y(0)-6.5,'1',{a:'middle',sz:3});
 /* разрез 1–1 */
 var s2='',yb=105,Hm=d.Hm*1000,ks=0.0067,Xs=function(v){return 50+v*ks},Ys=function(v){return yb-v*ks};
 s2+=T(50,yb-Hm*ks-14,'Разрез 1–1 (по оси А), масштаб 1:150',{sz:3.2});
 var s2save=s2;s2='';
 var n2=d.nb,lw=d.bb*1000,Ls=Bm,bh0=d.main.s.h_mm,cl=d.colL;
 s2+=L(Xs(-800),Ys(0),Xs(Ls+800),Ys(0),0.5);
 for(j=0;j<=n2;j++){var xx=Xs(j*lw);s2+=R(xx-1.5,Ys(cl+16),3,(cl+16)*ks,0.3)+R(xx-4,Ys(0),8,1.6,0.3,'#000')+R(xx-3,Ys(cl+16),6,1.2,0.3,'#000')}
 {var xa=Xs(0),xb=Xs(lw);s2+=L(xa+1.5,Ys(0),xb-1.5,Ys(cl),0.25)+L(xa+1.5,Ys(cl),xb-1.5,Ys(0),0.25)}
 s2+=R(Xs(0),Ys(Hm-140),Ls*ks,d.sec.s.h_mm*ks,0.35)+T(Xs(Ls/2),Ys(Hm)-3.5,'Б2 '+d.sec.s.profile+' по оси А (под настилом); торцы Б1 — на оголовках колонн',{a:'middle',sz:2.5})+R(Xs(0),Ys(Hm),Ls*ks,140*ks,0.3,'#ddd');
 for(j=0;j<=n2;j++){var xx2=Xs(j*lw);s2+=R(xx2-1.6,Ys(cl+16+bh0),3.2,bh0*ks,0.3)}
 s2+=L(Xs(-800),Ys(Hm),Xs(Ls+800),Ys(Hm),0.2,'6 1.5 1.5 1.5')+T(Xs(-900),Ys(Hm)-0.8,'+'+fm(d.Hm,3)+' (верх пола)',{a:'end',sz:2.5})+T(Xs(-900),Ys(0)-0.8,'0,000',{a:'end',sz:2.5});
 s2+=dV(Ys(Hm),Ys(0),Xs(Ls+800)+6,String(Math.round(Hm)))+dV(Ys(cl),Ys(0),Xs(Ls+800)+14,'К1 '+Math.round(cl));
 s2+=T(Xs(lw/2),Ys(cl*0.8),'связь',{a:'middle',sz:2.5});
 s2+=para(50,yb+9,'Настил — профлист Н60 с бетоном по Б2 (бетон над гофрой 80 мм), пол +'+fm(d.Hm,3)+'. Колонны К1 стоят на плите t16 (утоплена в пол) с анкерами; горизонтальную устойчивость обеспечивают вертикальные связи (показаны), без них колонны не проходят. Просвет под Б1 ≈ '+fm((cl-0)/1000,2)+' м. Высота ангара по карнизу '+fm(c.eave,1)+' м: до карниза над антресолью '+fm(c.eave-d.Hm,1)+' м (минус высота ригеля и прогонов).',90);
 s2=c.noSection?s2save:s2save+s2;
 /* узел */
 var nx=250,ny=yb+48,kk=0.1;
 if(c.title==='Пристрой'&&(c.floors||1)>1){
  var cs=d.col.s,bs=d.main.s,hc=cs.h_mm*kk,bc=cs.b_mm*kk,hb=bs.h_mm*kk,bb2=bs.b_mm*kk,tfb=bs.tf_mm*kk,twb=bs.tw_mm*kk,cx=nx+5,top=ny-48,fl=bc/2;
  s2+=T(nx-10,yb-Hm*ks-14,'Узел А. Примыкание балки Б1 к сквозной колонне К1 (1:10)',{sz:3.2});
  /* колонна К1 сквозная: вид сбоку на полку, торцевая пластина балки к полке */
  /* вид сверху (сечение по Б1): колонна — двутавр, полки перпендикулярны оси балки */
  var cy=top+hb/2,fx1=cx-hc/2,fx2=cx+hc/2-tfb*0-cs.tf_mm*kk;
  s2+=T(cx,top-14,'Вид сверху. К1 '+cs.profile+' (сквозная)',{a:'middle',sz:2.5});
  s2+=R(fx1,cy-bc/2,cs.tf_mm*kk,bc,0.4)+R(fx2,cy-bc/2,cs.tf_mm*kk,bc,0.4)+R(fx1+cs.tf_mm*kk,cy-cs.tw_mm*kk/2,fx2-fx1-cs.tf_mm*kk,cs.tw_mm*kk,0.4);
  var px=fx2+cs.tf_mm*kk;s2+=R(px,cy-bb2/2-3,1.2,bb2+6,0.4,'#000')+R(px+1.2,cy-bb2/2,30,tfb,0.3,'#fff')+R(px+1.2,cy+bb2/2-tfb,30,tfb,0.3,'#fff')+R(px+1.2,cy-bb2/2,30,bb2,0.3,'none');
  [-1,1].forEach(function(sg){var by2=cy+sg*(bc/2-4);s2+=L(fx2-3,by2,px+6,by2,0.5)+CI(px+6,by2,0.0)});
  s2+=T(px+33,cy,'Б1 '+bs.profile+' (вид сверху: полка и пластина)',{sz:2.5})+T(px+33,cy+5,'пластина t12 на наружной грани полки К1, болты М16 насквозь',{sz:2.2})+T(cx,cy+bc/2+10,'К1 не прерывается на этаже',{a:'middle',sz:2.2});
  s2+=para(nx-10,ny+34,'Балка Б1 крепится к полке сквозной колонны торцевой пластиной на болтах (число болтов и швы пластины — по расчёту). Б2 — на уголках к стенке Б1, на осях колонн — к стенке колонны. Колонна не разрезается; стыки колонн по высоте — на высоте 1,2 м над полом этажа, не показаны. Эскиз, не рассчитан.',55);
 }else{
 s2+=T(nx-10,yb-Hm*ks-14,'Узел А. Опирание балки Б1 на колонну К1 (1:10)',{sz:3.2});
 var cs=d.col.s,bs=d.main.s,cx=nx+25,hc=cs.h_mm*kk,bc=cs.b_mm*kk,tfc=cs.tf_mm*kk,twc=cs.tw_mm*kk,hb=bs.h_mm*kk,bb2=bs.b_mm*kk,tfb=bs.tf_mm*kk,twb=bs.tw_mm*kk,top=ny-40;
 function I(cx,y,h,b,tf,tw){return R(cx-b/2,y,b,tf,0.3)+R(cx-b/2,y+h-tf,b,tf,0.3)+R(cx-tw/2,y+tf,tw,h-2*tf,0.3)}
 /* колонна: вид вдоль Б1 — торец полок колонны виден как двутавр (поперечное сечение) */
 s2+=R(cx-bc/2,top,bc,45,0.3)+L(cx-twc/2,top,cx-twc/2,top+45,0.2)+L(cx+twc/2,top,cx+twc/2,top+45,0.2)+R(cx-15,top-1.6,30,1.6,0.4,'#000')+I(cx,top-1.6-hb,hb,bb2,tfb,twb);
 s2+=[-1,1].map(function(sg){return CI(cx+sg*Math.min(10,bb2/2-3),top-0.8,0.5,'#fff')}).join('');
 s2+=L(cx,top-1.6,cx,top,0.3)+T(cx+24,top-hb/2-1.6,'Б1 '+bs.profile,{sz:2.5})+T(cx+24,top-2.5,'оголовок t12 300×300',{sz:2.5})+T(cx+24,top+22,'К1 '+cs.profile,{sz:2.5});
 s2+=para(nx-10,ny+10,'Балка Б1 опирается на оголовок колонны (t12; 4 болта М16 через полки, число и швы — по расчёту); Б2 крепятся к стенке Б1 на уголках, на средней колонне Б1 стыкуются на оголовке. Эскиз, не рассчитан.',50);
 }
 /* спецификация */
 var tx=25,ty=Y(Lm)+36,rows=[['Марка','Профиль, сталь','Длина, мм','Шт.','Масса, кг'],['Б1 (главная)',d.main.s.profile+', '+c.steel,Math.round(d.ba*1000)+' (по осям)',String(d.nm),fm(d.mM,0)],['Б2 (второстепенная)',d.sec.s.profile+', '+c.steel,Math.round(d.bb*1000)+' (по осям)',String(d.ns),fm(d.mS,0)],['К1 (колонна)',d.col.s.profile+', '+c.steel,(d.colLabel||String(Math.round(d.colL))),String(d.ncol),fm(d.mC,0)],['Пластины баз и оголовков','—','—',String(d.npl||d.ncol*2),fm(d.plates,0)],['Связи вертикальные','∟100×8, '+c.steel,fm(Math.min(Math.hypot(d.bb*1000,d.colLb||d.colL),Math.hypot(d.ba*1000,d.colLb||d.colL))/1000,1)+'–'+fm(Math.max(Math.hypot(d.bb*1000,d.colLb||d.colL),Math.hypot(d.ba*1000,d.colLb||d.colL))/1000,1)+' м',String(d.nbr||8),fm(d.mB,0)],].concat(d.extraRows||[],[['Итого (+5 % метизы, швы)','','','',fm(d.steelKg,0)]]);

 rows.forEach(function(r){r[2]=String(r[2]).replace(/^([\d,]+)–\1 м$/,'$1 м')});
 var cw=[0,62,100,128,142];rows.forEach(function(r,ri){r.forEach(function(t,ci){s+=T(tx+cw[ci]+1,ty+3.4,t,{sz:2.5})});s+=L(tx,ty+4.6,tx+175,ty+4.6,ri==0||ri==rows.length-2?0.4:0.15);ty+=4.6});
 s+=L(tx,ty,tx+175,ty,0.4);
 var ay=ty+8;d.assumptions.concat([c.title==='Пристрой'?(c.floors||1)>1?'Масса стали по расчёту '+fm(d.steelKg/(c.area*(c.floors||1)),0)+' кг на м² площади этажей (с кровлей); сталь кровли — оценка, не подбор.':'Масса стали по расчёту '+fm(d.steelKg/c.area,0)+' кг на м² площади пристроя; прогоны и кровельные панели не включены; длина К1 в таблице — по высоте пристроя (с запасом).':'Масса стали по расчёту '+fm(d.steelKg/c.area,0)+' кг/м² (сталь балок, колонн, связей и плит; без настила).']).forEach(function(t2){var tt='• '+t2.replace(/S(355|255)/g,'С$1');s+=para(25,ay,tt,100,2.5);ay+=3.5*wrap(tt,100).length+2});
 return {body:s,body2:s2,rows:rows}}
root.RSKMezzSheets={sheet:sheet}})(typeof window!=='undefined'?window:this);
