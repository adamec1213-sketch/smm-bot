const fs=require('fs'),{chromium}=require('playwright');
const H=require('/home/user/smm-bot/site/kp/vendor/hangar_calc.js');
const PL=require('/mnt/project-files/raschet-angarov/modul/profiles-list.json');
const prof={};PL.forEach(p=>prof[p.profile]={name:p.profile,h:p.h_mm,b:p.b_mm,tw:p.tw_mm,tf:p.tf_mm,m:p.kg_m});
const params=JSON.parse(process.argv[2]||'{"length":60,"span":24,"eave":8,"snow":1.5,"wind":0.30,"slope":8,"frame_step":6,"steel":"S355","gates":2,"doors":1,"windows":0}');
const tag=process.argv[3]||'a';
const o=H.calc(params,{}),r=o.raw,km=r.kmd;
const col=prof[km.columns[0].profile],raf=prof[km.rafters[0].profile],post=prof[km.end_posts[0].profile];
const sc=(want)=>{for(const s of [0.2,0.1,0.05,0.04,0.02])if(s<=want+1e-9)return s;return 0.02};
const lab=k=>'1:'+Math.round(1/k);
const bolt=h=>h<=400?20:24;
const nax=(r.frames_n||11)+0, step=r.frame_step_actual||params.frame_step, nfr=nax;
const bigB=col.h<=450?{t:25,bolt:24,wash:100}:(col.h<=600?{t:30,bolt:30,wash:120}:{t:36,bolt:36,wash:140});
const p1={x:Math.round((col.b+200)/10)*10,y:Math.ceil((col.h+2*bigB.wash+90)/10)*10,t:bigB.t,steel:'С355-5',hole:bigB.bolt+16,bolt:bigB.bolt,wash:bigB.wash};
const a1=[Math.round((p1.x/2-bigB.wash/2-25)/5)*5,Math.round((col.h/2+bigB.wash/2+20)/5)*5];
const p2={post:true,x:Math.max(200,Math.round((post.b+160)/10)*10),y:Math.ceil((post.h+2*80+70)/10)*10,t:20,steel:'С355-5',hole:36,bolt:20,wash:80};
const a2=[Math.round((p2.x/2-40-20)/5)*5,Math.round((post.h/2+40+15)/5)*5];
const kb=sc(Math.min(0.1,100/p1.y)),ke=sc(Math.min(0.1,190/(raf.h*3.2+col.h))),kr=sc(Math.min(0.1,190/(raf.h*3.2*2)));
const bdE=bolt(raf.h),tpE=raf.h<=500?20:25,bdR=raf.h<=400?16:20,tpR=raf.h<=500?16:20;
const nCol=km.columns.reduce((a,c)=>a+c.count,0),nRaf=km.rafters[0].count,nPost=km.end_posts[0].count;
const rowsN=(len,tf,ext)=>{let a=ext+tf+50,b=len-ext-tf-50,n=Math.max(1,Math.ceil((b-a)/150));return 2+n+1+1};
const nodesE=nCol; // карнизные узлы
const KM_BRACING=!(typeof process!=='undefined'&&process.env&&process.env.KM_BRACING==='0'),KMD_OTHERS=!(typeof process!=='undefined'&&process.env&&process.env.KMD_OTHERS==='0');const spec=[];let tot=0;let i=1;
const add=(n,pf,len,cnt,m,pr)=>{const kg=Math.round(m*cnt);tot+=kg;spec.push([String(i++),n,pf,String(len),String(cnt),String(kg).replace(/\B(?=(\d{3})+$)/g,' '),pr||''])};
km.columns.forEach(c=>add('Колонна '+(c.role||''),c.profile+' '+(params.steel==='S355'?'С355':'С255'),Math.round(c.length_m*1000)+200,c.count,c.kg_per_m*(c.length_m+0.2)));
km.rafters.forEach(c=>{const hl=Math.round(((params.span*500+col.h/2)/Math.cos(params.slope*Math.PI/180)-45)/5)*5;add('Полуригель (стык в коньке)',c.profile+' '+(params.steel==='S355'?'С355':'С255'),hl,c.count*2,c.kg_per_m*hl/1000)});
km.edge_beams.forEach(c=>{add('Краевая балка',c.profile,Math.round(c.length_m*1000),c.count,c.kg_per_m*c.length_m);add('Фасонка крепления краевой балки','t10 С345','240×160',2*c.count,7.85e-6*240*160*10)});
km.end_posts.forEach(c=>{const tn=Math.tan(params.slope*Math.PI/180),np=Math.max(1,Math.round(c.count/2)),groups={};for(let m=1;m<=np;m++){const pos=params.span*1000*m/(np+1),rise=Math.min(pos,params.span*1000-pos)*tn,len=Math.round((params.eave*1000+rise+200-raf.h/2/Math.cos(params.slope*Math.PI/180)-150-(Math.abs(pos-params.span*500)<1?80:0))/10)*10;groups[len]=(groups[len]||0)+2}Object.keys(groups).sort((x,y)=>x-y).forEach((len,gi)=>add('Стойка торцевого фахверка СТ'+(gi+1),c.profile,+len,groups[len],c.kg_per_m*len/1000))});
const pm=(a,b,t,n)=>7.85e-6*a*b*t*n;
add('Плита базы колонны','t'+p1.t+' С355-5',p1.x+'×'+p1.y,nCol,pm(p1.x,p1.y,p1.t,1));
add('Плита базы стойки','t'+p2.t+' С355-5',p2.x+'×'+p2.y,nPost,pm(p2.x,p2.y,p2.t,1));
const lenE=Math.round(raf.h*1.6+180);
add('Пластина фланца карниза','t'+tpE+' С345',lenE+'×'+(Math.max(col.b,raf.b)+30),2*nodesE,pm(lenE,Math.max(col.b,raf.b)+30,tpE,1));
const lenR=Math.round(raf.h/Math.cos(params.slope*Math.PI/180)+160);
add('Пластина фланца конька','t'+tpR+' С345',lenR+'×'+(raf.b+30),2*nRaf,pm(lenR,raf.b+30,tpR,1));
add('Анкерный болт М'+p1.bolt+' (колонны)','ГОСТ 24379.1',800,4*nCol,0.00617*p1.bolt*p1.bolt*0.8);add('Анкерный болт М'+p2.bolt+' (стойки)','ГОСТ 24379.1',600,4*nPost,0.00617*p2.bolt*p2.bolt*0.6);

