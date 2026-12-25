/* Мостовой опорный кран: подкрановые балки, рельс, консоли колонн. Подбор по СП 16 / СП 20. ПРЕДВАРИТЕЛЬНО. */
(function(root){'use strict';
var E=206000;
/* типовые массы мостовых однобалочных/двухбалочных кранов, т (общий вес моста, тележка) — ориентировочные паспортные значения */
var CR={1:{G:1.7,Gt:0.15},2:{G:2.4,Gt:0.3},3.2:{G:3.4,Gt:0.45},5:{G:5.2,Gt:0.8},10:{G:10.5,Gt:2.0}};
function design(P,PL){/* P: Q (т), width B (м), step (м), length (м), eave (м), steel */
 if(!CR[+P.Q||3.2])return{error:'тип крана не поддержан'};
 var Ry=/355/.test(P.steel)?335:240,asm=[],Q=+P.Q||3.2,c=CR[Q],ofs=0.75,Lk=P.width-2*ofs,a=1.0,K=Q<=3.2?2.4:(Q<=5?3.0:3.6),l=P.step;
 var g=9.81,Rmax=((Q+c.Gt)*(Lk-a)/Lk+c.G/2)*g/2;/* кН на колесо, 2 колеса на сторону */
 var Pc=1.2*1.2*Rmax,Pn=Rmax;/* γf=1,2, динамика 1,2 (СП 20, для прочности и устойчивости балок) */
 var Mx=(K>0.586*l?Pc*l/4:Pc*Math.pow(l-K/2,2)/(2*l));/* кН·м, максимум из случаев одно/два колеса */
 var T=0.05*(Q+c.Gt)*g/2*1.2;/* боковая сила на колесо, кН: 0,05(Q+Gт) на сторону */
 var Mh=Mx*T/Pc;
 var rail=46.1;/* КР70 по ГОСТ 4121-96, кг/м */
 var list=PL.filter(function(p){return /(Б|ДБ|Ш)\d$/.test(p.profile)&&p.h_mm>=300}).sort(function(a,b){return a.kg_m-b.kg_m}),beam=null;
 for(var i=0;i<list.length;i++){var s=list[i],Wx=s.Wx_cm3*1000,Ix=s.Ix_cm4*1e4,Iy=2*s.tf_mm*Math.pow(s.b_mm,3)/12+(s.h_mm-2*s.tf_mm)*Math.pow(s.tw_mm,3)/12,Wy=Iy/(s.b_mm/2),own=(s.kg_m+rail)*g/1000*l*l/8;
   var p1=1.75*(Iy/Ix)*Math.pow(s.h_mm/(l*1000),2)*E/Ry,phib=p1<=0.85?p1:Math.min(1,0.68+0.21*p1);
   var M=Mx+own*1.2,u=M*1e6/(phib*Wx*Ry)+Mh*1e6/(0.5*Wy*Ry);
   var aa=(l-K)/2,fa=Math.max(K>l?Pn*l*l*l/(48*E*Ix)*1e12:Pn*aa*(3*l*l-4*aa*aa)/(24*E*Ix)*1e12,0),V=Pc*Math.max(1,1+(l-K)/l)*1000/(s.h_mm*s.tw_mm*0.58*Ry);
   if(u>0.9||fa>l*1000/400||V>0.9)continue;beam={s:s,u:u,f:fa,V:V,M:M,phib:phib};break}
 var nb=2,mBeams=beam?beam.s.kg_m*P.length*nb:0,mRail=rail*P.length*nb;
 var ncons=2*Math.ceil(P.length/l+1),mBr=ncons*(P.col_h?1:60)+0.02*mBeams;/* консоли ≈60 кг каждая, упоры и крепления рельса ≈2 % */
 var kg=(mBeams+mRail+mBr)*1.05;
 asm.push('кран мостовой опорный '+Q+' т, пролёт '+Lk.toFixed(1).replace('.',',')+' м (ось рельса 0,75 м от оси колонны), группа режима работы лёгкая (А3), масса крана и тележки по типовым значениям, не по паспорту');
 asm.push('нагрузка на колесо '+Rmax.toFixed(0)+' кН норм., расчётная '+Pc.toFixed(0)+' кН (γf 1,2, динамика 1,2); два колеса на сторону, база '+K.toFixed(1).replace('.',',')+' м; подкрановая балка разрезная на пролёте '+l.toFixed(1).replace('.',',')+' м, управление с пола (прогиб l/400); общая устойчивость проверена без тормозной конструкции (раскрепления верхнего пояса нет)');
 asm.push('Колонны и фундамент в калькуляторе учтены упрощённо (колонна укрупняется, например при кране 5 т 70Б2 → 70Б3) и подлежат пересчёту на нагрузки от крана; профиль колонны на листе взят из расчёта ангара. Консоли, тормозные конструкции и узлы — эскиз');
 return {ncons:ncons,Q:Q,T:T,Lk:Lk,K:K,l:l,Rmax:Rmax,Pc:Pc,Mx:Mx,beam:beam,rail:rail,mBeams:mBeams,mRail:mRail,mBr:mBr,kg:kg,assumptions:asm,Ry:Ry}}
root.RSKCrane={design:design}})(typeof window!=='undefined'?window:this);
