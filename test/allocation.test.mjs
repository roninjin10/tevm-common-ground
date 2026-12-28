import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {allocate,floorRoot} from '../src/allocation.mjs'
import {sample,parseFile,model,validate,MAX_BYTES} from '../src/model.mjs'
const p=(gifts,cap=10000,canceled=false)=>({gifts,cap,canceled})
const matches=r=>r.rows.map(r=>r.match)
test('integer roots, including the allowance boundary',()=>{
 for(let i=0n;i<317n;i++){
  assert.equal(floorRoot(i*i),i)
  if(i)assert.equal(floorRoot(i*i-1n),i-1n)
 }
 assert.equal(floorRoot(100000n),316n)
 assert.throws(()=>floorRoot(-1n))
})
test('independent examples of votes, fractional awards, ties and saturated projects',()=>{
 assert.deepEqual(matches(allocate([p([4,9]),p([1,4]),p([100])],37,'quadratic')),[28n,9n,0n])
 assert.deepEqual(matches(allocate([p([1]),p([1]),p([1])],2,'linear')),[1n,1n,0n])
 const split=allocate([p([90],1),p([20],30),p([1]),p([2]),p([1000],60,true)],100,'linear')
 assert.deepEqual(matches(split),[1n,30n,23n,46n,0n])
 assert.equal(split.left,0n)
 assert.equal(allocate([],23,'quadratic').left,23n)
 assert.equal(allocate([p([],0),p([7],1),p([3],2)],45,'linear').left,42n)
})
test('conservation in 600 deterministic rounds, including cancellations',()=>{
 let seed=77
 function rnd(n){seed=(seed*48271)%2147483647;return seed%n}
 for(let i=0;i<600;i++){
  const pot=rnd(1000000)
  const projects=Array.from({length:rnd(20)},()=>p([rnd(3000),rnd(120),rnd(900)],rnd(120000),rnd(5)===0))
  const {left,rows}=allocate(projects,pot,i%2?'linear':'quadratic')
  assert.equal(rows.reduce((s,r)=>s+r.match,left),BigInt(pot))
  for(const r of rows){
   assert.ok(r.match>=0n&&r.match<=r.cap)
   if(!r.score||r.canceled)assert.equal(r.match,0n)
   if(left>0n&&r.score)assert.equal(r.match,r.cap)
  }
 }
})
test('legacy round upgrade keeps gifts and policy, rejects uncontrolled imports',()=>{
 const r=parseFile(readFileSync('fixtures/version-1.json','utf8'))
 assert.equal(r.version,2);assert.equal(r.days,30)
 assert.deepEqual(matches(model(r)),[261n,464n])
 assert.deepEqual(parseFile(JSON.stringify({format:'common-ground/2',round:r,tevm:'ignored'})),r)
 assert.throws(()=>parseFile(' '.repeat(MAX_BYTES+1)),/512/)
 for(const change of [{policy:'bad'},{version:10},{pot:0.5},{pot:-1},{days:0},{projects:Array(101).fill(r.projects[0])},{actions:Array(161).fill({})},{name:'<html>'},{actions:[{type:'settle'}]},{actions:[{type:'give',who:15,pairs:[[0,2]]}]}])assert.throws(()=>validate({...r,...change}))
 assert.deepEqual(validate(sample('city')),sample('city'))
})
