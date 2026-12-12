import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {once} from 'node:events'
import {build,parse,compile} from '../scripts/compile.mjs'
import {plan,search,counter,rank,relatives,eligible,phases} from '../dist/wolong1.mjs'
const data=build(), rows=data.entities, get=id=>rows.find(e=>e.id===id), start=[1,1,1,1,1]
const read=f=>readFileSync(f,'utf8')
test('deterministic build and distinct records',()=>{
  assert.deepEqual(JSON.parse(read('dist/catalog.json')),data)
  assert.equal(new Set(rows.map(e=>e.type+'|'+e.zh)).size,rows.length)
  for(const e of rows){
    assert.equal(search(rows,{query:e.en}).includes(e),true)
    for(const [,id] of e.links)assert.ok(relatives(get(id),rows).some(([,r])=>r.id===e.id))
  }
})
test('reject duplicate, bad source, broken link and conflicting threshold',()=>{
  const records=['combat','world','goals'].flatMap(k=>parse(read('data/'+k+'.psv')))
  const spells=parse(read('data/spells.psv'))
  for(const patch of [{id:'fire'},{sources:'fake'},{sources:'jp'},{sources:'patchcn'},{zh:'<b>'},{links:'关系:xxx'}])
    assert.throws(()=>compile(data.sources,[{...records[0],...patch},...records.slice(1)],spells))
  assert.throws(()=>compile(data.sources,records,[{...spells[0],jp:'4'}]))
  assert.throws(()=>parse('a|b\n1'))
})
test('combined search, aliases, scope and missing',()=>{
  assert.deepEqual(search(rows,{type:'spell',query:'Weapon 冰',tag:'附魔'}).map(x=>x.id),['ice'])
  assert.equal(search(rows,{query:'五德终始'})[0].id,'goal-phase')
  assert.equal(search(rows,{type:'field',scope:'DLC2',query:'暗潮'}).length,1)
  assert.equal(search(rows,{type:'goal',missing:true,query:'暗潮'},new Set(['goal-tide'])).length,0)
})
test('directed phase coverage and ties',()=>{
  assert.deepEqual(phases.map(k=>counter(rows,k).id),['metal','water','wood','fire','earth'])
  assert.throws(()=>counter(rows,'void'))
  const {options}=rank(rows,'fire',['ice'],start)
  assert.equal(options.filter(x=>x.delta===0).length,5)
  assert.equal(options.at(-1).delta,28)
})
test('threshold equality, surplus, shared maximum and sum',()=>{
  assert.equal(plan(rows,['ice','cloud','absorb'],start).total,13)
  assert.equal(plan(rows,['ice','cloud','absorb'],[4,1,1,1,12]).total,0)
  assert.equal(plan(rows,[],start).total,0)
})
test('unknown or disputed evidence never enters plans',()=>{
  assert.equal(get('lightning').cost,null)
  for(const id of ['bad','lightning','goal-ambition','fire'])assert.throws(()=>plan(rows,[id],start))
  assert.throws(()=>plan(rows,['ice','ice'],start))
  for(const v of [0,NaN,1.5,-1])assert.throws(()=>plan(rows,[],[v,...start.slice(1)]))
})
test('eight distinct spells and slot limit',()=>{
  const ids=rows.filter(eligible).slice(0,9).map(x=>x.id)
  assert.throws(()=>plan(rows,ids,start))
  assert.deepEqual(rank(rows,'fire',ids.slice(0,8),start).options,[])
})
test('static assets served, source files private',async()=>{
  process.env.PORT='0'
  const {server}=await import('../server.mjs')
  if(!server.listening)await once(server,'listening')
  try{
    const base='http://127.0.0.1:'+server.address().port+'/'
    for(const key of ['',...readdirSync('dist')])assert.equal((await fetch(base+key)).status,200,key)
    for(const key of ['.git/config','README.md','data/sources.json','missing'])assert.equal((await fetch(base+key)).status,404)
    assert.equal((await fetch(base,{method:'POST'})).status,404)
  }finally{server.close()}
})
