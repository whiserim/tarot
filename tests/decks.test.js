import test from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {decks,byId,art} from '../docs/decks.js'
import {spreads,blend,freeModes,draw,settings,complete,positions,pick,describe,clarify,layout,remaining,summary,textFor} from '../docs/reading.js'

const restore=r=>JSON.parse(JSON.stringify(r))
const ids=decks.map(d=>d.id)
test('370 fully described faces with local art and unique images or hexagram markings',()=>{
 assert.deepEqual(decks.map(d=>d.cards.length),[78,36,36,78,64,78])
 const faces=new Set()
 for(const d of decks){
  for(const j of d.covers){
   const file=art(d.cards[j],'cover','').match(/(?:href|src)="(art\/thumb\/[^"]+)"/)[1]
   assert.ok(statSync(new URL('../docs/'+file,import.meta.url)).size>2000)
  }
  assert.equal(new Set(d.cards.map(x=>x.name)).size,d.cards.length)
  d.cards.forEach((v,i)=>{
   assert.equal(v.id,i)
   assert.ok(v.name&&v.up&&v.advice&&Number.isFinite(v.tone))
   assert.equal(!!v.down,d.reverse)
   const face=art(v,'face','')
   assert.doesNotMatch(face,/undefined|NaN/)
   const file=face.match(/(?:href|src)="(art\/[^"]+)"/)[1]
   assert.ok(statSync(new URL('../docs/'+file,import.meta.url)).size>8000)
   faces.add(face)
  })
 }
 assert.equal(faces.size,370)
 const m=byId.marseille.cards,t=byId.thoth.cards
 assert.deepEqual([m[8].name,m[11].name,t[8].name,t[11].name],['정의','힘','조정','욕망'])
 assert.equal(t[77].name,'디스크 기사')
 assert.equal(t[70].up,'실패·저조한 수확')
 assert.equal(byId.kipper.cards[25].name,'큰 행운')
})
test('King Wen sequence with bottom line first and 64 distinct hexagrams',()=>{
 const g=byId.iching.cards
 assert.equal(new Set(g.map(v=>v.lines)).size,64)
 const canonical=['111111','000000','100010','010001','111010','010111','010000','000010',
 '111011','110111','111000','000111','101111','111101','001000','000100',
 '100110','011001','110000','000011','100101','101001','000001','100000',
 '100111','111001','100001','011110','010010','101101','001110','011100',
 '001111','111100','000101','101000','101011','110101','001010','010100',
 '110001','100011','111110','011111','000110','011000','010110','011010',
 '101110','011101','100100','001001','001011','110100','101100','001101',
 '011011','110110','010011','110010','110011','001100','101010','010101']
 assert.deepEqual(g.map(v=>v.lines),canonical)
})
test('every main deck works in all eight topics, plus free and alternate draws',()=>{
 for(const d of decks)for(const s of [...spreads.slice(2),freeModes.find(f=>f.id===d.id)]){
  const c={...settings(s),deck:d.id,reverse:true}
  const r=draw(s,c)
  complete(r)
  assert.equal(r.picks.length,positions(s,c).length)
  for(const id of ids)assert.ok(clarify(r,0,id))
  const rows=describe(s,restore(r))
  assert.ok(rows.every(v=>v.deck===d.id))
  assert.deepEqual(rows[0].extras.map(v=>v.deck),ids)
  assert.ok(rows.flatMap(v=>[v,...v.extras]).every(v=>!v.rev||byId[v.deck].reverse))
  assert.doesNotMatch(textFor(s,r),/undefined|NaN/)
  assert.deepEqual(summary(s,c,rows),summary(s,c,describe(s,r)))
 }
})
test('cross reading preserves manual pick, deck order, prompts and each comparison',()=>{
 for(let k=2;k<=6;k++)for(const n of [1,3])for(let shuffle=0;shuffle<5;shuffle++){
  const c={...settings(blend),decks:ids.slice(-k).reverse(),n,shuffle,reverse:true}
  c.labels[0]='원인'
  const r=draw(blend,c)
  pick(r,78)
  assert.equal(r.picks.length,0)
  pick(r,0);complete(r)
  assert.equal(r.picks[0],0)
  const cards=describe(blend,restore(r))
  assert.deepEqual(cards.map(v=>v.deck),Array(n).fill(c.decks).flat())
  assert.equal(summary(blend,c,cards).length,n)
  assert.equal(layout(blend,k*n,c).length,k*n)
  for(const [i,v] of cards.entries()){
   assert.ok(clarify(r,i))
   assert.equal(describe(blend,r)[i].extras[0].deck,v.deck)
  }
  for(const id of c.decks)assert.equal(remaining(r,id),byId[id].cards.length-2*n)
  assert.match(textFor(blend,r,true),/같은 자리에서 덱별/)
  assert.equal(textFor(blend,r),textFor(blend,restore(r)))
 }
})
test('legacy untagged reading supports alternating decks and independent exhaustion',()=>{
 for(const s of spreads.slice(0,2)){
  const r=draw(s,{...settings(s),n:1})
  delete r.c.deck
  r.pack.forEach(v=>delete v.d)
  r.picks=[1];r.extras={0:0}
  const old=describe(s,r)[0].extras[0]
  for(let i=0;i<36;i++)assert.ok(clarify(r,0,'kipper'))
  assert.equal(clarify(r,0,'kipper'),false)
  assert.ok(clarify(r,0))
  assert.ok(clarify(r,0,'thoth'))
  const [v]=describe(s,restore(r))
  assert.deepEqual(v.extras[0],old)
  assert.equal(v.extras.at(-2).deck,s.id)
  assert.equal(remaining(r),byId[s.id].cards.length-3)
  assert.equal(new Set([v,...v.extras].map(x=>x.deck+x.id)).size,40)
 }
})
