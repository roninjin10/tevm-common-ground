import {icon,face,poster} from './art.mjs'
import {people} from './model.mjs'
export const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const num=x=>BigInt(x).toLocaleString('en-US')
export const money=x=>'$'+num(x)
export const policyName=x=>x==='quadratic'?'Quadratic':'Proportional'
export const colors=['#ec8746','#41a682','#658dd7','#db7297']
export const ink=['#b15015','#167559','#3964ae','#b54370']
export const supporters=p=>p.gifts.filter(x=>x>0n).length

function diagram(projects,ids,donors,height){
 const data=[]
 const step=height/donors.length
 const endStep=height/ids.length
 donors.forEach((who,idx)=>{
    const items=ids.filter(id=>projects[id].gifts[who]>0n).map(id=>{
      const amt=projects[id].gifts[who]
      return {id,who,amt,size:Math.min(34,6+Math.sqrt(Number(amt))*.97)}
    })
    const sum=items.reduce((s,item)=>s+item.size,0)
    const scale=Math.min(1,step*.78/sum)
    let y=step*(idx+.5)-sum*scale/2
    for(const item of items){
      const w=item.size*scale
      data.push({...item,start:y,a:w})
      y+=w
    }
 })
 const stems=ids.map((id,i)=>{
   const items=data.filter(r=>r.id===id)
   const sum=items.reduce((s,item)=>s+item.size,0)
   const scale=Math.min(1,endStep*.78/sum)
   const h=sum*scale
   const top=(i+.5)*endStep-h/2
   let y=top
   items.forEach(item=>{item.end=y;item.b=item.size*scale;y+=item.b})
   return `<rect data-p="${id}" x="594" y="${top}" width="6" height="${h}" rx="2.8" fill="${colors[projects[id].art]}"/>`
 }).join('')
 const paths=data.map(({id,who,amt,start:y,a,end:z,b})=>{
   const art=projects[id].art
   const text=esc(people[who]+' → '+projects[id].name+' · '+money(amt))
   return `<g data-p="${id}" data-d="${who}"><path fill="url(#ink${art})" d="M4 ${y} C265 ${y} 329 ${z} 596 ${z}V${z+b} C329 ${z+b} 265 ${y+a} 4 ${y+a}Z"><title>${text}</title></path><rect width="6" y="${y}" height="${a}" rx="2" fill="${colors[art]}"/></g>`
 }).join('')
 return `<svg aria-hidden="true" class="ribbons" viewBox="0 0 600 ${height}" preserveAspectRatio="none"><defs>${colors.map((c,i)=>`<linearGradient id="ink${i}"><stop stop-color="${c}" stop-opacity=".45"/><stop offset=".42" stop-color="${c}" stop-opacity=".57"/><stop offset="1" stop-color="${c}" stop-opacity=".78"/></linearGradient>`).join('')}</defs>${paths}${stems}</svg>`
}
export function flow(round,state,offset,observed){
 const ids=state.projects.slice(offset,offset+6).map((p,i)=>i+offset)
 const donors=people.map((_,i)=>i).filter(w=>ids.some(id=>state.projects[id].gifts[w]>0n))
 const height=Math.max(310,donors.length*52,ids.length*89)
 const activeRows=state.rows.filter(r=>!r.canceled)
 const leader=activeRows.reduce((best,r)=>!best||r.match>best.match?r:best,null)
 const actual=state.settled&&observed?.settled
 const note=state.settled?'Settlement is final. '+money(state.left)+' returned to the collective.':
    !leader?.match?(state.donations===0n?'Contribute to a project to see the first ribbon.':'No eligible match yet. Check the matching rule and project caps.'):
    round.policy==='linear'?'Proportional matching rewards the amount given to each project.':
    'Quadratic matching gives more weight to the number of people who contribute.'
 return `<section class="panel flow">
  <div class="flowhead"><div class="row"><h2>Funding flow</h2><button class="bare info" data-act="guide" aria-label="How to read the funding flow">${icon('info',18)}</button></div>
  <div class="switcher"><span>Matching method</span><div class="seg" role="group" aria-label="Matching method">${['quadratic','linear'].map(mode=>`<button data-act="policy" data-id="${mode}" aria-pressed="${round.policy===mode}" ${state.settled?'disabled':''}>${policyName(mode)}</button>`).join('')}</div></div></div>
  ${ids.length?`<div class="flowlabels"><div><span>Contributors</span><span class="larger">Given</span></div><div></div><div><span>Projects</span><span>${actual?'Paid':'Match'}</span></div></div>
  <div class="chart" style="--h:${height}px">
   <div class="donors">${donors.map(who=>{
    const given=ids.reduce((s,i)=>s+state.projects[i].gifts[who],0n)
    return `<button data-d="${who}" data-act="donor" data-id="${who}" class="person" aria-label="${people[who]}, ${money(given)} given">${face(who)}<span class="donorname">${people[who]}</span><b>${money(given)}</b></button>`
   }).join('')||`<div class="blank">No gifts yet</div>`}</div>
   ${diagram(state.projects,ids,donors,height)}
   <div class="projects">${ids.map(id=>{
     const p=state.projects[id],row=state.rows[id],count=supporters(p)
     return `<button class="project${p.canceled?' canceled':''}" data-act="project" data-id="${id}" data-p="${id}" aria-label="${esc(p.name)}, ${p.canceled?'canceled':money(actual?observed.paid[id]:row.match)+(actual?' paid':' match')}">
      ${poster(p.art)}<span class="pname">${esc(p.name)}<small>${p.canceled?'Canceled':count+' contributor'+(count===1?'':'s')}</small></span>
      <span class="award">${p.canceled?'—':money(actual?observed.paid[id]:row.match)}<small style="--color:${colors[p.art]}"><i style="width:${round.pot?Number(row.match*10000n/BigInt(round.pot))/100:0}%"></i></small></span></button>`
   }).join('')}</div>
  </div>`:`<div class="empty">${icon('project',36)}<h3>Your canvas is empty</h3><p>Add the first project or load a complete arts round.</p><div class="row">${state.open?'<button class="primary" data-act="add">Add project</button>':''}<button data-act="sample">Load sample</button></div></div>`}
  ${state.projects.length>6?`<div class="page"><button aria-label="Previous projects" data-act="page" data-id="-6" ${offset===0?'disabled':''}>${icon('left')}</button><span>Projects ${offset+1}–${offset+ids.length} of ${state.projects.length} · Gifts on this page</span><button aria-label="Next projects" data-act="page" data-id="6" ${offset+6>=state.projects.length?'disabled':''}>${icon('right')}</button></div>`:''}
  <div class="insight"><span>${icon('bulb',20)}${note}</span><button class="bare link" data-act="${state.settled?'ledger':'math'}">${state.settled?'View receipts':'Explore the math'} ${icon('right',16)}</button></div>
 </section>`
}
