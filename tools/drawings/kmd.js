/* КМД (предварительно): ведомость отправочных марок и листы марок К1, Р1 — из спецификации КМ */
(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'">'+esc(s)+'</text>'}
function L(a,b,c,d,w,dash){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'}
function PG(pts,fill,w){return '<polygon points="'+pts.map(function(p){return f(p[0])+','+f(p[1])}).join(' ')+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="'+(w||0.4)+'"/>'}
function R(x,y,w,h,fill,sw){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="'+(sw||0.25)+'"/>'}
function C(x,y,r){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="#fff" stroke="#000" stroke-width="0.25"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dh(x1,x2,y,lab,e){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+L(x1,e,x1,y+(y>e?1.5:-1.5),0.15)+L(x2,e,x2,y+(y>e?1.5:-1.5),0.15)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.4})}
function dv(y1,y2,x,lab,e){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+L(e,y1,x+(x>e?-1.5:1.5),y1,0.15)+L(e,y2,x+(x>e?-1.5:1.5),y2,0.15)+'<text x="'+f(x-0.8)+'" y="'+f((y1+y2)/2)+'" font-size="2.4" text-anchor="middle" transform="rotate(-90 '+f(x-0.8)+' '+f((y1+y2)/2)+')">'+esc(lab)+'</text>'}
function brk(x,y,w){return '<polyline points="'+f(x)+','+f(y)+' '+f(x+w*0.35)+','+f(y)+' '+f(x+w*0.45)+','+f(y-2.2)+' '+f(x+w*0.55)+','+f(y+2.2)+' '+f(x+w*0.65)+','+f(y)+' '+f(x+w)+','+f(y)+'" fill="none" stroke="#000" stroke-width="0.3"/>'}
function num(v){return String(v)}
function kg(v){return String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g,' ')}
function pn(s){return +String(s).replace(/\s/g,'').replace(',','.')||0}
function find(c,re){return c.spec.filter(function(r){return re.test(r[1])})[0]}
/* отправочные марки: состав из спецификации КМ */
function prep(c){if(c._kmdPrep)return;RSKKnee.eave(c);RSKKnee.ridge(c);var pmx=function(a,b,t,n){return 7.85e-6*a*b*t*n};c.spec.forEach(function(r){if(r[1]==='Пластина фланца карниза'){var bb=Math.max(c.col.b,c.raf.b)+30,n=+r[4];r[3]=c.lenE+'×'+bb;r[5]=String(Math.round(pmx(c.lenE,bb,c.tpE,n)))}if(r[1]==='Пластина фланца конька'){var n2=+r[4];r[3]=c.lenR+'×'+(c.raf.b+30);r[5]=String(Math.round(pmx(c.lenR,c.raf.b+30,c.tpR,n2)))}});c._kmdPrep=1}
function marks(c){prep(c);var col=find(c,/^Колонна/),raf=find(c,/Полуригель/),bp=find(c,/Плита базы колонны/),fe=find(c,/фланца карниза/),fr=find(c,/фланца конька/),rb=find(c,/Рёбра/),vt=find(c,/^Вута/);
 var nK=pn(col[4]),nR=pn(raf[4]),sz=function(r){var a=String(r[3]).split('×');return [pn(a[0]),pn(a[1])]},th=function(r){return pn(String(r[2]).replace(/^t(\d+).*/,'$1'))};
 var per=function(r,n){return pn(r[5])/n};
 var K={mark:'К1',name:'Колонна',n:nK,len:pn(col[3]),prof:c.col,parts:[
  ['1','Колонна '+c.col.name+' '+String(col[2]).split(' ')[1],'L='+col[3],1,per(col,nK)],
  ['2','Плита базы t'+th(bp)+' '+String(bp[2]).replace(/^t\d+ /,''),sz(bp).join('×'),1,per(bp,pn(bp[4]))],
  ['3','Фланец карниза t'+th(fe)+' С345',sz(fe).join('×'),1,per(fe,pn(fe[4]))],
  ['4','Ребро жёсткости t10, С255',String(rb[3]),pn(rb[4])/nK,per(rb,pn(rb[4]))]]};
 var Rm={mark:'Р1',name:'Полуригель',n:nR,len:pn(raf[3]),prof:c.raf,parts:[
  ['1','Полуригель '+c.raf.name+' '+String(raf[2]).split(' ')[1],'L='+raf[3],1,per(raf,nR)],
  ['2','Фланец карниза t'+th(fe)+' С345',sz(fe).join('×'),1,per(fe,pn(fe[4]))],
  ['3','Фланец конька t'+th(fr)+' С345',sz(fr).join('×'),1,per(fr,pn(fr[4]))],
  ['4','Вута t8, С255 (треугольник)','900×100',1,per(vt,pn(vt[4]))]]};
 var vsr=find(c,/^Вертикальная связь ВС1 \(сплош/),vhr=find(c,/^Вертикальная связь ВС1 \(полов/),nBr=vsr&&vhr?Math.round((2*pn(vsr[4])+pn(vhr[4]))/2):0;
 var K2=null;if(nBr>0&&nBr<nK){K.n=nK-nBr;K2={mark:'К2',name:'Колонна со связями ВС1',n:nBr,len:K.len,prof:K.prof,parts:K.parts.concat([['5','Косынка t12 С345','360×180',2,7.85e-6*360*180*12]])}}
 var R2=null,nEnd=(c.nax&&c.nax>=5)?8:0;if(nEnd&&nR>nEnd){Rm.n=nR-nEnd;R2={mark:'Р2',name:'Полуригель с косынкой',n:nEnd,len:Rm.len,prof:Rm.prof,parts:Rm.parts.concat([['5','Косынка t10 С345','580×300',2,7.85e-6*160960*10]])}}
 [K,Rm].concat(K2?[K2]:[]).concat(R2?[R2]:[]).forEach(function(m){m.mass=m.parts.reduce(function(a,p){return a+p[3]*p[4]},0);var p=m.prof;m.paint=((2*p.h+4*p.b-2*p.tw)/1000*m.len/1000)+0.3});
 return [K,Rm].concat(K2?[K2]:[]).concat(R2?[R2]:[])}
function table(x,y,cols,rows,ws,rh){var s='',W=ws.reduce(function(a,b){return a+b},0),yy=y;
 rows.forEach(function(r,i){s+=L(x,yy,x+W,yy,i?0.2:0.5);var xx=x;r.forEach(function(v,j){s+=T(xx+1.5,yy+rh*0.68,String(v),{sz:2.6});xx+=ws[j]});yy+=rh});
 s+=L(x,yy,x+W,yy,0.5)+L(x,y,x,yy,0.5)+L(x+W,y,x+W,yy,0.5);var xx=x;ws.forEach(function(w){xx+=w;if(xx<x+W-0.1)s+=L(xx,y,xx,yy,0.2)});return s}
function vedomost(c){var m=marks(c),s='';
 s+=T(220,24,'Ведомость отправочных марок',{a:'middle',sz:4.2});
 var rows=[['Марка','Наименование','Профиль','Длина, мм','Кол-во, шт.','Масса марки, кг','Масса всего, кг','Площадь окраски, м²']];
 m.forEach(function(k){rows.push([k.mark,k.name,k.prof.name+' ГОСТ 35087-2024',num(k.len),num(k.n),kg(k.mass),kg(k.mass*k.n),String(Math.round(k.paint*k.n))])});
 var tot=m.reduce(function(a,k){return a+k.mass*k.n},0),tp=m.reduce(function(a,k){return a+k.paint*k.n},0);
 rows.push(['','Итого по маркам '+m.map(function(q){return q.mark}).join(', '),'','','','',kg(tot),String(Math.round(tp))]);
 s+=table(25,34,0,rows,[18,45,38,28,26,36,36,40],7);
 var y=34+rows.length*7+10;
 s+=T(25,y,'Прочие отправочные элементы (краевые балки, стойки фахверка СТ1, связи ВС1, прогоны, ригели стен, анкерные болты) — по спецификации КМ (лист 8); '+(c.kmdOthers?'стойки СТ1, СТ2 — лист 4; прогоны и ригели стен — лист 5; краевые балки и связи — лист 7.':'марки КМД на них не разработаны.')+'',{sz:2.8});
 s+=T(25,y+6,'Метизы: высокопрочные болты фланцевых соединений — по узлам КМ-6, КМ-7; анкерные болты — по КМ-5. Ведомость метизов — лист 6.',{sz:2.8});
 s+=T(25,y+12,'Длина полуригеля '+num(m[1].len)+' мм'+(m[1].len>13200?' превышает 13 200 мм — нужен монтажный стык, узел не разработан: нужны усилия в месте стыка от расчёта конструктора.':' — вывозится целиком на 13,6-метровом полуприцепе, монтажного стыка нет.'),{sz:2.8});
 s+=T(25,y+18,'Масса марок — по профилю и деталям спецификации КМ, без учёта сварных швов и отходов. Площадь окраски — по периметру профиля, ориентировочно.',{sz:2.8});
 var r2m=m.filter(function(q){return q.mark==='Р2'})[0];if(r2m)s+=T(25,y+34,'Марка Р2 — полуригель рам по осям 1, 2, '+(c.nax-1)+', '+c.nax+': как Р1 плюс поз. 5 — две косынки t10 С345 580×300 (под ГС1/РС1, КМ-15), по одной у карниза и у конька, в 700 мм от фланцев; левая и правая — зеркально.',{sz:2.8});
 var k2m=m.filter(function(q){return q.mark==='К2'})[0];if(k2m)s+=T(25,y+30,'Марка К2 — колонна со связями ВС1: как К1 плюс поз. 5, две косынки t12 С345 360×180, приварены торцом к стенке колонны (Kf6 с двух сторон, без прорезей) на отметках узлов КМ-14. К2: '+m[2].n+' шт., К1: '+m[0].n+' шт.',{sz:2.8});
 s+=T(25,y+24,'ПРЕДВАРИТЕЛЬНО: КМД выпускается после утверждения КМ и расчёта конструктором.',{sz:2.8});
 return s}
function sect(x,y,k,p){var h=p.h*k,b=p.b*k,tf=p.tf*k,tw=Math.max(p.tw*k,0.5);
 return PG([[x-b/2,y-h/2],[x+b/2,y-h/2],[x+b/2,y-h/2+tf],[x+tw/2,y-h/2+tf],[x+tw/2,y+h/2-tf],[x+b/2,y+h/2-tf],[x+b/2,y+h/2],[x-b/2,y+h/2],[x-b/2,y+h/2-tf],[x-tw/2,y+h/2-tf],[x-tw/2,y-h/2+tf],[x-b/2,y-h/2+tf]],'#e8e8e8',0.45)}
function markSheet(c,which){var m=marks(c),k=m[which],p=k.prof,s='',sc=which===0?0.025:0.02,x0=40,y0=62,alpha=c.slope*Math.PI/180,hc=c.col.h,hr=c.raf.h,dyc=hr/Math.cos(alpha)-hc*Math.tan(alpha),thc=Math.atan(hc/dyc),dl=Math.round(which===0?dyc:hc/Math.cos(alpha)-hr*Math.tan(alpha)),phi=which===0?thc:Math.acos(dl/Math.sqrt(hc*hc+dyc*dyc)),Lm=k.len,X=function(v){return x0+v*sc},H=p.h*sc,rt=Math.round(p.h*Math.tan(alpha));
 s+=T(220,24,'Отправочная марка '+k.mark+' — '+k.name+' ('+k.n+' шт.)',{a:'middle',sz:4.2})+T(220,29,(which===0?'Масштаб 1:40 (сечение и ребро 1:10)':'Масштаб 1:50 (сечение 1:10)'),{a:'middle',sz:3});
 /* вид сбоку на стенку: низ=y0+H, верх=y0 ; левый торец — база (К1) или конёк (Р1), правый — карниз */
 var topY=y0,botY=y0+H,tpE=c.tpE,tpR=c.tpR,vs=c.slope?0:0;
 var rightTop=Lm,rightBot=Lm-dl;
 var pts=[[X(0),topY],[X(rightTop),topY],[X(rightBot),botY],[X(which===0?0:rt),botY]];
 s+=PG(pts,'#fff',0.7)+L(X(which===0?0:0),topY+p.tf*sc,X(rightTop)-(p.tf*sc)*(dl/p.h),topY+p.tf*sc,0.2)+L(X(which===0?0:rt),botY-p.tf*sc,X(rightBot)+(p.tf*sc)*(dl/p.h),botY-p.tf*sc,0.2);
 /* фланец карниза: пластина вдоль косого реза */
 var nx=-(rightTop-rightBot)*0,tx=(X(rightBot)-X(rightTop)),ty=botY-topY,tl=Math.sqrt(tx*tx+ty*ty),nx2=ty/tl,ny2=-tx/tl,tp=tpE*sc;
 var plate=function(ax,ay,bx,by,th,sgn){return PG([[ax,ay],[bx,by],[bx+sgn*nx2*th*-1,by+sgn*ny2*th*-1],[ax+sgn*nx2*th*-1,ay+sgn*ny2*th*-1]],'#000',0.3)};
 s+=plate(X(rightTop),topY,X(rightBot),botY,Math.max(tp,0.8),-1);
 if(which===0){var bpR=find(c,/Плита базы колонны/),pt=pn(String(bpR[2]).replace(/^t(\d+).*/,'$1')),py=pn(String(bpR[3]).split('×')[1]);
  s+=R(X(-pt),y0+H/2-py*sc/2,Math.max(pt*sc,0.8),py*sc,'#000',0.4);
  s+=L(X(0),y0+H/2,X(Lm),y0+H/2,0.15,'9 1.5 1.5 1.5');
  var rv1=Lm-dl-14,rv2=rv1-(c.raf.h-2*c.raf.tf);[rv1,rv2].forEach(function(v){s+=L(X(v),topY+p.tf*sc,X(v),botY-p.tf*sc,0.35)})}
 else{s+=L(X(0)-0.01,y0-4,X(0)-0.01,y0+H+4,0.15,'9 1.5 1.5 1.5');
  s+=plate(X(0),topY,X(rt),botY,Math.max(c.tpR*sc,0.8),1);
  /* вута под нижней полкой у карниза */
  var ux=(X(rightTop)-X(rightBot)),uy=(topY-botY),ul=Math.sqrt(ux*ux+uy*uy);ux/=ul;uy/=ul;s+=PG([[X(rightBot),botY],[X(rightBot-900),botY],[X(rightBot)-ux*90*sc,botY-uy*90*sc]],'#fff',0.5)}
 var ob=function(px,py,tx,ty,n){return L(px,py,tx,ty,0.18)+C(tx,ty,2.2)+T(tx,ty+0.9,n,{a:'middle',sz:2.6})};
 s+=ob(X(Lm*0.5),topY,X(Lm*0.5)+8,topY-14,'1')+T(X(Lm)-70,topY-6,'Вид А — фланец карниза (поз. '+(which===0?3:2)+'), см. ниже',{sz:2.4})+T(X(0)+(which===0?3:22),topY-10,which===0?'Узел Б — плита базы (поз. 2)':'Узел Б — фланец карниза (поз. 2)',{sz:2.4});
 if(which===0){s+=ob(X(-pt/2),y0+H/2+6,X(-pt)-8,y0-14,'2')+ob(X(Lm-dl*0.5)+1,topY+H*0.5,X(Lm-dl*0.5)+16,topY-14,'3')+ob(X(Lm-dl-14),topY+2,X(Lm-dl-14)-16,topY-14,'4')}
 else{s+=ob(X(Lm-dl/2),topY+H*0.5,X(Lm-dl/2)+14,botY+16,'2')+ob(X(rt/2),topY+H*0.5,X(0)+14,y0-14,'3')+ob(X(rightBot-450),botY+1.6,X(rightBot-450),botY+16,'4')}
 /* стрелка вида А (фланец карниза) */
 {var cx0=(X(rightTop)+X(rightBot))/2,cy0=(topY+botY)/2,thp=Math.max(which===0?tp:tp,0.8),hx=cx0+nx2*(thp+3),hy=cy0+ny2*(thp+3),tx0=cx0+nx2*(thp+17),ty0=cy0+ny2*(thp+17),ang0=Math.atan2(hy-ty0,hx-tx0);
  s+=L(tx0,ty0,hx,hy,0.3)+PG([[hx,hy],[hx-2.6*Math.cos(ang0-0.3),hy-2.6*Math.sin(ang0-0.3)],[hx-2.6*Math.cos(ang0+0.3),hy-2.6*Math.sin(ang0+0.3)]],'#000',0.1)+T(tx0+1,ty0+4,'А',{sz:3.2})}
 /* размеры */
 var fo=which===0?'наружной':'верхней',fi=which===0?'внутренней':'нижней';
 s+=dh(X(0),X(Lm),botY+27,num(Lm)+' (по '+fo+' полке)',botY+4)+dh(X(which===0?0:rt),X(rightBot),botY+18,num(Lm-dl-(which===1?rt:0))+' (по '+fi+' полке)',botY+1)+dv(topY,botY,X(0)-14,num(p.h),X(0)-2);
 if(which===0){var xr1=Lm-dl-14,xr2=xr1-(c.raf.h-2*c.raf.tf),Hh=p.h-2*p.tf;
  s+=dh(X(xr2),X(xr1),botY+9,num(Math.round(c.raf.h-2*c.raf.tf)),botY+1)+dh(X(0),X(xr2),botY+9,num(Math.round(xr2)),botY+1);
  }
 s+=T(X(Lm)-62,botY+33,(which===0?'рез карниза: ':'рез карниза: ')+String(Math.round(phi*180/Math.PI*10)/10).replace('.',',')+'° к оси (по КМ-6)',{sz:2.4});
 s+=T(X(0)+(which===0?0:22),topY-4,which===0?'← низ: база, отм. −0,200':'← конёк (вертикальный стык, скос '+rt+' мм)',{sz:2.4});
 /* сечение */
 var SX=which===0?320:350;
 s+=T(SX-20,48,'Сечение '+p.name,{sz:3})+sect(SX,85,0.1,p)+dh(SX-p.b*0.05,SX+p.b*0.05,85+p.h*0.05+7,num(p.b),85+p.h*0.05+1)+dv(85-p.h*0.05,85+p.h*0.05,SX-p.b*0.05-8,num(p.h),SX-p.b*0.05-1)+T(SX+11,95,'tw='+String(p.tw).replace('.',',')+', tf='+String(p.tf).replace('.',','),{sz:2.4});
 /* спецификация марки */
 var rows=[['Поз.','Наименование','Сечение, мм','Кол.','Масса 1 шт., кг','Масса, кг']];
 k.parts.forEach(function(q){rows.push([q[0],q[1],q[2],String(Math.round(q[3]*100)/100),String(Math.round(q[4]*10)/10).replace('.',','),String(Math.round(q[3]*q[4]*10)/10).replace('.',',')])});
 rows.push(['','Масса марки','','','',String(Math.round(k.mass*10)/10).replace('.',',')]);
 s+=T(40,112,'Спецификация на отправочный элемент '+k.mark,{sz:3})+table(40,115,0,rows,[12,70,38,14,28,24],6);
 var ty=115+rows.length*6+6;
 var ny=ty,wr=function(t){var w=t.split(' '),cur='',o=[];w.forEach(function(x){if((cur+' '+x).length>135){o.push(cur);cur=x}else cur=(cur?cur+' ':'')+x});o.push(cur);o.forEach(function(q){s+=T(40,ny,q,{sz:2.4});ny+=3.6})};wr('Площадь окраски марки (по периметру профиля, ориентировочно) ≈ '+(Math.round(k.paint*10)/10).toFixed(1).replace('.',',')+' м². Сварка угловыми швами (ГОСТ 5264-80), монтажные соединения — на высокопрочных болтах (КМ-6/КМ-7).');wr('Вута — см. КМД-3 (поз. 4 марки Р1). Фланцы на виде показаны условно по длине реза, без выпусков (карниз по 130 мм, конёк по 80 мм с каждой стороны); полная длина — в спецификации, КМ-6, КМ-7.');wr((which===0?'Рёбра поз. 4 — деталь справа; положение — размерная цепочка на виде (первое ребро в 14 мм от торца внутренней полки); шов Kf6 с двух сторон. ':'Вута поз. 4: t8, приваривается к нижней полке и стенке швом Kf6. ')+(which===1?'Масса вуты упрощённо, как в КМ-8. ':'')+'Швы (допущение, проверяет конструктор): полки профиля — стык с плитой, провар на полную толщину; стенка и рёбра — угловые Kf6; электроды Э50А.');

 if(which===0){var rq=0.1,rx=358,ry=48,rw=Math.round((p.b-p.tw)/2)*rq,rh=Math.round(p.h-2*p.tf)*rq,cut=3;
  s+=T(rx-12,ry-8,'Поз. 4. Ребро (1:10)',{sz:3});
  s+=PG([[rx+cut,ry],[rx+rw,ry],[rx+rw,ry+rh],[rx+cut,ry+rh],[rx,ry+rh-cut],[rx,ry+cut]],'#fff',0.5);
  s+=dv(ry,ry+rh,rx-7,num(Math.round(p.h-2*p.tf)),rx-1)+dh(rx,rx+rw,ry+rh+8,num(Math.round((p.b-p.tw)/2)),ry+rh)+T(rx+rw+2,ry+2,'30',{sz:2.2});
  s+=T(rx+rw+11,ry+rh/2-6,'Срезы 30×30',{sz:2.4})+T(rx+rw+11,ry+rh/2-2.4,'у стенки, в углах',{sz:2.4})+T(rx+rw+11,ry+rh/2+1.2,'(2 на ребро),',{sz:2.4})+T(rx+rw+11,ry+rh/2+4.8,'t10, С255, 4 шт.',{sz:2.4});
  s+=T(rx+rw+11,ry+rh/2+8.4,'Левая сторона',{sz:2.4})+T(rx+rw+11,ry+rh/2+12,'— к стенке.',{sz:2.4})}
 /* узел приварки плиты/фланца к профилю (разрез, 1:5) */
 var wk=0.2,tpl=(which===0?c.p1.t:c.tpE),pf=c.col&&which===0?c.col:c.raf,wX=110,wY=230,pw2=90,wY2=0,tw2=Math.max(pf.tw*wk,1),tf2=pf.tf*wk,pt2=tpl*wk;
 s+=T(wX-25,wY-30,'Узел Б. Приварка '+(which===0?'плиты базы':'фланца карниза')+' к профилю (разрез по стенке, 1:5)',{sz:2.8});
 s+=R(wX-pw2/2,wY,pw2,pt2,'#bbb',0.5);
 s+=R(wX-tw2/2,wY-26,tw2,26,'#fff',0.5);
 
 var kf=1.6;[-1,1].forEach(function(sg){s+=PG([[wX+sg*tw2/2,wY],[wX+sg*(tw2/2+kf),wY],[wX+sg*tw2/2,wY-kf]],'#000',0.2)});
 s+=L(wX+tw2/2+kf,wY-kf,wX+30,wY-19,0.18)+T(wX+31,wY-19,'Угловой шов Kf6 (стенка—плита), с двух сторон',{sz:2.4})+T(wX-pw2/2,wY+22,'Разрез по стенке. Полки профиля (в плоскостях, перпендикулярных разрезу) — стыковой шов с полным проваром, разделка кромок (вид А).',{sz:2.2});
 s+=dv(wY,wY+pt2,wX+pw2/2+6,'t'+tpl,wX+pw2/2);
 s+=T(wX-25,wY+pt2+8,'Швы — допущение (СП 16, табл. 38: Kf не менее 6 мм при t20…36); окончательно по расчёту конструктора.',{sz:2.4});
 return dEnd(c,which,s)}


/* детали марки: фланцы с отверстиями, плита базы, швы (КМД) */
function dEnd(c,which,s){
 var kk=function(len){return Math.min(0.07,60/len)};
 var fv=function(a,X,Y,title,lab){var k=kk(a[0]);return T(X,Y-a[0]*k/2-14,title,{a:'middle',sz:2.8})+RSKKnee.flangeView(X,Y,k,a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],lab)};
 if(which===0){
  s+=fv(c.fvE,268,178,'Поз. 3. Фланец карниза (отв. и размеры, мм)');
  var p=c.p1,a=c.a1,X=362,Y=178,k=0.06,pw=p.x*k,ph=p.y*k;
  s+=T(X,Y-ph/2-14,'Поз. 2. Плита базы t'+p.t+' (вид сверху)',{a:'middle',sz:2.8});
  s+=R(X-pw/2,Y-ph/2,pw,ph,'none',0.6)+R(X-c.col.b*k/2,Y-c.col.h*k/2,c.col.b*k,c.col.tf*k,'#fff',0.35)+R(X-c.col.b*k/2,Y+c.col.h*k/2-c.col.tf*k,c.col.b*k,c.col.tf*k,'#fff',0.35)+R(X-Math.max(c.col.tw*k,0.6)/2,Y-c.col.h*k/2+c.col.tf*k,Math.max(c.col.tw*k,0.6),(c.col.h-2*c.col.tf)*k,'#fff',0.35);
  s+=L(X-pw/2-4,Y,X+pw/2+4,Y,0.15,'9 1.5 1.5 1.5')+L(X,Y-ph/2-4,X,Y+ph/2+4,0.15,'9 1.5 1.5 1.5');
  [-1,1].forEach(function(sx){[-1,1].forEach(function(sy){var cx=X+sx*a[0]*k,cy=Y+sy*a[1]*k;s+=C(cx,cy,p.hole*k/2)+L(cx-2,cy,cx+2,cy,0.12)+L(cx,cy-2,cx,cy+2,0.12)})});
  s+=dh(X-pw/2,X+pw/2,Y+ph/2+8,num(p.x),Y+ph/2)+dh(X-a[0]*k,X+a[0]*k,Y+ph/2+15,num(2*a[0]),Y+a[1]*k)+dv(Y-ph/2,Y+ph/2,X+pw/2+8,num(p.y),X+pw/2)+dv(Y-a[1]*k,Y+a[1]*k,X+pw/2+15,num(2*a[1]),X+a[0]*k);
  s+=T(X,Y+ph/2+22,'4 отв. ⌀'+p.hole+' под анкеры М'+p.bolt+' (КМ-5)',{a:'middle',sz:2.4});
  s+=T(X,Y+ph/2+26,'Швы плита—колонна: см. узел Б',{a:'middle',sz:2.4});
 }else{
  s+=fv(c.fvE,268,178,'Поз. 2. Фланец карниза (отв. и размеры, мм)');
  s+=fv(c.fvR,362,178,'Поз. 3. Фланец конька (отв. и размеры, мм)','Вид Б');
 }
 return s}


/* КМД: прогоны Z300 и ригели стен С200 (холодногнутые) */
function zsec(x,y,h,bf,lip,t,k,mirror){/* контур Z: стенка по центру x, верхняя полка вправо, нижняя влево */
 var th=t*k,H=h*k,B=bf*k,Lp=lip*k,m=mirror?-1:1;
 var P=function(a,b){return [x+m*a,y+b]};
 var pts=[P(-th/2,-H/2+0),P(-th/2,H/2),P(-B,H/2),P(-B,H/2-Lp),P(-B+th,H/2-Lp),P(-B+th,H/2-th),P(th/2,H/2-th),P(th/2,-H/2),P(B,-H/2),P(B,-H/2+Lp),P(B-th,-H/2+Lp),P(B-th,-H/2+th),P(-th/2,-H/2+th)];
 return PG(pts.map(function(q){return [q[0],q[1]]}),'#ddd',0.4)}
function csec(x,y,h,bf,lip,t,k){var th=t*k,H=h*k,B=bf*k,Lp=lip*k,P=function(a,b){return [x+a,y+b]};
 return PG([P(B/2,-H/2),P(-B/2,-H/2),P(-B/2,H/2),P(B/2,H/2),P(B/2,H/2-Lp),P(B/2-th,H/2-Lp),P(B/2-th,H/2-th),P(-B/2+th,H/2-th),P(-B/2+th,-H/2+th),P(B/2-th,-H/2+th),P(B/2-th,-H/2+Lp),P(B/2,-H/2+Lp)],'#ddd',0.4)}
function sheetPr(c){var o=others(c),pr=o.filter(function(a){return a.mark==='Пр1'})[0],rg=o.filter(function(a){return /^Рг/.test(a.mark)}),s='';
 s+=T(220,24,'Отправочные марки Пр1 (прогон Z300) и Рг1, Рг2 (ригели стен С200)',{a:'middle',sz:4.2});
 s+=T(220,29,'Холодногнутые профили t3, С390. Отверстия ⌀14 под болты М12 — штамповка; расстояния от торца 50 мм, по шаблону поставщика профиля.',{a:'middle',sz:2.8});
 var L1=pr?pr.len:6000,k=0.04,x=40,y=52;
 s+=T(x,y-8,'Пр1. Прогон кровли Z300, L='+num(L1)+' мм, '+(pr?num(pr.n):'')+' шт. (вид сбоку 1:25, сечение 1:10)',{sz:2.8});
 s+=R(x,y,L1*k,300*k,'#fff',0.5);[50,L1-50].forEach(function(a){[-40,40].forEach(function(dy){s+=C(x+a*k,y+150*k+dy*k,0.6)})});s+=dv(y,y+300*k,x-6,'300',x-1);
 s+=dh(x,x+L1*k,y+22,num(L1),y+13)+T(x+L1*k/2,y+28,'отверстия — 2 на конец, шаг 80 по высоте стенки, 50 мм от торца',{a:'middle',sz:2.4});
 s+=T(x+L1*k+4,y+6,'отв. ⌀14 ×2 на конец',{sz:2.4});
 s+=T(x+2*0,y+34,'Сечение Z300×80×20×3 (1:10), полки 80, отгибы 20',{sz:2.6});s+=zsec(x+30,y+55,300,80,20,3,0.1,true)+dv(y+55-15,y+55+15,x+30-12,'300',x+30-9);
 s+=T(x+70,y+47,'Масса 1 шт.: '+(pr?kg(pr.mass):'')+' кг; всего '+(pr?kg(pr.mass*pr.n):'')+' кг.',{sz:2.6})+T(x+70,y+52,'Прогон разрезной, длина равна шагу рам 6 м:',{sz:2.4})+T(x+70,y+56,(c.truss?'стык встык на верхнем поясе фермы, без нахлёста (допущение: расчёт разрезной схемы).':'стык встык на ригеле, без нахлёста (допущение: расчёт разрезной схемы).'),{sz:2.4});
 var y2=146;
 rg.forEach(function(a,i){var yy=y2+i*40;s+=T(x,yy-6,a.mark+'. Ригель стены С200, L='+num(a.len)+' мм, '+num(a.n)+' шт. (1:25)',{sz:2.8});
  s+=R(x,yy,a.len*k,200*k,'#fff',0.5);[50,a.len-50].forEach(function(b){[-40,40].forEach(function(dy){s+=C(x+b*k,yy+100*k+dy*k,0.6)})});s+=dh(x,x+a.len*k,yy+16,num(a.len),yy+9)+T(x+a.len*k+4,yy+5,'отв. ⌀14 ×2 на конец, масса '+kg(a.mass)+' кг',{sz:2.4});
  if(i===0)s+=csec(x+a.len*k+60,yy+8,200,70,20,3,0.1)+T(x+a.len*k+45,yy+24,'Сечение С200×70×20×3 (1:10)',{sz:2.4})});
 s+=T(40,230,(c.truss?'Узлы крепления: прогон — к кронштейну t6 на верхнем поясе фермы, болты М12 (КМ-9, узел 5);':'Узлы крепления: прогон — к полке ригеля, болты М12 (КМ-9, узел 5);')+' ригель стены — к колонне через кронштейн-пластину t8, болты М12 (КМ-9, узел 4). Количество и шаг — по КМ.',{sz:2.5});
 return s}
/* КМД: стойки торцевого фахверка СТ1, СТ2 */
function sheetSt(c){var o=others(c).filter(function(a){return /^СТ/.test(a.mark)}),p=c.post,p2=c.p2||{x:360,y:300,t:20,bolt:20,hole:22},a2=c.a2||[100,150],s='',pb=p.h;
 s+=T(220,24,'Отправочные марки СТ1, СТ2 — стойки торцевого фахверка',{a:'middle',sz:4.2});
 s+=T(220,29,'Профиль '+p.name+' ГОСТ Р 57837-2017, сильная ось к ветру. Масштабы указаны у видов.',{a:'middle',sz:3});
 var L1=o[0]?o[0].len:6000;
 /* общий вид 1:50 с разрывом */
 var k=0.02,x0=50,y0=48,hh=Math.min(L1*k,52);
 s+=T(x0-10,y0-6,'Марка СТ1, L='+num(L1)+' мм (общий вид 1:50, с разрывом)',{sz:2.8});
 var half=hh/2,w=pb*k*2;
 s+=R(x0,y0,w,half-2,'#fff',0.5)+R(x0,y0+half+2,w,half-2,'#fff',0.5)+brk(x0-3,y0+half,w+6);
 s+=dv(y0,y0+hh,x0+w+10,num(L1),x0+w)+R(x0-3,y0+hh,w+6,1.5,'#999',0.4)+R(x0-4,y0-3,w+8,3,'#bbb',0.4);
 s+=T(x0+w+14,y0+hh+4,'↑ плита поз. 2 (внизу)',{sz:2.4})+T(x0+w+14,y0-1,'верх — скользящее опирание',{sz:2.4});
 /* вид плиты поз. 2: 1:5 */
 var kk=0.2,X=150,Y=100,pw=p2.x*kk,ph=p2.y*kk;
 s+=T(X-pw/2-6,Y-ph/2-12,'Поз. 2. Плита t'+p2.t+' '+p2.x+'×'+p2.y+', С355-5 (вид сверху, 1:5)',{sz:2.8});
 s+=R(X-pw/2,Y-ph/2,pw,ph,'none',0.6)+R(X-p.b*kk/2,Y-p.h*kk/2,p.b*kk,p.h*kk,'none',0.3);
 [-1,1].forEach(function(sx){[-1,1].forEach(function(sy){var cx=X+sx*a2[0]*kk,cy=Y+sy*a2[1]*kk;s+=C(cx,cy,p2.hole*kk/2)+L(cx-2,cy,cx+2,cy,0.12)+L(cx,cy-2,cx,cy+2,0.12)})});
 s+=dh(X-pw/2,X+pw/2,Y+ph/2+8,num(p2.x),Y+ph/2)+dh(X-a2[0]*kk,X+a2[0]*kk,Y+ph/2+15,num(2*a2[0]),Y+a2[1]*kk)+dv(Y-ph/2,Y+ph/2,X+pw/2+8,num(p2.y),X+pw/2)+dv(Y-a2[1]*kk,Y+a2[1]*kk,X-pw/2-8,num(2*a2[1]),X-a2[0]*kk);
 s+=T(X-pw/2-6,Y+ph/2+22,'4 отв. ⌀'+p2.hole+' под анкеры М'+p2.bolt+'; шайбы 80×80 t20 — по месту',{sz:2.4})+T(X-pw/2-6,Y+ph/2+26,'Шов плита—стойка: Kf6 по контуру профиля (допущение)',{sz:2.4});
 /* накладки поз. 3: 1:5 */
 var X3=300,Y3=98,rh=250*0.2;
 s+=T(X3-30,Y3-44,c.truss?'Накладки t20 — на пластине под нижним поясом фермы:':'Накладки t20 — на ригеле торцевой рамы:',{sz:2.8})+T(X3-30,Y3-39,c.truss?'СТ1 — 200×250, СТ2 — 200×350 (КМ-12, узел 2/3)':'СТ1 — 200×250, СТ2 — 200×350 с вырезом (КМ-12, узел 2/3)',{sz:2.8});
 s+=R(X3-20,Y3-20,40,70,'#eee',0.6)+(c.truss?'':R(X3-10,Y3-20.3,20,9,'#fff',0.6))+R(X3-((c.post&&c.post.b)||149)*0.1,Y3+16,((c.post&&c.post.b)||149)*0.2,34,'none',0.3)+T(X3+23,Y3+30,'полка стойки (за накладкой)',{sz:2.1})+(c.truss?'':T(X3+23,Y3-15,'вырез 100×90 (только СТ2)',{sz:2.1}))+dh(X3-20,X3+20,Y3+58,'200',Y3+51)+dv(Y3-20,Y3+50,X3-27,(c.truss?'350 (СТ1 — 250)':'350 (СТ1 — 250, без выреза)'),X3-21)+T(X3-30,Y3+65,'СТ2, вид со стороны стойки, 1:5. Накладки по бокам стойки: '+((c.post&&c.post.h)||190)+' + 2×2 зазор + 2×20 = '+(((c.post&&c.post.h)||190)+44)+' между наружными гранями.',{sz:2.1});
 s+=T(X3-30,Y3+72,c.truss?'Накладки приварены к пластине t20 под нижним поясом фермы (СТ2 — 290×200, КМ-12),':'Накладки приварены к нижней полке ригеля (в составе его монтажных деталей),',{sz:2.4})+T(X3-30,Y3+76,'стойка в них скользит: зазор до полок стойки 2 мм, ход вниз 100 мм (СТ1 и СТ2).',{sz:2.4});
 /* спецификация */
 var rows=[['Поз.','Наименование','Сечение, мм','Кол.','Масса 1 шт., кг','Масса, кг']],mp=0;
 var pms=[['1','Стойка '+p.name+' С355','L='+num(L1),1,o[0]?o[0].mass:0],['2','Плита базы t'+p2.t+' С355-5',p2.x+'×'+p2.y,1,7.85e-6*p2.x*p2.y*p2.t],['4','Шайба анкера t20','80×80',4,7.85e-6*80*80*20]];
 pms.forEach(function(q){rows.push([q[0],q[1],q[2],String(q[3]),(Math.round(q[4]*10)/10).toString().replace('.',','),(Math.round(q[3]*q[4]*10)/10).toString().replace('.',',')]);mp+=q[3]*q[4]});
 rows.push(['','Масса марки СТ1','','','',(Math.round(mp*10)/10).toString().replace('.',',')]);
 s+=T(40,168,'Спецификация на отправочный элемент СТ1',{sz:3})+table(40,171,0,rows,[12,70,38,14,28,24],6);
 var ty=171+rows.length*6+7;
 o.forEach(function(a,i){s+=T(40,ty+i*4.2,a.mark+': '+a.prof+', L='+num(a.len)+' мм, '+num(a.n)+' шт., масса '+kg(a.mass)+' кг ('+kg(a.mass*a.n)+' кг всего)',{sz:2.6})});
 s+=T(40,ty+o.length*4.2+4,(c.truss?'СТ2 — под монтажным стыком нижнего пояса фермы, верх на 100 мм ниже пластины t20 290×200, накладки t20 200×350 по одной на каждой стороне (КМ-12, узел 3). Длины — до низа нижнего пояса за вычетом зазора 100 мм.':'СТ2 — под коньковым стыком, верх на 180 мм ниже полки ригеля, накладки t20 200×350 с вырезом 100×90 под фланцы конька, по одной на каждой стороне (КМ-12, узел 3). Длины — до низа ригеля за вычетом зазора.'),{sz:2.4});
 s+=T(40,ty+o.length*4.2+8,'Швы Kf6, электроды Э50А; отверстия ⌀'+p2.hole+' в плите сверлить, не резать газом. Допущения — на листах КМ-12.',{sz:2.4});
 return s}
/* прочие марки и метизы — из спецификации КМ */
function rowsCnt(len,bd,tf){var e0=Math.ceil(2.2*bd/5)*5,a=20+tf+50,b=len-20-tf-50,n=Math.max(1,Math.ceil((b-a)/150));return n+3}
function ref(c,t){if(c.kmBracing)return t;return String(t).replace(/\s*\(КМ-14[^)]*\)/g,'').replace(/;? ?КМ-14( узел \d)?/g,' (узел вне выдачи)')}
function others(c){prep(c);var out=[],S=c.spec,g=function(re){return S.filter(function(r){return re.test(r[1])})};
 var eb=g(/^Краевая балка/)[0],st=g(/^Стойка торцевого/),pr=g(/^Прогон кровли/)[0],rg=g(/^Ригель стены/),vs=g(/^Вертикальная связь ВС1 \(сплошной/)[0],vsb=g(/^Вертикальная связь ВС1 \(половина/)[0],gsa=g(/^Горизонтальная связь ГС1 \(сплошной/)[0],gsb=g(/^Горизонтальная связь ГС1 \(половина/)[0];
 var add=function(mk,nm,r,note){if(!r)return;var n=pn(r[4]),m=pn(r[5]);out.push({mark:mk,name:nm,prof:r[2],len:pn(r[3]),n:n,mass:m/Math.max(n,1),note:ref(c,note)})};
 add('Б1','Краевая балка',eb,'Крепится к фасонкам колонн на болтах М16, 2 на конец (отв. ⌀18)');
 st.forEach(function(r,i){add('СТ'+(i+1),'Стойка торцевого фахверка',r,(i?'База — КМ-12 узел 1; верх под коньковым стыком — КМ-12, узел 3':'База — КМ-12 узел 1, верх — скользящее опирание на ригель (КМ-12 узел 2)'))});
 add('Пр1','Прогон кровли Z300 t3',pr,'Крепление к полке ригеля болтами М12, 2 шт. на конец');
 rg.forEach(function(r,i){add('Рг'+(i+1),'Ригель стены С200 t3',r,'Крепление к колонне/СТ1 через кронштейн-пластину t8 (КМ-9, узел 4), болты М12')});
 add('ГС1а','Горизонтальная связь, сплошной раскос, труба 100×100×4',gsa,'На торце пластина t16 240×140, 2 болта М16; к ригелю — косынка на стенке под верхней полкой (КМ-15, узел 2)');
 add('ГС1б','Горизонтальная связь, половина раскоса, труба 100×100×4',gsb,'Один конец к ригелю, другой к накладкам сплошного раскоса (КМ-14, узел 3)');
 add('РС1','Распорка РС1 (по две у конька), труба 80×80×4',g(/^Распорка РС1/)[0],'К ригелям через косынку t10, 2 болта М16 по бокам трубы (КМ-15, узел 1)');
 add('ВС1а','Вертикальная связь, сплошной раскос, труба 100×100×4',vs,'На торце пластина t16 240×140, 2 болта М16 по бокам трубы (КМ-14, узел 1)');
 add('ВС1б','Вертикальная связь, половина раскоса, труба 100×100×4',vsb,'Один конец к колонне, другой к накладкам сплошного раскоса (КМ-14, узел 3)');
 return out}
function bolts(c){prep(c);var S=c.spec,g=function(re){return S.filter(function(r){return re.test(r[1])})[0]},nE=pn(g(/фланца карниза/)[4])/2,nR=pn(g(/фланца конька/)[4])/2;
 var rE=c.nRowsE||rowsCnt(c.lenE,c.bdE,c.raf.tf),rR=c.nRowsR||rowsCnt(c.lenR,c.bdR,c.raf.tf),pr=g(/^Прогон кровли/),rgs=S.filter(function(r){return /^Ригель стены/.test(r[1])}),vs=g(/^Вертикальная связь/),eb=g(/^Краевая балка/);
 var rows=[];
 rows.push(['М1','М'+c.bdE+' кл. 10.9 ГОСТ Р 52644','Фланцевый стык карниза (КМ-6)',2*rE*nE,'2 болта в ряд, '+rE+' рядов']);
 rows.push(['М2','М'+c.bdR+' кл. 10.9 ГОСТ Р 52644','Фланцевый стык конька (КМ-7)',2*rR*nR,'2 болта в ряд, '+rR+' рядов']);
 rows.push(['М3','М'+c.p1.bolt+' кл. 5.8 ГОСТ 24379.1','Анкеры колонн К1 (КМ-5)',pn(g(/Анкерный болт.*колонны/)[4]),'L=800, шайба и контргайка']);
 rows.push(['М4','М'+c.p2.bolt+' кл. 5.8 ГОСТ 24379.1','Анкеры стоек СТ (КМ-12)',pn(g(/Анкерный болт.*стойки/)[4]),'L=600']);
 if(pr)rows.push(['М5','М12 кл. 5.8 ГОСТ 7798','Прогоны Z300 к ригелям',4*pn(pr[4]),'по 2 болта на конец прогона']);
 var ng=rgs.reduce(function(a,r){return a+pn(r[4])},0);if(ng)rows.push(['М6','М12 кл. 5.8 ГОСТ 7798','Ригели стен С200',4*ng,'по 2 болта на конец']);
 var va=g(/^Вертикальная связь ВС1 \(сплошной/),vb=g(/^Вертикальная связь ВС1 \(половина/),ga=g(/^Горизонтальная связь ГС1 \(сплошной/),gb=g(/^Горизонтальная связь ГС1 \(половина/),rs=g(/^Распорка РС1/);
 if(va&&vb)rows.push(['М7','М16 кл. 8.8 ГОСТ 7798','Связи ВС1 к колоннам (КМ-14, узел 1)',2*(2*pn(va[4])+pn(vb[4])),'2 болта на конец, концов: '+(2*pn(va[4])+pn(vb[4]))]);
 if(ga&&gb)rows.push(['М8','М16 кл. 8.8 ГОСТ 7798','Связи ГС1 к ригелям',2*(2*pn(ga[4])+pn(gb[4])),'2 болта на конец']);
 if(va&&ga)rows.push(['М9','М16 кл. 8.8 ГОСТ 7798','Пересечения раскосов ВС1 и ГС1 (КМ-14, узел 3)',4*(pn(va[4])+pn(ga[4])),'4 болта на пересечение']);
 if(rs)rows.push(['М10','М16 кл. 8.8 ГОСТ 7798','Распорки РС1 к ригелям (КМ-15, узел 1)',4*pn(rs[4]),'2 болта на конец']);
 if(eb)rows.push(['М11','М16 кл. 5.8 ГОСТ 7798','Краевые балки к колоннам',4*pn(eb[4]),'по 2 болта на конец']);
 return rows.map(function(r){return r.map(function(v){return typeof v==='string'?ref(c,v):v})})}
function bar(x,y,len,k,h,mk,dims){var s=R(x,y,len*k,h,'#fff',0.45),i;
 (dims||[]).forEach(function(d){s+=C(x+d*k,y+h/2,0.9)});return s}
function wrapT(x,y,t,n,sz){var w=t.split(' '),l='',o=[];w.forEach(function(q){if((l+' '+q).length>n){o.push(l);l=q}else l=l?l+' '+q:q});if(l)o.push(l);return o.map(function(s,i){return T(x,y+i*3.6,s,{sz:sz||2.6})}).join('')}
function sheet4(c){var m=others(c).filter(function(a){return !/^(СТ|Пр|Рг)/.test(a.mark)}),s='';
 s+=T(25,24,'Отправочные марки Б1, ГС1, РС1, ВС1 (краевые балки и связи)',{sz:4.2});
 s+=T(25,30,'Длины резки трубы — по осям КМ за вычетом узлов (пластины t16 приварены на торцах, Kf4 по периметру трубы t4). Поперечные размеры на виде условно увеличены.',{sz:2.8});
 var st=c.step*1000,eaveM=c.eave*1000,bd=Math.hypot(st,eaveM-1900),gsl=Math.hypot(st,(c.span*1000/2)/Math.cos(c.slope*Math.PI/180)-1400),PM=7.85e-6*240*140*16;
 /* a: ось раскоса от точки пересечения осей до торца трубы (384 — узел на колонне/ригеле); 152 — до торца трубы у пересечения */
 var info={ВС1а:{cut:Math.round(bd-2*392),pl:2,pz:'пластина t16 240×140 ×2 (торцы); 2 пластины t16 240×140 для половин приварены к раскосу в месте пересечения (КМ-14, узел 3)',t:100,pt:2+2},
  ВС1б:{cut:Math.round(bd/2-392-82),pl:2,pz:'пластина t16 240×140 ×2 (торцы)',t:100,pt:2},
  ГС1а:{cut:Math.round(gsl-2*492),pl:2,pz:'пластина t16 240×140 ×2 (торцы); 2 пластины t16 240×140 для половин — в месте пересечения (угол ≈58°, пластины повёрнуты, КМ-15)',t:100,pt:2+2},
  ГС1б:{cut:Math.round(gsl/2-492-90),pl:2,pz:'пластина t16 240×140 ×2 (торцы)',t:100,pt:2},
  РС1:{cut:Math.round(st-2*(332+6)),pl:2,pz:'пластина t16 240×140 ×2 (торцы)',t:80,pt:2}};
 m.forEach(function(a,i){var colI=i%2,row=Math.floor(i/2),X0=colI?215:25,y=40+row*65;
  var f=info[a.mark];
  s+=T(X0,y,a.mark+' — '+a.name+', '+num(a.n)+' шт.',{sz:3.2});
  if(f){var Lc=f.cut,k=Math.min(0.0085,100/Math.max(Lc,1000)),x=X0+12,h=7,yb=y+12,pw=1.4;
   s+=R(x,yb,Lc*k,h,'#fff',0.5)+R(x-pw,yb-2,pw,h+4,'#bbb',0.5)+R(x+Lc*k,yb-2,pw,h+4,'#bbb',0.5)+L(x-6,yb+h/2,x+Lc*k+6,yb+h/2,{w:0.12,d:'8 2 1 2'});
   s+=dh(x,x+Lc*k,yb+h+8,'L резки '+num(Lc),yb+h+2)+dh(x-pw,x+Lc*k+pw,yb+h+16,'с пластинами '+num(Lc+32),yb+h+2);
   var tm=(f.t===100?11.7:9.22)*Lc/1000,pm=(f.t===100?PM:7.85e-6*240*140*16)*f.pt;
   /* торцевая пластина: вид с торца */
   var ex=X0+130,ey=y+16,pwv=24,phv=14;
   s+=T(ex-12,y-3,'Вид на торец (1:10)',{sz:2.4})+R(ex-pwv/2,ey-phv/2,pwv,phv,'#ddd',0.5)+R(ex-f.t/20,ey-f.t/20,f.t/10,f.t/10,'#fff',0.4)+C(ex-9,ey,1.1,{w:0.3})+C(ex+9,ey,1.1,{w:0.3})+dh(ex-pwv/2,ex+pwv/2,ey+phv/2+6,'240',ey+phv/2)+dv(ey-phv/2,ey+phv/2,ex+pwv/2+6,'140',ex+pwv/2)+dh(ex-9,ex+9,ey-phv/2-4,'180',ey-phv/2);
   s+=wrapT(X0,y+44,'Поз. 1: труба '+f.t+'×'+f.t+'×4, L='+num(Lc)+', '+kg(tm)+' кг; поз. 2: '+f.pz+'. Отв. ⌀18 (М16), края 30 мм. Масса марки ≈ '+kg(tm+pm)+' кг. '+a.note,125,2.3)
  }else{
   var Lc2=a.len-c.col.b-40,k2=Math.min(0.0085,100/Lc2),x2=X0+12,yb2=y+12;
   s+=R(x2,yb2,Lc2*k2,9,'#fff',0.5)+R(x2,yb2+1.4,Lc2*k2,0.9,'#eee',0.2)+dh(x2,x2+Lc2*k2,yb2+17,'L резки '+num(Lc2)+' (между полками колонн)',yb2+9);
   [-1,1].forEach(function(sg){var xx=sg<0?x2+6:x2+Lc2*k2-6;s+=C(xx,yb2+4.5,1,{w:0.3})});
   var bx=X0+85,by=y+10;/* узел Б1: нахлёст стенки балки на фасонку, вид сверху 1:10 */
   s+=T(bx-5,y-3,'Узел Б1 к колонне, вид сверху (1:10)',{sz:2.4})+R(bx,by,26,1.85,'#bbb',0.5)+R(bx+6,by+1.85,34,1,'#ddd',0.5)+R(bx+28,by+2.85,42,0.8,'#fff',0.5);
   [31,37].forEach(function(dx){s+=L(bx+dx,by+0.3,bx+dx,by+5.2,0.4)+R(bx+dx-1,by-0.6,2,0.9,'#999',0.3)+R(bx+dx-1,by+4.4,2,0.9,'#999',0.3)});
   s+=dh(bx+26,bx+28,by+9,'20',by+6)+dh(bx+28,bx+40,by+14,'нахлёст 120',by+8)+T(bx,by-2.5,'полка колонны (260)',{sz:2.1})+T(bx+41,by+1.6,'фасонка t10 240×160, приварена к наружной грани полки',{sz:2.1});
   s+=T(bx-5,by+19,'Стенка балки лежит на фасонке, 2 болта М16 (отв. ⌀18); зазор до кромки полки 20 мм.',{sz:2.1});
   s+=wrapT(X0,y+44,'Профиль '+a.prof+'. На каждом конце — нахлёст стенки на фасонку t10 колонны, 2 болта М16, отв. ⌀18 (узел Б1 справа). Масса марки ≈ '+kg(a.mass)+' кг. '+a.note,125,2.3)}
 });
 s+=T(25,238,'Масштаб длин условный. Сечения, привязки отверстий и катеты швов уточняются конструктором; марки с пластинами — допущение (КМ-14, КМ-15).',{sz:2.6});
 return s}
function sheet5(c){var r=bolts(c),s='';
 s+=T(220,24,'Ведомость метизов',{a:'middle',sz:4.2});
 var rows=[['Поз.','Метиз','Назначение','Кол-во, шт.','Примечание']];r.forEach(function(b){rows.push([b[0],b[1],b[2],num(b[3]),b[4]])});
 s+=table(25,34,0,rows,[16,70,95,28,70],7);
 var y=34+rows.length*7+10;
 s+=T(25,y,'Количества фланцевых болтов — по числу рядов узла (КМ-6, КМ-7), проверены оценочным расчётом на момент и поперечную силу (допущения — у конструктора); окончательно подтверждает конструктор.',{sz:2.8});
 s+=T(25,y+6,'Высокопрочные болты ставятся с гайкой и двумя шайбами, натяг контролируется по ГОСТ Р 52643. К заказу — +3 % на запас.',{sz:2.8});
 s+=T(25,y+12,'ПРЕДВАРИТЕЛЬНО: КМД выпускается после утверждения КМ и расчёта конструктором.',{sz:2.8});
 return s}
root.RSKKMD={sheetPr:sheetPr,sheetSt:sheetSt,sheet4:sheet4,sheet5:sheet5,others:others,bolts:bolts,vedomost:vedomost,k1:function(c){return markSheet(c,0)},r1:function(c){return markSheet(c,1)}}})(typeof window!=='undefined'?window:this);
