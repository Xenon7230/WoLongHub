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
export function attachBeasts(data,profiles){
  const {sources,entities}=data
  const by=id=>entities.find(e=>e.id===id)
  insist(!/[<>]/.test(JSON.stringify(profiles)),'神兽资料中禁止 HTML')
  const ids=new Set()
  for(const b of profiles){
    const {id,zh,en,scope,refs,phase,field,book}=b
    insist(/^[a-z][a-z0-9-]*$/.test(id)&&!ids.has(id)&&scopes.includes(scope),'神兽 ID 或范围错误 '+id)
    ids.add(id)
    insist(['zh','en','ja','summon','unlock','favor','intro','tip','title','story'].every(k=>typeof b[k]==='string'&&b[k].trim()),'神兽缺项 '+id)
    insist(Array.isArray(b.tags)&&b.tags.length&&b.tags.every(t=>/^[一-龥]{2,6}$/.test(t)),'用途错误 '+id)
    insist(phase===null||phases.includes(phase),'行错误 '+id)
    insist(field===null||by(field)?.type==='field'&&by(field).scope===scope&&b.unlock.includes(by(field).zh),'战场错误 '+id)
    insist(sources[book]?.language==='古汉语'&&sources.beManual?.publisher==='kt','原典或手册缺失 '+id)
    if(b.moreLore!==undefined)insist(Array.isArray(b.moreLore)&&b.moreLore.every(item=>
      item.title?.trim()&&item.text?.trim()&&sources[item.source]?.language==='古汉语'),'附加原典错误 '+id)
    const seenMedia=new Set()
    insist(Array.isArray(b.media),'缺少媒体列表 '+id)
    for(const {source,start} of b.media){
      const s=sources[source]
      insist(Object.hasOwn(sources,source)&&!seenMedia.has(source)&&['图鉴','视频','官站','报道','出版'].includes(s.mediaType),'图像来源无效 '+id)
      seenMedia.add(source)
      insist(s.mediaType==='视频'?Number.isSafeInteger(start)&&start>=0:start===undefined,'媒体时间点错误 '+id)
    }
    for(const k of ['identity','summon','favor','unlock']){
      const keys=refs[k]
      insist(Array.isArray(keys)&&keys.length&&keys.every(key=>Object.hasOwn(sources,key)&&sources[key].language!=='古汉语'&&(!sources[key].mediaType||k==='identity'&&sources[key].mediaType==='图鉴')),'玩法来源错误 '+id)
      const independent=new Set(keys.map(key=>sources[key].publisher))
      insist(independent.size>=2&&new Set(keys.map(key=>sources[key].url)).size>=2,'来源不足 '+id)
    }
    const langs=refs.identity.map(k=>sources[k].language)
    insist(['简中','英语','日语'].every(l=>langs.includes(l)),'神兽译名证据不足 '+id)
    insist([phase,b.boost,b.resonate].every(v=>typeof v==='string'&&v.trim()||v===null&&b.note),'未知项缺说明 '+id)
    if(b.balance){
      const {version,summary,sources:keys}=b.balance
      insist(/^\d{4}-\d\d-\d\d$/.test(b.balance.date)&&!isNaN(Date.parse(b.balance.date)),'版本日期错误 '+id)
      insist(summary&&keys.length===2&&['简中','英语'].every(lang=>keys.some(k=>sources[k]?.publisher==='kt'&&sources[k].edition==='Ver'+version&&sources[k].language===lang)),'官方版本记录错误 '+id)
    }
    let e=by(id)
    if(!e){
      insist(scope==='本篇','未登记的扩展 '+id)
      e={id,zh,en,scope,type:'beast',version:'本篇攻略',summary:b.summon,links:[],
         sources:[...new Set([...refs.identity,...refs.summon])],status:'community-verified'}
      entities.push(e)
    }
    insist(e.type==='beast'&&e.zh===zh&&e.en===en&&e.scope===scope,'神兽资料冲突 '+id)
    e.beast=b
  }
  insist(entities.filter(e=>e.type==='beast').every(e=>e.beast),'神兽缺少档案')
  return data
}
export function build(){
  const base=JSON.parse(read('data/sources.json')),extra=JSON.parse(read('data/beast-sources.json'))
  insist(Object.keys(extra).every(k=>!Object.hasOwn(base,k)),'来源键重复')
  const sources={...base,...extra}
  const data=compile(sources,['combat','world','goals'].flatMap(k=>parse(read('data/'+k+'.psv'))),parse(read('data/spells.psv')))
  return attachBeasts(data,JSON.parse(read('data/beasts.json')))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=build(), out=JSON.stringify(data,null,2)+'\n'
  if(process.argv.includes('--check'))insist(out===read('dist/catalog.json'),'产物需重新生成')
  else writeFileSync(file('dist/catalog.json'),out)
  console.log(data.entities.length, Object.fromEntries(Object.keys(types).map(k=>[k,data.entities.filter(e=>e.type===k).length])))
}
