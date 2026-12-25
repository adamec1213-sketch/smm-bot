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
  ['4','Вута t8, С255','см. КМ-6',1,per(vt,pn(vt[4]))]]};
 [K,Rm].forEach(function(m){m.mass=m.parts.reduce(function(a,p){return a+p[3]*p[4]},0);var p=m.prof;m.paint=((2*p.h+4*p.b-2*p.tw)/1000*m.len/1000)+0.3});
 return [K,Rm]}
function table(x,y,cols,rows,ws,rh){var s='',W=ws.reduce(function(a,b){return a+b},0),yy=y;
 rows.forEach(function(r,i){s+=L(x,yy,x+W,yy,i?0.2:0.5);var xx=x;r.forEach(function(v,j){s+=T(xx+1.5,yy+rh*0.68,String(v),{sz:2.6});xx+=ws[j]});yy+=rh});
 s+=L(x,yy,x+W,yy,0.5)+L(x,y,x,yy,0.5)+L(x+W,y,x+W,yy,0.5);var xx=x;ws.forEach(function(w){xx+=w;if(xx<x+W-0.1)s+=L(xx,y,xx,yy,0.2)});return s}
function vedomost(c){var m=marks(c),s='';
 s+=T(220,24,'Ведомость отправочных марок',{a:'middle',sz:4.2});
 var rows=[['Марка','Наименование','Профиль','Длина, мм','Кол-во, шт.','Масса марки, кг','Масса всего, кг','Площадь окраски, м²']];
 m.forEach(function(k){rows.push([k.mark,k.name,k.prof.name+' ГОСТ 35087-2024',num(k.len),num(k.n),kg(k.mass),kg(k.mass*k.n),String(Math.round(k.paint*k.n))])});
 var tot=m.reduce(function(a,k){return a+k.mass*k.n},0),tp=m.reduce(function(a,k){return a+k.paint*k.n},0);
 rows.push(['','Итого по маркам К1, Р1','','','','',kg(tot),String(Math.round(tp))]);
 s+=table(25,34,0,rows,[18,45,38,28,26,36,36,40],7);
 var y=34+rows.length*7+10;
 s+=T(25,y,'Прочие отправочные элементы (краевые балки, стойки фахверка СТ1, связи ВС1, прогоны, ригели стен, анкерные болты) — по спецификации КМ (лист 8); '+(c.kmdOthers?'сводка по ним — на листе 4 этого комплекта.':'марки КМД на них не разработаны.')+'',{sz:2.8});
 s+=T(25,y+6,'Метизы: высокопрочные болты фланцевых соединений — по узлам КМ-6, КМ-7; анкерные болты — по КМ-5. Ведомость метизов — лист '+(c.kmdOthers?5:4)+'.',{sz:2.8});
 s+=T(25,y+12,'Длина полуригеля '+num(m[1].len)+' мм'+(m[1].len>13200?' превышает 13 200 мм — нужен монтажный стык, узел не разработан: нужны усилия в месте стыка от расчёта конструктора.':' — вывозится целиком на 13,6-метровом полуприцепе, монтажного стыка нет.'),{sz:2.8});
 s+=T(25,y+18,'Масса марок — по профилю и деталям спецификации КМ, без учёта сварных швов и отходов. Площадь окраски — по периметру профиля, ориентировочно.',{sz:2.8});
 s+=T(25,y+24,'ПРЕДВАРИТЕЛЬНО: КМД выпускается после утверждения КМ и расчёта конструктором.',{sz:2.8});
 return s}
function sect(x,y,k,p){var h=p.h*k,b=p.b*k,tf=p.tf*k,tw=Math.max(p.tw*k,0.5);
 return PG([[x-b/2,y-h/2],[x+b/2,y-h/2],[x+b/2,y-h/2+tf],[x+tw/2,y-h/2+tf],[x+tw/2,y+h/2-tf],[x+b/2,y+h/2-tf],[x+b/2,y+h/2],[x-b/2,y+h/2],[x-b/2,y+h/2-tf],[x-tw/2,y+h/2-tf],[x-tw/2,y-h/2+tf],[x-b/2,y-h/2+tf]],'#e8e8e8',0.45)}
