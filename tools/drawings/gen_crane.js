const fs=require('fs'),{chromium}=require('playwright');
const params=JSON.parse(process.argv[2]||'{"length":60,"span":24,"eave":8,"snow":1.5,"wind":0.3,"slope":8,"frame_step":6,"steel":"S355","crane_t":5}');
const tag=process.argv[3]||'k';
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');
const H=require('../../site/kp/vendor/hangar_calc.js');const raw=H.calc(params,{}).raw;const col=PL.find(p=>p.profile===raw.column_profile)||{h_mm:500,b_mm:300};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','crane.js','cranesheets.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svgs=await p.evaluate(a=>{const P={Q:a.p.crane_t,width:a.p.span,step:a.p.frame_step||6,length:a.p.length,eave:a.p.eave,steel:a.p.steel};
 const d=RSKCrane.design(P,a.PL),c={slope:a.p.slope,step:P.step,span:a.p.span,length:a.p.length,eave:a.p.eave,steel:a.p.steel.replace('S','С'),col:a.col,doc:'РСК-КМ-К-'+a.p.length+'x'+a.p.span,total:1,stage:'Э',dev:'',date:''};const r=RSKCraneSheets.sheet(c,d);
 return [RSKKM.frame(c,1,'Подкрановые пути',r.body)]},{p:params,PL,col});
fs.mkdirSync('o_'+tag,{recursive:true});
for(let i=0;i<svgs.length;i++){await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/crane-0'+(i+1)+'.png'})}
console.log(er);await b.close()})()
