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
body=body.replace("const sc=","const SN='С'+((/(\\d+)/.exec(params.steel||'')||[0,'255'])[1]),sc=")
ev=g[g.index("const svgs=await p.evaluate(c=>{")+len("const svgs=await p.evaluate(c=>{"):g.index(",ctx);\nfs.mkdirSync")]
ev=ev.replace("RSKKM.frame(c,no,t,b)","RSKKM.frame(c,no,t,b)")
mods=''.join(open(os.path.join(here,f),encoding='utf8').read()+'\n' for f in ['base.js','knee.js','sheets.js','panels.js'])
out="/* Автогенерация: tools/drawings/build_site.py. Не править руками. */\n"+mods+"""
(function(root){'use strict';
var PROF=%s;
var prof={};Object.keys(PROF).forEach(function(k){var p=PROF[k];prof[k]={name:k,h:p[0],b:p[1],tw:p[2],tf:p[3],m:p[4]}});
function ok(D){try{var s=D.s,f=D.f,r=D.calc&&D.calc.raw,g=D.geo;if(!r||!r.kmd||!s||!f)return false;if((f.roof||'gable')!=='gable')return false;
 if(Math.ceil(s.W/(f.cross||12)-1e-9)>1)return false;var km=r.kmd;if(!km.columns||!km.columns.length||!km.rafters||!km.rafters.length||!km.end_posts||!km.end_posts.length)return false;
 return !!(prof[km.columns[0].profile]&&prof[km.rafters[0].profile]&&prof[km.end_posts[0].profile])}catch(e){return false}}
function buildCtx(params,r){
 const km=r.kmd;
%s
 return ctx}
function build(D){var s=D.s,f=D.f,r=D.calc.raw;
 var params={length:s.L,span:s.W,eave:s.H,slope:f.slope,steel:f.steel,frame_step:f.step,snow:f.snow,wind:f.wind,gates:s.gates,doors:s.doors,windows:0,city:(s.city||D.city||'')};
 var c=buildCtx(params,r);
 return (function(c){%s)(c)}
root.RSKKMGen={ok:ok,build:build};
})(typeof window!=='undefined'?window:this);
""" % (json.dumps(tbl,ensure_ascii=False,separators=(',',':')),body,ev)
open(os.path.join(root,'site/kp/kmgen.js'),'w',encoding='utf8').write(out)
print(len(out))