function markSheet(c,which){var m=marks(c),k=m[which],p=k.prof,s='',sc=0.02,x0=40,y0=100,alpha=c.slope*Math.PI/180,hc=c.col.h,hr=c.raf.h,dyc=hr/Math.cos(alpha)-hc*Math.tan(alpha),thc=Math.atan(hc/dyc),dl=Math.round(which===0?dyc:hc/Math.cos(alpha)-hr*Math.tan(alpha)),phi=which===0?thc:Math.acos(dl/Math.sqrt(hc*hc+dyc*dyc)),Lm=k.len,X=function(v){return x0+v*sc},H=p.h*sc,rt=Math.round(p.h*Math.tan(alpha));
 s+=T(220,24,'Отправочная марка '+k.mark+' — '+k.name+' ('+k.n+' шт.)',{a:'middle',sz:4.2})+T(220,29,'Масштаб 1:50 (сечение 1:10)',{a:'middle',sz:3});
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
 s+=ob(X(Lm*0.5),topY,X(Lm*0.5)+8,topY-14,'1');
 if(which===0){s+=ob(X(-pt/2),y0+H/2+6,X(-pt)-8,y0-14,'2')+ob(X(Lm-dl*0.5)+1,topY+H*0.5,X(Lm-dl*0.5)+16,botY+16,'3')+ob(X(Lm-dl-14),topY+2,X(Lm-dl-14)-12,topY-14,'4')}
 else{s+=ob(X(Lm-dl/2),topY+H*0.5,X(Lm-dl/2)+14,botY+16,'2')+ob(X(rt/2),topY+H*0.5,X(0)+14,y0-14,'3')+ob(X(rightBot-450),botY+1.6,X(rightBot-450),botY+16,'4')}
 /* размеры */
 s+=dh(X(0),X(Lm),botY+26,num(Lm),botY+4)+dv(topY,botY,X(0)-14,num(p.h),X(0)-2);
 s+=T(X(Lm)-62,botY+11,(which===0?'рез карниза: ':'рез карниза: ')+String(Math.round(phi*180/Math.PI*10)/10).replace('.',',')+'° к оси (по КМ-6)',{sz:2.4});
 s+=T(X(0),topY-4,which===0?'← низ: база, отм. −0,200':'← конёк (вертикальный стык, скос '+rt+' мм)',{sz:2.4});
 /* сечение */
 s+=T(300,48,'Сечение '+p.name,{sz:3})+sect(320,85,0.1,p)+dh(320-p.b*0.05,320+p.b*0.05,85+p.h*0.05+7,num(p.b),85+p.h*0.05+1)+dv(85-p.h*0.05,85+p.h*0.05,320-p.b*0.05-8,num(p.h),320-p.b*0.05-1)+T(335,85,'tw='+String(p.tw).replace('.',',')+', tf='+String(p.tf).replace('.',','),{sz:2.4});
 /* спецификация марки */
 var rows=[['Поз.','Наименование','Сечение, мм','Кол.','Масса 1 шт., кг','Масса, кг']];
 k.parts.forEach(function(q){rows.push([q[0],q[1],q[2],String(Math.round(q[3]*100)/100),String(Math.round(q[4]*10)/10).replace('.',','),String(Math.round(q[3]*q[4]*10)/10).replace('.',',')])});
 rows.push(['','Масса марки','','','',String(Math.round(k.mass*10)/10).replace('.',',')]);
 s+=T(40,170,'Спецификация на отправочный элемент '+k.mark,{sz:3})+table(40,173,0,rows,[12,70,38,14,28,24],6);
 var ty=173+rows.length*6+6;
 s+=T(40,ty,'Площадь окраски марки (по периметру профиля, ориентировочно) ≈ '+(Math.round(k.paint*10)/10).toFixed(1).replace('.',',')+' м². Сварка угловыми швами (ГОСТ 5264-80), катеты предварительно Δ8, по расчёту, монтажные соединения — на высокопрочных болтах (КМ-6/КМ-7).',{sz:2.6});
 s+=T(40,ty+4,'Фланцы на виде показаны условно по длине реза, без выпусков (карниз по 90 мм, конёк по 80 мм с каждой стороны); полная длина — в спецификации, КМ-6, КМ-7.',{sz:2.6});
 s+=T(40,ty+8,'Отверстия, болты и швы не показаны; положение рёбер и размеры деталей — по листам КМ. '+(which===1?'Масса вуты упрощённо, как в КМ-8. ':'')+'Длина — заготовка по калькулятору (не размер реза): чистовую длину определяет конструктор. ПРЕДВАРИТЕЛЬНО.',{sz:2.6});
 return s}

