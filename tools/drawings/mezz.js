/* Антресоль (площадка) внутри ангара: подбор балок и колонн по СП 16.13330. ПРЕДВАРИТЕЛЬНО, допущения указаны. */
(function(root){'use strict';
var E=206000;
function chi(lam,Ry){var lb=lam*Math.sqrt(Ry/E);if(lb<=0.4)return 1;var d=9.87*(1-0.04+0.09*lb)+lb*lb;return Math.min(1,0.5*(d-Math.sqrt(Math.max(d*d-39.48*lb*lb,0)))/(lb*lb))}
function iy(s){var Iy=2*s.tf_mm*Math.pow(s.b_mm,3)/12+(s.h_mm-2*s.tf_mm)*Math.pow(s.tw_mm,3)/12;return Math.sqrt(Iy/(s.A_cm2*100))}
function design(P,PL){/* P: area (м²), load (кг/м²), width B (м), length L (м), eave (м), steel */
 var Ry=/355/.test(P.steel)?335:240,asm=[],q=(+P.load||400)/100,gk=2.0;/* кН/м²: настил Н60 + бетон 80 + прибл. вес балок 0,5 → 2,0 */
 var B=P.width,la=P.area/B,na=Math.max(1,Math.ceil(la/6-1e-9)),nb=Math.max(1,Math.ceil(B/6-1e-9)),ba=la/na,bb=B/nb;
 var qd=1.2*gk+1.4*q,qn=gk+q;
 var beams=PL.filter(function(p){return /(Б|ДБ|Ш)\d$/.test(p.profile)&&p.h_mm>=140});
 beams.sort(function(a,b){return a.kg_m-b.kg_m});
 function pickBeam(l,w){/* l — пролёт, м; w — погонная нагрузка расч./норм., кН/м */var M=w[0]*l*l/8*1e6,V=w[0]*l/2;for(var i=0;i<beams.length;i++){var s=beams[i],Wx=s.Wx_cm3*1000,Ix=s.Ix_cm4*1e4;
   if(M/(1.1*Wx*Ry)>0.9)continue;var f=5*w[1]*Math.pow(l*1000,4)/(384*E*Ix)/ (1) ;if(f>l*1000/250)continue;if(V*1000/(s.h_mm*s.tw_mm*0.58*Ry)>0.9)continue;
   return {s:s,u:M/(1.1*Wx*Ry),f:f}}return null}
 /* второстепенные балки: шаг 1,5 м, пролёт bb? ориентируем: второстепенные вдоль направления nb (пролёт bb), главные вдоль la (пролёт ba) */
 var sp=1.5,secl=bb,mainl=ba;
 var sec=pickBeam(secl,[qd*sp,qn*sp]);
 var nsec=Math.floor(ba/sp)-1+0; /* на одну ячейку главной балки: промежуточные */
 var Rsec=qd*sp*secl/2; /* кН на главную балку с каждой стороны */
 /* главная: нагрузка от второстепенных — приведена к равномерной */
 var wmain=qd*secl*1.0, wmn=qn*secl; /* кН/м на главную с грузовой полосой, равной пролёту второстепенных (неразрезность не учитывается) */
 var main=pickBeam(mainl,[wmain,wmn]);
 var Hm=Math.min(4.2,P.eave*0.5>=3?3.6:P.eave*0.5);
 var N=qd*ba*bb;/* кН на колонну */
 var cols=PL.filter(function(p){return /К\d+$/.test(p.profile)||/Ш\d$/.test(p.profile)}).sort(function(a,b){return a.kg_m-b.kg_m}),col=null;
 for(var i=0;i<cols.length;i++){var s=cols[i],A=s.A_cm2*100,ix=Math.sqrt(s.Ix_cm4*1e4/A),i2=iy(s),lam=Math.max(1*Hm*1000/ix,1*Hm*1000/i2);if(lam>150)continue;var u=N*1000*1.05/(chi(lam,Ry)*A*Ry);if(u<=0.9){col={s:s,u:u,lam:lam};break}}
 var ncol=(na+1)*(nb+1),nmain=(na+1)*0+ (nb+1)*na/1, nsecT=nb*0;
 /* количества: главные балки идут вдоль la по линиям колонн: (nb+1) линий × na пролётов; второстепенные: (ba/sp -1) на пролёт каждой ячейки поперёк: na*nb ячеек × (round(ba/sp)-1) шт. */
 var nm=(nb+1)*na,ns=na*nb*Math.max(1,Math.round(ba/sp)-1);
 var mM=main?main.s.kg_m*mainl*nm:0,mS=sec?sec.s.kg_m*secl*ns:0,mC=col?col.s.kg_m*Hm*ncol:0;
 var plates=ncol*(0.012*0.4*0.4*7850)*2;/* база + оголовок t12 400×400 */
 var steelKg=(mM+mS+mC+plates)*1.05;
 asm.push('габариты антресоли: полоса шириной '+B+' м вдоль торцевой стены, длина '+la.toFixed(1)+' м (по площади калькулятора); сетка колонн '+ba.toFixed(1)+'×'+bb.toFixed(1)+' м');
 asm.push('нагрузка: постоянная 2,0 кПа (настил Н60 с бетоном 80 мм и балки) ×1,2, временная '+q.toFixed(1)+' кПа ×1,4; высота антресоли '+Hm.toFixed(1)+' м от пола');
 asm.push('балки шарнирно опёрты, неразрезность и связи не учтены; фундаменты и опирание на каркас ангара не рассчитаны; колонны антресоли заделаны в пол/фундамент условно');
 return {B:B,la:la,na:na,nb:nb,ba:ba,bb:bb,qd:qd,qn:qn,sec:sec,main:main,col:col,Hm:Hm,N:N,ncol:ncol,nm:nm,ns:ns,sp:sp,steelKg:steelKg,mM:mM,mS:mS,mC:mC,plates:plates,assumptions:asm,Ry:Ry}}
root.RSKMezz={design:design}})(typeof window!=='undefined'?window:this);
