const $=s=>document.querySelector(s)
const root=document.documentElement
const github='https://github.com/bumyann/'
function seasoning(platform){
 const url=github+platform+'-Saucepan-Seasoning'
 const lumi=platform==='Lumiverse'
 return {id:'seasoning-'+platform.toLowerCase(),group:'Tools',name:'Saucepan Seasoning · '+platform,
  cover:'Saucepan Seasoning',kind:platform+' extension',
  desc:'Steer the next reply in '+platform+' with instructions for pacing, length and narration, or use Write for Me to draft your turn.',
  url,action:'View on GitHub',label:'Install URL',sample:url,file:platform,
  guide:'Copy the install URL. In '+platform+', open Extensions → Install Extension and paste the URL. '+
   (lumi?'Enable the extension, review its permissions and open a chat. Look above the message box for the toolbar.':'Click Save, then enable Saucepan Seasoning in the Extensions list.')}
}
const library=await (await fetch('labs/library.json')).json()
const resources=[
 ...library.filter(x=>x.group==='Prompts'),
 {id:'faye',group:'Prompts',name:'FAYEO3',kind:'Preset preview',
  desc:'Meet Faye, part narrator, part companion and very nosy AO3 reader. My modular roleplay preset is still waiting for its public release here.',
  sample:'[Scene notes]\nPoint of view —\nWhat changed last turn —\nWhat should stay a mystery —',
  label:'Companion worksheet',file:'scene-notes.txt',
  guide:'Copy these scene notes into your writing workspace. Fill in the viewpoint, the last meaningful change and one detail the narrator should hold back. This download contains only the worksheet.',
  log:'The preset has no published build here yet. The scene notes are available separately.'},
 {id:'tools',group:'Tools',name:'Tools Index',html:'<h1>Tools</h1>'},
 {id:'loreos',group:'Tools',name:'LoreOS',kind:'Creative workspace',
  desc:'Keep characters, lorebooks, prompts, presets and notes together in your browser. No account required. Your work stays on your device.',
  url:'https://loreos.net/',action:'Open LoreOS',label:'Workspace link',sample:'https://loreos.net/',file:'Web app',
  guide:'Open LoreOS in the browser where you want to keep your work. Back up your library before clearing browser data or switching devices.'},
 {id:'lumilauncher',group:'Tools',name:'LumiLauncher',cover:'Lumi Launcher',kind:'Windows launcher',
  desc:'Start, stop and update your local Lumiverse installation without opening PowerShell.',
  url:github+'LumiLauncher/releases',action:'Get LumiLauncher',label:'Setup & source',sample:github+'LumiLauncher',file:'Windows',
  guide:'Install Lumiverse first. Download the latest installer from Releases, run it and choose Launch. Follow any first-run prompts. Install Git for Windows if you want to update Lumiverse from the launcher.'},
 seasoning('Lumiverse'),
 seasoning('SillyTavern'),
 {id:'clean',group:'Tools',name:'Text tidy',kind:'Local utility',
  desc:'Clean up spaces and extra blank lines in pasted dialogue or notes. Everything stays in this tab.',
  sample:'',file:'clean-notes.txt',label:'Paste your notes',
  guide:'Paste text into Overview. Copy or download to trim trailing spaces and reduce three or more line breaks to two. Paragraph breaks and indentation stay intact.',
  log:'First edition · Local plain-text cleanup, clipboard copy and text download.'},
 ...library.filter(x=>x.group==='Templates'),
 {id:'themes',group:'Themes',name:'Themes Index',html:'<h1>Themes</h1>'}
]
function theme(value){
 root.dataset.theme=value
 $('#theme').textContent=value==='dark'?'☾ Night':'☀ Day'
}
let initial=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
try{initial=localStorage.getItem('theme')||initial}catch{}
theme(initial)
$('#theme').onclick=()=>{
 theme(root.dataset.theme==='dark'?'light':'dark')
 try{localStorage.setItem('theme',root.dataset.theme)}catch{}
}
const tabs=['Home','Overview','Guide','Changelog']
const groups=[...new Set(resources.map(x=>x.group))]
let draft='',blob
function button(parent,name,fn,active){
 const b=document.createElement('button')
 b.textContent=name;b.onclick=fn
 b.classList.toggle('on',active)
 b.setAttribute('aria-pressed',String(active))
 parent.append(b)
}
function browse(open){
 $('aside').classList.toggle('open',open)
 $('#browse').setAttribute('aria-expanded',String(open))
}
$('#browse').onclick=()=>browse(!$('aside').classList.contains('open'))
function visit(id,tab='Overview',section=''){
 browse(false)
 location.hash=id+'/'+tab+(section?'/'+encodeURIComponent(section):'')
}
const isIndex=r=>r.html&&!r.parent
function book(r){
 const shelf=$('#overview .shelf').cloneNode(true)
 const box=shelf.querySelector('.book')
 const title=isIndex(r)?'Index':r.name
 const spine=box.querySelector('b')
 const lines=title.length>18 ? title.split(' ').reduce((best,_,i,words)=>{
  if(!i)return best
  const split=[words.slice(0,i).join(' '),words.slice(i).join(' ')]
  return Math.max(...split.map(x=>x.length))<Math.max(...best.map(x=>x.length))?split:best
 },[title]):[title]
 spine.textContent=lines.join('\n')
 spine.style.fontSize=Math.min(lines.length===2?6.6:12,140/Math.max(...lines.map(x=>x.length)))+'cqw'
 box.dataset.art=r.id.startsWith('seasoning-')?'seasoning':
  r.group==='Templates'||r.id==='clean'?'writing':
  r.group==='Prompts'&&r.id!=='faye'?'prompts':r.id
 return shelf
}
const icons={
 Home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 file:'M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6m-6 4h6',
 Overview:'M2 3h20v14H2z M12 17v4m-5 0h10',
 Guide:'M12 6Q7 2 2 5v15q5-3 10 1 5-4 10-1V5q-5-3-10 1v15',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l7 7',
 branch:'M6 7v10m0-4c0-5 12 0 12-6M9 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 20a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 play:'M5 3l16 9-16 9z',
 grid:'M2 2h8v8H2zM14 2h8v8h-8zM2 14h8v8H2zM14 14h8v8h-8z'
}
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',icons[name]||icons.file)
 svg.append(path)
 return svg
}
function introduction(page,r){
 const copy=document.createElement('div')
 const heading=document.createElement('h1')
 heading.textContent=r.group
 copy.append(heading)
 if(r.id==='themes'){
  const intro=document.createElement('p')
  intro.textContent='A home for visual themes that change the look of your roleplay workspace.'
  copy.append(intro)
  for(const platform of ['Lumiverse','SillyTavern']){
   const platformHeading=document.createElement('h2')
   platformHeading.textContent=platform
   const status=document.createElement('p')
   status.textContent='No themes published yet.'
   copy.append(platformHeading,status)
  }
 }else if(r.id==='tools'){
  const p=document.createElement('p')
  p.textContent='I make tools for people who write too much lore, keep too many tabs open and would rather be roleplaying than setting things up.'
  const quote=document.createElement('blockquote')
  quote.textContent='Made for lazy people by lazy people.'
  copy.append(p,quote)
 }else{
  const source=document.createElement('template')
  source.innerHTML=r.html
  const quote=source.content.querySelector('blockquote')
  if(r.id==='templates'){
   const p=document.createElement('p')
   p.textContent='These are the starting points I use for character cards, example dialogues, personas and lorebooks.'
   copy.append(p)
  }
  if(quote)copy.append(quote)
  for(const p of [...source.content.children].filter(node=>node.tagName==='P'))if(p.textContent.trim())copy.append(p)
 }
 const scene=document.createElement('div')
 scene.className='index-scene'
 scene.dataset.scene=r.id
 scene.setAttribute('aria-hidden','true')
 page.append(scene,copy)
 $('#status').textContent=r.group
 $('#file').textContent='Index'
}
const related={
 loreos:[['Staging ↗','https://bumyann.github.io/LoreOS/'],['Documentation ↗',github+'LoreOS#readme'],['GitHub ↗',github+'LoreOS']],
 lumilauncher:[['GitHub ↗',github+'LumiLauncher']]
}
const rail=$('#rail')
function railItem(name,label,action){
 const b=document.createElement('button')
 b.title=label;b.ariaLabel=label;b.onclick=action
 b.append(icon(name));rail.append(b)
}
const search=$('#search')
function filterTree(){
 const term=search.value.trim().toLowerCase()
 for(const folder of document.querySelectorAll('#tree details')){
  for(const b of folder.querySelectorAll('button'))b.hidden=!b.textContent.toLowerCase().includes(term)
  folder.open=term?!!folder.querySelector('button:not([hidden])'):!!folder.querySelector('.on')
 }
}
search.oninput=()=>{$('#project').open=true;render();filterTree()}
railItem('file','Explorer',()=>{search.hidden=true;search.value='';render();$('#project').open=true})
railItem('search','Find a file',()=>{search.hidden=false;search.focus()})
railItem('branch','Website source',()=>window.open(github+'YuusBurrow','_blank','noopener'))
railItem('play','Featured resource',()=>visit('faye'))
railItem('grid','Tools',()=>visit('tools'))
function showDocument(r){
 const page=$('#reader')
 page.replaceChildren()
 page.classList.toggle('intro',!!isIndex(r))
 if(isIndex(r))return introduction(page,r)
 const actions=document.createElement('div')
 actions.className='actions'
 const parent=library.find(x=>x.id===r.parent)
 if(parent)button(actions,'‹ '+(isIndex(parent)?'Index':parent.name),()=>visit(parent.id),false)

 const download=document.createElement('a')
 blob=URL.createObjectURL(new Blob([r.source],{type:'text/markdown;charset=utf-8'}))
 download.href=blob
 download.download=r.id+'.md'
 download.textContent='↓ Markdown'
 actions.append(download)
 const body=document.createElement('div')
 // Only generated prose goes through HTML. Prompt blocks stay literal.
 body.innerHTML=r.html
 // Normalize decorative Unicode lettering only in the rendered prose.
 const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
  const node=walker.currentNode
  if(!node.parentElement.closest('code,pre'))node.data=node.data.replace(/[\u{1D400}-\u{1D7FF}]/gu,c=>c.normalize('NFKC'))
 }
 page.append(book(r),actions,body)
 if(r.id==='faye-v2'){
  button(actions,'Prebuilt Sets',()=>{
   const heading=body.querySelector('#prebuilt-sets')
   heading.tabIndex=-1
   heading.focus()
   heading.scrollIntoView()
  },false)
 }
 const headings=[...body.querySelectorAll('h1,h2,h3,h4')]
 if(headings.length>5){
  const jump=document.createElement('select')
  jump.ariaLabel='Jump to section'
  jump.add(new Option('Jump to section…',''))
  headings.forEach((h,i)=>jump.add(new Option(h.textContent,i)))
  jump.onchange=()=>{
   if(jump.value==='')return
   const heading=headings[jump.value]
   heading.tabIndex=-1
   heading.focus()
   heading.scrollIntoView()
   jump.value=''
  }
  actions.append(jump)
 }
 for(const p of body.querySelectorAll('p')){
  const marker=p.textContent.match(/^BURROWBLOCK(\d+)$/)
  if(!marker)continue
  const text=r.blocks[Number(marker[1])-1]
  const box=document.createElement('div'),bar=document.createElement('div')
  box.className='snippet'
  const pre=document.createElement('pre')
  pre.tabIndex=0
  pre.textContent=text
  bar.append(r.setType ? (marker[1]==='1'?r.setType:'Adult Assurance') : 'Block '+marker[1])
  const copy=document.createElement('button')
  copy.textContent='Copy'
  copy.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(text)
    copy.textContent='Copied ♡'
    setTimeout(()=>copy.textContent='Copy',1600)
   }catch{
    window.getSelection().selectAllChildren(pre)
    copy.textContent='Selected · copy manually'
   }
  }
  bar.append(copy)
  box.append(bar,pre)
  p.replaceWith(box)
 }
 $('#status').textContent=r.group
 $('#file').textContent=isIndex(r)?'Index':download.download
}
const instructions={
 themes:'Check the Themes overview for Lumiverse and SillyTavern releases. Each release will list its supported app and setup instructions.',
 prompts:'Open Prompts in the Explorer and choose a version. V2 includes prebuilt sets. Select Files on a small screen to open the Explorer.',
 tools:'Choose a tool in the Explorer. Open its Overview for the website or download, or Guide for setup instructions. For Saucepan Seasoning, choose the edition that matches your chat app.',
 templates:'Choose a template in the Explorer. Copy the sections you need or download the whole Markdown file. Replace the example fields in your own copy.',
 'faye-v1':'Choose one base prompt first. Add the modules you want below it. Use the section shortcuts to find each block in Overview.',
 'faye-v2':'Start with one base prompt or a prebuilt base set. Add a tracker set if you want status and commentary. Open Prebuilt Sets below to compare the options.',
 'persona-lorebook':'This template is still being written. For now, open Persona Card in Templates to outline a persona.'
}
function documentGuide(r){
 const page=$('#page')
 const title=document.createElement('h2')
 title.textContent=(isIndex(r)?r.group:r.name)+' / Guide'
 const help=document.createElement('p')
 help.textContent=instructions[r.id]||(r.setType
  ? r.setType==='Tracker Set'?'Add this tracker below your chosen base prompt. See Overview for the suggested pairing and the copyable block.'
    :'Use this set as your base. Open Overview to copy it, then follow the suggested tracker link if you want status and commentary.'
  :'Open Overview to copy a template block or download the full Markdown file. Keep any placeholders your chat app fills in automatically, such as {{user}}.')
 page.append(title,help)
 const links=document.createElement('div')
 links.className='actions'
 button(links,'Open overview',()=>visit(r.id),false)
 const source=document.createElement('template')
 source.innerHTML=r.html
 if(!isIndex(r)){
  for(const h of source.content.querySelectorAll('h2[id]')){
   button(links,h.textContent,()=>visit(r.id,'Overview',h.id),false)
  }
 }
 page.append(links)
 $('#status').textContent=r.group
 $('#file').textContent='Guide'
}
function render(){
 if(blob)URL.revokeObjectURL(blob)

 const [id,part,section]=location.hash.slice(1).split('/')
 const r=resources.find(x=>x.id===({card:"standalone-character-card",lore:"general-lorebook-entries"}[id]||id))||resources.find(x=>x.id==='faye')
 const available=r.log?tabs:tabs.slice(0,3)
 const tab=!id?'Home':available.includes(part)?part:'Overview'
 document.title=(isIndex(r)?r.group+' Index':r.name)+' · BurrowLabs'
 for(const sel of ['#tree','#tabs'])$(sel).replaceChildren()
 for(const g of groups){
  const list=resources.filter(x=>x.group===g)
  const folder=document.createElement('details')
  folder.open=g===r.group
  const label=document.createElement('summary')
  label.append(document.createElement('span'))
  label.firstChild.textContent=g
  folder.append(label)
  function entry(item){
   button(folder,isIndex(item)?'Index':item.name,()=>visit(item.id),item===r)
   folder.lastElementChild.prepend(icon('file'))
   if(item.parent==='faye-v2')folder.lastElementChild.className+=' child'
   if(search.value||item.id!=="faye-v2"||r.id===item.id||r.parent===item.id){
    let previousType
    for(const child of list.filter(x=>x.parent===item.id)){
     if(child.setType && child.setType!==previousType && !search.value){
      const heading=document.createElement('h3')
      heading.textContent=child.setType+'s'
      folder.append(heading)
      previousType=child.setType
     }
     entry(child)
    }
   }
  }
  list.filter(item=>!item.parent).forEach(entry)
  $('#tree').append(folder)
 }
 for(const t of available){
  button($('#tabs'),t,()=>visit(r.id,t),tab===t)
  $('#tabs').lastElementChild.prepend(icon(t))
 }
 $('#home').hidden=tab!=='Home'
 $('#reader').hidden=!r.html||tab!=='Overview'
 $('#overview').hidden=!!r.html||tab!=='Overview'
 $('#page').hidden=tab==='Overview'||tab==='Home'
 $('#page').replaceChildren()
 if(tab==='Home'){
  document.title='BurrowLabs · Yuu’s Burrow'
  $('#status').textContent='Home'
  $('#file').textContent='Overview · '+r.name
  return
 }
 if(r.html){
  if(tab==='Guide')return documentGuide(r)
  showDocument(r)
  if(section){
   const target=[...$('#reader').querySelectorAll('h2[id]')].find(h=>encodeURIComponent(h.id)===section)
   if(target){
    target.tabIndex=-1
    target.focus({preventScroll:true})
    target.scrollIntoView()
    return true
   }
  }
  return
 }
 for(const [tag,text] of [['h2',r.name+' / '+tab],['p',tab==='Guide'?r.guide:r.log]]){
  const node=document.createElement(tag);node.textContent=text;$('#page').append(node)
 }
 $('#overview .shelf').replaceWith(book(r))
 for(const k of ['kind','desc','label','file'])$('#'+k).textContent=r[k]
 $('#title').textContent=r.name.split(' · ')[0]
 $('#guide').onclick=()=>visit(r.id,'Guide')
 const links=$('#related')
 links.replaceChildren()
 for(const [title,url] of related[r.id]||[]){
  const link=document.createElement('a')
  link.textContent=title;link.href=url;link.target='_blank';link.rel='noopener noreferrer'
  links.append(link)
 }
 $('#status').textContent=r.kind
 const tool=r.id==='clean'
 const sample=document.createElement(tool?'textarea':'pre')
 sample.id='sample'
 $('#sample').replaceWith(sample)
 if(tool){
  sample.value=draft;sample.placeholder='Your text goes here…';sample.ariaLabel='Notes'
 }else sample.textContent=r.sample
 const content=()=>tool?draft.replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n'):r.sample
 function refresh(){
  if(tool)draft=sample.value
  const a=$('#download')
  if(r.url){
   a.removeAttribute('download')
   a.href=r.url;a.target='_blank';a.rel='noopener noreferrer'
   a.textContent=r.action+' ↗'
   $('#copy').disabled=false
   return
  }
  a.removeAttribute('target')
  a.removeAttribute('rel')
  blob=URL.createObjectURL(new Blob([content()],{type:'text/plain;charset=utf-8'}))
  a.download=r.file;a.href=blob
  a.textContent=tool?'↓ Save clean text':r.id==='faye'?'↓ Get worksheet':'↓ Get template'
  $('#copy').disabled=!content()
 }
 sample.oninput=refresh;refresh()
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(content());$('#status').textContent='Copied ♡'}
  catch{if(tool)sample.select();$('#status').textContent='Clipboard unavailable · use download'}
 }
}
window.addEventListener('hashchange',()=>{
 search.value='';search.hidden=true;$('#project').open=true
 const jumped=render()
 if(!jumped&&$('main').getBoundingClientRect().top<0)$('main').scrollIntoView()
})
render()