/* прочие марки и метизы — из спецификации КМ */
function rowsCnt(len,bd,tf){var e0=Math.ceil(2.2*bd/5)*5,a=20+tf+50,b=len-20-tf-50,n=Math.max(1,Math.ceil((b-a)/150));return n+3}
function ref(c,t){if(c.kmBracing)return t;return String(t).replace(/\s*\(КМ-14[^)]*\)/g,'').replace(/;? ?КМ-14( узел \d)?/g,' (узел вне выдачи)')}
function others(c){prep(c);var out=[],S=c.spec,g=function(re){return S.filter(function(r){return re.test(r[1])})};
 var eb=g(/^Краевая балка/)[0],st=g(/^Стойка торцевого/),pr=g(/^Прогон кровли/)[0],rg=g(/^Ригель стены/),vs=g(/^Вертикальная связь ВС1 \(сплошной/)[0],vsb=g(/^Вертикальная связь ВС1 \(половина/)[0],gsa=g(/^Горизонтальная связь ГС1 \(сплошной/)[0],gsb=g(/^Горизонтальная связь ГС1 \(половина/)[0];
 var add=function(mk,nm,r,note){if(!r)return;var n=pn(r[4]),m=pn(r[5]);out.push({mark:mk,name:nm,prof:r[2],len:pn(r[3]),n:n,mass:m/Math.max(n,1),note:ref(c,note)})};
 add('Б1','Краевая балка',eb,'Крепится к колоннам К1 на болтах М16 через уголки (отв. ⌀18); уголки уточняет конструктор');
 st.forEach(function(r,i){add('СТ'+(i+1),'Стойка торцевого фахверка',r,(i?'База — КМ-12 узел 1; верх под коньковым стыком не разработан (вопрос конструктору)':'База — КМ-12 узел 1, верх — скользящее опирание на ригель (КМ-12 узел 2)'))});
 add('Пр1','Прогон кровли Z300 t3',pr,'Крепление к полке ригеля болтами М12, 2 шт. на конец');
 rg.forEach(function(r,i){add('Рс'+(i+1),'Ригель стены С200 t3',r,'Крепление к колонне/СТ1 через уголок, болты М12')});
 add('ГС1а','Горизонтальная связь, сплошной раскос, труба 100×100×4',gsa,'На торце пластина t12 240×220, 2 болта М16; к ригелю — косынка на стенке под верхней полкой (узел 5)');
 add('ГС1б','Горизонтальная связь, половина раскоса, труба 100×100×4',gsb,'Один конец к ригелю, другой к накладкам сплошного раскоса (КМ-14, узел 3)');
 add('РС1','Распорка по коньку, труба 80×80×4',g(/^Распорка РС1/)[0],'К ригелям через фасонку t8, 2 болта М16 на конец (КМ-14, узел 2)');
 add('ВС1а','Вертикальная связь, сплошной раскос, труба 100×100×4',vs,'На торце пластина t12 240×220, 2 болта М16 на конец (КМ-14, узел 1)');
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
 if(ga&&gb)rows.push(['М8','М16 кл. 5.8 ГОСТ 7798','Связи ГС1 к ригелям',2*(2*pn(ga[4])+pn(gb[4])),'2 болта на конец']);
 if(va&&ga)rows.push(['М9','М16 кл. 5.8 ГОСТ 7798','Пересечения раскосов ВС1 и ГС1 (КМ-14, узел 3)',4*(pn(va[4])+pn(ga[4])),'4 болта на пересечение']);
 if(rs)rows.push(['М10','М16 кл. 5.8 ГОСТ 7798','Распорки РС1 к ригелям (КМ-14, узел 2)',4*pn(rs[4]),'2 болта на конец']);
 if(eb)rows.push(['М11','М16 кл. 5.8 ГОСТ 7798','Краевые балки к колоннам',4*pn(eb[4]),'по 2 болта на конец']);
 return rows.map(function(r){return r.map(function(v){return typeof v==='string'?ref(c,v):v})})}
function bar(x,y,len,k,h,mk,dims){var s=R(x,y,len*k,h,'#fff',0.45),i;
 (dims||[]).forEach(function(d){s+=C(x+d*k,y+h/2,0.9)});return s}
function sheet4(c){var m=others(c),s='';
 s+=T(25,24,'Прочие отправочные марки',{sz:4.2});
 s+=T(25,30,'Длины и количества — из спецификации КМ (лист 8). Профили — по ГОСТ (двутавры, трубы, гнутые); швы Kf — не менее 4 мм и не более 1,2t тонкой детали.',{sz:2.8});
 var maxL=Math.max.apply(null,m.map(function(a){return a.len}));var k=Math.min(0.012,120/maxL),per=Math.ceil(m.length/2);
 m.forEach(function(a,i){var col=i<per?0:1,y=40+(i%per)*30,X0=col?215:25;
  s+=T(X0,y,a.mark+' — '+a.name+', '+a.prof+', '+num(a.n)+' шт.',{sz:3});
  var x=X0+15,h=6;s+=bar(x,y+4,a.len,k,h,a.mark,[60,a.len-60]);
  s+=dh(x,x+a.len*k,y+16,'L='+num(a.len),y+10);
  s+=T(x+a.len*k+4,y+9,'масса '+kg(a.mass)+' кг',{sz:2.6});
  s+=T(X0+15,y+21,a.note.length>92?a.note.slice(0,92)+'…':a.note,{sz:2.3})});
 s+=T(25,236,'Длины связей и распорок — по осям, без вычета на косынки и пластины (не размер реза). Масштаб длин условный; сечения и привязки отверстий уточняются при выпуске рабочих чертежей КМД.',{sz:2.6});
 return s}
function sheet5(c){var r=bolts(c),s='';
 s+=T(220,24,'Ведомость метизов',{a:'middle',sz:4.2});
 var rows=[['Поз.','Метиз','Назначение','Кол-во, шт.','Примечание']];r.forEach(function(b){rows.push([b[0],b[1],b[2],num(b[3]),b[4]])});
 s+=table(25,34,0,rows,[16,70,95,28,70],7);
 var y=34+rows.length*7+10;
 s+=T(25,y,'Количества фланцевых болтов — по числу рядов узла (КМ-6, КМ-7), ориентировочно; конструктор подтверждает расчётом на момент и поперечную силу.',{sz:2.8});
 s+=T(25,y+6,'Высокопрочные болты ставятся с гайкой и двумя шайбами, натяг контролируется по ГОСТ Р 52643. К заказу — +3 % на запас.',{sz:2.8});
 s+=T(25,y+12,'ПРЕДВАРИТЕЛЬНО: КМД выпускается после утверждения КМ и расчёта конструктором.',{sz:2.8});
 return s}
root.RSKKMD={sheet4:sheet4,sheet5:sheet5,others:others,bolts:bolts,vedomost:vedomost,k1:function(c){return markSheet(c,0)},r1:function(c){return markSheet(c,1)}}})(typeof window!=='undefined'?window:this);
