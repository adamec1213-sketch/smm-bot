const fs=require('fs'),{chromium}=require('playwright');
const which=process.argv[2]||'mezz',tag=process.argv[3]||'x';
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','mezz.js','crane.js','annex.js','truss.js','xnodes.js','xsheets.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svgs=await p.evaluate(a=>{const P={area:200,load:400,width:24,length:60,eave:8,steel:'S355'};const d=RSKMezz.design(P,a.PL),c={doc:'РСК-КМ-А-60x24',total:3,stage:'Э',eave:8,dev:'',date:''};
 return [RSKKM.frame(c,3,'Антресоль. Узлы',RSKXS.mezz(c,d))]},{PL});
const svgs2=await p.evaluate(a=>{const P={span:24,length:60,eave:8,crane_t:5,steel:'S355',snow:1.5};const d=RSKCrane.design({Q:5,width:24,step:6,length:60,eave:8,steel:'S355'},a.PL);const col=a.PL.find(q=>q.profile==='70Б2');const c={doc:'РСК-КМ-К-60x24',total:2,stage:'Э',eave:8,dev:'',date:''};return [RSKKM.frame(c,2,'Подкрановые пути. Узлы',RSKXS.crane(c,d,col))]},{PL});svgs.push(...svgs2);
const svgs3=await p.evaluate(a=>{const P={len:12,dep:6,floors:2,H:6.4,load:200,snow:1.5,steel:'S355',span:24,length:60,eave:8,hall:8};const r=RSKAnnex.design(P,a.PL);const hc=a.PL.find(q=>q.profile==='70Б2');const c={doc:'РСК-КМ-П-60x24',total:4,stage:'Э',eave:8,dev:'',date:''};const bs=RSKXS.annex(c,r,hc);return [RSKKM.frame(c,3,'Пристрой. Узлы',bs[0]),RSKKM.frame(c,4,'Пристрой. Примыкание к ангару',bs[1])]},{PL});svgs.push(...svgs3);
const svgs4=await p.evaluate(a=>{const P={span:24000,step:6000,snow:1.5,wind:0.3,slope:8,steel:'S355',eave:8000};const d=RSKTruss.design(P);const c={span:24,slope:8,doc:'РСК-КМ-Ф-60x24',total:3,stage:'Э',eave:8,dev:'',date:''};return [RSKKM.frame(c,3,'Ферма Ф1. Узлы с размерами',RSKXS.truss(c,d))]},{PL});svgs.push(...svgs4);
fs.mkdirSync('o_'+tag,{recursive:true});
for(let i=0;i<svgs.length;i++){await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/'+which+'-n'+(i+1)+'.png'})}
console.log(er);await b.close()})()
