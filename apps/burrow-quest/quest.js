const $=s=>document.querySelector(s)
const key='burrow-quest-v1'
const panel=$('#panel'),modal=$('dialog'),energy=$('#energy'),focusMenu=$('#focus')
const levels=['','Low','Medium','High'],stages=['Category','Activity','Project']
const skipped=new Set()
let library,picks=[],active=0,third=false,logged=false,blocked=false
try{
 document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
}catch{}
$("#theme").onclick=()=>{
 const root=document.documentElement
 root.dataset.theme=root.dataset.theme==="dark"?"light":"dark"
 try{localStorage.setItem("theme",root.dataset.theme)}catch{}
}
const safe=url=>!url||(typeof url==='string'&&/^https?:\/\//i.test(url)&&URL.canParse(url))
function validate(data){
 const ids=new Set(),activities=new Set()
 function check(x){
  if(typeof x.id!=='string'||!x.id||ids.has(x.id)||typeof x.name!=='string'||!x.name.trim()||!safe(x.url))throw Error()
  ids.add(x.id)
 }
 if(data.version!==1||typeof data.weight!=='boolean')throw Error()
 data.categories.forEach(c=>{
  check(c)
  c.activities.forEach(a=>{
   check(a)
   if(!levels.includes(a.energy))throw Error()
   activities.add(a.id)
  })
 })
 data.projects.forEach(p=>{
  check(p)
  if(!Array.isArray(p.links)||!p.links.length||!p.links.every(id=>activities.has(id)))throw Error()
  if(p.resources&&!p.resources.every(safe))throw Error()
 })
 data.history.forEach(h=>{
  if(typeof h.name!=='string'||!Number.isFinite(h.date)||!Number.isFinite(new Date(h.date).getTime())||typeof h.activity!=='string')throw Error()
 })
 if(data.hubs)data.hubs.forEach(h=>{if(!safe(h.url)||typeof h.name!=='string')throw Error()})
 return data
}
function save(){
 if(blocked)return
 try{localStorage.setItem(key,JSON.stringify(library));$('#warning').textContent=''}
 catch{$('#warning').textContent='Storage failed. Export your choices before leaving.'}
}
function el(parent,tag,text,click){
 const n=document.createElement(tag)
 if(text!==undefined)n.textContent=text
 if(click)n.onclick=click
 parent.append(n)
 return n
}
function link(parent,label,url){
 if(!url||!safe(url))return
 const a=el(parent,'a',label+' ↗')
 a.href=url;a.target='_blank';a.rel='noopener noreferrer'
}
const paths={
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 pen:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10M4 16L8 20',
 globe:'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2',
 chat:'M3 4H21V17H12L6 21V17H3ZM7 9H17M7 13H13',
 art:'M12 2A10 10 0 0 0 12 22Q15 22 14 19Q12 15 17 15Q22 15 22 11Q22 3 12 2ZM7 10h.5M12 7h.5M17 10h.5M7 15h.5',
 screen:'M2 4H22V17H2ZM12 17V21M7 21H17M9 8L6 11L9 14M15 8L18 11L15 14',
 puzzle:'M3 6H9C6 0 18 0 15 6H21V12C15 9 15 19 21 16V21H15C18 15 6 15 9 21H3Z',
 home:'M2 11L12 2L22 11M5 9V21H10V14H14V21H19V9',
 people:'M4 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M1 20Q1 14 8 14Q15 14 15 20M16 5Q23 8 16 12M17 15Q22 15 22 20',
 folder:'M2 5H9L12 8H22V20H2ZM2 11H22',
 heart:'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
 star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
 spark:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2Z',
 page:'M5 2H15L20 7V22H5ZM14 2V8H20M9 12H16M9 16H14',
 check:'M3 12L9 18L21 5',
 pin:'M5 9a7 7 0 1 1 14 0Q19 14 12 22Q5 14 5 9M10 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'
}
const focused=()=>library.projects.find(p=>p.id===focusMenu.value)
const selected=()=>[...picks,...(focused()?[focused()]:[])]
const result=()=>selected().map(x=>x.name).join(' · ')
function enabled(c){
 const project=focused()
 return c.activities.filter(a=>!skipped.has(a.id)&&(!project||project.links.includes(a.id))&&(!energy.value||!a.energy||a.energy===energy.value))
}
function choices(i){
 if(!i)return library.categories.filter(c=>!skipped.has(c.id)&&enabled(c).length)
 if(i===1)return picks[0]?enabled(picks[0]):[]
 return library.projects.filter(p=>p.links.includes(picks[1]?.id))
}
function choose(i,list){
 const options=list.length>1?list.filter(a=>a!==picks[i]):list
 const weights=options.map(a=>{
  if(i!==1||!library.weight)return 1
  const last=library.history.find(h=>h.activity===a.id)
  return last?1+Math.max(0,Math.min(1,(Date.now()-last.date)/2592000000)):2
 })
 let target=Math.random()*weights.reduce((a,b)=>a+b,0)
 return options.find((_,j)=>(target-=weights[j])<0)||options[0]
}
const colors=['#ffc3df','#fff0af','#aff5da','#c9bcff','#bcdfff','#ffdab8','#f4c7ff','#bfd8fa']
function wheel(article,list,i){
 const dial=el(article,'div');dial.className='dial';dial.ariaHidden='true'
 const disc=el(dial,'div');disc.className='disc'
 const slices=list.length?list:Array(4).fill({symbol:'spark'})
 const step=360/slices.length
 const angle=step*Math.max(0,list.indexOf(picks[i]))
 const stops=slices.map((item,j)=>{
  const rad=j*step*Math.PI/180
  const symbol=typeof item.symbol==='string'&&Object.hasOwn(paths,item.symbol)?item.symbol:Object.keys(paths)[(j+i)%16]
  const icon=el(disc,'span')
  icon.innerHTML='<svg viewBox="0 0 24 24"><path d="'+paths[symbol]+'"/></svg>'
  icon.title=item.name||''
  icon.style.width=Math.min(15,148/slices.length)+'%'
  icon.style.left=50+32*Math.sin(rad)+'%'
  icon.style.top=50-32*Math.cos(rad)+'%'
  icon.style.transform='rotate('+angle+'deg)'
  return colors[j%8]+' '+step*j+'deg '+(step*(j+1)-Math.min(1,step/10))+'deg,#38265c 0 '+step*(j+1)+'deg'
 })
 disc.style.background='conic-gradient(from '+(-step/2)+'deg,'+stops.join(',')+')'
 disc.style.transform='rotate('+(-angle)+'deg)'
}
function draw(){
 const area=$('#wheels')
 area.replaceChildren()
 for(let i=0;i<(third?3:2);i++){
  const list=choices(i),name=stages[i].toLowerCase()
  const article=el(area,'article')
  article.classList.toggle('active',i===active)
  el(article,'h3',stages[i])
  wheel(article,list,i)
  const menu=el(article,'select')
  menu.ariaLabel='Pick '+name
  menu.add(new Option('Pick '+name,''))
  list.forEach(x=>menu.add(new Option(x.name,x.id)))
  menu.value=picks[i]?.id||''
  menu.title=picks[i]?.name||menu.ariaLabel
  menu.disabled=!list.length
  menu.onchange=()=>{
   picks=picks.slice(0,i)
   if(menu.value)picks.push(list.find(x=>x.id===menu.value))
   third=i===2&&!!menu.value
   active=Math.min(picks.length,third?2:1)
   logged=false;draw()
  }
  el(article,'button','↻ '+(picks[i]?'Reroll ':'Spin ')+name,()=>roll(i,i)).disabled=!list.length
 }
 $('#more').hidden=!picks[1]||!!focused()
 $('#more').textContent=third?'− Skip project':choices(2).length?'＋ Pick a project':'＋ Add a project'
 $('#start').hidden=!picks[1]
 $('#start').disabled=logged
 $('#spin').disabled=!choices(0).length
 $('#spin').textContent=third?'✦ Spin all':'✦ Spin both'
 $('#spin').classList.toggle('primary',!picks[1])
 $('#start').classList.add('primary')
 $('#links').replaceChildren()
 for(const x of selected()){
  link($('#links'),'Open '+x.name,x.url)
  x.resources?.forEach((url,j)=>link($('#links'),'Reference '+(j+1),url))
 }
 $('#message').textContent=!choices(0).length?'No matches. Check project, energy or skipped choices.':logged?'Session saved ♡ '+result():picks.length?result():'what are we making today?'
}
async function roll(first,last){
 logged=false
 $('main').inert=true
 try{
  for(let i=first;i<=last;i++){
   const list=choices(i)
   if(!list.length){third=false;active=1;break}
   const choice=choose(i,list)
   picks=picks.slice(0,i);picks.push(choice)
   if(i<2&&last===i)third=false
   active=i;draw()
   $('#message').textContent='consulting the single remaining braincell…'
   const disc=$('.active .disc')
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    await disc.animate([{transform:'rotate(-720deg)'},{transform:disc.style.transform}],{duration:830,easing:'ease-out'}).finished
   }
  }
 }finally{
  if(picks.length===1)active=1
  $('main').inert=false;draw()
 }
}
function reset(){
 picks=[];third=false;active=0;logged=false;draw()
}
function refresh(){
 const previous=focusMenu.value
 focusMenu.replaceChildren(new Option('All projects',''))
 for(const p of library.projects)focusMenu.add(new Option(p.name,p.id))
 if(library.projects.some(p=>p.id===previous))focusMenu.value=previous
 reset()
}
$('#spin').onclick=()=>roll(0,third?2:1)
$('#more').onclick=()=>{
 if(!choices(2).length)return manage(library.projects,'Project',null,picks[1].id)
 if(!third){third=true;roll(2,2)}
 else{picks.length=2;third=false;active=1;logged=false;draw()}
}
energy.onchange=focusMenu.onchange=reset
function record(name,activity){
 library.history.unshift({name,date:Date.now(),activity})
 save()
}
$('#start').onclick=()=>{
 record(result(),picks[1].id)
 logged=true;draw()
}
function screen(title){
 panel.replaceChildren()
 el(panel,'h2',title)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function historyView(){
 screen('Session history')
 el(panel,'button','＋ Manual entry',()=>{
  const name=prompt('What did you make?')
  if(name?.trim()){record(name,'');historyView()}
 })
 for(const h of library.history){
  const row=el(panel,'div',new Date(h.date).toLocaleDateString()+' · '+h.name)
  row.className='row'
  el(row,'button','Remove',()=>{
   if(confirm('Remove this session?')){library.history.splice(library.history.indexOf(h),1);save();historyView()}
  })
 }
}
function update(){save();refresh();editor()}
function manage(list,type,item,preselect){
 screen(type)
 const name=el(panel,'input');name.placeholder='Name';name.value=item?.name||''
 const url=el(panel,'input');url.placeholder='Optional https:// resource';url.value=item?.url||''
 let level,links=[]
 if(type==='Activity'){
  level=el(panel,'select')
  levels.forEach(v=>level.add(new Option(v||'Any energy',v)))
  level.value=item?.energy||''
 }
 if(type==='Project'){
  el(panel,'p','Choose one activity or share across several.')
  for(const c of library.categories)for(const a of c.activities){
   const label=el(panel,'label',c.name+' / '+a.name)
   const check=el(label,'input');check.type='checkbox';check.checked=item?.links.includes(a.id)||a.id===preselect
   links.push([check,a.id])
  }
 }
 el(panel,'button','Save',()=>{
  const data={...item,id:item?.id||crypto.randomUUID(),name:name.value.trim(),url:url.value.trim()}
  if(level)data.energy=level.value
  if(type==='Category')data.activities=item?.activities||[]
  if(type==='Project')data.links=links.filter(([box])=>box.checked).map(([,id])=>id)
  if(!data.name||!safe(data.url)||data.links?.length===0)return alert('Check name, resource URL and linked activities.')
  if(item)Object.assign(item,data)
  else list.push(data)
  if(preselect&&data.links.includes(preselect)){
   save();modal.close();focusMenu.add(new Option(data.name,data.id));third=true;roll(2,2)
  }else update()
 })
 el(panel,'button','Cancel',editor)
 if(item)el(panel,'button','Delete',()=>{
  if(!confirm('Delete this entry and any projects left without an activity?'))return
  list.splice(list.indexOf(item),1)
  const remain=new Set(library.categories.flatMap(c=>c.activities.map(a=>a.id)))
  library.projects=library.projects.filter(p=>{p.links=p.links.filter(id=>remain.has(id));return p.links.length})
  update()
 })
}
function choice(parent,list,type,item){
 el(parent,'button',item?.name||'＋ '+type,()=>manage(list,type,item))
 if(item&&type!=='Project'){
  const toggle=el(parent,'button',skipped.has(item.id)?'Restore':'Skip',()=>{
   if(skipped.has(item.id))skipped.delete(item.id)
   else skipped.add(item.id)
   toggle.textContent=skipped.has(item.id)?'Restore':'Skip'
   reset()
  })
 }
}
function editor(){
 screen('Edit choices')
 for(const h of library.hubs||[])link(panel,h.name,h.url)
 el(panel,'p','Select a name to edit. Skip lasts until reload.')
 const label=el(panel,'label','Favour less recent activities ')
 const box=el(label,'input');box.type='checkbox';box.checked=library.weight
 box.onchange=()=>{library.weight=box.checked;save()}
 el(panel,'button','Export JSON',()=>{
  const a=document.createElement('a')
  a.download='burrow-quest.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(library,null,2)]))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 })
 el(panel,'button','Import JSON',()=>{
  const input=document.createElement('input');input.type='file';input.accept='.json'
  input.onchange=async()=>{
   try{
    const incoming=validate(JSON.parse(await input.files[0].text()))
    if(confirm('Replace everything with '+incoming.categories.length+' categories, '+incoming.projects.length+' projects and '+incoming.history.length+' sessions?')){
     library=incoming;blocked=false;skipped.clear();focusMenu.value='';update()
    }
   }catch{alert('Invalid Quest backup. No changes made.')}
  }
  input.click()
 })
 el(panel,'h3','Projects')
 choice(panel,library.projects,'Project')
 const search=el(panel,'input');search.placeholder='Find a project'
 const results=el(panel,'div')
 function filter(){
  results.replaceChildren()
  for(const p of library.projects.filter(x=>x.name.toLowerCase().includes(search.value.toLowerCase())))choice(results,library.projects,'Project',p)
 }
 search.oninput=filter;filter()
 el(panel,'h3','Categories')
 choice(panel,library.categories,'Category')
 for(const c of library.categories){
  el(panel,'hr')
  choice(panel,library.categories,'Category',c)
  const details=el(panel,'details')
  el(details,'summary',c.activities.length+' activities')
  for(const a of [...c.activities,null]){
   choice(details,c.activities,'Activity',a)
   el(details,'br')
  }
 }
}
$('#close').onclick=()=>modal.close()
$('#edit').onclick=editor
$('#history').onclick=historyView
try{
 const raw=localStorage.getItem(key)
 if(raw)library=validate(JSON.parse(raw))
}catch{
 blocked=true;$('#warning').textContent='Cannot read saved choices. Saving paused. Import a backup to resume.'
}
library??=validate(await (await fetch('defaults.json')).json())
refresh()
