import {runner} from './engine.mjs'
const run=runner()
self.onmessage=async({data})=>{
  try{
    const result=await run(data,(done,total)=>postMessage({done,total}))
    postMessage({result})
  }catch(e){postMessage({error:e.message.split('\n\n')[0].slice(0,240)})}
}
