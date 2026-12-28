import {allocate} from './allocation.mjs'
export const people = ['Maya Chen','Leo Brooks','Sofia Reyes','James Park','Nora Patel','Eli Morgan','Ava Ellis','Owen Scott','Zoe Ford','Kit Walker','Luca Hill','Ada Rose']
export const gift=(who,...pairs)=>({type:'give',who,pairs})
const project=(name,art,cap=10000)=>({name,art,cap})
export function sample(id='arts'){
  const base={version:2,name:'Neighborhood Arts Fund',pot:10000,days:30,policy:'quadratic',
    projects:[project('Open Clay Studio',0),project('Garden Stage',1),project('Grand Avenue Hall',2),project('Print & Press',3)],
    actions:[gift(0,[0,60],[1,40]),gift(1,[0,50],[2,1200]),gift(2,[1,75],[3,25]),gift(3,[0,100],[3,50]),gift(4,[0,40],[1,60]),gift(5,[2,50],[3,100]),gift(6,[0,50],[1,100])]}
  if(id==='empty') return {...base,name:'New Arts Fund',projects:[],actions:[]}
  if(id==='ties') return {...base,name:'Equal Voices',pot:1001,projects:base.projects.slice(0,3),actions:[0,1].map(i=>gift(i,[0,10],[1,10],[2,10]))}
  if(id==='caps') return {...base,name:'Small Grants',pot:4200,projects:base.projects.map((p,i)=>({...p,cap:[600,1200,2000,900][i]})),actions:[...base.actions,{type:'cancel',id:2}]}
  if(id==='city')return {...base,name:'Citywide Festival',pot:100000,
    projects:Array.from({length:100},(_,i)=>project('Studio '+String(i+1).padStart(3,'0'),i%4)),
    actions:people.map((_,who)=>gift(who,...Array.from({length:100},(_,i)=>[i,10+((i+1)*(who+7))%90]).filter(([i])=>[0,2,5].includes((who+i)%12))))}
  return base
}
export function model(round) {
  const projects=round.projects.map(p=>({...p,gifts:people.map(()=>0n),canceled:false}))
  let day=1,settled=false
  for(const a of round.actions){
    if(a.type==='give') for(const [id,n] of a.pairs)projects[id].gifts[a.who]+=BigInt(n)
    if(a.type==='withdraw')projects[a.id].gifts[a.who]-=BigInt(a.amount)
    if(a.type==='advance')day=a.day
    if(a.type==='cancel'){projects[a.id].canceled=true;projects[a.id].gifts.fill(0n)}
    if(a.type==='settle')settled=true
  }
  const totals=people.map((_,i)=>projects.reduce((s,p)=>s+p.gifts[i],0n))
  const result=allocate(projects,round.pot,round.policy)
  return {projects,day,settled,open:day<=round.days&&!settled,totals,donations:totals.reduce((a,b)=>a+b,0n),...result}
}
export const MAX_BYTES=524288
function check(condition,msg='Invalid round file'){if(!condition)throw Error(msg)}
function int(x,max,min=0){check(Number.isSafeInteger(x)&&x>=min&&x<=max,'Value outside the supported range');return x}
function name(x){check(typeof x==='string'&&x.trim().length>0&&x.length<=48&&!/[<>\x00-\x1F]/.test(x),'Use a name of 1–48 characters without angle brackets.');return x.trim()}
export function validate(input){
  if(input?.version===1)input={...input,days:30,policy:input.rule,version:2,projects:input.projects.map((n,i)=>project(n,i%4,input.pot))}
  check(input?.version===2,'This file uses an unsupported version.')
  check(['linear','quadratic'].includes(input.policy))
  check(Array.isArray(input.projects)&&input.projects.length<=100,'A round holds up to 100 projects.')
  check(Array.isArray(input.actions)&&input.actions.length<=160,'A round holds up to 160 actions.')
  const round={version:2,name:name(input.name),pot:int(input.pot,1000000),days:int(input.days,365,1),policy:input.policy,
    projects:input.projects.map(p=>({name:name(p.name),art:int(p.art,3),cap:int(p.cap,1000000)})),actions:[]}
  check(new Set(round.projects.map(p=>p.name.toLowerCase())).size===round.projects.length,'Project names must be distinct.')
  let count=0,day=1,settled=false
  const idx=x=>int(x,round.projects.length-1)
  const who=x=>int(x,people.length-1)
  for (const a of input.actions) {
    const type=a.type
    check(!settled,'A settled round is final.')
    if(type==='settle'){
      check(day>round.days,'Close the round before settling.')
      settled=true;round.actions.push({type})
    }else if(type==='advance'){
      day=int(a.day,round.days+1,day+1);round.actions.push({type,day})
    }else{
      check(day<=round.days,'The contribution window has closed.')
      if(type==='give'){
        check(Array.isArray(a.pairs)&&a.pairs.length>0&&a.pairs.length<=100)
        count+=a.pairs.length;check(count<=1200,'Too many contributions.')
        round.actions.push({type,who:who(a.who),pairs:a.pairs.map(pair=>[idx(pair[0]),int(pair[1],100000,1)])})
      }else if(type==='withdraw')round.actions.push({type,id:idx(a.id),who:who(a.who),amount:int(a.amount,100000,1)})
      else if(type==='cancel')round.actions.push({type,id:idx(a.id)})
      else throw Error('Unknown round action.')
    }
  }
  check(round.actions.length+(settled?0:day<=round.days?2:1)<=160,'Action limit reached. Close and settle this round.')
  return round
}
export function parseFile(text){
  check(new TextEncoder().encode(text).length<=MAX_BYTES,'Choose a file under 512 KiB.')
  const data=JSON.parse(text)
  return validate(data?.format==='common-ground/2'?data.round:data)
}
