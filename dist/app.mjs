import {types,labels,phases,scopes,search,relatives,plan,rank,eligible} from './wolong1.mjs'
import {setup,showHome,showBeasts} from './beasts.mjs'
const $=s=>document.querySelector(s)
const app=$('#app')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icon=k=>`<svg class="ico" aria-hidden="true"><use href="./icons.svg#${k}"/></svg>`
const hash=p=>'#'+new URLSearchParams(Object.entries(p).filter(([,v])=>v)).toString()
const params=()=>Object.fromEntries(new URLSearchParams(location.hash.slice(1)))
const storage='wolong1.goals.v1'
let done=new Set(),rows,sources,byId
const by=id=>byId.get(id)
const mobile=()=>matchMedia('(max-width:760px)').matches
const sign=e=>`<span class="sigil ${e.virtue||e.id}">${icon(e.virtue|| (e.type==='virtue'?e.id:e.type))}</span>`
const link=e=>`<a class="chip" href="${hash({id:e.id,type:e.type})}">${e.zh} ↗</a>`
const button=(name,id)=>`<button type="button" id="${id}">${name}</button>`
function copyLink(){
  $('#copy').onclick=async()=>{
    const url=new URL(location.href)
    const current=$('.row.selected a')
    if(current){
      const id=new URLSearchParams(current.hash.slice(1)).get('id')
      url.hash=hash({type:by(id).type,id})
    }
    const btn=$('#copy'),original=btn.innerHTML
    try{await navigator.clipboard.writeText(url.href);btn.textContent='链接已复制';setTimeout(()=>btn.innerHTML=original,1400)}
    catch{window.prompt('复制当前链接',url.href)}
  }
}
function detail(e,p){
  if(!e)return '<h2>暂未找到资料</h2><p>试试其他关键词或移除筛选。</p><a href="#view=atlas">清空筛选</a>'
  const related=relatives(e,rows)
  const refs=e.beast?[]:e.sources.map(k=>{
    const s=sources[k]
    return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${s.title} ↗</a> · ${s.language}<small>${s.edition} · ${s.locator}</small></li>`
  }).join('')
  const peers=e.beast?[]:rows.filter(x=>x.type===e.type&&x!==e)
  const extras=x=>x.type==='spell'?[by(x.virtue).zh,x.role,x.cost??'待核']: [x.scope,x.version]
  return `<div class="titleline"><span class="eyebrow">${types[e.type]}　/　${e.scope}</span>${button(icon('link')+'复制链接','copy')}</div>
    <div class="profile">${sign(e)}<div><h2>${e.zh}</h2><small>${e.en}</small></div></div>
    <p>${e.summary}</p>
    ${e.beast?`<a class="preview" href="#view=beasts&id=${e.id}"><img src="./${e.id}.webp" alt="AI 神话示意插画"><span>查看神兽档案　→</span></a>`:''}${e.note?'<p class="warning">'+e.note+'</p>':''}
    <dl>${(e.type==='spell'?['所需五德','用途','德值门槛']:['内容范围','依据版本']).map((n,i)=>`<div><dt>${n}</dt><dd>${extras(e)[i]}</dd></div>`).join('')}</dl>
    ${e.type==='spell'&&eligible(e)||['virtue'].includes(e.type)||e.id==='affinity'?`<a class="primary" href="${hash({view:'plan',sp:e.type==='spell'?e.id:'',target:e.links.find(([k])=>k==='克制')?.[1]})}">进入奇术配点　→</a>`:''}
    ${e.type==='goal'?`<p class="hint">按 Xbox 系列、One 与 Xbox on PC 1.306 公告的原始达成条件整理。</p>${p.view==='list'?`<button class="primary" id="toggleDone">${done.has(e.id)?'取消勾选':'标记已完成'}</button>`:`<a class="primary" href="${hash({view:'list',id:e.id})}">打开成就清单　→</a>`}`:''}
    <h3>关联图鉴</h3><div class="related">${related.map(([rel,x])=>`<a href="${hash({type:x.type,id:x.id})}"><span>${rel}</span>${x.zh} ↗</a>`).join('')||'暂无已核实的关联'}</div>
    ${e.beast?'':`<details><summary>${labels[e.status]} · ${e.version} · ${e.sources.length} 份资料</summary><ul>${refs}</ul></details>`}
    ${peers.length?`<label class="compare">同类对照<select id="peer"><option value="">选择另一项</option>${peers.map(x=>`<option value="${x.id}">${x.zh}</option>`).join('')}</select></label><div id="comparison"></div>`:''}`
}
function catalog(p){
  const checklist=p.view==='list',type=checklist?'goal':p.type||''
  const count=k=>rows.filter(e=>!k||e.type===k).length
  const categories=['',...Object.keys(types)].map(k=>`<a class="${k===type?'current':''}" href="${k==='beast'?'#view=beasts':k?hash({type:k}):'#view=atlas'}">${icon(k||'all')}${types[k]||'全部条目'}<small>${count(k)}</small></a>`).join('')
  app.innerHTML=`<div class="grid ${checklist?'checklist':''}">
    ${checklist?'':`<aside><h2>图鉴分类</h2><nav aria-label="图鉴分类">${categories}</nav></aside>`}
    <section class="results"><div class="tools"><label class="search">${icon('search')}<input id="query" aria-label="搜索" type="search" placeholder="${type?'搜索'+(types[type]||''):'搜索中英文名、效果或机制'}" value="${esc(p.query||'')}"></label>
    <select id="scope" aria-label="内容范围"><option value="">全部范围</option>${scopes.filter(s=>rows.some(e=>(!type||type===e.type)&&e.scope===s)).map(s=>`<option ${s===p.scope?'selected':''}>${s}</option>`).join('')}</select></div>
    <div class="titleline"><h2>${checklist?'成就清单':types[type]||'全部条目'} <small id="count" aria-live="polite"></small></h2>
    ${checklist?`<label><input type="checkbox" id="missing" ${p.missing?'checked':''}>仅未勾选</label>`:type==='spell'?`<select id="tag" aria-label="五德或用途"><option value="">全部五德与用途</option>${[...phases,...new Set(rows.filter(e=>e.role).map(e=>e.role))].map(t=>`<option value="${t}" ${p.tag===t?'selected':''}>${by(t)?.zh||t}</option>`).join('')}</select>`:'<a class="subtle" href="#type=spell">按五德筛选 ↗</a>'}</div>
    <div id="records"></div></section><article id="detail" tabindex="-1"></article></div>`
  if(!checklist&&matchMedia('(max-width:1120px)').matches&&type)$('aside .current')?.scrollIntoView({block:'nearest',inline:'nearest'})
  function paint(){
    const matches=search(rows,{...p,type},done)
    if(!type&&!p.query&&!p.scope){
      const picks=['absorb','wood','entwined','dual','qinglong','village','liang','jiangdong','goal-phase']
      const priority=x=>picks.includes(x.id)?picks.indexOf(x.id):99
      matches.sort((a,b)=>priority(a)-priority(b))
    }
    if(p.query){
      const q=p.query.trim().toLowerCase()
      const score=x=>[x.zh,x.en.toLowerCase(),x.beast?.ja].includes(q)?0:x.zh.includes(q)||x.en.toLowerCase().includes(q)?1:2
      matches.sort((a,b)=>score(a)-score(b))
    }
    const size=9, pages=Math.max(1,Math.ceil(matches.length/size))
    const index=matches.findIndex(e=>e.id===p.id)
    const page=index>=0?Math.floor(index/size)+1:Math.max(1,Math.min(pages,Math.trunc(+p.page)||1))
    const slice=matches.slice((page-1)*size,page*size)
    const e=matches[index]||slice[0]
    $('#count').textContent=matches.length+' 条'
    $('#records').innerHTML=(checklist?`<div class="progress">本机已勾选 ${done.size} / ${count('goal')}　·　仅统计已收录项目<progress value="${done.size}" max="${count('goal')}"></progress><span id="storage"></span></div>`:'')+
      (p.id&&index<0?'<p class="warning">所选条目不存在或不在筛选范围内。</p>':'')+
      `<div class="tr head"><span>名称 / English</span><span>${checklist?'范围':type==='spell'?'用途':'分类'}</span><span>${checklist?'记录':type==='spell'?'德值':type?'范围':'德值 / 范围'}</span></div>`+
      slice.map(x=>`<div class="tr row ${x===e?'selected':''}"><a href="${hash({...p,id:x.id,page})}" aria-current="${x===e}">${sign(x)}<span>${x.zh}<small>${x.en}</small></span></a><span>${checklist?x.scope:type==='spell'?x.role:types[x.type]}</span>
       ${checklist?`<input type="checkbox" data-mark="${x.id}" aria-label="已完成${x.zh}" ${done.has(x.id)?'checked':''}>`:x.virtue?`<strong class="${x.virtue}">${by(x.virtue).zh} ${x.cost??'待核'}</strong>`:`<span>${x.scope}</span>`}</div>`).join('')+
      (pages>1?`<div class="pager">${page>1?`<a href="${hash({...p,page:page-1,id:''})}">← 上一页</a>`:'<span></span>'}${page} / ${pages}${page<pages?`<a href="${hash({...p,page:page+1,id:''})}">下一页 →</a>`:'<span></span>'}</div>`:'')+
      (!slice.length?`<p>没有符合条件的条目。<a href="${hash({view:p.view})}">清空筛选</a></p>`:'')
    $('#detail').innerHTML=detail(e,p)
    if(e)copyLink()
    if($('#toggleDone'))$('#toggleDone').onclick=()=>$('[data-mark="'+e.id+'"]').click()
    if(mobile()&&e){
      const active=$('.row.selected a')
      if(active.href===location.href)active.onclick=ev=>{ev.preventDefault();$('#detail').scrollIntoView()}
      $('#detail').insertAdjacentHTML('beforeend','<button id="back">↑ 返回结果</button>')
      $('#back').onclick=()=>$('.tools').scrollIntoView()
    }
    if($('#peer'))$('#peer').onchange=ev=>{
      const x=by(ev.target.value)
      const specs=x=>[x.zh,...(x.type==='spell'?[by(x.virtue).zh,x.role,x.cost??'待核']:[x.scope,x.version]),x.summary,x.note||labels[x.status]]
      $('#comparison').innerHTML=x?`<table>${specs(e).map((v,i)=>`<tr><td>${v}</td><td>${specs(x)[i]}</td></tr>`).join('')}</table>${link(x)}`:''
    }
    document.querySelectorAll('[data-mark]').forEach(box=>box.onchange=()=>{
      if(box.checked)done.add(box.dataset.mark);else done.delete(box.dataset.mark)
      update({id:p.missing?'':box.dataset.mark,page})
      try{localStorage.setItem(storage,JSON.stringify([...done]))}catch{$('#storage').textContent='浏览器禁止保存，仅当前页面有效'}
    })
  }
  function update(changes){
    Object.assign(p,{id:'',page:''},changes)
    history.replaceState(null,'',hash(p));paint()
  }
  $('#query').oninput=ev=>update({query:ev.target.value})
  $('#scope').onchange=ev=>update({scope:ev.target.value})
  if($('#tag'))$('#tag').onchange=ev=>update({tag:ev.target.value})
  if(checklist)$('#missing').onchange=ev=>update({missing:ev.target.checked?'1':''})
  paint()
  if(p.id&&mobile())$('#detail').scrollIntoView()
  else if(mobile()&&p.page)$('#records').scrollIntoView()
}
function planner(p){
  const ids=p.sp?p.sp.split(','):[]
  const vals=p.v?p.v.split(',').map(Number):[1,1,1,1,1]
  try{plan(rows,ids,vals);if(p.target)rank(rows,p.target,ids,vals)}
  catch{app.innerHTML='<p>方案链接无效，可能含有未复核的条目或非法德值。</p><a href="#view=plan">新建方案</a>';return}
  app.innerHTML=`<div class="planner"><section>
    <div class="titleline"><h2>选择奇术 <small id="slots"></small></h2><a href="#type=spell">查看全部奇术 ↗</a></div>
    ${phases.map(k=>`<h3 class="${k}">${icon(k)} ${by(k).zh}</h3><div class="choices">${rows.filter(x=>eligible(x)&&x.virtue===k).map(x=>`<label><input type="checkbox" data-spell="${x.id}" ${ids.includes(x.id)?'checked':''}><span>${x.zh} · ${x.cost}<small>${x.role}</small></span><a aria-label="${x.zh}详情" href="#id=${x.id}&type=spell">↗</a></label>`).join('')}</div>`).join('')}
    <p>未纳入有争议的 ${link(by('lightning'))}。现有门槛经日英攻略交叉复核，尚待实机验证。</p>
    </section><article class="calc"><div class="titleline"><h2>五德投入</h2>${button(icon('link')+'复制方案','copy')}</div>
    <table><thead><tr><th>五德</th><th>当前</th><th>所需</th><th>还差</th></tr></thead><tbody>
    ${phases.map((k,i)=>`<tr><th class="${k}">${by(k).zh}</th><td><input aria-label="当前${by(k).zh}" type="number" min="1" step="1" value="${vals[i]}" id="${k}"></td><td id="need-${k}">—</td><td id="gap-${k}">—</td></tr>`).join('')}</tbody></table>
    <p class="total" role="status"></p><div id="picked"></div>
    <h3>五行反查</h3><label>敌方术式　<select id="target">${phases.map(k=>`<option value="${k}" ${p.target===k?'selected':''}>${by(k).zh[0]}行</option>`).join('')}</select></label>
    <div id="advice"></div><p class="hint">同一德取最高门槛，只加正差。反查按所属行列出额外投入最少的候选，未核验具体招式的抵消时机。修习点、周目上限与角色等级预算另查。</p>
    <div class="related">${link(by('affinity'))}${link(by('wizardry'))}<a href="#view=plan">重置方案</a></div></article></div>`
  $('.planner').insertAdjacentHTML('beforeend','<button id="recap"></button>')
  $('#recap').onclick=()=>$('.calc').scrollIntoView()
  const boxes=[...document.querySelectorAll('[data-spell]')]
  function refresh(){
    const selected=boxes.filter(b=>b.checked).map(b=>b.dataset.spell)
    const v=phases.map(k=>$('#'+k).valueAsNumber)
    const target=$('#target').value
    for(const b of boxes)b.disabled=!b.checked&&selected.length>=8
    $('#slots').textContent=selected.length+' / 8'
    $('#picked').innerHTML=selected.map(id=>`<button data-remove="${id}">${by(id).zh} ×</button>`).join('')
    $('#advice').innerHTML=''
    try{
      const result=plan(rows,selected,v)
      const {virtue,options}=rank(rows,target,selected,v)
      phases.forEach((k,i)=>{
        $('#need-'+k).textContent=result.need[i]||'—'
        $('#gap-'+k).textContent=result.need[i]?result.gaps[i]:'—'
      })
      $('.total').textContent=selected.length?(result.total?'合计还需 '+result.total+' 点':'已满足所选德值要求'):'请选择奇术，或从下方反查'
      $('#advice').innerHTML=`<p>${virtue.zh[0]}克${by(target).zh[0]}　·　${options.length?'在当前方案上额外投入 '+options[0].delta+' 点':'槽位已满，请先移除一项'}</p>`+
        options.filter(o=>o.delta===options[0].delta).map(({e})=>`<button data-add="${e.id}" ${selected.includes(e.id)?'disabled':''}>${selected.includes(e.id)?'已选':'＋'} ${e.zh}</button>`).join('')
      history.replaceState(null,'',hash({view:'plan',sp:selected.join(','),v:v.join(','),target}))
      $('#copy').disabled=false
    }catch(error){
      phases.forEach(k=>$('#need-'+k).textContent=$('#gap-'+k).textContent='—')
      $('.total').textContent=error.message
      $('#copy').disabled=true
    }
    $('#recap').textContent='↑ 配点　'+$('.total').textContent
  }
  $('.planner').oninput=refresh
  $('.calc').onclick=ev=>{
    const {add,remove}=ev.target.dataset
    if(add||remove)boxes.find(b=>b.dataset.spell===(add||remove)).click()
  }
  refresh();copyLink()
}
function render(){
  app.onclick=null
  const p=params()
  if(!Object.hasOwn(types,p.type))delete p.type
  const view=['plan','list','beasts','study','home'].includes(p.view)?p.view:location.hash?'atlas':'home'
  // Retired beast links retain the requested profile and gallery filters.
  if(view==='beasts'&&('compare' in p||'pick' in p||p.panel==='refs')){
    delete p.compare
    delete p.pick
    if(p.panel==='refs')delete p.panel
    history.replaceState(null,'',hash(p))
  }
  document.body.dataset.view=view
  for(const a of document.querySelectorAll('header [data-section]')){
    a.classList.toggle('active',a.dataset.section===(view==='beasts'?'atlas':view))
  }
  for(const a of document.querySelectorAll('header nav a'))a.classList.toggle('active',a.id===view)
  $('h1').textContent={home:'卧龙图鉴',beasts:by(p.id)?.beast?by(p.id).zh+' · 神兽':'神兽图鉴',study:p.library?'神兽原型索引':'四象与五行',atlas:'全部图鉴',plan:'奇术配点',list:'成就清单'}[view]
  document.title=$('h1').textContent+' · WolongHub'
  $('#subtitle').textContent={home:'苍天陨落　 /　 本篇与三部 DLC',beasts:p.id?'神兽档案　 /　 玩法与传说':'苍天陨落　 /　 本篇与三部 DLC　 ·　 '+rows.filter(e=>e.beast).length+' 只神兽',study:p.library?'典籍对读　 /　 神兽传说':'典籍对读　 /　 天文训',atlas:'苍天陨落　 /　 本篇与三部 DLC　 ·　 '+rows.length+' 条资料',plan:'五行反查　 /　 计算所选奇术的最低德值',list:'成就与战场　 /　 进度仅保存在当前浏览器'}[view]
  const ctx={app,rows,by,sources,p,icon,esc,hash,copyLink}
  if(view==='home')showHome(ctx)
  else if(view==='beasts'||view==='study')showBeasts(ctx)
  else if(view==='plan')planner(p)
  else catalog(p)
}
async function init(){
  const data=await (await fetch('./catalog.json')).json()
  if(data.game!=='wolong-1'||data.schema!==1)throw Error('版本不兼容')
  rows=data.entities.sort((a,b)=>Object.keys(types).indexOf(a.type)-Object.keys(types).indexOf(b.type))
  sources=data.sources
  byId=new Map(rows.map(e=>[e.id,e]))
  try{done=new Set(JSON.parse(localStorage.getItem(storage)||'[]').filter(id=>by(id)?.type==='goal'))}catch{}
  setup(rows,hash,icon)
  window.addEventListener('hashchange',()=>{window.scrollTo(0,0);render()})
  render()
}
init().catch(err=>{app.textContent='无法载入图鉴，请检查静态文件并刷新。'+err.message})
