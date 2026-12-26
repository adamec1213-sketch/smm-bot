/* Листы ферм, антресоли, крана, пристроя для страницы калькулятора. Вставляется в kmgen.js (build_site.py). PL — таблица профилей. */
(function(root){'use strict';
function gp(D){var s=D.s,f=D.f;return {length:s.L,span:s.W,eave:s.H,slope:f.slope,steel:f.steel,frame_step:f.step,snow:f.snow,wind:f.wind}}
function single(D){try{var s=D.s,f=D.f;return (f.roof||'gable')==='gable'&&Math.ceil(s.W/(f.cross||12)-1e-9)<=1}catch(e){return false}}
function annexFl(s){var fl=Math.max(1,Math.min(3,Math.round(s.extFl||1))),eH=Math.min(Math.max(s.extH,fl>1?fl*3.2:0),s.H-0.5);return {F:Math.max(1,Math.min(fl,Math.floor(eH/2.5))),H:eH}}
function annexLoad(){var e=document.getElementById('v_annex_load');var v=e?parseFloat(e.value):0.5;return Math.max(200,Math.round((isFinite(v)&&v>0?v:0.5)*1000))}
function okTruss(D){try{return single(D)&&D.s.truss==='reshetchatye'&&!!root.RSKTruss&&!!root.RSKTrussSheets&&!!root.RSKXS}catch(e){return false}}
function buildTruss(D){var p=gp(D),P={span:p.span*1000,step:p.frame_step*1000,snow:p.snow,wind:p.wind,slope:p.slope,steel:p.steel,eave:p.eave*1000},d=RSKTruss.design(P);if(d.error)throw new Error(d.error);
 var c={span:p.span,slope:p.slope,step:P.step,steel:p.steel.replace('S','С'),snow:p.snow,col:{h:(PL.filter(function(q){return q.profile===(D.calc.raw&&D.calc.raw.column_profile)})[0]||{}).h_mm||400},doc:'РСК-КМ-Ф-'+p.length+'x'+p.span,total:2,stage:'Э',dev:'РСК',date:'12.26',obj1:'Ангар '+p.length+' × '+p.span+' м',obj2:'шаг рам '+D.f.step+' м',obj3:''};
 return [RSKKM.frame(c,1,'Ферма Ф1. Схема',RSKTrussSheets.scheme(c,d)),RSKKM.frame(c,2,'Ферма Ф1. Узлы',RSKXS.truss(c,d))]}
function okMezz(D){try{var s=D.s;if(!s.mez||!root.RSKMezz||s.W>30||Math.abs((s.mezW||s.W)-s.W)>0.5)return false;var d=RSKMezz.design({area:s.mezL*(s.mezW||s.W),load:D.f.mezLoad,width:s.W,length:s.L,eave:s.H,steel:D.f.steel},PL);return !d.error}catch(e){return false}}
function buildMezz(D){var s=D.s,p=gp(D),P={area:s.mezL*(s.mezW||s.W),load:D.f.mezLoad,width:s.W,length:s.L,eave:s.H,steel:p.steel},d=RSKMezz.design(P,PL);
 var c={area:P.area,load:P.load,steel:p.steel.replace('S','С'),doc:'РСК-КМ-А-'+p.length+'x'+p.span,total:3,stage:'Э',eave:p.eave,dev:'РСК',date:'12.26',obj1:'Ангар '+p.length+' × '+p.span+' м',obj2:'шаг рам '+D.f.step+' м',obj3:''},r=RSKMezzSheets.sheet(c,d);
 return [RSKKM.frame(c,1,'Антресоль. План',r.body),RSKKM.frame(c,2,'Антресоль. Разрез и узел',r.body2),RSKKM.frame(c,3,'Антресоль. Узлы',RSKXS.mezz(c,d))]}
function okCrane(D){try{var s=D.s;if(!s.crane||s.crane==='none'||!root.RSKCrane||(s.W>26&&s.W<30)||s.W>36)return false;var d=RSKCrane.design({Q:s.craneT,width:s.W,step:D.f.step,length:s.L,eave:s.H,steel:D.f.steel},PL);return !d.error&&!!d.beam}catch(e){return false}}
function buildCrane(D){var s=D.s,p=gp(D),km=D.calc.raw&&D.calc.raw.column_profile,col=PL.filter(function(q){return q.profile===km})[0]||{h_mm:500,b_mm:300},P={Q:s.craneT,width:s.W,step:D.f.step,length:s.L,eave:s.H,steel:p.steel},d=RSKCrane.design(P,PL);
 var c={slope:p.slope,step:P.step,span:p.span,length:p.length,eave:p.eave,steel:p.steel.replace('S','С'),col:col,doc:'РСК-КМ-К-'+p.length+'x'+p.span,total:2,stage:'Э',dev:'РСК',date:'12.26',obj1:'Ангар '+p.length+' × '+p.span+' м',obj2:'шаг рам '+D.f.step+' м',obj3:''};
 return [RSKKM.frame(c,1,'Подкрановые пути',RSKCraneSheets.sheet(c,d).body),RSKKM.frame(c,2,'Подкрановые пути. Узлы',RSKXS.crane(c,d,col))]}
function okAnnex(D){try{var s=D.s;if(!s.ext||s.extShape||!root.RSKAnnex||!root.RSKAnnexSheets||s.extL>30||s.extD>12)return false;var a=annexFl(s),d=RSKAnnex.design({len:s.extL,dep:s.extD,floors:a.F,H:a.H,hall:s.H,load:annexLoad(),snow:D.f.snow,steel:D.f.steel},PL);return !d.error&&!!d.col}catch(e){return false}}
function buildAnnex(D){var s=D.s,p=gp(D),a=annexFl(s),P={len:s.extL,dep:s.extD,floors:a.F,H:a.H,hall:s.H,load:annexLoad(),snow:p.snow,steel:p.steel},r=RSKAnnex.design(P,PL),F=r.F;
 var d=Object.assign({},r.d,{nm:r.d.nm*(F>1?F-1:1),ns:r.d.ns*(F>1?F-1:1),mM:r.d.mM*(F>1?F-1:1),mS:r.d.mS*(F>1?F-1:1),nbr:8*F,npl:r.d.ncol*2,col:r.col,colL:P.H*1000,colLb:r.hf*1000,mC:r.mCol,plates:r.plates,mB:r.mB,steelKg:r.kg,Hm:P.H,assumptions:r.assumptions,extraRows:F>1?[['Кровля (оценка 70 % массы этажа)','—','—','—',String(Math.round(r.roof))]]:[]});
 var c={area:P.len*P.dep,load:F<2?r.eq:P.load,qRoof:r.qRoof,steel:p.steel.replace('S','С'),title:'Пристрой',floors:F,roofQ:F<2,noSection:true,doc:'РСК-КМ-П-'+p.length+'x'+p.span,total:4,stage:'Э',eave:P.H,H:P.H,hall:s.H,dev:'РСК',date:'12.26',obj1:'Ангар '+p.length+' × '+p.span+' м',obj2:'шаг рам '+D.f.step+' м',obj3:''},s0=RSKMezzSheets.sheet(c,d),sec=RSKAnnexSheets.section(c,r.d,r),hcol=PL.filter(function(q){return q.profile===(D.calc.raw&&D.calc.raw.column_profile)})[0]||PL.filter(function(q){return q.profile==='40Б1'})[0]||PL[0],bn=RSKXS.annex(c,r,hcol);
 return [RSKKM.frame(c,1,F>1?'Пристрой. План типового этажа':'Пристрой. План покрытия',s0.body),RSKKM.frame(c,2,'Пристрой. Разрез',sec+s0.body2.replace(/<text[^>]*>Разрез 1–1 \(по оси А[^<]*<\/text>/,'')),RSKKM.frame(c,3,'Пристрой. Узлы',bn[0]),RSKKM.frame(c,4,'Пристрой. Примыкание к ангару',bn[1])]}


function kmdFrames(c,pair,title){return [RSKKM.frame(c,1,title+'. Марки',pair[0]),RSKKM.frame(c,2,title+'. Ведомость',pair[1])]}
function buildKMDExtra(D){var s=D.s,p=gp(D),out=[],cc=function(k,t){return {slope:p.slope,step:D.f.step,span:p.span,length:p.length,eave:p.eave,steel:p.steel.replace('S','С'),doc:'РСК-КМД-'+k+'-'+p.length+'x'+p.span,total:2,stage:'Э',dev:'РСК',date:'12.26',obj1:'Ангар '+p.length+' × '+p.span+' м',obj2:'шаг рам '+D.f.step+' м',obj3:''}};
 try{if(okMezz(D)){var P={area:s.mezL*(s.mezW||s.W),load:D.f.mezLoad,width:s.W,length:s.L,eave:s.H,steel:p.steel},d=RSKMezz.design(P,PL);out=out.concat(kmdFrames(cc('А'),RSKXS.kmdMezz(cc('А'),d,{title:'Антресоль',tp:12,bolt:16}),'КМД антресоли'))}}catch(e){}
 try{if(okCrane(D)){var km=D.calc.raw&&D.calc.raw.column_profile,col=PL.filter(function(q){return q.profile===km})[0]||{h_mm:500,b_mm:300},d2=RSKCrane.design({Q:s.craneT,width:s.W,step:D.f.step,length:s.L,eave:s.H,steel:p.steel},PL);out=out.concat(kmdFrames(cc('К'),RSKXS.kmdCrane(cc('К'),d2,col),'КМД подкрановых путей'))}}catch(e){}
 try{if(okAnnex(D)){var a=annexFl(s),P3={len:s.extL,dep:s.extD,floors:a.F,H:a.H,hall:s.H,load:annexLoad(),snow:p.snow,steel:p.steel},r=RSKAnnex.design(P3,PL),F=r.F;
  var d3=Object.assign({},r.d,{nm:r.d.nm*(F>1?F-1:1),ns:r.d.ns*(F>1?F-1:1),mM:r.d.mM*(F>1?F-1:1),mS:r.d.mS*(F>1?F-1:1),mC:r.mCol,col:r.col,steelKg:r.kg});
  out=out.concat(kmdFrames(cc('П'),RSKXS.kmdMezz(cc('П'),d3,{title:'Пристрой',tp:12,bolt:16,hall:true,lv:(F>1?F-1:1),colH:Math.round(a.H*1000),slopeD:Math.round(s.extD*1000*Math.tan(5*Math.PI/180))}),'КМД пристроя'))}}catch(e){}
 return out}
root.RSKExt3={buildKMDExtra:buildKMDExtra,okTruss:okTruss,buildTruss:buildTruss,okMezz:okMezz,buildMezz:buildMezz,okCrane:okCrane,buildCrane:buildCrane,okAnnex:okAnnex,buildAnnex:buildAnnex};
})(typeof window!=='undefined'?window:this);
