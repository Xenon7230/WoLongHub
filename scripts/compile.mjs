import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {types,phases,scopes,counter} from '../dist/wolong1.mjs'
const file=name=>new URL('../'+name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8').replaceAll('\r\n','\n')
const insist=(value,why)=>{if(!value)throw Error(why)}
export function parse(text){
  const [head,...lines]=text.trim().split('\n')
  const cols=head.split('|')
  insist(new Set(cols).size===cols.length,'重复列')
  return lines.map(line=>{
    const values=line.split('|').map(s=>s.normalize('NFC').trim())
    insist(values.length===cols.length,'列数错误 '+values[0])
    return Object.fromEntries(cols.map((k,i)=>[k,values[i]]))
  })
}
export function compile(sources,records,spells){
  for(const [id,s] of Object.entries(sources)){
    insist(['title','language','edition','url','locator','publisher','checked'].every(k=>s[k]?.trim())&&new URL(s.url).protocol==='https:','来源不完整 '+id)
  }
  // Source packs are text, never markup. Validate all text before emitting the static catalog.
  insist(!/[<>]/.test(JSON.stringify([sources,records,spells])),'来源包中禁止 HTML')
  const entities=records.map(({links,sources,...e})=>({...e,status:'official',
    links:links?links.split(',').map(p=>p.split(':')):[],sources:sources.split(' ')}))
  for(const {jp,pp,extra,...e} of spells){
    insist(/^[1-9]\d*$/.test(jp)&&jp===pp&&Number.isSafeInteger(+jp),'门槛不一致 '+e.id)
    insist(phases.includes(e.virtue)&&e.role,'奇术分类错误 '+e.id)
    insist(sources.jp?.publisher!==sources.pp?.publisher && sources.jp?.url!==sources.pp?.url,'门槛来源重复')
    entities.push({...e,type:'spell',scope:'本篇',version:'发售期资料',links:[['所属',e.virtue],['系统','wizardry']],
      sources:['cn','jp','pp',...extra.split(' ').filter(Boolean)],status:e.note?'community-pending':'community-verified',cost:e.note?null:Number(jp)})
  }
  const ids=new Set(entities.map(e=>e.id))
  insist(ids.size===entities.length,'主键重复')
  for(const e of entities){
    insist(/^[a-z][a-z0-9-]*$/.test(e.id)&&Object.hasOwn(types,e.type)&&scopes.includes(e.scope)&&e.zh&&e.en&&e.version&&e.summary,'字段缺失 '+e.id)
    insist(e.sources.length===new Set(e.sources).size&&e.sources.length>=2&&e.sources.every(id=>Object.hasOwn(sources,id)&&(e.status!=='official'||sources[id].publisher==='kt')),'证据错误 '+e.id)
    const languages=new Set(e.sources.map(k=>sources[k].language))
    insist(languages.has('简中')&&languages.has('英语'),'缺少双语依据 '+e.id)
    insist(e.links.every(([rel,id,...rest])=>rel&&id!==e.id&&ids.has(id)&&!rest.length),'关系错误 '+e.id)
  }
  insist(entities.filter(e=>e.type==='virtue').length===5,'五德缺失')
  for(const id of phases){
    insist(entities.find(e=>e.id===id)?.type==='virtue','无效五德')
    insist(entities.find(e=>e.id===id).links.filter(([label,to])=>label==='克制'&&phases.includes(to)).length===1,'克制边不唯一')
    counter(entities,id)
  }
  return {schema:1,game:'wolong-1',sources,entities}
}
export function build(){
  return compile(JSON.parse(read('data/sources.json')),['combat','world','goals'].flatMap(k=>parse(read('data/'+k+'.psv'))),parse(read('data/spells.psv')))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=build(), out=JSON.stringify(data,null,2)+'\n'
  if(process.argv.includes('--check'))insist(out===read('dist/catalog.json'),'产物需重新生成')
  else writeFileSync(file('dist/catalog.json'),out)
  console.log(data.entities.length, Object.fromEntries(Object.keys(types).map(k=>[k,data.entities.filter(e=>e.type===k).length])))
}
