import test from 'node:test'
import assert from 'node:assert/strict'
import {Drive} from './traction.mjs'
function run(d,opts={},seconds=5){
 const input={v:4,z:410,raised:true,live:true,fan:true,traction:10,electric:0,shunt:false,load:460,limit:6440,...opts}
 for(let i=0;i<seconds*10;i++)d.update(.1,input)
 return d
}
test('wet rails and sand',()=>{
 const d=run(new Drive(),{z:50,traction:9})
 assert.ok(d.slip)
 const before=d.force
 d.scatter()
 run(d,{z:50,traction:9},3)
 assert.ok(!d.slip&&d.force>before&&d.sand<100)
})
test('line voltage and power loss',()=>{
 const d=run(new Drive(),{traction:0})
 const idle=d.volts
 assert.ok(run(d).volts<idle)
 run(d,{raised:false,live:false},.1)
 assert.equal(d.force,0)
 assert.equal(d.volts,0)
 assert.ok(run(d).force>0)
})
test('electric braking energy paths',()=>{
 const brake={v:15,electric:7,traction:0}
 const d=run(new Drive(),brake)
 assert.ok(d.returned>0&&d.dissipated===0&&d.force<0)
 const saved=d.returned
 run(d,{...brake,z:3000})
 assert.ok(d.dissipated>0&&d.returned===saved)
 d.mode='resistor'
 run(d,brake)
 assert.equal(d.returned,saved)
})
test('thermal trip and recovery',()=>{
 const d=new Drive()
 d.cooling=false
 for(let i=0;i<500&&!d.hot;i++)run(d,{},1)
 assert.ok(d.hot&&d.force===0)
 d.cooling=true
 run(d,{traction:0},120)
 assert.ok(!d.hot&&run(d).force>0)
})
