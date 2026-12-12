import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build,attachBeasts} from '../scripts/compile.mjs'
import {search,eligible,relatives} from '../dist/wolong1.mjs'
import {selection} from '../dist/beasts.mjs'
const data=build(),rows=data.entities,by=id=>rows.find(e=>e.id===id)
const profiles=JSON.parse(readFileSync('data/beasts.json','utf8'))
test('13 unique illustrated profiles and 6 separately sourced changes',()=>{
  const beasts=rows.filter(e=>e.type==='beast')
  assert.equal(beasts.length,13)
  assert.deepEqual(['本篇','DLC1','DLC2','DLC3'].map(k=>beasts.filter(e=>e.scope===k).length),[10,1,1,1])
  assert.equal(beasts.filter(e=>e.beast.balance).length,6)
  for(const e of beasts){
    assert.equal(e.beast.id,e.id)
    assert.equal(eligible(e),false)
    assert.equal(readFileSync('dist/'+e.id+'.webp').toString('ascii',8,12),'WEBP')
    if(e.beast.field)assert.ok(relatives(by(e.beast.field),rows).some(([,x])=>x.id===e.id))
  }
  assert.equal(by('qinglong').status,'official')
  assert.equal(by('qinglong').beast.refs.summon.includes('beJa'),true)
  assert.equal(by('feilian').beast.resonate,null)
  assert.equal(by('kunpeng').beast.phase,null)
  assert.ok(by('cheng').links.some(([,id])=>id==='goal-rise'))
})
test('search across names, applications and battlefields',()=>{
  for(const [query,id] of [['青龍','qinglong'],['解豸','xiezhi'],['探知','baize'],['骑乘','cheng'],['鬼哭谷','qinglong'],['Zhuque','zhuque']]){
    assert.ok(search(rows,{type:'beast',query}).includes(by(id)))
  }
})
test('comparison sanitizes unknown, duplicate and excess IDs',()=>{
  assert.deepEqual(selection('cheng,cheng,absorb,unknown,qilin,bixie,baize,kunpeng',rows),['cheng','qilin','bixie','baize'])
  assert.deepEqual(selection('',rows),[])
})
test('reject missing evidence, inconsistent identity, unsafe content and broken reverse links',()=>{
  const base=structuredClone(data)
  base.entities=base.entities.filter(e=>e.type!=='beast'||e.status==='official')
  for(const e of base.entities)delete e.beast
  for(const patch of [{intro:''},{moreLore:[{title:'原型',text:'内容',source:'beJa'}]},{media:[{source:'videoBase',start:-1}]},{media:[{source:'beJa'}]},{media:[{source:'artTiger',start:15}]},{media:[{source:'bad'}]},{field:'roar'},{zh:'假名'},{phase:'void'},{tags:['<i>']},{book:'beEn'},
    {balance:{version:'1.200',sources:['beEn','beJa'],summary:'错误'}},
    {refs:{...profiles[0].refs,summon:['beCn','beList']}}]){
    assert.throws(()=>attachBeasts(structuredClone(base),[{...profiles[0],...patch},...profiles.slice(1)]))
  }
  assert.throws(()=>attachBeasts(structuredClone(base),profiles.slice(1)))
  assert.throws(()=>attachBeasts(structuredClone(base),[...profiles,profiles[0]]))
})
test('artist and gameplay references stay separate from game rules',()=>{
  const links=profiles.flatMap(b=>b.media)
  assert.ok(profiles.every(b=>b.media.length>0))
  const video=links.filter(m=>m.source==='videoBase')
  assert.equal(video.length,10)
  assert.equal(new Set(video.map(m=>m.start)).size,10)
  assert.equal(by('qinglong').beast.media.find(m=>m.source==='videoBase').start,63)
  for(const b of profiles)assert.ok(!Object.values(b.refs).flat().includes('videoBase'))
})
test('Zhuque biography, celestial reading and recorded patch are separate',()=>{
  const b=by('zhuque').beast
  assert.notEqual(b.intro,b.summon)
  assert.equal(b.balance.date,'2023-09-27')
  assert.equal(b.moreLore[0].source,'southSky')
  assert.match(b.note,/3.5%/)
  assert.doesNotMatch(b.favor,/%/)
})
