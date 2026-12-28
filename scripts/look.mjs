import {chromium} from 'playwright'
import {serve} from './serve.mjs'
const s=await serve(0)
const b=await chromium.launch({args:['--no-sandbox']})
try {
const p=await b.newPage({viewport:{width:Number(process.argv[2]||1440),height:Number(process.argv[3]||960)}})
p.on('pageerror',e=>console.log(e.message))
p.on('console',e=>console.log(e.text().slice(0,200)))
await p.goto('http://127.0.0.1:'+s.address().port)
await p.waitForTimeout(2900)
console.log((await p.locator('body').innerText()).slice(-600))
await p.screenshot({path:'look.png',fullPage:true})
}finally{await b.close();s.close()}
