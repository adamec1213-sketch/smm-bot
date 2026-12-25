/* Антресоль (площадка) внутри ангара: подбор балок и колонн по СП 16.13330. ПРЕДВАРИТЕЛЬНО, допущения указаны. */
(function(root){'use strict';
var E=206000;
function chi(lam,Ry){var lb=lam*Math.sqrt(Ry/E);if(lb<=0.4)return 1;var d=9.87*(1-0.04+0.09*lb)+lb*lb;return Math.min(1,0.5*(d-Math.sqrt(Math.max(d*d-39.48*lb*lb,0)))/(lb*lb))}
function iy(s){var Iy=2*s.tf_mm*Math.pow(s.b_mm,3)/12+(s.h_mm-2*s.tf_mm)*Math.pow(s.tw_mm,3)/12;return Math.sqrt(Iy/(s.A_cm2*100))}
function design(P,PL){/* P: area (м²), load (кг/м²), width B (м), length L (м), eave (м), steel */
 var Ry=/355/.test(P.steel)?335:240,asm=[],q=(+P.load||400)/100,gk=3.1;/* кН/м²: бетон по Н60 (≈2,6 с учётом гофр), лист 0,1, балки 0,4 */
 var B=P.width-1.6,la=P.area/B,na=Math.max(1,Math.ceil(la/6-1e-9)),nb=Math.max(1,Math.ceil(B/6-1e-9)),ba=la/na,bb=B/nb;
 var qd=1.3*gk+1.2*q,qn=gk+q;
 var beams=PL.filter(function(p){return /(Б|ДБ|Ш)\d$/.test(p.profile)&&p.h_mm>=140});
 beams.sort(function(a,b){return a.kg_m-b.kg_m});
 function pickBeam(l,w){/* l — пролёт, м; w — погонная нагрузка расч./норм., кН/м */var M=w[0]*l*l/8*1e6,V=w[0]*l/2;for(var i=0;i<beams.length;i++){var s=beams[i],Wx=s.Wx_cm3*1000,Ix=s.Ix_cm4*1e4;
   if(M/(1.1*Wx*Ry)>0.9)continue;var f=5*w[1]*Math.pow(l*1000,4)/(384*E*Ix)/ (1) ;if(f>l*1000/250)continue;if(V*1000/(s.h_mm*s.tw_mm*0.58*Ry)>0.9)continue;
   return {s:s,u:M/(1.1*Wx*Ry),f:f}}return null}
 /* второстепенные балки: шаг 1,5 м, пролёт bb? ориентируем: второстепенные вдоль направления nb (пролёт bb), главные вдоль la (пролёт ba) */
 var sp=1.6,secl=bb,mainl=ba;
 var sec=pickBeam(secl,[qd*sp,qn*sp]);
  /* на одну ячейку главной балки: промежуточные */
 var Rsec=qd*sp*secl/2; /* кН на главную балку с каждой стороны */
 /* главная: нагрузка от второстепенных — приведена к равномерной */
 var wmain=qd*secl*1.0, wmn=qn*secl; /* кН/м на главную с грузовой полосой, равной пролёту второстепенных (неразрезность не учитывается) */
 var main=pickBeam(mainl,[wmain,wmn]);
 var Hm=Math.min(4.2,P.eave*0.5>=3?3.6:P.eave*0.5);if(!sec||!main)return {error:'не удалось подобрать балки'};var colL=Hm*1000-140-main.s.h_mm-16;
 var N=qd*ba*bb;/* кН на колонну */
 var cols=PL.filter(function(p){return /К\d+$/.test(p.profile)||/Ш\d$/.test(p.profile)}).sort(function(a,b){return a.kg_m-b.kg_m}),col=null;
 for(var i=0;i<cols.length;i++){var s=cols[i],A=s.A_cm2*100,ix=Math.sqrt(s.Ix_cm4*1e4/A),i2=iy(s),lam=Math.max(colL/ix,colL/i2);if(lam>150)continue;var u=N*1000*1.05/(chi(lam,Ry)*A*Ry);if(u<=0.9){col={s:s,u:u,lam:lam};break}}
 var ncol=(na+1)*(nb+1),nmain=(na+1)*0+ (nb+1)*na/1, nsecT=nb*0;
 /* количества: главные балки идут вдоль la по линиям колонн: (nb+1) линий × na пролётов; второстепенные: (ba/sp -1) на пролёт каждой ячейки поперёк: na*nb ячеек × (round(ba/sp)-1) шт. */
 var nint=Math.max(1,Math.ceil(ba/sp-1e-9)-1),nm=(nb+1)*na,ns=na*nb*nint+(na+1)*nb;/* + балки Б2 по осям колонн */
 var mM=main?main.s.kg_m*mainl*nm:0,mS=sec?sec.s.kg_m*secl*ns:0,mC=col?col.s.kg_m*colL/1000*ncol:0;
 var plates=ncol*(0.016*0.4*0.4*7850)+ncol*(0.012*0.3*0.3*7850);/* база t16 400×400 + оголовок t12 300×300 */
 var brL1=Math.hypot(bb,colL/1000),brL2=Math.hypot(ba,colL/1000),mB=2*(2*brL1+2*brL2)*12.2;/* связи: 4 панели (по 2 на направление), 2 диагонали уголок 100×8 */
 var steelKg=(mM+mS+mC+plates+mB)*1.05;
 asm.push('габариты антресоли: полоса шириной '+B.toFixed(1).replace('.',',')+' м вдоль торцевой стены с отступом 0,8 м от колонн рам, длина '+la.toFixed(1).replace('.',',')+' м (по площади калькулятора); сетка колонн '+ba.toFixed(1).replace('.',',')+'×'+bb.toFixed(1).replace('.',',')+' м; сталь '+P.steel);
 asm.push('нагрузка: постоянная 3,1 кПа (бетон по профлисту Н60, с гофрами) ×1,3, временная '+q.toFixed(1).replace('.',',')+' кПа ×1,2; отметка верха пола '+Hm.toFixed(1).replace('.',',')+' м');
 asm.push('колонны подобраны при расчётной длине μ=1 — это верно только при вертикальных связях в обоих направлениях (на плане и разрезе показаны, масса включена); балки шарнирные, c1=1,1 при раскреплении сжатого пояса настилом');asm.push('расчёт связей и узлов не выполнен; в массу не входят лестница, ограждение, огнезащита; фундаменты под колонны (нагрузка до '+(N/9.81).toFixed(0)+' т) и плита пола, а также примыкание к каркасу ангара не рассчитаны');
 if(colL<2200)asm.unshift('ВНИМАНИЕ: проход под главными балками '+(colL/1000).toFixed(1).replace('.',',')+' м (меньше 2,2 м): увеличьте высоту ангара или уменьшите профиль/шаг');
 if((P.eave-Hm)<3.0)asm.unshift('ВНИМАНИЕ: над антресолью до карниза '+(P.eave-Hm).toFixed(1).replace('.',',')+' м (меньше 3,0 м, ригель и прогоны уменьшают высоту ещё): антресоль потребует иной отметки');
 return {colL:colL,mB:mB,nint:nint,B:B,la:la,na:na,nb:nb,ba:ba,bb:bb,qd:qd,qn:qn,sec:sec,main:main,col:col,Hm:Hm,N:N,ncol:ncol,nm:nm,ns:ns,sp:sp,steelKg:steelKg,mM:mM,mS:mS,mC:mC,plates:plates,assumptions:asm,Ry:Ry}}
root.RSKMezz={design:design}})(typeof window!=='undefined'?window:this);