{const al=params.slope*Math.PI/180,Lslope=(params.span/2)/Math.cos(al),nz=Math.ceil(Lslope/1.5)+1,nLines=2*nz,pieces=nLines*(nfr-1),pl=Math.round(step*1000);
add('Прогон кровли Z300 (t3)','С390',pl,pieces,10.8*step);
const nw=Math.ceil(params.eave/1.5),gl=2*nw*(nfr-1);add('Ригель стены С200 (t3), продольные стены','С390',pl,gl,8.4*step);add('Ригель стены С200 (t3), торцы','С390',pl,2*nw*Math.max(1,Math.round(params.span/step)),8.4*step);
add('Рёбра жёсткости колонны t10','С255',Math.round(col.h-2*col.tf)+'×'+Math.round((col.b-col.tw)/2),4*nodesE,pm(col.h-2*col.tf,(col.b-col.tw)/2,10,1));
add('Вута t8 (треугольник 900×100)','С255','900×100',nodesE,7.85e-6*0.5*900*100*8);
const bd=Math.round(Math.hypot(step,params.eave-1.9)*1000);const hb=Math.round((bd-300)/2);add('Вертикальная связь ВС1 (сплошной раскос)','Т100×100×4 С345',bd,4,11.7*bd/1000);add('Вертикальная связь ВС1 (половина раскоса)','Т100×100×4 С345',hb,8,11.7*hb/1000);const gsl=Math.round(Math.hypot(step,(params.span/2)/Math.cos(params.slope*Math.PI/180)-1.4)*1000);const gh=Math.round((gsl-300)/2);add('Горизонтальная связь ГС1 (сплошной раскос)','Т100×100×4 С345',gsl,4,11.7*gsl/1000);add('Горизонтальная связь ГС1 (половина раскоса)','Т100×100×4 С345',gh,8,11.7*gh/1000);add('Косынка ВС1 t12 на стенке колонны','С345','360×180',4*2+8,pm(360,180,12,1));add('Косынка ГС1/РС1 t10 (фигурная)','t10 С345','580×300',2*8,7.85e-6*160960*10);add('Распорка РС1','Т80×80×4 С345',Math.round(step*1000),4,9.22*step);
add('Шайба анкера СТ1 80×80 t20','С255','80×80',4*nPost,pm(80,80,20,1));add('Шайба анкера '+p1.wash+'×'+p1.wash+' t20','С255',p1.wash+'×'+p1.wash,4*nCol,pm(p1.wash,p1.wash,20,1));}
const fndA=Math.max(1000,Math.ceil((r.found_side_m||1)*10-1e-9)/10*1000);const ctx={plH:params.plinth?(params.plinth_h||0.6):0,gates:params.gates||0,doors:params.doors||0,windows:params.windows||0,fndA,nPost,slope:params.slope,col,raf,post,doc:'РСК-КМ-'+params.length+'x'+params.span,obj1:'Ангар '+params.length+' × '+params.span+' м',obj2:'шаг рам '+step+' м',obj3:'',date:'12.26',dev:'РСК',stage:'Э',objFull:'Ангар '+params.length+' × '+params.span+' м',addr:(params.city?('г. '+params.city):''),size:params.length+' × '+params.span+' м, высота до карниза '+params.eave+' м, шаг рам '+step+' м',snow:String(params.snow).replace('.',',')+' кПа',wind:String(params.wind).replace('.',',')+' кПа',steelName:params.steel==='S355'?'С355':'С255',eave:params.eave,span:params.span,length:params.length,step,nax,colMark:'К1',postMark:'СТ1',p1,a1,p2,a2,kb,ke,kr,scE:lab(ke),scR:lab(kr),bdE,tpE,bdR,tpR,spec,totalKg:String(tot).replace(/\B(?=(\d{3})+$)/g,' '),kmNodes:true,kmBracing:KM_BRACING,kmdOthers:KMD_OTHERS,total:KM_BRACING?17:15,splice:false,
 wallT:120,roofT:150,fv:ke/0.1*0.1/ke};
