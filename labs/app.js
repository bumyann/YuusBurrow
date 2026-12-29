const $=s=>document.querySelector(s)
const root=document.documentElement
const resources=[
 {id:'faye',group:'Prompts',name:'FAYEO3',kind:'Preset preview',
  desc:'Meet Faye, part narrator, part companion and very nosy AO3 reader. My modular roleplay preset is still waiting for its public release here.',
  sample:'[Scene notes]\nPoint of view —\nWhat changed last turn —\nWhat should stay a mystery —',
  label:'Companion worksheet',file:'scene-notes.txt',
  guide:'Copy these scene notes into your writing workspace. Fill in the viewpoint, the last meaningful change and one detail the narrator should hold back. This download contains only the worksheet.',
  log:'The preset has no published build here yet. The scene notes are available separately.'},
 {id:'clean',group:'Tools',name:'Text tidy',kind:'Local utility',
  desc:'Clean up spaces and extra blank lines in pasted dialogue or notes. Everything stays in this tab.',
  sample:'',file:'clean-notes.txt',label:'Paste your notes',
  guide:'Paste text into Overview. Copy or download to trim trailing spaces and reduce three or more line breaks to two. Paragraph breaks and indentation stay intact.',
  log:'First edition · Local plain-text cleanup, clipboard copy and text download.'},
 {id:'card',group:'Templates',name:'Character card',kind:'Writing template',
  desc:'Give a character a voice, a contradiction and a reason to walk into the opening scene.',
  label:'Card outline',sample:'Name —\nRole —\nWhat they want —\nWhat they hide —\nVoice and habits —\nRelationships —\nOpening scene —\nExample dialogue —',
  file:'character-card.txt',guide:'Start with one thing the character wants. Write a line of dialogue where they try to get it without asking directly. Use that line to refine their voice.',log:'First edition · Plain-text character outline.'},
 {id:'lore',group:'Templates',name:'Lorebook',kind:'Writing template',
  desc:'A small reference sheet for a place, faction, object or rule of your world.',
  label:'Entry outline',sample:'Entry title —\nKeywords and aliases —\nWhat everyone knows —\nWhat only a few know —\nExceptions —\nRelated entries —',
  file:'lorebook-entry.txt',guide:'Use a separate entry for each topic. Add names and common aliases as keywords. Keep public knowledge separate from secrets when moving the entry into your roleplay tool.',log:'First edition · Plain-text lore entry with keyword and reference fields.'}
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
const tabs=['Overview','Guide','Changelog']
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
function visit(id,tab='Overview'){
 browse(false)
 location.hash=id+'/'+tab
}
function render(){
 const [id,part]=location.hash.slice(1).split('/')
 const r=resources.find(x=>x.id===id)||resources[0]
 const tab=tabs.includes(part)?part:'Overview'
 document.title=r.name+' · BurrowLabs'
 for(const sel of ['nav','#tree','#tabs'])$(sel).replaceChildren()
 for(const g of groups){
  const list=resources.filter(x=>x.group===g)
  button($('nav'),g,()=>visit(list[0].id),g===r.group)
  const folder=document.createElement('details')
  folder.open=g===r.group
  const label=document.createElement('summary')
  label.textContent=g.toLowerCase()+'/'
  folder.append(label)
  for(const item of list)button(folder,'▤ '+item.name,()=>visit(item.id),item===r)
  $('#tree').append(folder)
 }
 for(const t of tabs)button($('#tabs'),t,()=>visit(r.id,t),tab===t)
 $('#overview').hidden=tab!=='Overview'
 $('#page').hidden=tab==='Overview'
 $('#page').replaceChildren()
 for(const [tag,text] of [['h2',r.name+' / '+tab],['p',tab==='Guide'?r.guide:r.log]]){
  const node=document.createElement(tag);node.textContent=text;$('#page').append(node)
 }
 $('#box b').textContent=r.name
 $('#box').style.filter='hue-rotate('+resources.indexOf(r)*55+'deg)'
 for(const k of ['kind','desc','label','file'])$('#'+k).textContent=r[k]
 $('#title').textContent=r.name
 $('#guide').onclick=()=>visit(r.id,'Guide')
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
  URL.revokeObjectURL(blob)
  blob=URL.createObjectURL(new Blob([content()],{type:'text/plain;charset=utf-8'}))
  const a=$('#download')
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
window.addEventListener('hashchange',render)
render()
