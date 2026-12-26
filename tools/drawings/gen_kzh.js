const fs=require('fs'),{chromium}=require('playwright');
const H=require('../../site/kp/vendor/hangar_calc.js');
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');
const prof={};PL.forEach(p=>prof[p.profile]={name:p.profile,h:p.h_mm,b:p.b_mm,tw:p.tw_mm,tf:p.tf_mm,m:p.kg_m});
const params=JSON.parse(process.argv[2]||'{"length":60,"span":24,"eave":8,"snow":1.5,"wind":0.30,"slope":8,"frame_step":6,"steel":"S355","gates":2,"doors":1,"windows":0,"plinth":true,"plinth_h":0.6}');
const tag=process.argv[3]||'a';
params.plinth_w=params.plinth_w||0.2;if(params.piles){params.no_foundation=true;params.piles_per_column=params.pilesN||2}
const r=H.calc(params,{}).raw;
const g=fs.readFileSync(__dirname+'/gen.js','utf8');const body=g.slice(g.indexOf("const col=prof["),g.indexOf("fs.writeFileSync('ctx_'"));
const km=r.kmd;
const kc=new Function('params','r','km','prof',body+';return ctx;')(params,r,km,prof);
module.exports={};
const ss=r.slab_spec,nCol=km.columns.reduce((a,c)=>a+c.count,0);
const ctx={doc:'РСК-КЖ-'+params.length+'x'+params.span,obj1:'Ангар '+params.length+' × '+params.span+' м',obj2:'шаг рам '+r.frame_step_actual+' м',obj3:'',date:'12.26',dev:'РСК',stage:'Э',total:6,p1:kc.p1,a1:kc.a1,col:kc.col,
 kzh:{piles:params.piles?1:0,pilesN:params.pilesN||2,plinth_h:params.plinth?(params.plinth_h||0.6):0,plinth_w:params.plinth_w||0.2,plinth_m3:r.plinth_spec&&r.plinth_spec.concrete_m3?+r.plinth_spec.concrete_m3.toFixed(1):0,plinth_rebar:r.plinth_spec&&r.plinth_spec.rebar_kg?Math.round(r.plinth_spec.rebar_kg):0,plinth_xps:(r.plinth_spec&&r.plinth_spec.xps_mm)||50,gates:params.gates||0,cols:nCol,fndA:kc.fndA,found_m3:r.found_m3,found_rebar_kg:Math.round(r.found_rebar_kg),length:params.length,span:params.span,frames:r.frames_n,slab_mm:r.slab_mm,slab_m3:r.slab_m3.toFixed(1),sand_m3:ss.sand_m3.toFixed(1),gravel_m3:ss.gravel_m3.toFixed(1),xps_m2:ss.xps_m2,xps_mm:Math.round(ss.xps_m3/ss.xps_m2*1000),sand_mm:ss.sand_mm,gravel_mm:ss.gravel_mm,rebar:ss.rebar,rebar_kg:Math.round(ss.rebar_kg),geotextile_m2:Math.round(ss.geotextile_m2),membrane_m2:Math.round(ss.membrane_m2),wire_kg:ss.wire_kg.toFixed(0),fixators_pcs:ss.fixators_pcs,edge_tape_m:ss.edge_tape_m,seam_m:ss.seam_m}};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','kzh.js','kzh2.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svgs=await p.evaluate(c=>[RSKKM.frame(c,1,'Плита пола',RSKKZh.slab(c)),RSKKM.frame(c,2,c.kzh.piles?'Сваи и оголовки':'Фундаменты',c.kzh.piles?RSKKZh2.piles(c):RSKKZh.footing(c)),RSKKM.frame(c,3,'Схема фундаментов',RSKKZh2.plan(c)),RSKKM.frame(c,4,'Узлы плиты и цоколя',RSKKZh2.nodes(c)),RSKKM.frame(c,5,'Армирование плиты',RSKKZh2.rebar(c)),RSKKM.frame(c,6,'Ведомость материалов',RSKKZh2.summary(c))],ctx);
fs.mkdirSync('o_'+tag,{recursive:true});
for(let i=0;i<svgs.length;i++){await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/kzh-0'+(i+1)+(i?'-fundamenty':'-plita')+'.png'})}
console.log(er);await b.close()})()