ctx.fv=0.1/ke>1?1:1;
ctx.fv=ke/0.1; // вид А в масштабе узла
fs.writeFileSync('ctx_'+tag+'.json',JSON.stringify(ctx,null,1));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1600,height:1131}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.setContent('<body></body>');for(const f of ['base.js','knee.js','sheets.js','panels.js','ar.js','kmnodes.js','nodes2.js'])await p.addScriptTag({content:fs.readFileSync(f,'utf8')});
const names=['01-titul','02-obshchie','03-plan','04-razrez','05-bazy','06-karniz','07-konyok','08-spetsifikatsiya','09-paneli','10-pokrytie','11-proemy','12-stoyka-st1','13-obramlenie-proemov','14-svyazi-vert','15-svyazi-gor','16-baza-svyaz','17-secheniya','18-stik-poluriegelya'];
const svgs=await p.evaluate(c=>{const F=(no,t,b)=>RSKKM.frame(c,no,t,b);const s6=F(6,'Узел карниза',RSKKnee.eave(c)),s7=F(7,'Узел конька',RSKKnee.ridge(c));const pmx=(a,b,t,n)=>7.85e-6*a*b*t*n;let tot=0;c.spec.forEach(r=>{if(r[1]==='Пластина фланца карниза'){const bb=Math.max(c.col.b,c.raf.b)+30,n=+r[4];r[3]=c.lenE+'×'+bb;r[5]=String(Math.round(pmx(c.lenE,bb,c.tpE,n)))}if(r[1]==='Пластина фланца конька'){const n=+r[4];r[3]=c.lenR+'×'+(c.raf.b+30);r[5]=String(Math.round(pmx(c.lenR,c.raf.b+30,c.tpR,n)))}tot+=+String(r[5]).replace(/\s/g,'')||0});c.totalKg=String(tot).replace(/\B(?=(\d{3})+$)/g,' ');return [F(1,'Титульный лист',RSKSheets.title(c)),F(2,'Общие данные',RSKSheets.general(c)),F(3,'План колонн',RSKSheets.plan(c)),F(4,'Разрез 1–1',RSKSheets.razrez(c)),F(5,'Базы колонн',RSKKM.sheetBases(c)),s6,s7,F(8,'Спецификация металла',RSKSheets.spec(c)),F(9,'Узлы панелей и прогонов',RSKPanels.nodes(c)),F(10,'Схема покрытия',RSKSheets.roof(c)),F(11,'Фасад с проёмами',RSKSheets.openings(c))].concat(c.kmNodes?[F(12,'Стойка фахверка СТ1',RSKKMN.post(c)),F(13,'Обрамление проёмов',RSKKMN.openings(c))]:[]).concat(c.kmBracing?[F(14,'Узлы вертикальных связей',RSKKMN.bracing(c)),F(15,'Узлы горизонтальных связей',RSKKMN.bracingH(c))]:[]).concat(c.kmNodes?[F(16,'База колонны в связевом блоке',RSKN2.bases2(c)),F(17,'Сечения и привязка',RSKN2.sections(c))]:[]).concat(c.splice?[F(18,'Монтажный стык полуригеля',RSKKMN.splice(c))]:[])},ctx);
fs.mkdirSync('o_'+tag,{recursive:true});
for(let i=0;i<svgs.length;i++){await p.setContent('<body style="margin:0;background:#fff">'+svgs[i].replace('width="420mm" height="297mm"','width="1600" height="1131"')+'</body>');await p.screenshot({path:'o_'+tag+'/km-'+names[i]+'.png'});fs.writeFileSync('o_'+tag+'/km-'+names[i]+'.svg',svgs[i])}
console.log(er,JSON.stringify(ctx.col),JSON.stringify(ctx.raf),ctx.totalKg,ctx.scE,ctx.scR,ctx.kb);await b.close()})()
