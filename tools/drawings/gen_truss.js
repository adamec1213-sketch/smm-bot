const fs=require('fs'),{chromium}=require('playwright');
const params=JSON.parse(process.argv[2]||'{"length":60,"span":24,"eave":8,"snow":1.5,"wind":0.30,"slope":8,"frame_step":6,"steel":"S355"}');
const tag=process.argv[3]||'t';
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');const HC=require('../../site/kp/vendor/hangar_calc.js').calc(params,{}).raw;const colH=(PL.find(p=>p.profile===HC.column_profile)||{h_mm:500}).h_mm;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','truss.js','trusssheets.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svgs=await p.evaluate(a=>{const P={span:a.p.span*1000,step:a.p.frame_step*1000,snow:a.p.snow,wind:a.p.wind,slope:a.p.slope,steel:a.p.steel,eave:a.p.eave*1000};
 const d=RSKTruss.design(P);const c={span:a.p.span,slope:a.p.slope,step:P.step,steel:a.p.steel.replace('S','С'),snow:a.p.snow,col:{h:a.colH},doc:'РСК-КМ-Ф-'+a.p.length+'x'+a.p.span,total:2,stage:'Э',dev:'',date:''};
 return [RSKKM.frame(c,1,'Ферма Ф1. Схема',RSKTrussSheets.scheme(c,d)),RSKKM.frame(c,2,'Ферма Ф1. Узлы',RSKTrussSheets.nodes(c,d))]},{p:params,PL,colH});
fs.mkdirSync('o_'+tag,{recursive:true});
for(let i=0;i<svgs.length;i++){fs.writeFileSync('o_'+tag+'/truss-0'+(i+1)+'.svg',svgs[i]);await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/truss-0'+(i+1)+'.png'})}
console.log(er);await b.close()})()
