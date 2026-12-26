/* Узлы дополнительных конструкций (антресоль, пристрой, кран, ферма): общие детали 1:10 с размерами. ПРЕДВАРИТЕЛЬНО, типовые узлы. */
(function(root){'use strict';
var f=function(x){return (+x).toFixed(2)};
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function T(x,y,s,o){o=o||{};return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(o.sz||2.6)+'" text-anchor="'+(o.a||'start')+'"'+(o.rot?' transform="rotate('+o.rot+' '+f(x)+' '+f(y)+')"':'')+'>'+esc(s)+'</text>'}
function L(a,b,c,d,w,da){return '<line x1="'+f(a)+'" y1="'+f(b)+'" x2="'+f(c)+'" y2="'+f(d)+'" stroke="#000" stroke-width="'+(w||0.25)+'"'+(da?' stroke-dasharray="'+da+'"':'')+'/>'}
function R(x,y,w,h,sw,fill){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(Math.abs(w))+'" height="'+f(Math.abs(h))+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="'+(sw||0.4)+'"/>'}
function C(x,y,r,fill){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+(fill||'#fff')+'" stroke="#000" stroke-width="0.3"/>'}
function tk(x,y){return L(x-0.8,y+0.8,x+0.8,y-0.8,0.45)}
function dH(x1,x2,y,lab,e){var s=L(x1,y,x2,y,0.18)+tk(x1,y)+tk(x2,y)+T((x1+x2)/2,y-0.9,lab,{a:'middle',sz:2.4});if(e!=null)s+=L(x1,e,x1,y+(y>e?1.4:-1.4),0.12)+L(x2,e,x2,y+(y>e?1.4:-1.4),0.12);return s}
function dV(y1,y2,x,lab,e){var s=L(x,y1,x,y2,0.18)+tk(x,y1)+tk(x,y2)+T(x-0.9,(y1+y2)/2,lab,{a:'middle',sz:2.4,rot:-90});if(e!=null)s+=L(e,y1,x+(x>e?-1.4:1.4),y1,0.12)+L(e,y2,x+(x>e?-1.4:1.4),y2,0.12);return s}
function ld(px,py,ex,ey,up,dn,dir){dir=dir||1;var w=Math.max((up||'').length,(dn||'').length)*1.25+2;return L(px,py,ex,ey,0.15)+C(px,py,0.4,'#000')+L(ex,ey,ex+dir*w,ey,0.15)+T(dir>0?ex+0.8:ex-0.8,ey-0.8,up,{sz:2.3,a:dir>0?'start':'end'})+(dn?T(dir>0?ex+0.8:ex-0.8,ey+2.6,dn,{sz:2.3,a:dir>0?'start':'end'}):'')}
function hd(x,y,n,t){return C(x,y,3.4)+T(x,y+1.1,String(n),{a:'middle',sz:3})+T(x+6,y+1.2,t,{sz:3.2})}
function wrap(t,n){var w=t.split(' '),l='',o=[];w.forEach(function(x){if((l+' '+x).length>n){o.push(l);l=x}else l=l?l+' '+x:x});if(l)o.push(l);return o}
function para(x,y,t,n,sz){return wrap(t,n).map(function(l,i){return T(x,y+i*3.4,l,{sz:sz||2.3})}).join('')}
function bolt(x1,y1,x2,y2){return L(x1,y1,x2,y2,0.5)}
var K=0.1;
/* двутавр в торце (вид вдоль оси) */
function iEnd(ox,oy,p,k){k=k||K;var h=p.h_mm*k,b=p.b_mm*k,tf=p.tf_mm*k,tw=Math.max(p.tw_mm*k,0.5);return R(ox-b/2,oy-h/2,b,tf,0.5)+R(ox-b/2,oy+h/2-tf,b,tf,0.5)+R(ox-tw/2,oy-h/2+tf,tw,h-2*tf,0.5)}
/* балка к колонне на торцевой пластине (вид сбоку на стенку балки): col, beam — профили (h_mm,b_mm,tw_mm,tf_mm) */
function beamCol(ox,oy,col,bm,o){o=o||{};var tp=o.tp||12,bd=o.bolt||16,hc=col.h_mm*K,hb=bm.h_mm*K,tfb=bm.tf_mm*K,cx=ox,ce=cx+hc/2,s='',Hp=bm.h_mm+100,pl=tp*K,Lb=62;
 s+=R(cx-hc/2,oy-48,hc,96,0.4,'#f4f4f4')+R(cx-hc/2,oy-48,col.tf_mm*K,96,0.5,'#ddd')+R(cx+hc/2-col.tf_mm*K,oy-48,col.tf_mm*K,96,0.5,'#ddd');
 [-1,1].forEach(function(sg){s+=R(cx-hc/2+col.tf_mm*K,oy+sg*bm.h_mm*K/2-(sg<0?0:0)-0.4,hc-2*col.tf_mm*K,0.8,0.4,'#ccc')});
 s+=R(ce,oy-Hp*K/2,pl,Hp*K,0.6,'#bbb');
 s+=R(ce+pl,oy-hb/2,Lb,tfb,0.5)+R(ce+pl,oy+hb/2-tfb,Lb,tfb,0.5)+R(ce+pl,oy-hb/2+tfb,Lb,hb-2*tfb,0.5);
 var rows=[-(bm.h_mm/2+22),-(bm.h_mm/2-bm.tf_mm-38),(bm.h_mm/2-bm.tf_mm-38),(bm.h_mm/2+22)];
 rows.forEach(function(r){s+=bolt(ce-col.tf_mm*K-1.5,oy+r*K,ce+pl+bd*K*0.7+1.5,oy+r*K)+R(ce+pl,oy+r*K-bd*K*0.4,bd*K*0.7,bd*K*0.8,0.3,'#fff')});
 s+=L(ce+pl,oy-hb/2,ce+pl,oy-hb/2,0.1);
 /* сварные швы: условные катеты у пластины */
 [[-1],[1]].forEach(function(a){var yy=oy+a[0]*hb/2;s+='<polygon points="'+f(ce+pl)+','+f(yy)+' '+f(ce+pl+1.5)+','+f(yy)+' '+f(ce+pl)+','+f(yy+a[0]*(-1.5))+'" fill="#000"/>'});
 s+=dV(oy-Hp*K/2,oy+Hp*K/2,ce+pl+Lb+8,String(Hp),ce+pl)+dV(oy-hb/2,oy+hb/2,ce+pl+Lb+16,String(bm.h_mm),ce+pl+Lb)+T(ce+pl+2,oy-Hp*K/2-2,'t'+tp,{sz:2.4});
 s+=dV(oy+rows[0]*K,oy+rows[1]*K,ce-hc-6,String(Math.round(rows[1]-rows[0])),ce-hc/2+1)+dV(oy+rows[1]*K,oy+rows[2]*K,ce-hc-6,String(Math.round(rows[2]-rows[1])),ce-hc/2+1)+dV(oy+rows[2]*K,oy+rows[3]*K,ce-hc-6,String(Math.round(rows[3]-rows[2])),ce-hc/2+1);
 s+=ld(ce+pl/2,oy-Hp*K/2+2,ce+22,oy-Hp*K/2-12,'Пластина t'+tp+' С345, '+(Hp)+'×'+Math.max(bm.b_mm+20,150),'шов по контуру Kf6; полки балки — полный провар',1);
 s+=ld(ce+3,oy+rows[3]*K,ce+25,oy+Hp*K/2+10,'Болты М'+bd+' кл. 8.8 — 8 шт. (2 в ряду)','отв. ⌀'+(bd+2)+', затяжка по проекту',1);
 s+=ld(cx-hc/2+1,oy-30,cx-hc/2-5,oy-54,'Колонна '+col.profile,'рёбра t8 против полок балки (С255)',-1);
 s+=ld(ce+pl+30,oy-hb/2+tfb/2,ce+pl+40,oy-hb/2-9,'Балка '+bm.profile,'',1);
 return s}
/* вид на торцевую пластину (1:5) */
function plateView(ox,oy,bm,o){o=o||{};var kk=0.2,W=Math.max(bm.b_mm+20,150),H=bm.h_mm+100,g=Math.max(60,Math.min(W-60,((o.colb||W)-60))),s='',bd=o.bolt||16,rows=[-(bm.h_mm/2+22),-(bm.h_mm/2-bm.tf_mm-38),(bm.h_mm/2-bm.tf_mm-38),(bm.h_mm/2+22)];
 s+=R(ox-W*kk/2,oy-H*kk/2,W*kk,H*kk,0.6,'#e8e8e8')+iEnd(ox,oy,bm,kk).replace(/fill="#fff"/g,'fill="#fff"');
 rows.forEach(function(r){[-1,1].forEach(function(sg){var x=ox+sg*g*kk/2,y=oy+r*kk;s+=C(x,y,(bd+2)*kk/2)+L(x-1.6,y,x+1.6,y,0.12)+L(x,y-1.6,x,y+1.6,0.12)})});
 s+=dH(ox-W*kk/2,ox+W*kk/2,oy+H*kk/2+7,String(W),oy+H*kk/2)+dH(ox-g*kk/2,ox+g*kk/2,oy+H*kk/2+14,String(g),oy+rows[3]*kk)+dV(oy-H*kk/2,oy+H*kk/2,ox-W*kk/2-7,String(H),ox-W*kk/2)+dH(ox-W*kk/2,ox-g*kk/2,oy-H*kk/2-4,String((W-g)/2),oy-H*kk/2);
 return s}
/* балка на балке: главная в торце, второстепенная в профиль, опирание на верхнюю полку */
function beamOnBeam(ox,oy,mn,sc,o){o=o||{};var s='',hm=mn.h_mm*K,hs=sc.h_mm*K,bs=sc.b_mm*K,gx=Math.min(mn.b_mm,sc.b_mm)/2-30,tfm=mn.tf_mm*K;
 s+=iEnd(ox,oy+hs/2+ hm/2,mn);
 var yt=oy+hs/2;/* верх главной */
 s+=R(ox-45,yt-sc.tf_mm*K-(hs-2*sc.tf_mm*K)-sc.tf_mm*K+ (hs) -hs,90,0.01,0.01,'none');
 s+=R(ox-45,oy-hs/2+ (0),90,sc.tf_mm*K,0.5)+R(ox-45,oy+hs/2-sc.tf_mm*K,90,sc.tf_mm*K,0.5)+R(ox-45,oy-hs/2+sc.tf_mm*K,90,hs-2*sc.tf_mm*K,0.5,'#fafafa');
 s+=R(ox-45,oy+hs/2,0,0,0);
 [-1,1].forEach(function(sg){var x=ox+sg*gx*K;s+=bolt(x,oy+hs/2-sc.tf_mm*K-3,x,yt+tfm+3)+R(x-1.2,oy+hs/2-sc.tf_mm*K-3-1.2,2.4,1.2,0.3)});
 s+=dV(oy-hs/2,oy+hs/2,ox-52,String(sc.h_mm),ox-45)+dV(oy+hs/2,oy+hs/2+hm,ox-60,String(mn.h_mm),ox-mn.b_mm*K/2)+dH(ox-gx*K,ox+gx*K,oy-hs/2-6,String(Math.round(2*gx)),oy-hs/2+1)+dH(ox-mn.b_mm*K/2,ox-gx*K,oy+hs/2+hm+6,String(Math.round(mn.b_mm/2-gx)),oy+hs/2+hm);
 s+=ld(ox+gx*K,oy+hs/2-1,ox+55,oy+hs/2-10,'Болты М16 кл. 8.8 — 2 шт.','отв. ⌀18 в нижней полке '+sc.profile+' и верхней полке '+mn.profile,1);
 s+=ld(ox+30,oy,ox+55,oy-14,'Второстепенная балка '+sc.profile,'длина — по плану; опирание на верхнюю полку главной',1);
 s+=ld(ox+8,oy+hs/2+hm/2,ox+45,oy+hs/2+hm+8,'Главная балка '+mn.profile,'',1);
 return s}
/* база колонны: вид сбоку на стенку и размеры */
function base(ox,oy,col,o){o=o||{};var s='',pt=o.t||20,ph=col.h_mm+120,an=o.anchor||20,emb=o.emb||500,pk=0.1,hc=col.h_mm*pk,tf=col.tf_mm*pk,gx=(Math.min(ph,col.h_mm+120)/2-45)*pk;
 s+=R(ox-ph*pk/2-15,oy,ph*pk+30,30,0.4,'#fafafa')+L(ox-ph*pk/2-15,oy,ox+ph*pk/2+15,oy+30,0.1);
 s+=R(ox-ph*pk/2,oy-3,ph*pk,3,0.3,'#e8e8e8')+R(ox-ph*pk/2,oy-pt*pk-3,ph*pk,pt*pk,0.6,'#bbb');
 s+=R(ox-hc/2,oy-pt*pk-3-22,hc,22,0.5,'#fff')+R(ox-hc/2,oy-pt*pk-3-22,tf,22,0.5,'#ddd')+R(ox+hc/2-tf,oy-pt*pk-3-22,tf,22,0.5,'#ddd');
 [-1,1].forEach(function(sg){var x=ox+sg*gx;s+=L(x,oy-pt*pk-3-4,x,oy+25,0.6)+R(x-1.4,oy-pt*pk-3-4-1.2,2.8,1.2,0.3)+R(x-1.8,oy-pt*pk-3-1.6,3.6,0.9,0.3,'#ddd')+R(x-1.4,oy+23,2.8,1.2,0.3,'#ddd')});
 s+=dH(ox-ph*pk/2,ox+ph*pk/2,oy+36,String(ph),oy+30)+dH(ox-gx,ox+gx,oy+42,String(Math.round(2*gx/pk)),oy+25)+T(ox+ph*pk/2+3,oy-pt*pk-0.5,'t'+pt,{sz:2.4})+dV(oy,oy+25,ox-ph*pk/2-22,'≈'+emb,ox-ph*pk/2-15)+T(ox-ph*pk/2-34,oy+30,'(вне масштаба)',{sz:2});
 s+=ld(ox+gx,oy-pt*pk-12,ox+30,oy-pt*pk-30,'Анкер М'+an+', L='+(emb+100),'гайка, контргайка, шайба',1);
 s+=ld(ox+ph*pk/2-4,oy-1.5,ox+36,oy+14,'Подливка 30 мм','на мелком заполнителе',1);
 s+=ld(ox,oy-pt*pk-3-14,ox-hc/2-8,oy-pt*pk-3-26,'Колонна '+col.profile,'шов к плите Kf6 по контуру',-1);
 return s}
/* вид на плиту базы (1:10, сверху) */
function basePlan(ox,oy,col,o){o=o||{};var pk=0.1,ph=col.h_mm+120,pw=col.b_mm+120,an=o.anchor||20,s='';
 s+=R(ox-pw*pk/2,oy-ph*pk/2,pw*pk,ph*pk,0.6,'#e8e8e8')+iEnd(ox,oy,{h_mm:col.h_mm,b_mm:col.b_mm,tf_mm:col.tf_mm,tw_mm:col.tw_mm},pk);
 [-1,1].forEach(function(a){[-1,1].forEach(function(b){var x=ox+a*(pw/2-45)*pk,y=oy+b*(ph/2-45)*pk;s+=C(x,y,(an+4)*pk/2)+L(x-1.5,y,x+1.5,y,0.12)+L(x,y-1.5,x,y+1.5,0.12)})});
 s+=dH(ox-pw*pk/2,ox+pw*pk/2,oy+ph*pk/2+7,String(pw),oy+ph*pk/2)+dV(oy-ph*pk/2,oy+ph*pk/2,ox-pw*pk/2-7,String(ph),ox-pw*pk/2)+dH(ox-(pw/2-45)*pk,ox+(pw/2-45)*pk,oy-ph*pk/2-5,String(pw-90),oy-ph*pk/2+1)+dV(oy-(ph/2-45)*pk,oy+(ph/2-45)*pk,ox+pw*pk/2+7,String(ph-90),ox+pw*pk/2);
 return s}
/* кран: рельс КР70 на подкрановой балке (поперечный разрез, 1:10) */
function railFix(ox,oy,bm,o){var s='',h=bm.h_mm*K,b=bm.b_mm*K,tf=bm.tf_mm*K,top=oy-h/2;
 s+=iEnd(ox,oy,bm);
 s+=R(ox-6,top-1.8,12,1.8,0.5)+R(ox-1.5,top-8.3,3,6.5,0.5)+R(ox-3.5,top-12,7,3.7,0.5);
 [-1,1].forEach(function(sg){var xe=ox+sg*6,xl=xe+sg*(-1.5);s+=R(sg<0?xe-6.5:xe,top-1.8,6.5,1.8,0.4,'#ccc')+R(sg<0?xe-6.5:xe-1.5,top-3,8,1.2,0.4,'#bbb')+L(xe+sg*3.5,top-4,xe+sg*3.5,top+tf+2.5,0.5)});
 s+=dH(ox-6,ox+6,top-17,'120',top-12)+dV(top-12,top,ox+b/2+8,'120',ox+6)+dV(top,oy+h/2,ox+b/2+16,String(bm.h_mm),ox+b/2)+dH(ox-b/2,ox+b/2,oy+h/2+8,String(bm.b_mm),oy+h/2);
 s+=ld(ox,top-10,ox+14,top-26,'Рельс КР70 (ГОСТ 4121-96)','упругая прокладка под подошвой',1);
 s+=ld(ox-9.5,top-3,ox-34,top-22,'Прижим рельса: пластина t12 + болт М20','через планку на полке, шаг 750 мм',-1);
 s+=ld(ox,oy,ox+30,oy+10,'Подкрановая балка '+bm.profile,'ребра жёсткости t10 — по расчёту',1);
 return s}
/* кран: монтажный стык подкрановой балки на накладках (вид сбоку, 1:10) */
function craneSplice(ox,oy,bm){var s='',h=bm.h_mm*K,tf=bm.tf_mm*K,Lh=70,pl=34,tw=bm.tw_mm*K;
 [-1,1].forEach(function(sg){var x0=ox+(sg<0?-Lh-0.5:0.5);s+=R(x0,oy-h/2,Lh,tf,0.5)+R(x0,oy+h/2-tf,Lh,tf,0.5)+R(x0,oy-h/2+tf,Lh,h-2*tf,0.5)});
 s+=R(ox-pl/2,oy-h/2+tf+2,pl,h-2*tf-4,0.5,'#ddd')+R(ox-pl*1.3/2,oy-h/2-1.4,pl*1.3,1.4,0.5,'#bbb')+R(ox-pl*1.3/2,oy+h/2,pl*1.3,1.4,0.5,'#bbb');
 var cols=[-13,-5,5,13],rowsy=[-(h/2-tf-6),0,(h/2-tf-6)];
 cols.forEach(function(cx){rowsy.forEach(function(ry){s+=C(ox+cx,oy+ry,1.1)+L(ox+cx-1.3,oy+ry,ox+cx+1.3,oy+ry,0.12)+L(ox+cx,oy+ry-1.3,ox+cx,oy+ry+1.3,0.12)})});
 s+=dH(ox-0.5,ox+0.5,oy-h/2-9,'',oy-h/2)+T(ox-22,oy-h/2-10,'зазор 10',{sz:2.2})+dH(ox-pl/2,ox+pl/2,oy+h/2+10,'340',oy+h/2+1.4)+dH(ox-13,ox-5,oy+h/2+17,'80',oy+rowsy[2])+dH(ox-5,ox+5,oy+h/2+17,'100',oy+rowsy[2])+dH(ox+5,ox+13,oy+h/2+17,'80',oy+rowsy[2])+dV(oy-h/2,oy+h/2,ox-Lh-8,String(bm.h_mm),ox-Lh);
 s+=ld(ox,oy-h/2-1,ox+28,oy-h/2-17,'Накладки полок t12 ×2 (440×'+Math.round(bm.b_mm)+')','стыковые, шов Kf6 — только поперёк',1);
 s+=ld(ox+13,oy,ox+36,oy+h/2+30,'Болты М20 кл. 10.9 — 12 шт. (по 6 на сторону)','накладки стенки t10 ×2 (340×'+Math.round(bm.h_mm-2*bm.tf_mm-40)+')',1);
 return s}
/* кран: опирание балки на консоль колонны (поперечный разрез, 1:10) */
function craneSeat(ox,oy,col,bm,o){var s='',hc=col.h_mm*K,h=bm.h_mm*K,b=bm.b_mm*K,tf=bm.tf_mm*K,cx=ox,ce=cx+hc/2,axd=750-col.h_mm/2,bx=ce+axd*K,cy=oy+8,pl=axd+bm.b_mm/2+40;
 s+=R(cx-hc/2,oy-40,hc,80,0.4,'#f4f4f4')+R(cx-hc/2,oy-40,col.tf_mm*K,80,0.5,'#ddd')+R(cx+hc/2-col.tf_mm*K,oy-40,col.tf_mm*K,80,0.5,'#ddd');
 s+=R(ce,cy,pl*K,2,0.6,'#bbb')+'<polygon points="'+f(ce)+','+f(cy+2)+' '+f(ce+pl*K*0.8)+','+f(cy+2)+' '+f(ce)+','+f(cy+34)+'" fill="#fff" stroke="#000" stroke-width="0.5"/>';
 s+=iEnd(bx,cy-h/2,bm)+R(bx-6,cy-h-1.8,12,1.8,0.5)+R(bx-1.5,cy-h-8.3,3,6.5,0.4)+R(bx-3.5,cy-h-12,7,3.7,0.5);
 s+=R(bx-7,cy-h/2-h/2,0,0,0);
 [-1,1].forEach(function(sg){var x=bx+sg*(b/2-8);s+=L(x,cy-tf-2,x,cy+4,0.5)+R(x-1.3,cy+2,2.6,1.2,0.3,'#ddd')});
 s+=L(bx,cy-h-14,bx,cy+36,0.12,'8 2 1 2')+T(bx+3,cy-h-15,'ось рельса',{sz:2.2});
 s+=dH(cx,bx,cy+46,'750 (ось колонны — ось рельса)',cy+34)+dH(ce,bx,cy+38,String(Math.round(axd)),cy+2)+dV(cy,cy+34,ce+pl*K*0.8+6,'340',ce+pl*K*0.8)+dV(cy-h,cy,bx-b/2-8,String(bm.h_mm),bx-b/2)+dH(ce,ce+pl*K,cy-h-18,String(Math.round(pl)),cy-1);
 s+=ld(ce+10,cy+1.5,ce+pl*K+8,cy-h-26,'Плита консоли t20 С345, '+Math.round(pl)+'×'+Math.round(bm.b_mm+60),'шов Kf8 к колонне; ребро t12 (С255)',1);
 s+=ld(bx+b/2-8,cy+2,bx+b/2+14,cy+10,'Болты М20 — 2 шт. в овальных отв. ⌀22×30','(зазор на температуру), гайка и контргайка',1);
 s+=ld(bx+0.6,cy-h/2,bx+b/2+22,cy-h/2-8,'Балка '+bm.profile,'с рельсом КР70 (сечение)',1);
 return s}
root.RSKXN={T:T,L:L,R:R,C:C,dH:dH,dV:dV,ld:ld,hd:hd,para:para,wrap:wrap,iEnd:iEnd,beamCol:beamCol,plateView:plateView,beamOnBeam:beamOnBeam,base:base,basePlan:basePlan,bolt:bolt,railFix:railFix,craneSplice:craneSplice,craneSeat:craneSeat}})(typeof window!=='undefined'?window:this);
