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
function section(c,d,a){/* a: RSKAnnex.design result; d: mezz design; c: {floors,H,steel,...} */
 var F=a.F,hf=a.hf*1000,Ht=c.H*1000,Bd=d.B*1000,den=[100,125,150,200].filter(function(v){return Math.max(c.H*1000+1500,(c.hall||0)*1000)/v<=95})[0]||200,ks=1/den,x0=70,yg=140,X=function(v){return x0+v*ks},Y=function(v){return yg-v*ks},s='';
 var bh=d.main.s.h_mm,sh=d.sec.s.h_mm,cl=a.col?a.col.s.profile:'';
 s+=T(50,34,'Разрез 1–1 (поперёк пристроя), масштаб 1:'+den,{sz:3.2});
 /* стена ангара */
 var Wh=c.hall?c.hall*1000:Ht+1500;s+=R(X(-1050),Y(Wh),600*ks,Wh*ks,0.4)+T(X(-750),Y(Wh)-1.5,'стена ангара (карниз +'+fm(Wh/1000,1)+')',{a:'middle',sz:2.5});
 var xs=[];for(var i=0;i<=d.nb;i++)xs.push(i*d.bb*1000);
 s+=L(X(-1200),Y(0),X(Bd+1500),Y(0),0.5);
 /* колонны сквозные */
 var slope=Math.tan(5*Math.PI/180),roofY=function(x){return Ht-x*slope+0};
 xs.forEach(function(x){s+=R(X(x)-95*ks*1.0,Y(roofY(x)-bh-170),190*ks,(roofY(x)-bh-170)*ks,0.3)+R(X(x)-200*ks,Y(0),400*ks,16*ks,0.3,'#000')});
 /* перекрытия: Б1 (сечение в разрезе вдоль Б2 пролёта) и настил */
 for(var f=1;f<=F;f++){var yl=f*hf;if(f===F)continue;s+=R(X(0),Y(yl),Bd*ks,140*ks,0.3,'#ddd');s+=R(X(0),Y(yl-140),Bd*ks,sh*ks,0.35);s+=T(X(Bd)+2,Y(yl),'+'+fm(yl/1000,3)+' (пол '+(f+1)+' этажа)',{sz:2.5})}
 /* кровля: односкатная, падает от стены ангара */
 var r0=roofY(0),r1=roofY(Bd);s+=L(X(0),Y(r0),X(Bd),Y(r1),0.8)+L(X(0),Y(r0-bh-170),X(Bd),Y(r1-bh-170),0.5)+T(X(Bd/2),Y(roofY(Bd/2))-6,'кровля односкатная, уклон 5° от стены ангара',{a:'middle',sz:2.5})+T(X(Bd)+2,Y(r1-bh-170),'+'+fm((r1-bh-170)/1000,2)+' (низ ригеля у низкого края)',{sz:2.5});
 /* связи в первом пролёте */
 for(var f2=0;f2<F;f2++){var ya=f2*hf,yt0=(f2+1===F)?roofY(xs[0])-bh-170:(f2+1)*hf-140-sh,yt1=(f2+1===F)?roofY(xs[1])-bh-170:yt0;s+=L(X(xs[0])+3,Y(ya+30),X(xs[1])-3,Y(yt1),0.25)+L(X(xs[0])+3,Y(yt0),X(xs[1])-3,Y(ya+30),0.25)}
 s+=dV(Y(Ht),Y(0),X(-1050)-8,'+'+fm(Ht/1000,3));
 for(var j=0;j<d.nb;j++)s+=dH(X(xs[j]),X(xs[j+1]),Y(0)+8,String(Math.round(d.bb*1000)));
 s+=para(50,Y(0)+16,F>1?'К1 '+cl+' сквозные на всю высоту, этаж '+fm(hf/1000,2)+' м; перекрытия — настил Н60 по Б1/Б2; связи в плоскости первого пролёта на каждом этаже':'К1 '+cl+' до низа балок покрытия, высота пристроя '+fm(hf/1000,2)+' м; балки покрытия Б1 (поперёк разреза) и Б2; связи в плоскости первого пролёта',100,2.5);
 return s}
root.RSKAnnexSheets={section:section}})(typeof window!=='undefined'?window:this);
