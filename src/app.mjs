import './guide.mjs'
import {icon,poster,face,grain} from './art.mjs'
import {flow,money,num,esc,policyName,supporters,colors} from './flow.mjs'
import {model,people,parseFile,sample,validate,gift,MAX_BYTES} from './model.mjs'

const $=sel=>document.querySelector(sel)
const main=$('#main'),modal=$('#modal'),header=$('#header'),notice=$('#notice')
const currentKey='cg.round',savedKey='cg.library'
const titles={round:'Round',scenarios:'Scenarios',ledger:'Ledger'}
const serialize=value=>JSON.stringify(value,(_,v)=>typeof v==='bigint'?String(v):v,2)
const btn=(action,label,id='',cls='')=>`<button type="button" class="${cls}" data-act="${action}" data-id="${id}">${label}</button>`
const submit=label=>`<button class="primary" type="submit">${label}</button>`
const field=(label,key,value,min=0,max=1000000)=>`<label>${label}<input name="${key}" type="number" required step="1" min="${min}" max="${max}" value="${value}"></label>`
const textField=(label,key,val)=>`<label>${label}<input name="${key}" type="text" required maxlength="48" value="${esc(val)}" autocomplete="off"></label>`
const heading=(title,actions='')=>`<div class="heading"><h1>${title}</h1><div class="actions">${actions}</div></div>`
const sampleButton=()=>btn('sample','Load sample')
let round=sample(),state,observed,view=location.hash.slice(1),offset=0,shelf=[],busy=false,worker,timeout,toastTimer,problem='',recover=false,attempt,focusReturn
if(!titles[view]||!Object.hasOwn(titles,view))view='round'
try{
 const file=localStorage.getItem(currentKey)
 if(file){
  const stored=parseFile(file)
  model(stored)
  round=stored
 }
 const saved=JSON.parse(localStorage.getItem(savedKey)||'[]')
 if(Array.isArray(saved))shelf=saved.slice(0,8).map(validate)
}catch{recover=true;problem='Saved data could not be restored. The sample is available. Import a backup or reset local data.'}
document.body.insertAdjacentHTML('afterbegin',grain)
function toast(message){
 const el=$('#toast');el.textContent=message;el.classList.add('show')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3900)
}
function persist(){
 if(recover)return
 try{localStorage.setItem(currentKey,JSON.stringify(round));localStorage.setItem(savedKey,JSON.stringify(shelf))}
 catch{problem='Storage unavailable. This tab still works. Export the ledger before leaving.'}
}
function showProblem(){
 notice.innerHTML=problem?`<div class="errorbox">${esc(problem)}<div class="row">${recover?btn('reset','Reset local data'):btn('retry','Retry')}${sampleButton()}${btn('dismiss',icon('close')+' Dismiss','','bare')}</div></div>`:''
}
function start(input,message='',replace=false){
 if(busy&&!replace){toast('Tevm is still processing the last change. Try again in a moment.');return}
 let next
 try{next=validate(input)}catch(e){return error(e.message)}
 if(replace){worker?.terminate();worker=null;clearTimeout(timeout)}
 attempt={input:next,message,replace}
 busy=true
 if(!recover)problem=''
 if(!worker)worker=new Worker('./worker.js',{type:'module'})
 const job=worker
 const fail=msg=>{
  if(worker!==job)return
  job.terminate();worker=null;busy=false;clearTimeout(timeout)
  problem=msg+' No new transaction was saved.'
  if(modal.open)error(problem)
  render()
 }
 timeout=setTimeout(()=>fail('Replay exceeded 90 seconds.'),90000)
 job.onerror=e=>fail(e.message||'The local engine could not start.')
 job.onmessage=({data})=>{
  if(worker!==job)return
  if(data.error)return fail(data.error)
  if(!data.result){
   const el=$('#engine')
   if(el)el.textContent='Tevm · '+data.done+' / '+data.total
   return
  }
  clearTimeout(timeout)
  busy=false
  if(!replace&&observed===undefined&&message===''&&round.policy!==next.policy&&!data.result.settled)next.policy=round.policy
  round=next;observed=data.result
  if(message){
   recover=false;problem=''
   if(replace){offset=0;view='round';history.replaceState(null,'','#round')}
   modal.close()
   toast(message)
  }
  persist();render()
  if(replace)scrollTo(0,0)
 }
 job.postMessage(next)
 showProblem();updateStatus()
}
function updateStatus(){
 const el=$('#engine')
 if(el)el.textContent=busy?'Running Tevm…':observed?'Tevm · '+observed.receipts.length+' receipts':'Tevm unavailable'
 for(const el of modal.querySelectorAll('[type=submit], [data-act="confirm"]'))el.disabled=busy
}
function append(actions,message){
 start({...round,actions:[...round.actions,...actions]},message)
}
function render(){
 state=model(round)
 header.innerHTML=`<div class="shell top"><a href="#round" class="brand"><img alt="" width="42" height="42" src="./icon.svg">Common Ground</a>
 <nav aria-label="Main">${Object.entries(titles).map(([id,label])=>`<a ${id===view?'aria-current="page"':''} href="#${id}">${icon(id,17)}${label}</a>`).join('')}</nav>
 <div class="tools"><span>${icon('local',17)}Local simulation</span><button aria-label="Help" data-act="help" class="bare">${icon('help',21)}</button></div></div>`
 main.innerHTML=`<div class="shell">${view==='round'?roundView():view==='scenarios'?scenarios():ledger()}
  <footer><span>${icon('local',16)} Synthetic credits only · Stored in this browser</span><button class="bare" data-act="ledger" id="engine"></button></footer></div>`
 showProblem();updateStatus()
}
function roundView(){
 const open=state.open
 const stats=[['pot','Matching pool',money(round.pot)],['gift','Contributions',money(state.donations)],['people','Contributors',state.totals.filter(x=>x>0n).length],['project','Projects',state.projects.filter(p=>!p.canceled).length]]
 return `<div class="heading"><div class="row title"><h1>${esc(round.name)}</h1><span class="badge ${open?'':'closed'}">${open?'Open':state.settled?'Settled':'Closed'}</span></div>
 <div class="actions">${btn('manage',icon('settings')+'Manage round')}
 ${open?state.projects.some(p=>!p.canceled)?btn('give',icon('plus',19)+'Contribute','','primary'):btn('add',icon('plus')+'Add project','','primary'):state.settled?btn('ledger',icon('ledger')+'View ledger','','primary'):btn('settle','Settle round','','primary')}</div></div>
 <div class="stats panel">${stats.map(([i,k,v])=>`<div class="stat"><span class="symbol ${i}">${icon(i,23)}</span><div><span>${k}</span><strong>${v}</strong></div></div>`).join('')}</div>
 ${flow(round,state,offset,observed)}`
}
const presets=[['arts','Neighborhood Arts Fund','Seven residents back four arts projects. Change the matching method to see the lead switch.',0],
 ['ties','Equal Voices','Three tied scores split $1,001. See which projects receive the last two dollars.',3],
 ['caps','Small Grants','Explore a cancellation, refunds and limits on what a project can receive.',1],
 ['city','Citywide Festival','Replay 300 gifts across 100 projects, six projects at a time.',2]]
