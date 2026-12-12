export const types={spell:'奇术',virtue:'五德',system:'游戏机制',weapon:'武器类别',art:'绝技',beast:'神兽',person:'人物',boss:'头目',field:'战场',item:'物品',dlc:'资料片',difficulty:'难度',goal:'成就'}
export const labels={official:'官方记载','community-verified':'社区交叉复核','community-pending':'存在分歧'}
export const phases=['wood','fire','earth','metal','water']
export const scopes=['本篇','DLC1','DLC2','DLC3','进阶']
export const eligible=e=>e?.type==='spell' && e.status==='community-verified' && !e.note && Number.isInteger(e.cost) && e.cost>0
const clean=s=>s.normalize('NFKC').toLowerCase().replaceAll('徳','德').replaceAll('’',"'")
export function search(all,{type,scope,query='',tag,missing},done=new Set()){
  const words=clean(query).trim().split(/\s+/)
  return all.filter(e=>{
    if(type && type!==e.type || scope && scope!==e.scope || tag && e.role!==tag && e.virtue!==tag || missing && done.has(e.id)) return false
    const b=e.beast
    const hay=clean([e.zh,e.en,b?.ja,b?.intro,b?.tags.join(' '),b?.summon,b?.favor,b?.resonate,b?.unlock,b?.title,b?.phase&&all.find(x=>x.id===b.phase)?.zh,b?.id==='xiezhi'?'解豸':'',types[e.type],e.role,e.scope,e.summary,e.version,e.note,...e.links.map(([,id])=>all.find(x=>x.id===id)?.zh),e.virtue&&all.find(x=>x.id===e.virtue).zh].join(' '))
    return words.every(w=>hay.includes(w))
  })
}
export function relatives(e,rows){
  const list=e.links.map(([label,id])=>[label,rows.find(x=>x.id===id)])
  if(e.beast?.field)list.push(['获取战场',rows.find(x=>x.id===e.beast.field)])
  for(const row of rows){
    if(row.beast?.field===e.id)list.push(['可获神兽',row])
    if(!list.some(([,x])=>x.id===row.id)&&row.links.some(([,id])=>id===e.id))list.push([types[row.type],row])
  }
  return list
}
export function counter(rows,target){
  if(!phases.includes(target))throw Error('请选择敌方术式所属的行')
  const found=rows.filter(e=>e.type==='virtue'&&e.status==='official'&&e.links.some(([rel,id])=>rel==='克制'&&id===target))
  if(found.length!==1)throw Error('缺少唯一相克关系')
  return found[0]
}
export function plan(rows,ids,values){
  if(ids.length>8||new Set(ids).size!==ids.length)throw Error('最多选八种不同的奇术')
  if(values.length!==5||!values.every(v=>Number.isSafeInteger(v)&&v>=1))throw Error('五德均需填入正整数')
  const need=phases.map(()=>0)
  for(const id of ids){
    const spell=rows.find(e=>e.id===id)
    if(!eligible(spell)||!phases.includes(spell.virtue))throw Error('方案含未复核或未知奇术')
    const i=phases.indexOf(spell.virtue)
    need[i]=Math.max(need[i],spell.cost)
  }
  const gaps=need.map((n,i)=>Math.max(n-values[i],0))
  return {need,gaps,total:gaps.reduce((a,b)=>a+b,0)}
}
export function rank(rows,target,ids,values){
  const base=plan(rows,ids,values)
  const virtue=counter(rows,target)
  const options=rows.filter(e=>eligible(e)&&e.virtue===virtue.id).filter(e=>ids.includes(e.id)||ids.length<8)
    .map(e=>({e,delta:plan(rows,[...new Set([...ids,e.id])],values).total-base.total}))
    .sort((a,b)=>a.delta-b.delta||a.e.cost-b.e.cost)
  return {virtue,options}
}
