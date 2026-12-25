(function(root){'use strict';
var K=root.RSKKM, f=function(x){return (+x).toFixed(2)};
var T=K.T,L=K.L,R=K.R,PL=K.PL,dH=K.dH,dV=K.dV,hatch=K.hatch,lead=K.lead,C=K.C,axis=K.axis;
function slab(c){var z=c.kzh,s='',Lm=z.length*1000,B=z.span*1000;
 var k=(Lm*0.005<=200)?0.005:0.002,x0=45,y0=60,W=Lm*k,H=B*k;
 s+=T(x0,y0-24,'План плиты пола на отм. 0.000',{sz:4.5})+T(x0,y0-19,'Масштаб 1:'+Math.round(1/k),{sz:3});
 s+=R(x0,y0,W,H,{w:0.6});
 /* оси колонн */
 var n=z.frames,st=Lm/(n-1);
 for(var i=0;i<n;i++){var x=x0+i*st*k;s+=axis(x,y0-6,x,y0+H+6)+C(x,y0-9,2.5,{w:0.25})+T(x,y0-8.2,String(i+1),{a:'middle',sz:2.6});}
 s+=axis(x0-6,y0,x0+W+6,y0)+axis(x0-6,y0+H,x0+W+6,y0+H)+C(x0-9,y0,2.5,{w:0.25})+T(x0-9,y0+0.9,'А',{a:'middle',sz:2.6})+C(x0-9,y0+H,2.5,{w:0.25})+T(x0-9,y0+H+0.9,'А',{a:'middle',sz:2.6});
 /* карты бетонирования (швы) каждые ~6 м вдоль, через пролёт 6 м */
 var jx=Math.round(Lm/ (Math.round(Lm/6000)))*k;
 for(var j=1;j<Math.round(Lm/6000);j++)s+=L(x0+j*jx,y0,x0+j*jx,y0+H,{w:0.2,d:'3 1.5'});
 s+=L(x0,y0+H/2,x0+W,y0+H/2,{w:0.2,d:'3 1.5'});
 /* колонны (квадраты) */
 for(var i=0;i<n;i++){var x=x0+i*st*k;[y0,y0+H].forEach(function(y){s+=R(x-1,y-1,2,2,{w:0.35,fill:'#000'})})}
 s+=dH(x0,x0+W,y0+H+16,String(Lm),y0+H,y0+H)+dV(y0,y0+H,x0-18,String(B),x0,x0);
 s+=lead(x0+jx*1.5,y0+H*0.25,x0+jx*1.5+4,y0+H+9,'Шов (карта бетонирования), нарезка в 1–3 сутки','');
 s+=T(x0,y0+H+24,'Деформационные швы по картам ≈6×6 м; арматура '+z.rebar+'; защитный слой 40 мм (верхний и нижний).',{sz:2.8});
 s+=T(x0,y0+H+29,'Колонны каркаса — квадраты по осям; фундаменты под колонны в этот эскиз не входят.',{sz:2.8});
 /* разрез по слоям */
 var sx=200,sy=60,w=90,k2=0.1,layers=[['Бетон B25 F150 W6, плита t='+z.slab_mm,z.slab_mm,1],['Мембрана (гидроизоляция)',2,0],['Утеплитель XPS t='+z.xps_mm,z.xps_mm,2],['Щебень фр. 20–40 t='+z.gravel_mm,z.gravel_mm,3],['Геотекстиль',2,0],['Песок t='+z.sand_mm,z.sand_mm,4],['Грунт основания',100,5]];
 s+=T(sx,sy-24,'Разрез 1–1. Пирог пола',{sz:4.5})+T(sx,sy-19,'Масштаб 1:'+Math.round(1/k2),{sz:3});
 var y=sy,tot=0;
 layers.forEach(function(l,i){var h=Math.max(l[1]*k2,1.2);s+=R(sx,y,w,h,{w:0.35});if(l[2]==1){s+=hatch(sx,y,w,h,2.2)}if(l[2]==3){for(var q=0;q<30;q++)s+=C(sx+4+q*3.8,y+h/2+((q%2)?1.5:-1.5),0.9,{w:0.12})}
  if(l[2]==4){for(var q=0;q<60;q++)s+=C(sx+2+q*1.9,y+h/2+((q%3)-1)*2,0.18,{w:0.1})}
  if(l[2]==2){s+=PL([[sx,y+h/2],[sx+w,y+h/2]],{w:0.1})}
  s+=lead(sx+w*0.7,y+h/2,sx+w+6,y+(i*4.5)-2,l[0],'',1);y+=h;tot+=l[1]});
 s+=dV(sy,y-100*k2,sx-8,String(layers.slice(0,6).reduce(function(a,l){return a+l[1]},0)),sx,sx);
 /* спецификация материалов */
 var yy=150,xx=250;s+=T(xx,yy-4,'Ведомость материалов плиты',{sz:3.6});
 var rows=[['Материал','Ед.','Кол-во'],['Бетон плиты B25',' м³',z.slab_m3],['Песок',' м³',z.sand_m3],['Щебень',' м³',z.gravel_m3],['XPS t='+z.xps_mm,' м²',z.xps_m2],['Арматура '+z.rebar,' кг',z.rebar_kg],['Геотекстиль',' м²',z.geotextile_m2],['Мембрана',' м²',z.membrane_m2],['Проволока вязальная',' кг',z.wire_kg],['Фиксаторы',' шт',z.fixators_pcs],['Лента краевая',' м',z.edge_tape_m]];
 rows.forEach(function(r,i){s+=L(xx,yy,xx+155,yy,{w:i?0.25:0.5})+T(xx+2,yy+4,r[0],{sz:2.8})+T(xx+110,yy+4,r[1],{sz:2.8})+T(xx+153,yy+4,String(r[2]),{a:'end',sz:2.8});yy+=5.6});
 s+=L(xx,yy,xx+155,yy,{w:0.5});
 return s}
root.RSKKZh={slab:slab};
})(typeof window!=='undefined'?window:this);