function scenarios(){
 return heading('Scenarios',btn('import',icon('upload')+'Import')+btn('empty',icon('plus')+'New round','','primary'))+
 `<p class="sub">Start from a local example or return to a saved round.</p><div class="cards">${presets.map(([id,title,desc,art])=>`<article class="panel card">${poster(art)}<div><h3>${title}</h3><p>${desc}</p>${btn('load','Load scenario '+icon('right',16),id,'bare link')}</div></article>`).join('')}</div>
 <div class="between sectionhead"><h2>Saved rounds</h2>${btn('save','Save current round')}</div>
 <div class="panel list">${shelf.map((r,i)=>`<div class="between"><div><strong>${esc(r.name)}</strong><small>${money(r.pot)} pool · ${policyName(r.policy)} · ${r.projects.length} projects</small></div><div class="row">${btn('delete','Delete',i,'bare danger')}${btn('restore','Load',i)}</div></div>`).join('')||'<p>Save a copy here to compare changes later. Up to eight rounds stay in this browser.</p>'}</div>
 <input hidden id="importFile" type="file" accept=".json,application/json">`
}
function eventText({eventName:n,args:a}){
 const name=esc(round.projects[a.project]?.name||'')
 switch(n){
  case 'Open':return 'Opened a '+money(a.pot)+' pool for '+a.end+' days'
  case 'Advance':return a.day>round.days?'Closed contributions':'Advanced to day '+a.day
  case 'Gift':return people[a.person]+' gave '+money(a.amount)+' to '+name
  case 'Refund':return 'Refunded '+money(a.amount)+' to '+people[a.person]+' from '+name
  case 'Cancel':return 'Canceled '+name
  case 'Payout':return name+' · '+money(a.donations)+' gifts + '+money(a.award)+' match = '+money(a.donations+a.award)
  case 'Settled':return (a.quadratic?'Quadratic':'Proportional')+' settlement · '+money(a.returned)+' returned'
 }
}
function ledger(){
 const receipts=observed?.receipts||[]
 return heading('Public ledger',btn('export',icon('download')+'Export JSON','','primary'))+
 `<p class="sub">${esc(round.name)} · ${policyName(round.policy)} matching · Local Tevm execution</p>
 ${observed?.settled?`<section class="panel summary"><h2>Payouts reconciled</h2><p>Every award agrees with the independent calculation, contract storage and settlement receipt.</p>${observed.paid.map((n,i)=>`<div class="between line"><span>${esc(round.projects[i].name)}</span><strong>${observed.canceled[i]?'Canceled':money(n)}</strong></div>`).join('')}<div class="between line"><span>Returned to collective</span><strong>${money(observed.returned)}</strong></div></section>`:
 `<div class="panel summary"><h2>${observed?'Contributions recorded':'Awaiting Tevm results'}</h2><p>Match amounts are projections until settlement. The export includes the round inputs, reference calculation and available Tevm results.</p></div>`}
 <div class="sectionhead between"><h2>Transaction receipts</h2><span>${receipts.length} mined</span></div>
 <div class="panel list receipts">${[...receipts].reverse().map(r=>`<details><summary><span class="statusicon">${icon('check',17)}</span><span><strong>${eventText(r.events.at(-1))}</strong><small>Block ${r.block} · ${r.functionName} · ${num(r.gas)} gas</small></span>${icon('more')}</summary>
 <div class="receipt"><h4>Confirmed events</h4>${r.events.map(e=>`<div class="line">${eventText(e)}</div>`).join('')}<h4>Transaction</h4><code>${r.hash}</code><h4>Sender</h4><code>${r.from}</code><h4>Block hash</h4><code>${r.blockHash}</code></div></details>`).join('')||'<p>Waiting for the local engine. Check the round status below.</p>'}</div>`
}
function open(title,html){
 if(!modal.open)focusReturn=document.activeElement
 modal.innerHTML=`<div class="between modalbar"><h2 id="modal-title">${title}</h2><button class="bare" data-act="close" aria-label="Close dialog">${icon('close',23)}</button></div><div class="modalbody">${html}<div class="formerror" role="alert"></div></div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;updateStatus()
 modal.querySelector('input:not([type=radio]),select,.modalbar button')?.focus({preventScroll:true})
}
function error(msg){
 if(modal.open){$('.formerror').textContent=msg;$('.formerror').scrollIntoView({block:'nearest'})}
 else{problem=msg;showProblem()}
}
let confirmed
function confirmAction(title,description,label,action){
 confirmed=action
 open(title,`<p>${description}</p><div class="end">${btn('close','Back')}${btn('confirm',label,'','primary')}</div>`)
}
function choose(r){
 const load=()=>start(r,'Round loaded',true)
 if(!observed||JSON.stringify(round)===JSON.stringify(sample())||recover||JSON.stringify(round)===JSON.stringify(r))load()
 else confirmAction('Load this round?','This replaces the current round. Save a copy in Scenarios to keep the current version.','Load round',load)
}
const options=(list,current)=>list.map(([id,label])=>`<option value="${id}" ${id===current?'selected':''}>${esc(label)}</option>`).join('')
function contribute(who=0,id){
 const projects=state.projects.map((p,i)=>[i,p.name]).filter(([i])=>!state.projects[i].canceled)
 if(!projects.length)return addProject()
 if(!projects.some(p=>p[0]===id))id=projects[0][0]
 open('Contribute',`<form id="give"><p>Choose a local profile and give whole synthetic dollars.</p>
 <label>Contributor<select name="who">${options(people.map((n,i)=>[i,n]),who)}</select></label>
 <div id="profile"></div><label>Project<select name="id" aria-label="Project">${options(projects,id)}</select></label>
 ${field('Contribution ($)','amount',50,1,100000)}<div class="presets">${[10,25,50,100].map(n=>btn('amount',money(n),n)).join('')}</div>
 <div class="end">${btn('close','Cancel')}${submit('Confirm contribution')}</div></form>`)
 updateProfile()
}
function updateProfile(){
 const i=Number($('#give select').value)
 $('#profile').innerHTML=face(i)+'<span>'+money(state.totals[i])+' given · '+money(100000n-state.totals[i])+' available</span>'
}
function donor(who){
 open(people[who],`<div class="row profile">${face(who)}<div><h3>${money(state.totals[who])} contributed</h3><small>${money(100000n-state.totals[who])} available</small></div></div>
 ${state.projects.map((p,i)=>p.gifts[who]?`<div class="line between"><div>${esc(p.name)}<small>${money(p.gifts[who])} given</small></div>${state.open?btn('withdraw','Withdraw',who+'-'+i):''}</div>`:'').join('')}
 <div class="end">${state.open?btn('give','Contribute as '+people[who].split(' ')[0],who,'primary'):btn('close','Done')}</div>`)
}
function detail(id){
 const row=state.rows[id],p=state.projects[id]
 const other=model({...round,policy:round.policy==='quadratic'?'linear':'quadratic'}).rows[id]
 const result=observed?.settled?observed.paid[id]:row.donated+row.match
 open(esc(p.name),`<div class="row profile">${poster(p.art)}<div><h3>${p.canceled?'Canceled':money(result)+(observed?.settled?' paid':' projected')}</h3><small>${money(row.donated)} given + ${money(row.match)} match</small></div></div>
 ${p.canceled?'<p>All contributions were refunded. This project cannot receive a match.</p>':`
 <div class="line between">Matching cap<strong>${money(p.cap)}</strong></div>
 <div class="line between">With ${round.policy==='quadratic'?'proportional':'quadratic'} matching<strong>${money(other.match)}</strong></div>
 <h4>${supporters(p)} contributors</h4>
 ${p.gifts.map((amt,w)=>amt?`<button class="bare line between" data-act="donor" data-id="${w}"><span class="row">${face(w)}${people[w]}</span>${money(amt)}</button>`:'').join('')}
 <div class="end">${btn('math','Explore the math',id)}${state.open?btn('projectGive','Contribute',id,'primary'):''}</div>`}`)
}
function math(id){
 if(!state.projects.length)return open('Explore the math','<p>Add a project to start calculating matches.</p>'+btn('add','Add project'))
 const row=state.rows[id],p=state.projects[id],q=round.policy==='quadratic'
 const roots=row.roots.filter(x=>x>0n)
 const active=state.rows.filter(r=>r.score&&r.cap>0n)
 const uncapped=active.filter(r=>r.remainder!==undefined)
 const pool=BigInt(round.pot)-active.filter(r=>r.remainder===undefined).reduce((s,r)=>s+r.match,0n)
 const weight=uncapped.reduce((s,r)=>s+r.score,0n)
 open('Explore the math',`<label>Project<select id="mathProject">${options(state.projects.map((p,i)=>[i,p.name]),id)}</select></label>
 <h3>1. ${policyName(round.policy)} score</h3>
 ${p.canceled?'<p>This project was canceled, so its score is zero.</p>':q?`
 <p>Combine gifts from each resident. Take each square root, rounding down. Multiply each distinct pair of roots together and double the sum. A lone supporter earns no match.</p>
 <div class="formula">${p.gifts.filter(x=>x>0n).map(x=>money(x)).join(' + ')||'No gifts'}<br>Roots: ${roots.join(', ')||'none'}<br>(${roots.join(' + ')||0})² − (${roots.map(x=>x+'²').join(' + ')||0}) = <b>${num(row.score)}</b></div>`:`<p>Each dollar adds one point. This project has ${num(row.score)} points from ${money(row.donated)} in gifts.</p>`}
 <h3>2. Divide the ${money(round.pot)} pool</h3>
 <p>Split by score. When a share reaches its cap, set that amount aside and divide the rest among eligible projects again.</p>
 <div class="formula">${!row.score?'No eligible score':row.remainder===undefined?'Capped at '+money(p.cap):money(pool)+' × '+num(row.score)+' / '+num(weight)+' = '+money(row.match-(row.extra?1n:0n))+' + '+row.remainder+'/'+weight}</div>
 <p>Whole dollars left over go to the largest fractions first. Ties follow project order. ${row.extra?'This project received one extra dollar. ':''}${money(state.left)} goes back to the collective.</p>
 <div class="line between"><strong>${esc(p.name)}</strong><strong>${money(row.match)} match</strong></div>
 <div class="end">${btn('project','Project details',id)}${btn('close','Done','','primary')}</div>`)
}
function manage(){
 open('Manage round',`<div class="between"><span class="badge">Curator</span><span>${state.open?'Day '+state.day+' of '+round.days:state.settled?'Settled':'Closed'}</span></div>
 <p>Manage local credits and the simulated contribution window. Settings changes replay the history in a fresh Tevm client.</p>
 ${state.open?`<form id="settings">${textField('Round name','name',round.name)}
 <div class="fields">${field('Matching pool ($)','pot',round.pot)}${field('Days open','days',round.days,state.day,365)}</div>
 <div class="end">${submit('Save settings')}</div></form>
 <div class="between sectionhead"><h3>Projects</h3>${round.projects.length<100?btn('add',icon('plus',15)+' Add project','','bare link'):''}</div>
 <div class="scroller">${state.projects.map((p,i)=>`<div class="between line"><span>${esc(p.name)}<small>${p.canceled?'Canceled':money(p.cap)+' cap'}</small></span>${p.canceled?'':btn('edit','Edit',i)}</div>`).join('')}</div>
 <div class="between sectionhead"><h3>Contribution window</h3></div>
 <p>Days 1 through ${round.days} are open. Closing the round stops all contributions, withdrawals and edits.</p>
 <div class="row">${state.day<round.days?btn('advance','Advance day'):''}${btn('end','Close round')}</div>`:state.settled?btn('ledger','View receipts'):btn('settle','Settle round','','primary')}
 <div class="end resetrow">${btn('sample',icon('reset',16)+'Reset to sample','','bare danger')}${btn('save','Save a copy')}</div>`)
}
function addProject(id){
 const p=state.projects[id]
 open(p?'Edit project':'Add project',`<form id="edit" data-id="${id??''}">
 ${textField('Project name','name',p?.name||'')}${field('Matching cap ($)','cap',p?.cap??round.pot)}
 <fieldset><legend>Project artwork</legend><div class="artselect">${colors.map((_,i)=>`<label><input type="radio" name="art" aria-label="${['Pottery','Stage','Hall','Print'][i]}" value="${i}" ${(p?.art??round.projects.length%4)===i?'checked':''}>${poster(i)}</label>`).join('')}</div></fieldset>
 <div class="end">${p?btn('cancelProject','Cancel project',id,'bare danger'):btn('close','Back')}${submit(p?'Save project':'Add project')}</div></form>`)
}
function save(){
 if(shelf.length>=8)return error('Delete a saved copy in Scenarios to make space.')
 open('Save a copy',`<form id="save">${textField('Saved round name','name',round.name)}<p>Save this round and all its actions in the scenario library on this device.</p><div class="end">${submit('Save copy')}</div></form>`)
}
function exportFile(){
 const file={format:'common-ground/2',units:'synthetic whole dollars',profiles:people,round,reference:{rows:state.rows,unallocated:state.left},tevm:observed||null}
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([serialize(file)],{type:'application/json'}))
 link.download='common-ground-ledger.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function help(){
 open('Common Ground',`<p>Run a local arts grant round with fictional residents and whole synthetic dollars. No wallet or real funds are involved.</p>
 <h3>As a contributor</h3><p>Choose Contribute to invite a profile or add a gift. Each profile has $100,000. Select a portrait to review or withdraw gifts while the round is open.</p>
 <h3>As a curator</h3><p>Switch the matching method, edit caps in Manage round, then close and settle. Each role uses its own local sender. These are simulated roles, without authentication.</p>
 <h3>As a visitor</h3><p>Tab to a resident or project and press Enter for details. The ledger lists local receipts. Save a copy in Scenarios or export your ledger before switching devices. Use fictional names only.</p>
 <div class="end">${btn('reset','Clear local data','','bare danger')}${btn('guide','How to read the flow')}</div>`)
}
function guide(){
 open('Reading the flow',`<p>Each ribbon connects a resident to a project. The color follows the project. Wider ribbons suggest larger gifts, using compressed widths so small gifts stay visible.</p>
 <p>Select any resident or project to inspect exact amounts. Match shows the projected share of the pool. After settlement, Paid includes both direct gifts and matching credits.</p>
 <p>Proportional matching follows dollars. Quadratic matching rewards a wider circle of supporters. Try switching between the two.</p>
 <div class="end">${btn('math','Explore the math','','primary')}</div>`)
}
function act(action,value){
 const i=Number(value)
 switch(action){
 case 'help':return help()
 case 'guide':return guide()
 case 'close':return modal.close()
 case 'manage':return manage()
 case 'add':return addProject()
 case 'edit':return addProject(i)
 case 'give':return contribute(i||0)
 case 'projectGive':return contribute(0,i)
 case 'amount':$('#give [name=amount]').value=i;return
 case 'donor':return donor(i)
 case 'project':return detail(i)
 case 'math':return math(i||0)
 case 'page':offset+=i;render();return document.querySelector('[data-act=page]:not(:disabled)')?.focus({preventScroll:true})
 case 'policy':
  if(state.settled||round.policy===value)return
  round={...round,policy:value}
  if(attempt&&busy&&!attempt.input.actions.some(a=>a.type==='settle'))attempt.input.policy=value
  if(observed)persist()
  render();return document.querySelector('[data-act=policy][aria-pressed=true]').focus({preventScroll:true})
 case 'withdraw':{
  const [who,id]=value.split('-').map(Number)
  const amt=state.projects[id].gifts[who]
  return open('Withdraw contribution',`<form id="withdraw" data-id="${id}" data-who="${who}"><p>${people[who]} has given ${money(amt)} to ${esc(state.projects[id].name)}.</p>
   ${field('Amount to withdraw ($)','amount',amt,1,amt)}<div class="end">${btn('close','Back')}${submit('Confirm withdrawal')}</div></form>`)
 }
 case 'advance':return open('Advance day',`<form id="advance">${field('Move to day','day',state.day+1,state.day+1,round.days)}<div class="end">${submit('Advance day')}</div></form>`)
 case 'end':return confirmAction('Close round?','This ends the contribution window on day '+(round.days+1)+'. You can still change the matching method before settlement.','Close contributions',()=>append([{type:'advance',day:round.days+1}],'Contributions closed'))
 case 'settle':return confirmAction('Settle round?',policyName(round.policy)+' matching will pay '+money(state.donations+BigInt(round.pot)-state.left)+' to projects and return '+money(state.left)+' to the collective. This is final for this simulation.','Confirm settlement',()=>append([{type:'settle'}],'Payouts verified against Tevm'))
 case 'cancelProject':return confirmAction('Cancel project?','Cancel '+esc(round.projects[i].name)+' and refund '+money(state.rows[i].donated)+' to its contributors. The project will no longer be eligible.','Cancel and refund',()=>append([{type:'cancel',id:i}],'Project canceled and gifts refunded'))
 case 'confirm':return confirmed?.()
 case 'ledger':modal.close();location.hash='ledger';return
 case 'sample':return choose(sample())
 case 'empty':return choose(sample('empty'))
 case 'load':return choose(sample(value))
 case 'save':return save()
 case 'restore':return choose(shelf[i])
 case 'delete':return confirmAction('Delete saved copy?','Remove '+esc(shelf[i].name)+' from this browser.','Delete copy',()=>{shelf.splice(i,1);persist();render();modal.close()})
 case 'reset':return confirmAction('Reset local data?','Clear the current round and all saved copies in this browser and reload the example.','Clear and reset',()=>{
    shelf=[];recover=false
    try{localStorage.removeItem(currentKey);localStorage.removeItem(savedKey)}catch{}
    modal.close();start(sample(),'Reset complete',true)
 })
 case 'retry':return attempt?start(attempt.input,attempt.message,true):start(round)
 case 'dismiss':problem='';showProblem();return
 case 'export':return exportFile()
 case 'import':return $('#importFile').click()
 }
}
document.addEventListener('click',event=>{
 const command=event.target.closest('[data-act]')
 if(command)return act(command.dataset.act,command.dataset.id)
 if(event.target===modal){
  const r=modal.getBoundingClientRect()
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close()
 }
})
document.addEventListener('change',async e=>{
 const el=e.target
 if(el.matches('#give select[name=who]'))updateProfile()
 if(el.id==='mathProject'){math(Number(el.value));$('#mathProject').focus()}
 if(el.id==='importFile'&&el.files[0]){
  try{
   if(el.files[0].size>MAX_BYTES)throw Error('Choose a file under 512 KiB.')
   choose(parseFile(await el.files[0].text()))
  }catch(e){error('Import failed. '+(e instanceof SyntaxError?'Select a valid JSON round.':e.message))}
  el.value=''
 }
})
modal.addEventListener('submit',e=>{
 e.preventDefault()
 const form=e.target,data=new FormData(form),n=k=>Number(data.get(k))
 if(busy)return
 const id=form.dataset.id
 try{
 switch(form.getAttribute("id")){
  case 'settings':return start({...round,name:data.get('name'),pot:n('pot'),days:n('days')},'Round settings saved')
  case 'edit':{
   const projects=[...round.projects]
   projects[id===''?projects.length:Number(id)]={name:data.get('name'),cap:n('cap'),art:n('art')}
   return start({...round,projects},'Project saved')
  }
  case 'advance':return append([{type:'advance',day:n('day')}],'Day advanced')
  case 'give':return append([gift(n('who'),[n('id'),n('amount')])],money(n('amount'))+' contributed by '+people[n('who')])
  case 'withdraw':return append([{type:'withdraw',who:Number(form.dataset.who),id:Number(id),amount:n('amount')}],'Contribution withdrawn')
  case 'save':shelf.unshift(validate({...round,name:data.get('name')}));persist();modal.close();render();toast('Saved in Scenarios');return
 }
 }catch(err){error(err.message)}
})
modal.addEventListener('close',()=>{
 if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true})
 else if(focusReturn?.dataset.act)document.querySelector('[data-act="'+focusReturn.dataset.act+'"]')?.focus({preventScroll:true})
})
function highlight(el){
 const chart=$('.chart')
 if(!chart)return
 const target=el?.closest?.('.person,.project,.ribbons g')
 const d=target?.dataset.d,p=target?.dataset.p
 for(const item of chart.querySelectorAll('.ribbons [data-p]')){
  const other=(d!==undefined&&item.dataset.d!==undefined&&item.dataset.d!==d)||(p!==undefined&&item.dataset.p!==p)
  item.classList.toggle('dim',other)
 }
}
for(const event of ['pointerover','focusin'])main.addEventListener(event,e=>highlight(e.target))
for(const event of ['pointerleave','focusout'])main.addEventListener(event,()=>highlight(null))
window.addEventListener('hashchange',()=>{
 view=Object.hasOwn(titles,location.hash.slice(1))?location.hash.slice(1):'round'
 modal.close();render();scrollTo(0,0)
})
render();start(round)
