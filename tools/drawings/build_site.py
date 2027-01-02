#!/usr/bin/env python3
"""Собирает site/kp/kmgen.js: листы КМ в браузере из tools/drawings/*.js + таблица профилей ГОСТ.
Запуск: python3 tools/drawings/build_site.py"""
import json,re,os,sys
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(os.path.dirname(here))
prof=json.load(open(os.environ.get('PROFILES','/mnt/project-files/raschet-angarov/modul/profiles-list.json'),encoding='utf8'))
tbl={p['profile']:[p['h_mm'],p['b_mm'],p['tw_mm'],p['tf_mm'],p['kg_m']] for p in prof}
g=open(os.path.join(here,'gen.js'),encoding='utf8').read()
a=g.index("const col=prof[");b=g.index("fs.writeFileSync('ctx_'")
body=g[a:b]
body=body.replace("params.steel==='S355'?'С355':'С255'","SN")
def must(a,b):
    global body
    assert body.count(a)==1,(a[:60],body.count(a)); body=body.replace(a,b)
must("const col=prof[km.columns[0].profile],raf=prof[km.rafters[0].profile],","const TRF=!prof[km.rafters[0].profile],col=prof[km.columns[0].profile],raf=prof[km.rafters[0].profile]||{name:'ферма Ф1',h:160,b:160,tw:6,tf:6,m:24},")
must("km.rafters.forEach(c=>{const hl=","(TRF?[]:km.rafters).forEach(c=>{const hl=")
must("km.edge_beams.forEach(","if(TRF){const TDT=typeof RSKTruss!=='undefined'?RSKTruss.design({span:params.span*1000,step:params.frame_step*1000,snow:params.snow,wind:params.wind,slope:params.slope,steel:params.steel,eave:params.eave*1000}):null;km.rafters.forEach(c=>add('Ферма Ф1 (две полуфермы, стык в коньке)','трубы □ С345, пластины',Math.round(c.length_m*1000),c.count,TDT?2*RSKXS.halfKg(TDT):c.kg_per_m*c.length_m))}\nkm.edge_beams.forEach(")
must("add('Пластина фланца карниза'","!TRF&&add('Пластина фланца карниза'")
must("add('Пластина фланца конька'","!TRF&&add('Пластина фланца конька'")
must("colMark:'К1',","truss:TRF,colMark:'К1',")
must("'t10 С345','580×300',2*8,7.85e-6*160960*10","'t10 С345',(TRF?'580×220':'580×300'),2*8,7.85e-6*160960*10*(TRF?0.73:1)")
must("Math.round(c.length_m*1000)+200,c.count,c.kg_per_m*(c.length_m+0.2)","Math.round((TRF?params.eave:c.length_m)*1000)+200,c.count,c.kg_per_m*((TRF?params.eave:c.length_m)+0.2)")
must("add('Рёбра жёсткости колонны t10'","!TRF&&add('Рёбра жёсткости колонны t10'")
must("add('Вута t8 (треугольник 900×130)'","!TRF&&add('Вута t8 (треугольник 900×130)'")
must("km.end_posts.forEach(c=>{const tn=","km.end_posts.forEach(c=>{const TDD=TRF&&typeof RSKTruss!=='undefined'?RSKTruss.design({span:params.span*1000,step:params.frame_step*1000,snow:params.snow,wind:params.wind,slope:params.slope,steel:params.steel,eave:params.eave*1000}):null,ybt=pos=>{const bn=TDD.nodes.filter(n=>/^B/.test(n.k)).sort((a,b)=>a.x-b.x);if(pos<=bn[0].x)return bn[0].y;for(let i=0;i<bn.length-1;i++)if(pos<=bn[i+1].x)return bn[i].y+(bn[i+1].y-bn[i].y)*(pos-bn[i].x)/(bn[i+1].x-bn[i].x);return bn[bn.length-1].y};const tn=")
must("len=Math.round((params.eave*1000+rise+200-raf.h/2","len=TDD?Math.round((params.eave*1000+ybt(pos)+200-60-100-(Math.abs(pos-params.span*500)<1?80:20))/10)*10:Math.round((params.eave*1000+rise+200-raf.h/2")
body=body.replace("const sc=","const SN='С'+((/(\\d+)/.exec(params.steel||'')||[0,'255'])[1]),sc=")
ev=g[g.index("const svgs=await p.evaluate(c=>{")+len("const svgs=await p.evaluate(c=>{"):g.index(",ctx);\nfs.mkdirSync")]
ev=ev.replace("const s6=F(6,'Узел карниза',RSKKnee.eave(c)),s7=F(7,'Узел конька',RSKKnee.ridge(c));","const s6=c.truss?F(6,'Ферма Ф1. Схема',c.truss.s1):F(6,'Узел карниза',RSKKnee.eave(c)),s7=c.truss?F(7,'Ферма Ф1. Узлы',c.truss.s2):F(7,'Узел конька',RSKKnee.ridge(c));")
assert "c.truss.s1" in ev
mods=''.join(open(os.path.join(here,f),encoding='utf8').read()+'\n' for f in ['base.js','knee.js','sheets.js','panels.js','kmnodes.js','nodes2.js','kzh.js','kzh2.js','ar.js','kmd.js','truss.js','trusssheets.js','mezz.js','mezzsheets.js','crane.js','cranesheets.js','annex.js','annexsheets.js','xnodes.js','xsheets.js'])
out="/* Автогенерация: tools/drawings/build_site.py. Не править руками. */\nvar PL="+json.dumps(prof,ensure_ascii=False,separators=(",",":"))+";\n"+mods+open(os.path.join(here,"site_extra.js"),encoding="utf8").read()+"""
(function(root){'use strict';
var PROF=%s;
var prof={};Object.keys(PROF).forEach(function(k){var p=PROF[k];prof[k]={name:k,h:p[0],b:p[1],tw:p[2],tf:p[3],m:p[4]}});
function ok(D){try{var s=D.s,f=D.f,r=D.calc&&D.calc.raw,g=D.geo;if(!r||!r.kmd||!s||!f)return false;if((f.roof||'gable')!=='gable')return false;
 if(Math.ceil(s.W/(f.cross||12)-1e-9)>1)return false;var km=r.kmd;if(!km.columns||!km.columns.length||!km.rafters||!km.rafters.length||!km.end_posts||!km.end_posts.length)return false;
 return !!(prof[km.columns[0].profile]&&(prof[km.rafters[0].profile]||(s.truss==='reshetchatye'&&root.RSK_TRUSS_FULL!==false))&&prof[km.end_posts[0].profile])}catch(e){return false}}
function buildCtx(params,r){
 const km=r.kmd;
%s
 return ctx}
function build(D){var s=D.s,f=D.f,r=D.calc.raw;
 var params={length:s.L,span:s.W,eave:s.H,slope:f.slope,steel:f.steel,frame_step:f.step,snow:f.snow,wind:f.wind,gates:s.gates,doors:s.doors,windows:Math.max(0,Math.round((s.win||0)/3.6)),city:(s.city||D.city||''),plinth:(D.f.plinth>0),plinth_h:(D.f.plinth>0?D.f.plinth:0)};
 var c=buildCtx(params,r);c.wallT=(parseFloat(s.wallThk)||120);c.roofT=(parseFloat(s.roofThk)||150);c.items=((D.geo&&D.geo.items)||[]).concat((D.geo&&D.geo.wins)||[]);
 if(c.truss){var P={span:params.span*1000,step:params.frame_step*1000,snow:params.snow,wind:params.wind,slope:params.slope,steel:params.steel,eave:params.eave*1000},d=RSKTruss.design(P);if(d.error)throw new Error(d.error);
  var tc={span:params.span,slope:params.slope,step:P.step,steel:params.steel.replace('S','С'),snow:params.snow,col:{h:c.col.h},doc:c.doc,total:15,stage:'Э',dev:'',date:''};
  c.truss={s1:RSKTrussSheets.scheme(tc,d),s2:RSKXS.truss(tc,d),d:d}}
 return (function(c){%s)(c)}

function okKZH(D){try{if(!ok(D))return false;var s=D.s,r=D.calc.raw;return !!(s.slab&&r.slab_spec&&r.slab_m3>0&&(r.found_m3>0||s.piles)&&r.slab_spec.sand_m3!=null)}catch(e){return false}}
function buildKZH(D){var s=D.s,f=D.f,r=D.calc.raw,km=r.kmd;
 var params={length:s.L,span:s.W,eave:s.H,slope:f.slope,steel:f.steel,frame_step:f.step,snow:f.snow,wind:f.wind,gates:s.gates,doors:s.doors,windows:Math.max(0,Math.round((s.win||0)/3.6)),city:(s.city||D.city||'')};
 var kc=buildCtx(params,r),ss=r.slab_spec,nCol=km.columns.reduce(function(a,c){return a+c.count},0);
 var c={truss:kc.truss,wallT:(parseFloat(s.wallThk)||120),doc:'РСК-КЖ-'+params.length+'x'+params.span,obj1:'Ангар '+params.length+' × '+params.span+' м',obj2:'шаг рам '+r.frame_step_actual+' м',obj3:'',date:kc.date,dev:'РСК',stage:'Э',total:6,p1:kc.p1,a1:kc.a1,col:kc.col,
  kzh:{piles:s.piles?1:0,pilesN:s.pilesN||2,plinth_h:(D.f.plinth>0)?D.f.plinth:0,plinth_w:D.f.plinthW||0.2,plinth_m3:(r.plinth_spec&&r.plinth_spec.concrete_m3)?+r.plinth_spec.concrete_m3.toFixed(1):0,plinth_rebar:(r.plinth_spec&&r.plinth_spec.rebar_kg)?Math.round(r.plinth_spec.rebar_kg):0,plinth_xps:(r.plinth_spec&&r.plinth_spec.xps_mm)||50,gates:s.gates||0,cols:nCol,fndA:kc.fndA,found_m3:r.found_m3,found_rebar_kg:Math.round(r.found_rebar_kg||0),length:params.length,span:params.span,frames:r.frames_n,slab_mm:r.slab_mm,slab_m3:r.slab_m3.toFixed(1),sand_m3:ss.sand_m3.toFixed(1),gravel_m3:ss.gravel_m3.toFixed(1),xps_m2:ss.xps_m2,xps_mm:Math.round(ss.xps_m3/ss.xps_m2*1000),sand_mm:ss.sand_mm,gravel_mm:ss.gravel_mm,rebar:ss.rebar,rebar_kg:Math.round(ss.rebar_kg),geotextile_m2:Math.round(ss.geotextile_m2),membrane_m2:Math.round(ss.membrane_m2),wire_kg:ss.wire_kg.toFixed(0),fixators_pcs:ss.fixators_pcs,edge_tape_m:ss.edge_tape_m,seam_m:ss.seam_m,seam_m:ss.seam_m}};
 return [RSKKM.frame(c,1,'Плита пола',RSKKZh.slab(c)),RSKKM.frame(c,2,s.piles?'Сваи и оголовки':'Фундаменты',s.piles?RSKKZh2.piles(c):RSKKZh.footing(c)),RSKKM.frame(c,3,'Схема фундаментов',RSKKZh2.plan(c)),RSKKM.frame(c,4,(c.kzh.plinth_h>0?'Узлы плиты и цоколя':'Узлы плиты и края плиты'),RSKKZh2.nodes(c)),RSKKM.frame(c,5,'Армирование плиты',RSKKZh2.rebar(c)),RSKKM.frame(c,6,'Ведомость материалов',RSKKZh2.summary(c))]}
function buildAR(D){var s=D.s,f=D.f,r=D.calc.raw;
 var params={length:s.L,span:s.W,eave:s.H,slope:f.slope,steel:f.steel,frame_step:f.step,snow:f.snow,wind:f.wind,gates:s.gates,doors:s.doors,windows:Math.max(0,Math.round((s.win||0)/3.6)),city:(s.city||D.city||'')};
 var kc=buildCtx(params,r),c=Object.assign({},kc,{doc:'РСК-АР-'+params.length+'x'+params.span,total:7,wallT:(parseFloat(s.wallThk)||120),roofT:(parseFloat(s.roofThk)||150),plH:(f.plinth>0)?f.plinth:0,items:((D.geo&&D.geo.items)||[]).concat((D.geo&&D.geo.wins)||[])});
 if(kc.truss){var Pt={span:params.span*1000,step:params.frame_step*1000,snow:params.snow,wind:params.wind,slope:params.slope,steel:params.steel,eave:params.eave*1000};c.truss={d:RSKTruss.design(Pt)}}
 return [RSKKM.frame(c,1,'План на отм. 0,000',RSKAR.plan(c)),RSKKM.frame(c,2,'Фасад по оси А',RSKAR.side(c,'A')),RSKKM.frame(c,3,'Фасад по оси Б',RSKAR.side(c,'B')),RSKKM.frame(c,4,'Торец по оси 1',RSKAR.end(c)),RSKKM.frame(c,5,'Торец по оси '+c.nax,RSKAR.end(c,1)),RSKKM.frame(c,6,'План кровли',RSKAR.roof(c)),RSKKM.frame(c,7,'Разрез 1–1',RSKAR.section(c))]}
function buildKMD(D){var s=D.s,f=D.f,r=D.calc.raw;
 var params={length:s.L,span:s.W,eave:s.H,slope:f.slope,steel:f.steel,frame_step:f.step,snow:f.snow,wind:f.wind,gates:s.gates,doors:s.doors,windows:Math.max(0,Math.round((s.win||0)/3.6)),city:(s.city||D.city||'')};
 var kc=buildCtx(params,r),c=Object.assign({},kc,{doc:'РСК-КМД-'+params.length+'x'+params.span,total:(kc.kmdOthers?7:6),wallT:(parseFloat(s.wallThk)||120),roofT:(parseFloat(s.roofThk)||150)});
 if(kc.truss){var P={span:params.span*1000,step:params.frame_step*1000,snow:params.snow,wind:params.wind,slope:params.slope,steel:params.steel,eave:params.eave*1000},dd=RSKTruss.design(P);if(dd.error)throw new Error(dd.error);
  var tc=Object.assign({},c,{total:4,span:params.span,slope:params.slope,step:P.step,steel:params.steel.replace('S','С'),snow:params.snow}),xs=RSKXS.kmdTruss(tc,dd,kc.nax);
  return [RSKKM.frame(tc,1,'Марка Ф1-1. Полуферма',xs[0]),RSKKM.frame(tc,2,'Ферма Ф1. Ведомость марок и метизов',xs[1]),RSKKM.frame(tc,3,'Стойки СТ1, СТ2',RSKKMD.sheetSt(tc)),RSKKM.frame(tc,4,'Прогоны и ригели стен',RSKKMD.sheetPr(tc))]}
 return [RSKKM.frame(c,1,'Ведомость отправочных марок',RSKKMD.vedomost(c)),RSKKM.frame(c,2,'Марка К1',RSKKMD.k1(c)),RSKKM.frame(c,3,'Марка Р1',RSKKMD.r1(c)),].concat([RSKKM.frame(c,4,'Стойки СТ1, СТ2',RSKKMD.sheetSt(c)),RSKKM.frame(c,5,'Прогоны и ригели стен',RSKKMD.sheetPr(c)),RSKKM.frame(c,6,'Ведомость метизов',RSKKMD.sheet5(c))]).concat(kc.kmdOthers?[RSKKM.frame(c,7,'Прочие марки',RSKKMD.sheet4(c))]:[])}
root.RSKKMGen={ok:ok,build:build,okKZH:okKZH,buildKZH:buildKZH,okAR:ok,buildAR:buildAR,okKMD:ok,buildKMD:buildKMD};
})(typeof window!=='undefined'?window:this);
""" % (json.dumps(tbl,ensure_ascii=False,separators=(',',':')),body,ev)
open(os.path.join(root,'site/kp/kmgen.js'),'w',encoding='utf8').write(out)
print(len(out))
