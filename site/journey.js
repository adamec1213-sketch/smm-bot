(()=>{
 const endpoint='https://186-246-10-47.sslip.io/api/site/track'
 const ids=id=>document.getElementById(id)
 let seen=new Set(),flow='',mode='angar'
 function reset(){
  seen=new Set()
  try{flow=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')}catch{flow=''}
  window.rskFlow=flow
 }
 function track(step){
  if(!flow||seen.has(step)||!['rsk-grup.ru','www.rsk-grup.ru'].includes(location.hostname))return
  seen.add(step)
  try{if(window.ym)window.ym(116422206,'reachGoal','rsk_'+step)}catch{}
  const payload={type:'step',step,flow,mode,visitor:window.rskVisitor||'',ref:window.rskOrigin||'Без источника'}
  fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify(payload)}).catch(()=>{})
 }
 reset()
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]')
  if(!a)return
  const u=new URL(a.href,location.href)
  if(u.protocol==='tel:')track('phone')
  else if(['t.me','wa.me','max.ru'].includes(u.hostname))track('messenger')
  else if(u.hostname===location.hostname&&/^\/kp\/?$/.test(u.pathname))track('cta')
 },true)
 if(!ids('copyChannel')||!ids('a_len'))return
 const bar=ids('rskJourney')
 const modeOf=()=>document.querySelector('.tabs .tab.on')?.dataset.t||'angar'
 function show(){
  mode=modeOf()
  const a=mode==='angar',l=Number(ids('a_len').value),w=Number(ids('a_wid').value)
  ids('rskSummary').textContent=a&&l>0&&w>0?l+' × '+w+' м  ·  '+(l*w).toLocaleString('ru-RU')+' м²':mode==='panel'?'Сэндвич-панели':a?'Ангар':'Металлоконструкции'
  const fields=['c_city',mode==='angar'?'a_len':mode==='panel'?'p_wall_w':'m_mass','c_name']
  const fallback=document.querySelectorAll('#form section.card')
  bar.querySelectorAll('[data-jump]').forEach((el,i)=>{
   const field=ids(fields[i]),section=field?.closest('section.card')
   el.onclick=()=>{
    const target=section?.getClientRects().length?section:Array.from(fallback).find(x=>x.getClientRects().length&&!x.contains(ids('c_city')))
    target?.scrollIntoView({block:'start',behavior:'smooth'})
   }
   const done=i===0?ids('c_city').value.trim():i===1?seen.has('configure'):ids('c_agree').checked&&ids('c_name').value.trim()&&ids('c_phone').value.replace(/\D/g,'').length>=10
   el.classList.toggle('filled',!!done)
  })
 }
 function begin(){reset();mode=modeOf();track('open');show()}
 begin()
 window.rskTrackStep=track
 document.querySelectorAll('#form .tab[data-t]').forEach(t=>t.addEventListener('click',()=>{if(modeOf()!==mode)begin()}))
 ids('again').addEventListener('click',begin)
 ids('form').addEventListener('input',e=>{
  if(!e.isTrusted)return
  const id=e.target.id
  if(id==='c_city')track('city')
  else if(['c_name','c_phone','c_agree','copyChannel'].includes(id))track('contacts')
  else if(id!=='c_site'&&e.target.matches('input:not([type=file]),select'))track('configure')
  show()
 })
 ids('c_city_list')?.addEventListener('click',()=>{track('city');show()})
 ids('c_name').addEventListener('focus',()=>track('contacts'))
 ids('c_phone').addEventListener('focus',()=>track('contacts'))
 ids('go').addEventListener('click',()=>track('submit'),true)
 ids('pdf').addEventListener('click',()=>track('print'))
 ids('v3edit')?.addEventListener('click',()=>track('model'))
 document.querySelectorAll('#form section.card').forEach(x=>x.style.scrollMarginTop='86px')
})()
