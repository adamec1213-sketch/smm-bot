const fs=require('fs'),{chromium}=require('playwright');
const params=JSON.parse(process.argv[2]||'{"length":60,"span":24,"eave":8,"steel":"S355","mezz_area":200,"mezz_load":400}');
const tag=process.argv[3]||'m';
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','mezz.js','mezzsheets.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svgs=await p.evaluate(a=>{const P={area:a.p.mezz_area,load:a.p.mezz_load,width:a.p.span,length:a.p.length,eave:a.p.eave,steel:a.p.steel};
 const d=RSKMezz.design(P,a.PL),c={area:P.area,load:P.load,steel:a.p.steel.replace('S','С'),doc:'РСК-КМ-А-'+a.p.length+'x'+a.p.span,total:2,stage:'Э',eave:a.p.eave,dev:'',date:''};const r=RSKMezzSheets.sheet(c,d);
 return [RSKKM.frame(c,1,'Антресоль. План',r.body),RSKKM.frame(c,2,'Антресоль. Разрез и узел',r.body2)]},{p:params,PL});
fs.mkdirSync('o_'+tag,{recursive:true});
for(let i=0;i<svgs.length;i++){await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/mezz-0'+(i+1)+'.png'})}
console.log(er);await b.close()})()
