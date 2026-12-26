const fs=require('fs'),{chromium}=require('playwright');
const params=JSON.parse(process.argv[2]||'{"len":12,"dep":6,"floors":2,"H":6.4,"load":200,"snow":1.5,"steel":"S355","span":24,"length":60,"eave":8}');
const tag=process.argv[3]||'a';
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','mezz.js','annex.js','mezzsheets.js','annexsheets.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const svgs=await p.evaluate(a=>{const P=a.p;P.hall=P.eave;const r=RSKAnnex.design(P,a.PL);if(r.error)throw new Error(r.error);const F=r.F,d=Object.assign({},r.d,{nm:r.d.nm*(F>1?F-1:1),ns:r.d.ns*(F>1?F-1:1),mM:r.d.mM*(F>1?F-1:1),mS:r.d.mS*(F>1?F-1:1),nbr:8*F,npl:r.d.ncol*2,col:r.col,colL:P.H*1000,colLb:r.hf*1000,mC:r.mCol,plates:r.plates,mB:r.mB,steelKg:r.kg,Hm:P.H,assumptions:r.assumptions,extraRows:F>1?[['Кровля (оценка 70 % массы этажа)','—','—','—',String(Math.round(r.roof))]]:[]});
 const c={area:P.len*P.dep,load:F<2?r.eq:P.load,qRoof:r.qRoof,steel:P.steel.replace('S','С'),title:'Пристрой',floors:F,roofQ:F<2,noSection:true,doc:'РСК-КМ-П-'+P.length+'x'+P.span,total:2,stage:'Э',eave:P.H,H:P.H,hall:P.eave,dev:'',date:''};const s=RSKMezzSheets.sheet(c,d);
 const sec=RSKAnnexSheets.section(c,r.d,r);
 return [RSKKM.frame(c,1,F>1?'Пристрой. План типового этажа':'Пристрой. План покрытия',s.body),RSKKM.frame(c,2,'Пристрой. Разрез',sec+s.body2.replace(/<text[^>]*>Разрез 1–1 \(по оси А[^<]*<\/text>/,''))]},{p:params,PL});
fs.mkdirSync('o_'+tag,{recursive:true});
for(let i=0;i<svgs.length;i++){await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/annex-0'+(i+1)+'.png'})}
console.log(er);await b.close()})()
