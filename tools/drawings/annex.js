/* Пристрой к ангару: каркас на несколько этажей. Использует подбор балок/колонн антресоли (RSKMezz), добавляет этажи и кровлю. ПРЕДВАРИТЕЛЬНО. */
(function(root){'use strict';
function design(P,PL){/* P: len, dep, floors, H (высота здания, м), load (кг/м²), snow (кПа), steel */
 var F=Math.max(1,P.floors|0),hf=Math.max(2.8,P.H/F),area=P.len*P.dep,d=root.RSKMezz.design({area:area,load:P.load||200,width:P.dep+1.6,length:P.len,eave:P.H*2,steel:P.steel},PL);
 if(d.error)return d;
 /* колонны на всю высоту здания: нагрузка с F этажей и кровли; расчётная длина этажа hf при связях и дисках перекрытий */
 var lv=F>1?F-1:1,Ry=d.Ry,N=d.N*lv+1.2*0.9*d.ba*d.bb+1.4*(P.snow||1.5)*d.ba*d.bb,best=null;
 PL.filter(function(p){return /К\d+$/.test(p.profile)||/Ш\d$/.test(p.profile)}).sort(function(a,b){return a.kg_m-b.kg_m}).some(function(s){var A=s.A_cm2*100,ix=Math.sqrt(s.Ix_cm4*1e4/A),Iy=2*s.tf_mm*Math.pow(s.b_mm,3)/12+(s.h_mm-2*s.tf_mm)*Math.pow(s.tw_mm,3)/12,iy=Math.sqrt(Iy/A),lam=Math.max(hf*1000/ix,hf*1000/iy);if(lam>150)return false;
   var lb=lam*Math.sqrt(Ry/206000),dd=9.87*(1-0.04+0.09*lb)+lb*lb,phi=lb<=0.4?1:Math.min(1,0.5*(dd-Math.sqrt(Math.max(dd*dd-39.48*lb*lb,0)))/(lb*lb)),u=N*1000*1.05/(phi*A*Ry);if(u<=0.9){best={s:s,u:u,lam:lam};return true}return false});
 var mCol=best?best.s.kg_m*P.H*d.ncol:0,mFloors=(d.mM+d.mS)*lv,roof=F>1?(d.mM+d.mS)*0.7:0;/* кровля: прогоны и балки, ориентировочно 70 % массы этажа */
 var plates=d.plates,mB=d.mB*F;/* связи на каждом этаже */
 var kg=(mCol+mFloors+roof+plates+mB)*1.05;
 var asm=['сетка колонн '+d.ba.toFixed(1).replace('.',',')+'×'+d.bb.toFixed(1).replace('.',',')+' м; сталь '+P.steel,F>1?'пристрой примыкает к стене ангара; этажей '+F+' (перекрытий между этажами '+(F-1)+', над верхним этажом — кровля), высота этажа '+hf.toFixed(1).replace('.',',')+' м, полезная нагрузка на перекрытие '+((P.load||200)/100).toFixed(1).replace('.',',')+' кПа; колонны сквозные на всю высоту, связи и диски перекрытий обязательны':'пристрой примыкает к стене ангара; один этаж, высота '+hf.toFixed(1).replace('.',',')+' м; балки покрытия приняты по нагрузке перекрытия '+((P.load||200)/100).toFixed(1).replace('.',',')+' кПа (с запасом, подбор по кровельной нагрузке не выполнялся); связи обязательны',F>1?'кровля односкатная лёгкая (0,9 кПа + снег '+(P.snow||1.5)+' кПа): масса кровельных балок и прогонов — оценка 70 % массы этажа, не подбор':'кровля односкатная лёгкая (0,9 кПа + снег '+(P.snow||1.5).toString().replace('.',',')+' кПа): прогоны по балкам покрытия в массу не включены','примыкание к каркасу ангара, фундаменты, лестницы и ограждения не рассчитаны; снеговой мешок у стены ангара учтён в калькуляторе отдельно, здесь не проверен'];
 var lowClear=(hf*1000-P.dep*1000*Math.tan(5*Math.PI/180)-d.main.s.h_mm-170);
 asm.unshift('высота в свету верхнего этажа у низкого края кровли ≈ '+(lowClear/1000).toFixed(2).replace('.',',')+' м'+(lowClear<2200?' — МАЛО (меньше 2,2 м): увеличьте высоту пристроя':''));
 return {d:d,F:F,lowClear:lowClear,hf:hf,N:N,col:best,mCol:mCol,mFloors:mFloors,roof:roof,plates:plates,mB:mB,kg:kg,assumptions:asm}}
root.RSKAnnex={design:design}})(typeof window!=='undefined'?window:this);
