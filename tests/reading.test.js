import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import * as x from '../docs/reading.js'

test('Every face is unique and linked to local artwork and interpretation',()=>{
 for(const s of x.spreads.slice(0,2)){
  const cards=x.deck(s)
  assert.equal(cards.length,s.len?36:78)
  assert.equal(new Set(cards.map(c=>c.name)).size,cards.length)
  for(const [i,v] of cards.entries()){
    assert.equal(v.id,i)
    assert.ok(statSync(new URL('../docs/'+v.img,import.meta.url)).size>8000)
    assert.ok(v.up&&v.advice)
    if(!s.len)assert.ok(v.down&&Number.isFinite(v.tone))
  }
 }
})
test('All ten spreads and five shuffles support partial draws, completion, reversals and distinct clarifiers',()=>{
 assert.equal(x.spreads.length,10)
 for(const s of x.spreads){
  for(const shuffle of x.names.keys()){
   for(const n of s.free?[1,2,3,4,5,6,7,8,9,10]:s.multi?[3,4,5]:[s.labels.length]){
    const c={...x.settings(s),shuffle,n,reverse:true}
    const r=x.draw(s,c)
    assert.deepEqual(r.pack.map(v=>v.id).sort((a,b)=>a-b),x.deck(s).map(v=>v.id))
    if(s.len)assert.ok(r.pack.every(v=>!v.rev))
    x.pick(r,3);x.pick(r,3);x.pick(r,-1)
    assert.deepEqual(r.picks,[3])
    x.complete(r)
    assert.equal(r.picks[0],3)
    const count=[n,n,6,10,5,4,5,9,3*n,5][s.i]
    assert.equal(r.picks.length,count)
    assert.equal(x.positions(s,c).length,count)
    const cells=x.layout(s,count)
    assert.equal(new Set(cells.map(v=>v.slice(1).join())).size,count)
    assert.deepEqual(cells.map(v=>v[0]),r.picks.map((_,i)=>i+1))
    for(let i=0;i<count;i++){x.clarify(r,i);x.clarify(r,i)}
    const indices=[...r.picks,...Object.values(r.extras)]
    assert.equal(new Set(indices).size,2*count)
    for(const prompt of [true,false]){
     const output=x.textFor(s,r,prompt)
     assert.doesNotMatch(output,/undefined|NaN|null/)
     for(const item of x.describe(s,r)){
       assert.ok(output.includes(item.full)&&output.includes(item.extra.full))
     }
    }
   }
  }
 }
})
test('Multi-option criteria and two separate interpretations survive serialization',()=>{
 const m=x.spreads[8],c=x.settings(m)
 c.n=5;c.options[4]='휴식';c.labels[1]='보상'
 assert.equal(x.positions(m,c)[13],'휴식 · 보상')
 const s=x.spreads[9],r=x.draw(s,x.settings(s))
 r.c.q='새로운 질문'
 r.c.options[0]='이직';r.c.options[1]='휴직'
 x.complete(r)
 assert.equal(x.textFor(s,r),x.textFor(s,JSON.parse(JSON.stringify(r))))
 assert.match(x.textFor(s,r),/이직[\s\S]+휴직[\s\S]+두 길을 가르는 기준/)
 assert.ok(x.textFor(s,r,true).includes(r.c.q))
})
