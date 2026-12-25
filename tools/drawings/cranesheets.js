(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||3)+'" text-anchor="'+(o.a||'start')+'"'+(o.rot?' transform="rotate('+o.rot+' '+f(x)+' '+f(y)+')"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,w,da){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(da?' stroke-dasharray="'+da+'"':'')+'/>'}
function R(x,y,w,h,w2,fill){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="'+(w2||0.3)+'"/>'}
function CI(x,y,r,fill){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(fill||'none')+'" stroke="#000" stroke-width="0.3"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dH(x1,x2,y,lab){return L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+T((x1+x2)/2,y-0.8,lab,{a:'middle',sz:2.5})}
function dV(y1,y2,x,lab){return L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+T(x-0.8,(y1+y2)/2,lab,{a:'middle',sz:2.5,rot:-90})}
function fm(v,d){return (+v).toFixed(d||0).replace('.',',')}
function wrap(t,n){var w=t.split(' '),l='',o=[];w.forEach(function(x){if((l+' '+x).length>n){o.push(l);l=x}else l=l?l+' '+x:x});if(l)o.push(l);return o}
function para(x,y,t,n,sz){return wrap(t,n).map(function(l,i){return T(x,y+i*3.5,l,{sz:sz||2.5})}).join('')}
function sheet(c,d){var W=c.span*1000,H=c.eave*1000,k=(function(w){var l=[0.0067,0.005,0.004,0.0033];for(var i=0;i<l.length;i++)if(l[i]<=w)return l[i];return 0.0033})(Math.min(0.0067,200/W,100/H)),x0=60,yg=150,X=function(v){return x0+v*k},Y=function(v){return yg-v*k},s='',s2='';
 if(!d.beam)throw new Error('балка не подобрана');
 var cs=c.col,bs=d.beam.s,hc=cs.h_mm,bc=cs.b_mm,ofs=750;
 var railTop=Math.round((H-1900)/100)*100;
 s+=T(220,24,'Подкрановые пути. Кран мостовой опорный '+fm(d.Q,1)+' т (поперечный разрез)',{a:'middle',sz:4})+T(220,29,'Масштаб 1:150; пролёт крана '+fm(d.Lk,1)+' м, отметка верха рельса +'+fm(railTop/1000,3),{a:'middle',sz:2.8});
 [0,W].forEach(function(x){s+=R(X(x)-hc/2*k,Y(H),hc*k,H*k,0.4)});
 s+=L(X(-3000),Y(0),X(W+3000),Y(0),0.5);
 var by=railTop-170-bs.h_mm;
 [[0,1],[W,-1]].forEach(function(r){var xr=r[0]+r[1]*ofs,xe=r[0]+r[1]*hc/2;
   s+=R(X(xr)-bs.b_mm/2*k,Y(by+bs.h_mm),bs.b_mm*k,bs.h_mm*k,0.35)+R(X(xr)-60*k,Y(railTop),120*k,170*k,0.3,'#000');
   s+=L(X(xe),Y(by-500),X(xr),Y(by),0.3)+L(X(xe),Y(by),X(xr),Y(by),0.3)});
 var yb=railTop+170+200;s+=R(X(ofs),Y(yb+500),(W-2*ofs)*k,500*k,0.4)+T(X(W/2),Y(yb+250)+1,'мост крана',{a:'middle',sz:2.5});
 s+=R(X(W/2-900),Y(yb+500+300),1800*k,300*k,0.3)+T(X(W/2),Y(yb+500+300)-1,'тележка',{a:'middle',sz:2.2});
 s+=dH(X(ofs),X(W-ofs),Y(0)+10,String(Math.round(W-2*ofs)))+dH(X(0),X(W),Y(0)+18,String(W))+dV(Y(railTop),Y(0),X(W)+14,'+'+fm(railTop/1000,3));
 [0,W].forEach(function(x,i){s+=CI(X(x),Y(0)+27,3)+T(X(x),Y(0)+28.1,['Б','А'][i],{a:'middle',sz:2.8})});
 var nx=285,ny=130,kk=0.1;
 s+=T(nx-30,56,'Узел 1. Подкрановая балка на консоли колонны (1:10)',{sz:3.2});
 var bh=bs.h_mm*kk,bb=bs.b_mm*kk,tf=bs.tf_mm*kk,tw=bs.tw_mm*kk,cx=nx+10;
 s+=R(cx-3,ny-bh-8,bb,tf,0.3)+R(cx-3+bb/2-tw/2,ny-bh-8+tf,tw,bh-2*tf,0.3)+R(cx-3,ny-8-tf,bb,tf,0.3);
 s+=R(cx-3+bb/2-6,ny-bh-8-17,12,17,0.35,'#000')+T(cx+bb/2+8,ny-bh-8-8,'рельс КР70 на подкладке, планки через 750 мм',{sz:2.5});
 s+=R(cx-3-8,ny-8,bb+16,1.2,0.4,'#000')+[-1,1].map(function(sg){return CI(cx-3+bb/2+sg*(bb/2-6),ny-8-tf/2,0.5,'#fff')}).join('');
 s+=R(cx-3-30,ny-8+1.2,30+bb/2+8,30,0.35)+T(cx-3-28,ny-8+36,'колонна, консоль из '+cs.profile,{sz:2.5});
 s+=T(cx+bb+4,ny-bh/2-8,'Б '+bs.profile,{sz:2.5});
 s+=para(nx-30,ny+40,'Подкрановая балка — разрезная, опирается на опорные рёбра, крепится к консоли болтами М20 (число — по расчёту). Тормозная конструкция, стыки балок, упоры и узлы колонны — эскиз, не рассчитаны.',55);
 var tx=25,ty=Y(0)+34,rows=[['Элемент','Профиль, сталь','Длина, мм','Шт.','Масса, кг'],['Подкрановая балка',bs.profile+', '+c.steel,String(Math.round(d.l*1000)),String(Math.round(c.length/d.l*2)),fm(d.mBeams,0)],['Рельс КР70','ГОСТ 4121','по длине здания','2 нитки',fm(d.mRail,0)],['Крепления, упоры, тормозная конструкция (оценка 12 %)','—','—','—',fm(d.mBr,0)],['Итого (+5 %)','','','',fm(d.kg,0)]];
 var cw=[0,100,138,165,185];rows.forEach(function(r,ri){r.forEach(function(t,ci){s2+=T(tx+cw[ci]+1,ty+3.4,t,{sz:2.5})});s2+=L(tx,ty+4.6,tx+205,ty+4.6,ri==0||ri==rows.length-2?0.4:0.15);ty+=4.6});
 var ay=ty+8;d.assumptions.concat(['Расчёт балки: M='+fm(d.Mx,0)+' кН·м от двух колёс, использование '+fm(d.beam.u,2)+', прогиб '+fm(d.beam.f,1)+' мм (предел l/600 = '+fm(d.l*1000/600,1)+' мм).']).forEach(function(t2){var tt='• '+t2.replace(/S(355|255)/g,'С$1');s2+=para(25,ay,tt,105,2.5);ay+=3.5*wrap(tt,105).length+2});
 return {body:s+s2}}
root.RSKCraneSheets={sheet:sheet}})(typeof window!=='undefined'?window:this);
