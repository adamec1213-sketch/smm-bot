const fs=require('fs'),{chromium}=require('playwright');
const H=require('../../site/kp/vendor/hangar_calc.js');
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');
const prof={};PL.forEach(p=>prof[p.profile]={name:p.profile,h:p.h_mm,b:p.b_mm,tw:p.tw_mm,tf:p.tf_mm,m:p.kg_m});
const params=JSON.parse(process.argv[2]||'{"length":60,"span":24,"eave":8,"snow":1.5,"wind":0.30,"slope":8,"frame_step":6,"steel":"S355","gates":2,"doors":1,"windows":0,"plinth":true,"plinth_h":0.6}');
const tag=process.argv[3]||'a';
const r=H.calc(params,{}).raw;
const g=fs.readFileSync(__dirname+'/gen.js','utf8');const body=g.slice(g.indexOf("const col=prof["),g.indexOf("fs.writeFileSync('ctx_'"));
const km=r.kmd;
const kc=new Function('params','r','km','prof',body+';return ctx;')(params,r,km,prof);
module.exports={};
const ctx=Object.assign({},kc,{doc:'РСК-КМД-'+params.length+'x'+params.span,total:kc.kmdOthers?5:4});
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','knee.js','sheets.js','panels.js','ar.js','kmd.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svgs=await p.evaluate(c=>{const F=(n,t,b)=>RSKKM.frame(c,n,t,b);return [F(1,'Ведомость отправочных марок',RSKKMD.vedomost(c)),F(2,'Марка К1',RSKKMD.k1(c)),F(3,'Марка Р1',RSKKMD.r1(c)),].concat(c.kmdOthers?[F(4,'Прочие марки',RSKKMD.sheet4(c)),F(5,'Ведомость метизов',RSKKMD.sheet5(c))]:[F(4,'Ведомость метизов',RSKKMD.sheet5(c))])},ctx);
fs.mkdirSync('o_'+tag,{recursive:true});
const nm=ctx.kmdOthers?['vedomost','K1','R1','prochie','metizy']:['vedomost','K1','R1','metizy'];for(let i=0;i<svgs.length;i++){await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/kmd-0'+(i+1)+'-'+nm[i]+'.png'})}
console.log(er);await b.close()})()
