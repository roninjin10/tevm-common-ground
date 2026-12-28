import {createMemoryClient} from '@tevm/memory-client'
import {decodeEventLog,encodeFunctionData,decodeFunctionResult} from 'viem'
import {abi,runtime} from './contract.mjs'
import {model,validate} from './model.mjs'

export const account = id=>'0x'+(65536+id).toString(16).padStart(40,'0')
export const address=account(65535)
export async function createRound(){
  const client=createMemoryClient({logging:{level:'error'}})
  await client.tevmSetAccount({address,deployedBytecode:runtime})
  const funded=new Set()
  async function send(sender,functionName,args=[]){
    const from=account(sender)
    if(!funded.has(from)){
      await client.tevmSetAccount({address:from,balance:10n**21n})
      funded.add(from)
    }
    const result=await client.tevmContract({to:address,from,abi,functionName,args,addToBlockchain:true,gas:29000000n})
    if(!result.txHash)throw Error('Transaction was not mined.')
    const r=await client.getTransactionReceipt({hash:result.txHash})
    if(r.status!=='success')throw Error('Transaction failed in block '+r.blockNumber)
    const events=r.logs.map(log=>decodeEventLog({abi,topics:log.topics,data:log.data}))
    return {functionName,hash:r.transactionHash,block:r.blockNumber,blockHash:r.blockHash,gas:r.gasUsed,from:r.from,to:r.to,status:r.status,events}
  }
  async function read(functionName,args=[],sender=1){
    const data=encodeFunctionData({abi,functionName,args})
    const result=await client.request({method:'eth_call',params:[{from:account(sender),to:address,data},'latest']})
    return decodeFunctionResult({abi,functionName,data:result})
  }
  return {send,read}
}

export function transactions(r){
  const setup=[1,'open',[BigInt(r.pot),BigInt(r.days),r.projects.map(p=>BigInt(p.cap))]]
  return [setup,...r.actions.map(a=>{
    switch(a.type){
      case 'give':return [100+a.who,'give',[a.pairs.map(p=>BigInt(p[0])),a.pairs.map(p=>BigInt(p[1]))]]
      case 'withdraw':return [100+a.who,'withdraw',[BigInt(a.id),BigInt(a.amount)]]
      case 'cancel':return [1,'cancel',[BigInt(a.id)]]
      case 'advance':return [1,'advance',[BigInt(a.day)]]
      case 'settle':return [1,'settle',[r.policy==='quadratic']]
    }
  })]
}
export function reconcile(round,receipts,snapshot){
  const [day,settled,returned,direct,matches,paid,canceled]=snapshot
  const ref=model(round)
  function agree(ok){if(!ok)throw Error('Tevm and the reference calculation disagree. No changes saved.')}
  agree(day===BigInt(ref.day)&&settled===ref.settled&&direct.length===ref.rows.length)
  const events=receipts.flatMap(r=>r.events)
  const payouts=events.filter(e=>e.eventName==='Payout')
  const end=events.filter(e=>e.eventName==='Settled')
  agree(payouts.length===(settled?ref.rows.filter(row=>!row.canceled).length:0))
  if(settled)agree(end.length===1&&end[0].args.returned===returned&&end[0].args.quadratic===(round.policy==='quadratic'))
  const balances=ref.projects.map(p=>p.gifts.map(()=>0n))
  for(const e of events)if(e.eventName==='Gift'||e.eventName==='Refund'){
    const {project,person,amount}=e.args
    balances[project][person]+=e.eventName==='Gift'?amount:-amount
  }
  for (const row of ref.rows){
    const i=row.id
    agree(balances[i].every((v,j)=>v===ref.projects[i].gifts[j]))
    agree(direct[i]===row.donated&&canceled[i]===row.canceled)
    agree(matches[i]===(settled?row.match:0n)&&paid[i]===(settled?row.donated+row.match:0n))
    if(settled&&!row.canceled){
      const event=payouts.find(e=>e.args.project===BigInt(i))
      agree(event&&event.args.award===matches[i]&&event.args.donations===direct[i])
    }
  }
  if(settled)agree(returned===ref.left&&paid.reduce((a,b)=>a+b,returned)===ref.donations+BigInt(round.pot))
  return {day,settled,returned,direct,matches,paid,canceled,receipts}
}

export function runner(){
  let vm,history=[],receipts=[]
  return async(input,onProgress=()=>{})=>{
    const round=validate(input)
    const txs=transactions(round)
    const keys=txs.map(tx=>JSON.stringify(tx,(_,x)=>typeof x==='bigint'?String(x):x))
    try {
      if(!vm||history.some((key,i)=>keys[i]!==key)){
        vm=await createRound();history=[];receipts=[]
      }
      for(let i=history.length;i<txs.length;i++){
        const receipt=await vm.send(...txs[i])
        receipts.push(receipt);history.push(keys[i])
        onProgress(i+1,txs.length)
      }
      return reconcile(round,[...receipts],await vm.read('snapshot'))
    }catch(error){vm=undefined;throw error}
  }
}
