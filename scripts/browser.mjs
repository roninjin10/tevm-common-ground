import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync,mkdirSync} from 'node:fs'
import {serve} from './serve.mjs'
import {parseFile} from '../src/model.mjs'
const server=await serve(0),url='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({args:['--no-sandbox']})
const issues=[]
async function journey(mobile){
 const width=mobile?390:1440,height=mobile?844:940
 const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
 const label=mobile?'phone':'desktop'
 p.setDefaultTimeout(15000)
 p.on('pageerror',err=>issues.push(err.message))
 p.on('request',r=>{if(!r.url().startsWith(url))issues.push(r.url())})
 const button=(name,root=p)=>root.getByRole('button',{name,exact:true})
 const dialog=p.getByRole('dialog')
 const click=async name=>mobile?button(name).tap():button(name).click()
 const inDialog=name=>button(name,dialog).click()
 const done=async()=>{await dialog.waitFor({state:'hidden'});assert.equal(await p.locator('#notice').innerText(),'')}
 const ready=async count=>p.locator('#engine').filter({hasText:count+' receipts'}).waitFor({timeout:90000})
 const inspect=async()=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(issues,[])}
 const started=performance.now()
 await p.goto(url)
 await p.locator('.ribbons').waitFor()
 const drawn=performance.now()
 await ready(8)
 console.log(label,'cold navigation to flow',Math.round(drawn-started),'ms, to 8 receipts',Math.round(performance.now()-started),'ms')
 await inspect()
 if(process.env.CAPTURE){
  mkdirSync('docs',{recursive:true})
  await p.screenshot({path:'docs/'+label+'.png',fullPage:true})
 }
 await click('Proportional')
 await button('Grand Avenue Hall, $6,250 match').waitFor()
 await click('Quadratic')
 const studio=button('Open Clay Studio, $4,203 match')
 await studio.focus();await p.keyboard.press('Enter')
 await inDialog('Explore the math')
 await dialog.getByText('1. Quadratic score').waitFor()
 assert.match(await dialog.innerText(),/1,086/)
 await p.keyboard.press('Escape')
 await click('Contribute')
 await dialog.getByLabel('Contributor').selectOption('7')
 await dialog.getByLabel('Project',{exact:true}).selectOption('0')
 await inDialog('$25')
 await inDialog('Confirm contribution');await done()
 await ready(9)
 await button('Owen Scott, $25 given').waitFor()
 await inspect()
 await p.reload();await ready(9)
 await click('Owen Scott, $25 given')
 await inDialog('Withdraw')
 await inDialog('Confirm withdrawal');await done();await ready(10)
 assert.equal(await p.locator('.person').count(),7)
 await click('Manage round')
 await dialog.getByLabel('Matching pool ($)').fill('9100')
 await inDialog('Save settings');await done()
 await p.getByText('$9,100',{exact:true}).waitFor()
 await click('Manage round');await inDialog('Close round')
 await inDialog('Close contributions');await done()
 await click('Settle round');await inDialog('Confirm settlement');await done()
 await click('View ledger');await p.getByText('Payouts reconciled').waitFor()
 await inspect()
 await p.locator('summary').first().click()
 assert.match(await p.locator('.receipt').first().innerText(),/Open Clay Studio/)
 const dl=p.waitForEvent('download');await click('Export JSON')
 const raw=readFileSync(await (await dl).path(),'utf8')
 assert.equal(parseFile(raw).pot,9100)
 const {tevm}=JSON.parse(raw)
 assert.equal(tevm.receipts.length,12)
 assert.equal(tevm.paid.reduce((s,x)=>s+BigInt(x),0n),11100n)
 console.log(label,'switch, keyboard math, gift, reload, refund, settings, close, settle and export passed')
 if(!mobile){
  const nav=name=>p.getByRole('link',{name,exact:true}).click()
  await nav('Scenarios')
  await click('Save current round');await inDialog('Save copy')
  await click('New round');await inDialog('Load round');await done()
  await p.getByText('Your canvas is empty').waitFor()
  await p.locator('[data-act="add"]').first().click()
  await dialog.getByLabel('Project name').fill('Daylight Studio')
  await inDialog('Add project');await done()
  await button('Daylight Studio, $0 match').waitFor()
  await nav('Scenarios')
  await p.locator('#importFile').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(raw)})
  await inDialog('Load round');await done()
  await click('View ledger');await p.getByText('Payouts reconciled').waitFor()
  await nav('Scenarios');await click('Delete');await inDialog('Delete copy');await done()
  await p.evaluate(s=>localStorage.setItem('cg.round',s),readFileSync('fixtures/version-1.json','utf8'))
  await p.goto(url+'#round');await p.reload();await ready(3)
  await button('Night Mural, $464 match').waitFor()
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('cg.round')).version),2)
  await p.evaluate(()=>localStorage.setItem('cg.round','invalid'))
  await p.reload();await ready(8)
  await click('Reset local data');await inDialog('Clear and reset');await done();await ready(8)
  console.log('new round, library, exported ledger import, v1 upgrade and damaged storage recovery passed')
 }
 await inspect()
 await p.close()
}
try{
 console.log('Chromium',browser.version())
 await journey(false)
 await journey(true)
 assert.deepEqual(issues,[])
} catch(e){
 for(const context of browser.contexts())for(const p of context.pages())console.log((await p.locator('body').innerText()).slice(-1200))
 console.error('browser errors',issues);throw e
} finally{await browser.close();server.close()}
