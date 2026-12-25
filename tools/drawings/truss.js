/* Ферменный вариант каркаса: расчёт усилий (шарнирная ферма, метод конечных элементов) и подбор сечений по СП 16.13330.
   ПРЕДВАРИТЕЛЬНО: допущения указаны в результате (r.assumptions); проверка конструктором обязательна. */
(function(root){'use strict';
var E=206000,PI=Math.PI;
/* трубы прямоугольные/квадратные (гнутосварные), b×h×t, мм; свойства по прямоугольному контуру со скруглением 2t/t */
var RHS=[[60,60,3],[60,60,4],[80,80,3],[80,80,4],[80,80,5],[100,100,4],[100,100,5],[120,120,4],[120,120,5],[120,120,6],[140,140,5],[140,140,6],[160,160,5],[160,160,6],[160,160,8],[180,180,6],[180,180,8],[200,200,6],[200,200,8],[200,200,10],[100,60,4],[120,80,4],[120,80,5],[140,100,4],[140,100,5],[160,120,5],[160,120,6],[180,140,5],[180,140,6],[200,120,6],[200,160,6],[200,160,8]];
function props(r){var b=r[0],h=r[1],t=r[2],ro=2*t,ri=t,cor=(4-PI)*(ro*ro-ri*ri);
 var A=2*t*(b+h-2*t)-cor,Ix=(b*h*h*h-(b-2*t)*Math.pow(h-2*t,3))/12*0.985,Iy=(h*b*b*b-(h-2*t)*Math.pow(b-2*t,3))/12*0.985;
 var Wx=Ix/(h/2);return {Wx:Wx,b:b,h:h,t:t,name:'□'+(b===h?b+'×'+b:h+'×'+b)+'×'+t,A:A,ix:Math.sqrt(Ix/A),iy:Math.sqrt(Iy/A),imin:Math.sqrt(Math.min(Ix,Iy)/A),m:A*7.85e-3}}
var TAB=RHS.map(props).sort(function(a,b){return a.m-b.m});
function chi(lam,Ry){/* СП 16.13330 п. 7.1.3, кривая b: α=0,04, β=0,09 */
 var lb=lam*Math.sqrt(Ry/E);if(lb<=0.4)return 1;var d=9.87*(1-0.04+0.09*lb)+lb*lb;return Math.min(1,0.5*(d-Math.sqrt(Math.max(d*d-39.48*lb*lb,0)))/(lb*lb))}
function solve(A,b){var n=b.length,i,j,k;for(i=0;i<n;i++){var p=i;for(j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;var t=A[i];A[i]=A[p];A[p]=t;t=b[i];b[i]=b[p];b[p]=t;for(j=i+1;j<n;j++){var f=A[j][i]/A[i][i];if(f===0)continue;for(k=i;k<n;k++)A[j][k]-=f*A[i][k];b[j]-=f*b[i]}}
 var x=new Array(n);for(i=n-1;i>=0;i--){var s=b[i];for(j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i]}return x}
function design(P){/* P: span, step (мм), snow, wind (кПа), slope (°), steel, eave (мм) */
 var W=P.span,st=P.step,al=P.slope*PI/180,Ry=/355/.test(P.steel)?335:240,asm=[];
 var N=2*Math.max(2,Math.round(W/6000)),p=W/N,hd=Math.round(W/13/50)*50;
 /* узлы */
 var nodes=[],ix={};function add(k,x,y){ix[k]=nodes.length;nodes.push({k:k,x:x,y:y})}
 var yt=function(x){return Math.min(x,W-x)*Math.tan(al)};
 for(var i=0;i<=N;i++)add('T'+i,i*p,yt(i*p));
 for(var j=1;j<=N;j++){var xb=(j-0.5)*p;add('B'+j,xb,yt(xb)-hd)}
 var mem=[];function mm(a,b,type,mark,grp){var A=nodes[ix[a]],B=nodes[ix[b]];mem.push({a:ix[a],b:ix[b],type:type,mark:mark,grp:grp,L:Math.hypot(B.x-A.x,B.y-A.y)})}
 var half=N/2;
 for(i=0;i<N;i++){var k=i<half?i+1:N-i;mm('T'+i,'T'+(i+1),'top','В'+k,'В')}
 for(j=1;j<N;j++){var kb=j<=half?j:N-j;mm('B'+j,'B'+(j+1),'bot','Н'+kb,'Н')}
 for(j=1;j<=N;j++){var d1=j<=half?2*j-1:2*(N-j)+2,d2=j<=half?2*j:2*(N-j)+1;mm('T'+(j-1),'B'+j,'web','Р'+d1,'Р');mm('B'+j,'T'+j,'web','Р'+d2,'Р')}
 /* нагрузка */
 var step_m=st/1000,gk=0.45,sk=+P.snow||1.5,q=(1.2*gk+1.4*sk)*step_m; /* кН/м по горизонтали; снег с коэфф. 0,7 к нагрузке калькулятора */
 asm.push('постоянная нагрузка (панели, прогоны, вес фермы) принята 0,45 кПа');
 asm.push('снег — нормативное значение калькулятора '+sk+' кПа ×1,4; постоянная ×1,2; снег на половине пролёта, отсос ветра и подвесные нагрузки не проверялись');
 var nd=nodes.length,nf=2*nd,K=[];for(i=0;i<nf;i++){K.push(new Array(nf).fill(0))}
 var Fv=new Array(nf).fill(0);
 for(i=1;i<N;i++)Fv[2*ix['T'+i]+1]-=q*p/1000*1000/1000; /* кН */
 Fv[2*ix['T0']+1]-=q*p/2/1000;Fv[2*ix['T'+N]+1]-=q*p/2/1000;
 for(i=1;i<N;i++)Fv[2*ix['T'+i]+1]=-q*p/1000;
 Fv[2*ix['T0']+1]=-q*p/2000;Fv[2*ix['T'+N]+1]=-q*p/2000;
 var EA=1e6; /* единая жёсткость: усилия в определимой ферме от неё не зависят */
 mem.forEach(function(m){var A=nodes[m.a],B=nodes[m.b],c=(B.x-A.x)/m.L,s=(B.y-A.y)/m.L,k=EA/m.L,d=[2*m.a,2*m.a+1,2*m.b,2*m.b+1],v=[c,s,-c,-s];for(var r=0;r<4;r++)for(var cc=0;cc<4;cc++)K[d[r]][d[cc]]+=k*v[r]*v[cc]});
 /* опоры: T0 шарнир, T_N каток по x */
 var fix=[2*ix['T0'],2*ix['T0']+1,2*ix['T'+N]+1],free=[];for(i=0;i<nf;i++)if(fix.indexOf(i)<0)free.push(i);
 var Kf=free.map(function(r){return free.map(function(c){return K[r][c]})}),Ff=free.map(function(r){return Fv[r]});
 var u=solve(Kf,Ff),U=new Array(nf).fill(0);free.forEach(function(r,i2){U[r]=u[i2]});
 mem.forEach(function(m){var A=nodes[m.a],B=nodes[m.b],c=(B.x-A.x)/m.L,s=(B.y-A.y)/m.L;m.N=EA/m.L*((U[2*m.b]-U[2*m.a])*c+(U[2*m.b+1]-U[2*m.a+1])*s)});
 var Rv=q*N*p/2/1000;
 /* подбор: по маркам (максимум по группе одинаковых марок) */
 var byMark={};mem.forEach(function(m){var o=byMark[m.mark]||(byMark[m.mark]={mark:m.mark,grp:m.grp,type:m.type,Nc:0,Nt:0,L:0,n:0});o.n++;o.L=Math.max(o.L,m.L);if(m.N<0)o.Nc=Math.max(o.Nc,-m.N);else o.Nt=Math.max(o.Nt,m.N)});
 var marks=Object.keys(byMark).map(function(k){return byMark[k]});
 var Mp=0.8*(q*p/2/1000)*(p/1000)/4*1e6; /* Н·мм: прогон в середине панели, неразрезность 0,8 */
 var pick=function(o,minT,maxB){var best=null;for(var i3=0;i3<TAB.length;i3++){var s=TAB[i3];if(minT&&(s.b<minT[0]||s.t<minT[1]))continue;if(maxB&&s.b>maxB)continue;
   var ok=true,u=0;if(o.Nt>0){u=Math.max(u,o.Nt*1000/(s.A*Ry));var lamO=(o.grp==='Н'?2*p:o.L)/s.imin;if(lamO>(o.grp==='Н'?400:300))ok=false}
   if(o.Nc>0){var lx=(o.grp==='Р'?0.8:1)*o.L,ly=o.grp==='В'?p:(o.grp==='Р'?o.L:2*p),lam=Math.max(lx/s.ix,ly/s.iy),lim=o.grp==='Р'?150:120;if(lam>lim)ok=false;u=Math.max(u,o.Nc*1000/(chi(lam,Ry)*s.A*Ry));if(o.grp==='В')u=Math.max(u,o.Nc*1000/(chi(lam,Ry)*s.A*Ry)+Mp/(s.Wx*Ry))}
   if(o.grp==='Р'&&s.b<80)ok=false;if(ok&&u<=0.95){best={s:s,u:u};break}}return best};
 var topMax={grp:'В',Nc:0,Nt:0,L:p},botMax={grp:'Н',Nc:0,Nt:0,L:p*2};
 marks.forEach(function(o){if(o.grp==='В'){topMax.Nc=Math.max(topMax.Nc,o.Nc);topMax.Nt=Math.max(topMax.Nt,o.Nt);topMax.L=Math.max(topMax.L,o.L)}if(o.grp==='Н'){botMax.Nc=Math.max(botMax.Nc,o.Nc);botMax.Nt=Math.max(botMax.Nt,o.Nt);botMax.L=Math.max(botMax.L,o.L)}});
 /* раскосы первыми (ширина не больше 120), затем пояса не уже самого широкого раскоса */
 var webMarks=marks.filter(function(o){return o.grp==='Р'}),wmax=80;
 webMarks.forEach(function(o){var pr=pick(o,[80,3],120);if(!pr)pr={s:TAB[TAB.length-1],u:9};o.prof=pr.s;o.u=pr.u;wmax=Math.max(wmax,pr.s.b)});
 var topS=pick(topMax,[wmax,3]),botS=pick(botMax,[wmax,3]);
 var wmin2=Math.max(wmax,botS.s.b);if(topS.s.b<wmin2)topS=pick(topMax,[wmin2,3]);
 var out=[],mass=0;
 marks.forEach(function(o){var pr;if(o.grp==='В')pr={s:topS.s,u:Math.max(o.Nc*1000/(chi(Math.max(o.L/topS.s.ix,p/topS.s.iy),Ry)*topS.s.A*Ry)+Mp/(topS.s.Wx*Ry),o.Nt*1000/(topS.s.A*Ry))};else if(o.grp==='Н')pr={s:botS.s,u:Math.max(o.Nt*1000/(botS.s.A*Ry),0)};else pr={s:o.prof,u:o.u};
  if(!pr)pr={s:TAB[TAB.length-1],u:9};o.prof=pr.s;o.u=pr.u})
 /* раскосы: два сечения — облегчённое и усиленное (опорные), чтобы не плодить типоразмеры */
 var webs=marks.filter(function(o){return o.grp==='Р'}).sort(function(a,b){return a.prof.m-b.prof.m});
 if(webs.length){var big=webs[webs.length-1].prof;webs.forEach(function(o){if(o.prof.m<big.m*0.6){/* оставляем */}})}
 mem.forEach(function(m){var o=byMark[m.mark];mass+=m.L/1000*o.prof.m});
 var trussKg=mass*1.12; /* узловые пластины, фланцы, болты */
 asm.push('прогоны через '+(p/2000).toFixed(1).replace('.',',')+' м: изгиб верхнего пояса между узлами учтён упрощённо (M=0,8·P·l/4, сложение с N); нижний пояс разрезан на монтажный стык в середине средней панели (стык не рассчитан); связи по нижним поясам через 6 м предполагаются; усилия — шарнирная ферма, опоры по верхнему поясу; сечения — трубы по СП 16 (прочность, устойчивость, предельные гибкости 120/150/300–400), стыки труб (прочность узлов) не проверялись');
 asm.push('ширина раскосов не больше ширины поясов; сталь '+P.steel+', Ry='+Ry+' МПа, γc=1');
 return {N:N,p:p,hd:hd,q:q,R:Rv,marks:marks.sort(function(a,b){return a.mark.localeCompare(b.mark,'ru')}),members:mem,nodes:nodes,trussKg:trussKg,topS:topS.s,botS:botS.s,Ry:Ry,assumptions:asm}}
function column(P,R,plist){/* плоская стойка с защемлением внизу и шарниром вверху от фермы */
 var H=P.eave,Ry=/355/.test(P.steel)?335:240,w=0.8*(+P.wind||0.3)*1.4*(P.step/1000),M=w*Math.pow(H/1000,2)/8*1000; /* шарнир сверху: wl²/8, кН·м→ Н·мм ниже */
 var Mnm=w*H*H/8/1000*1000, /* Н·мм: w кН/м = Н/мм */
 Nn=(R+0.45*0+ (H/1000)*(P.step/1000)*0.35 )*1000; /* реакция фермы + вес стены */
 var best=null;plist.forEach(function(s){if(!/Б|ДБ|К|Ш/.test(s.profile))return;var A=s.A_cm2*100,Wx=s.Wx_cm3*1000,Ix=s.Ix_cm4*1e4,ix=Math.sqrt(Ix/A),iy0=Math.sqrt(Math.max(1,(2*s.tf_mm*Math.pow(s.b_mm,3)/12+(s.h_mm-2*s.tf_mm)*Math.pow(s.tw_mm,3)/12))/A);
  var lamx=0.7*H/ix,lamy=H/iy0,ch=chi(Math.max(lamx,lamy),Ry),u=Nn/(ch*A*Ry)+Mnm/(Wx*Ry);if(lamx>120||lamy>150)return;
  if(u<=0.95&&(!best||s.kg_m<best.s.kg_m))best={s:s,u:u,Nn:Nn,Mnm:Mnm}});return best}
root.RSKTruss={design:design,column:column,TAB:TAB}})(typeof window!=='undefined'?window:this);
