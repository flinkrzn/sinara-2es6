import test from 'node:test'
import assert from 'node:assert/strict'
import {railway} from './railway.mjs'
import R from './route.js'
test('sidings rejoin main road beyond departure signals',()=>{
 const r=railway(R)
 assert.equal(r.yards.filter(y=>y.park).length,6)
 for(const e of r.events.filter(e=>e.pass)){
  assert.equal(r.offset(e.d),-5.5)
  assert.equal(r.offset(e.d+301),0)
  assert.equal(r.color(e.d),'red')
  for(let i=0;i<60;i++)r.update(e.d-60,0,1)
  assert.equal(r.color(e.d),'green')
  assert.equal(r.status(e.d+390).limit,40)
 }
})
test('signal turns yellow only after freight tail leaves block',()=>{
 const r=railway(R)
 assert.equal(r.color(18400),'yellow')
 assert.equal(r.color(20400),'red')
 for(let i=0;i<135;i++)r.update(20350,0,1)
 assert.equal(r.color(20400),'yellow')
 for(let i=0;i<100;i++)r.update(20350,0,1)
 assert.equal(r.color(20400),'green')
})
test('temporary limits cover the whole train',()=>{
 const r=railway(R)
 for(const [a,b,l] of r.works){
  assert.equal(r.status(a).limit,l)
  assert.equal(r.status(b+243).limit,l)
  assert.equal(r.status(b+245).limit,80)
 }
})
test('barriers respond to either track and stay down until the tail clears',()=>{
 const r=railway(R)
 assert.equal(r.crossing(3050,2600,10000,1,4).angle,0)
 assert.equal(r.crossing(3050,3300,10000,0,4).angle,0)
 assert.equal(r.crossing(3050,3500,10000,0,4).angle,1)
 assert.equal(r.crossing(3050,100,3600,1,4).angle,0)
})
