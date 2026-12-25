const fs=require('fs'),{chromium}=require('playwright');
const H=require('/home/user/smm-bot/site/kp/vendor/hangar_calc.js');
const params=JSON.parse(process.argv[2]||'{"length":60,"span":24,"eave":8,"snow":1.5,"wind":0.30,"slope":8,"frame_step":6,"steel":"S355","gates":2,"doors":1,"windows":0,"plinth":true,"plinth_h":0.6}');
const tag=process.argv[3]||'a';
const r=H.calc(params,{}).raw,ss=r.slab_spec;
const ctx={doc:'РСК-КЖ-'+params.length+'x'+params.span,obj1:'Ангар '+params.length+' × '+params.span+' м',obj2:'шаг рам '+r.frame_step_actual+' м',obj3:'',date:'12.26',dev:'РСК',stage:'Э',
 kzh:{length:params.length,span:params.span,frames:r.frames_n,slab_mm:r.slab_mm,slab_m3:r.slab_m3.toFixed(1),sand_m3:ss.sand_m3.toFixed(1),gravel_m3:ss.gravel_m3.toFixed(1),xps_m2:ss.xps_m2,xps_mm:Math.round(ss.xps_m3/ss.xps_m2*1000),sand_mm:ss.sand_mm,gravel_mm:ss.gravel_mm,rebar:ss.rebar,rebar_kg:Math.round(ss.rebar_kg),geotextile_m2:Math.round(ss.geotextile_m2),membrane_m2:Math.round(ss.membrane_m2),wire_kg:ss.wire_kg.toFixed(0),fixators_pcs:ss.fixators_pcs,edge_tape_m:ss.edge_tape_m}};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','kzh.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svg=await p.evaluate(c=>RSKKM.frame(c,1,'Плита пола',RSKKZh.slab(c)),ctx);
fs.mkdirSync('o_'+tag,{recursive:true});
await p.setContent('<body style="margin:0;background:#fff">'+svg.replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');
await p.screenshot({path:'o_'+tag+'/kzh-01-plita.png'});console.log(er);await b.close()})()
