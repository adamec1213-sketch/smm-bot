/* Мостовой опорный кран: подкрановые балки, рельс, консоли колонн. Подбор по СП 16 / СП 20. ПРЕДВАРИТЕЛЬНО. */
(function(root){'use strict';
var E=206000;
/* типовые массы мостовых однобалочных/двухбалочных кранов, т (общий вес моста, тележка) — ориентировочные паспортные значения */
var CR={1:{G:1.7,Gt:0.15},2:{G:2.4,Gt:0.3},3.2:{G:3.4,Gt:0.45},5:{G:5.2,Gt:0.8},10:{G:10.5,Gt:2.0}};
function design(P,PL){/* P: Q (т), width B (м), step (м), length (м), eave (м), steel */
 var Ry=/355/.test(P.steel)?335:240,asm=[],Q=+P.Q||3.2,c=CR[Q]||CR[3.2],ofs=0.75,Lk=P.width-2*ofs,a=1.0,K=Q<=3.2?2.4:(Q<=5?3.0:3.6),l=P.step;
 var g=9.81,Rmax=((Q+c.Gt)*(Lk-a)/Lk+c.G/2)*g/2;/* кН на одно колесо, 2 колеса на сторону */
 var Pc=1.1*1.1*Rmax,Pn=Rmax;/* γf=1,1 и динамика 1,1 */
 var Mx=Pc*Math.pow(l-K/2,2)/(2*l)*1e0;/* кН·м, два колеса */
 var Mh=0.1*Mx;/* поперечное торможение тележки 10 % упрощённо */
 var rail=52.8;/* КР70, кг/м */
 var list=PL.filter(function(p){return /(Б|ДБ|Ш)\d$/.test(p.profile)&&p.h_mm>=300}).sort(function(a,b){return a.kg_m-b.kg_m}),beam=null;
 for(var i=0;i<list.length;i++){var s=list[i],Wx=s.Wx_cm3*1000,Ix=s.Ix_cm4*1e4,own=(s.kg_m+rail)*g/1000*l*l/8;
   var M=Mx+own,u=M*1e6/(Wx*Ry)+Mh*1e6/(0.15*Wx*Ry);/* Wy ≈ 0,15·Wx для двутавра, грубо */
   var f=Pn*Math.pow(l*1000-0,3)/(48*E*Ix)*1e3*(1-0.2),V=Pc*(1+(l-K)/l)*1000/(s.h_mm*s.tw_mm*0.58*Ry);
   if(u>0.9||f>l*1000/600||V>0.9)continue;beam={s:s,u:u,f:f,V:V,M:M};break}
 var nb=2,mBeams=beam?beam.s.kg_m*P.length*nb:0,mRail=rail*P.length*nb;
 var mBr=0.12*mBeams;/* тормозные конструкции, крепления, упоры — оценка */
 var kg=(mBeams+mRail+mBr)*1.05;
 asm.push('кран мостовой опорный '+Q+' т, пролёт '+Lk.toFixed(1).replace('.',',')+' м (ось рельса 0,75 м от оси колонны), группа режима работы лёгкая (А3), масса крана и тележки по типовым значениям, не по паспорту');
 asm.push('нагрузка на колесо '+Rmax.toFixed(0)+' кН норм., расчётная '+Pc.toFixed(0)+' кН (γf 1,1, динамика 1,1); два колеса на сторону, база '+K.toFixed(1).replace('.',',')+' м; подкрановая балка разрезная на пролёте '+l.toFixed(1).replace('.',',')+' м; боковые усилия и тормозная конструкция учтены упрощённо');
 asm.push('колонны, фундаменты и связи каркаса под кран НЕ пересчитаны: колонны рамы в калькуляторе подобраны без подкрановой нагрузки; консоли и подкрановые узлы — эскиз');
 return {Q:Q,Lk:Lk,K:K,l:l,Rmax:Rmax,Pc:Pc,Mx:Mx,beam:beam,rail:rail,mBeams:mBeams,mRail:mRail,mBr:mBr,kg:kg,assumptions:asm,Ry:Ry}}
root.RSKCrane={design:design}})(typeof window!=='undefined'?window:this);
