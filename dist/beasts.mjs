import {types,phases,search,relatives} from './wolong1.mjs'
const $=q=>document.querySelector(q)
const all=q=>[...document.querySelectorAll(q)]
const gallery='#view=beasts'
const study='#view=study'
const picture=(b,loading='lazy')=>`<img loading="${loading}" src="./${b.id}.webp" alt="${b.zh} · AI 神话示意插画" width="1536" height="1024">`
const phaseNames={wood:'木',fire:'火',earth:'土',metal:'金',water:'水'}
const phase=b=>phaseNames[b.phase]||'待核'
const badge=b=>`<span class="medal ${b.phase||''}">${phase(b)}</span>`
const category=k=>k==='beast'?gallery:'#type='+k
function bindSearch(form,hash){
  form.onsubmit=ev=>{
    ev.preventDefault()
    const input=form.querySelector('input')
    location.hash=hash({view:'atlas',query:input.value.trim()})
    input.blur()
  }
}
export function setup(rows,hash,icon){
  const sections=[
    ['图鉴','atlas',[['全部图鉴','#view=atlas','atlas'],...Object.keys(types).map(k=>[types[k],category(k),k==='beast'?'beastNav':'cat-'+k])]],
    ['工具','plan',[['奇术配点','#view=plan','plan'],['神兽对比',gallery+'&compare=1','battleNav']]],
    ['收集','list',[['成就清单','#view=list','list'],['查看未完成','#view=list&missing=1','leftNav']]],
    ['研究','study',[['四象与五行',study,'study'],['神兽原型索引',study+'&library=1','stories']]]
  ]
  const nav=$('#sections'),toggle=$('#menuToggle')
  nav.innerHTML=sections.map(([label,key,items])=>`<div><button data-section="${key}" aria-expanded="false" aria-controls="nav-${key}">${label} <span>⌄</span></button>
    <div class="drop" hidden id="nav-${key}">${items.map(([name,url,id])=>`<a href="${url}" id="${id}">${icon(id==='beastNav'?'beast':id.startsWith('cat-')?id.slice(4):'all')}${name}</a>`).join('')}</div></div>`).join('')
  const buttons=all('header [data-section]')
  function close(whole=true){
    buttons.forEach(b=>{b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true})
    if(whole){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}
  }
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(nav.classList.toggle('open')))
  for(const btn of buttons)btn.onclick=()=>{
    const open=btn.nextElementSibling.hidden
    close(false)
    if(open){btn.nextElementSibling.hidden=false;btn.setAttribute('aria-expanded','true')}
  }
  document.addEventListener('click',e=>{if(!e.target.closest('#sections,#menuToggle')||e.target.closest('a'))close()})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      const current=buttons.find(b=>!b.nextElementSibling.hidden)
      if(current)current.focus()
      else if(nav.classList.contains('open'))toggle.focus()
      close(!current)
    }
  })
  document.addEventListener('focusin',e=>{if(!e.target.closest('#sections,#menuToggle'))close()})
  window.addEventListener('hashchange',()=>close())
  bindSearch($('.global'),hash)
}
const groups=[['人物与生灵','person','boss','beast'],['战场与旅程','field','dlc','difficulty'],['战斗与修习','system','virtue','spell','art'],['物品与收集','item','weapon','goal']]
export function showHome({app,rows,by,hash,icon}){
  const tools=[['spell','奇术配点','查五德门槛','#view=plan'],['beast','神兽对比','并排比较 2–4 只',gallery+'&compare=1'],['goal','成就清单','记录已收录进度','#view=list']]
  app.innerHTML=`<section class="hero">
    <div><span class="eyebrow">卧龙：苍天陨落　 /　 本篇与三部 DLC</span><h1>卧龙图鉴</h1>
    <form class="search" role="search">${icon('search')}<input type="search" aria-label="首页搜索" maxlength="90" placeholder="查词条、技能效果、战场…"><button>搜索</button></form>
    <div class="quick">速查　${['qinglong','absorb','valley'].map(id=>`<a href="${id==='qinglong'?gallery+'&id='+id:'#id='+id}">${by(id).zh}</a>`).join('')}</div></div>
    <a href="${gallery}" class="heroArt">${picture(by('qinglong'),'eager')}<span>神兽图鉴　 /　 进入画廊　→<small>AI 神话示意插画</small></span></a></section>
    <section class="hubtools">${tools.map(([k,t,desc,url])=>`<a href="${url}">${icon(k)}<div><h2>${t}</h2><small>${desc}</small></div><span>↗</span></a>`).join('')}</section>
    <div class="titleline hubTitle"><h2>图鉴索引</h2><a href="#view=atlas">全部 ${rows.length} 条　→</a></div>
    <section class="groups">${groups.map(([title,...keys])=>`<div><h3>${title}</h3>${keys.map(k=>`<a href="${category(k)}">${icon(k)}${types[k]}<small>${rows.filter(e=>e.type===k).length}</small></a>`).join('')}</div>`).join('')}</section>
    <div class="titleline hubTitle"><h2>四象与五行</h2><a href="${study}">阅读专题　→</a></div>
    ${quartet(by)}<p class="hint">图为 AI 神话示意插画。最近更新　·　神兽档案、对比与原型索引</p>`
  bindSearch($('.hero form'),hash)
}
const directions=[['东方','春','苍龙','qinglong'],['南方','夏','朱鸟','zhuque'],['西方','秋','白虎','baihu'],['北方','冬','玄武','xuanwu']]
function quartet(by){
  return '<div class="quartet">'+directions.map(([dir,season,name,id])=>`<a href="${gallery}&id=${id}">${picture(by(id))}<span>${dir} · ${by(id).zh}</span></a>`).join('')+'</div>'
}
export function selection(raw,rows){
  return [...new Set((raw||'').split(',').filter(id=>rows.some(e=>e.beast&&e.id===id)))].slice(0,4)
}
let lastGrid
export function showBeasts({app,rows,by,p,hash,esc,sources,copyLink,icon}){
  const beasts=rows.filter(e=>e.beast).map(e=>e.beast)
  const order=['qinglong','zhuque','baihu','xuanwu','qilin','baize','tengshe','xiezhi','bixie','yinglong','feilian','kunpeng','cheng']
  beasts.sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):9)-(order.includes(b.id)?order.indexOf(b.id):9))
  const cite=key=>`<a target="_blank" rel="noopener noreferrer" href="${esc(sources[key].url)}">${sources[key].title} ↗</a>`
  const story=b=>`<section class="lore"><span class="eyebrow">原型对读　 /　 ${b.zh}</span><h2>${b.title}</h2><p>${b.story}</p>
    <small>${cite(b.book)}　·　${sources[b.book].locator}</small></section>`
  if(p.view==='study'){
    app.innerHTML=`<div class="viewbar"><a href="${gallery}">← 神兽图鉴</a><a href="${p.library?study:study+'&library=1'}">${p.library?'查看四象专题':'全部原型故事'} →</a></div>
      ${p.library?'<h2>神兽原型索引</h2>':`<section class="essay"><span class="eyebrow">古籍　 /　 方位与时令</span><h2>东有苍龙，中央又是谁？</h2>
      <p>把青龙、朱雀、白虎和玄武放回四方，便能读出一年的节奏。打开《淮南子·天文训》，找到“何谓五星”一段，东方的春、南方的夏、西方的秋和北方的冬，分别有一只兽与之相配。</p></section>
      ${quartet(by)}
      <div class="directions">${directions.map(([dir,season,name,id])=>`<a href="${gallery}&id=${id}">${dir} · ${season} · ${phase(by(id).beast)}<br>古籍　${name}　→　游戏　${by(id).zh}</a>`).join('')}</div>
      <section class="essay"><h3>四方之外，还有中央</h3><p>同段还列出中央、土与黄龙。游戏里可查到的土行神兽有<a href="${gallery}&id=qilin">麒麟</a>和<a href="${gallery}&id=yinglong">应龙</a>。仅凭同一行，无法把它们和文中的黄龙等同。另一组常被混用的“四灵”，在《礼运》的引文里列的是麟、凤、龟、龙。</p>
      <small>文献　${cite('sky')}　${cite('lit4')}<br>游戏属性　${cite('bePhase')}　${cite('beList')}</small></section>`}
      <p class="hint">插画由 AI 生成，仅作神话示意。文献与游戏并列供对读，开发者的取材意图尚未确认。</p>
      <div class="library">${beasts.filter(b=>p.library||b.book==='sky').map(b=>`<div>${story(b)}<a href="${gallery}&id=${b.id}">查看${b.zh}档案　→</a></div>`).join('')}</div>`
    return
  }
  let picks=selection(p.pick,rows)
  const url=patch=>hash({...p,view:'beasts',pick:picks.join(','),...patch})
  const reset=()=>hash({view:'beasts',pick:picks.join(',')})
  const pick=b=>`<button data-pick="${b.id}" aria-label="对比${b.zh}" aria-pressed="${picks.includes(b.id)}" ${!picks.includes(b.id)&&picks.length>=4?'disabled':''}>${picks.includes(b.id)?'✓ 已选':'＋ 对比'}</button>`
  const copy='<button id="copy">复制链接 ↗</button>'
  const target=by(p.id)?.beast
  const details=b=>url({id:b.id,compare:''})
  const link=b=>`<a href="${details(b)}">${b.zh} ↗</a>`
  const back=()=>url({id:'',compare:''})
  const sourceList=keys=>[...new Set(keys)].map(k=>`<li>${cite(k)} · ${sources[k].language} · ${sources[k].edition}<br><small>${sources[k].locator}</small></li>`).join('')
  const unknown='待复核'
  const names=b=>`<small lang="en">${b.en}　 /　 <span lang="ja">${b.ja}</span></small>`
  const actions=b=>`<div class="pickSlot" data-id="${b.id}">${pick(b)}</div>`
  function tray(){
    $('#tray').hidden=!picks.length
    $('#tray').innerHTML=`<div>${picks.map(id=>`<button data-pick="${id}" aria-label="移除${by(id).zh}">${by(id).zh} ×</button>`).join('')}</div>
      ${picks.length>1?`<a href="${url({compare:1,id:''})}">开始对比 (${picks.length}/4)　→</a>`:`<a href="${target?back():reset()}">再选一只 →</a>`}`
    all('.pickSlot').forEach(slot=>slot.innerHTML=pick(by(slot.dataset.id).beast))
  }
  const scope=b=>({DLC1:'逐鹿中原',DLC2:'称霸江东',DLC3:'风起荆襄'}[b.scope]||'本篇')
  const phaseIcon=b=>`<span class="phaseLine">${badge(b)} ${scope(b)}</span>`
  const list=()=>picks.map(id=>by(id).beast)
  function matrix(){
    const columns=list()
    const specs=[['五行',b=>phaseIcon(b)],['用途',b=>b.tags.join(' · ')],['召唤',b=>b.summon],['士气 ≥ 10',b=>b.boost],['共鸣',b=>b.resonate],['加护摘选',b=>b.favor],['版本记录',b=>b.balance?'Ver'+b.balance.version+' · '+b.balance.summary:'未收录'],['获取线索',b=>`<details><summary>展开战场</summary>${b.unlock}</details>`],['核查备注',b=>b.note||'见档案来源']]
    app.innerHTML=`<div class="viewbar"><a href="${back()}">← 返回画廊</a>${copy}</div>
      <div class="filters"><select id="addBeast" aria-label="添加神兽" ${picks.length>=4?'disabled':''}><option value="">选择神兽加入对比</option>${beasts.filter(b=>!picks.includes(b.id)).map(b=>`<option value="${b.id}">${b.zh} · ${phase(b)}</option>`).join('')}</select>
      <span>${picks.length} / 4　</span><a href="${url({pick:''})}">清空</a></div>
      ${picks.length<2?'<p>选择 2 至 4 只神兽，逐项查看召唤、共鸣与加护。</p>':''}
      ${columns.length?`<div class="wide"><table class="matrix"><thead><tr><th>神兽</th>${columns.map(b=>`<th>${picture(b)}${link(b)} <button aria-label="移除${b.zh}" data-pick="${b.id}">×</button></th>`).join('')}</tr></thead>
      <tbody>${specs.map(([title,fn])=>`<tr><th>${title}</th>${columns.map(b=>`<td>${fn(b)||unknown}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:quartet(by)}
      <p class="hint">AI 神话示意插画 · 玩法参考官方公告及社区资料，点击名称可核对来源。待复核项不作数值推算。</p>`
    $('#addBeast').onchange=e=>{if(e.target.value)toggle(e.target.value)}
    copyLink()
  }
  function visualLinks(b){
    if(!b.media.length)return ''
    const items=b.media.map(({source,start})=>{
      const s=sources[source],href=new URL(s.url)
      const video=s.mediaType==='视频'
      if(video)href.searchParams.set('t',start+'s')
      const time=video?[Math.floor(start/60),start%60].map(n=>String(n).padStart(2,'0')).join(':'):''
      const title=video?'玩家演示 · '+time:s.title
      const label=video?'YouTube · '+s.title+' · '+s.edition:s.language+' · '+s.edition
      return `<a href="${esc(href.href)}" title="${esc(s.locator)}" target="_blank" rel="noopener noreferrer">${title} ↗<small>${label}</small></a>`
    })
    return `<div class="visualLinks"><b>游戏图像与资料</b><small>外部网页可能含剧透</small>${items.join('')}</div>`
  }
  function profile(b){
    const e=by(b.id)
    const links=relatives(e,rows).filter(([,x])=>x.type==='goal')
    const refs=b.refs
    const sourceGroup=(title,keys)=>`<h3>${title}</h3><ul>${sourceList(keys)}</ul>`
    app.innerHTML=`<div class="viewbar"><a href="${back()}">← 神兽图鉴</a>${copy}</div>
    <div class="bio"><div class="artPanel"><figure><button class="enlarge" aria-label="放大${b.zh}插画">${picture(b,'eager')}</button><figcaption>AI 神话示意插画　·　放大 ⤢</figcaption></figure>${visualLinks(b)}</div><dialog aria-label="神话示意插画"><form method="dialog"><button autofocus>关闭 ×</button></form>${picture(b)}<small>${b.zh}　/　AI 神话示意插画</small></dialog>
    <section><div class="titleline">${phaseIcon(b)}${actions(b)}</div>
      <h2>${b.zh}</h2>${names(b)}<p class="uses">${b.tags.join('　 /　 ')}</p>
      <p>${b.summon}</p><div class="opinion"><b>使用情境</b>　${b.tip}</div>
      <details><summary>获取方式 · 含战场进度</summary><p>${b.unlock}${b.field?`　<a href="#type=field&id=${b.field}">战场详情 ↗</a>`:''}</p>
      <small>${b.id==='kunpeng'?'简中名称有异写，见依据与分歧。':'按攻略定位获取战场，具体触发时点待实机确认。'}</small></details>
      <div class="related">${links.map(([,x])=>`<a href="#view=list&id=${x.id}">成就 · ${x.zh} ↗</a>`).join('')}<a href="#type=beast&id=${b.id}">图鉴速览 ↗</a></div></section></div>
    <nav class="jump" aria-label="档案目录"><button data-go="skills">能力</button><button data-go="myth">神话原型</button><button data-go="refs">依据与分歧</button></nav>
    <section id="skills"><h2>神兽能力</h2><p class="hint">量表满时，可选择召唤或共鸣。备战界面可查具体效果。　${cite('beManual')}</p>
    <div class="skills"><section><h3>神兽召唤</h3><p>${b.summon}</p><small>士气等级 ≥ 10　${b.boost||unknown}</small></section>
      <section><h3>神兽共鸣</h3><p>${b.resonate||unknown}</p><small>属性与增益按社区资料整理</small></section>
      <section><h3>被动加护</h3><p>${b.favor}</p><small>仅列部分效果，数值与追加条件待核。</small></section></div></section>
    ${b.balance?`<p class="update"><b>官方调整 · Ver${b.balance.version}</b>　${b.balance.summary}　${cite('balancecn')}</p>`:''}
    <div id="myth">${story(b)}<p class="hint">以上为文本对读，开发者取材意图待考。　<a href="${b.book==='sky'?study:study+'&library=1'}">${b.book==='sky'?'四象与五行':'原型索引'} →</a></p></div>
    <section id="refs"><h2>依据与分歧</h2>
      <p>社区资料交叉核对，未完成实机验证。用途标签和使用情境为编辑归纳。</p>
      ${b.note?`<p class="warning">${b.note}</p>`:''}
      ${e.status==='official'?`<p>官方记录　${e.summary}</p><ul>${sourceList(e.sources)}</ul>`:''}
      <details><summary>按字段查看出处与版本</summary>
        ${b.balance?sourceGroup('官方更新',b.balance.sources):''}
        ${sourceGroup('名称与五行',refs.identity)}${sourceGroup('召唤、士气和共鸣',refs.summon)}
        ${sourceGroup('加护',refs.favor)}${sourceGroup('获取线索',refs.unlock)}</details>
    </section><div id="tray"></div>`
    copyLink()
    $('.enlarge').onclick=()=>$('dialog').showModal()
    all('[data-go]').forEach(el=>el.onclick=()=>document.getElementById(el.dataset.go).scrollIntoView())
    tray()
  }
  function grid(){
    const options=(pairs,value)=>pairs.map(([k,v])=>`<option value="${k}" ${value===k?'selected':''}>${v}</option>`).join('')
    const tags=[...new Set(beasts.flatMap(b=>b.tags))]
    app.innerHTML=`<div class="filters">
      <label class="search">${icon('search')}<input id="bQuery" aria-label="搜索神兽" type="search" placeholder="名称、加护或战场" value="${esc(p.q||'')}"></label>
      <select id="phase" aria-label="选择五行"><option value="">全部五行</option>${options([...phases.map(k=>[k,phaseNames[k]+'行']),['unknown','待核']],p.phase)}</select>
      <select id="bScope" aria-label="选择篇章"><option value="">全部篇章</option>${options([...new Map(beasts.map(b=>[b.scope,scope(b)]))],p.scope)}</select>
      <select id="usage" aria-label="选择用途"><option value="">全部用途</option>${options(tags.map(t=>[t,t]),p.use)}</select>
      <button id="reset">重置</button><div class="modes"><button data-mode="">画廊</button><button data-mode="table">数据表</button></div></div>
      <div class="viewbar"><small id="howmany" aria-live="polite"></small><a href="${study}">四象与五行　↗</a></div>
      <div id="cards"></div><div id="tray" hidden></div>`
    const card=b=>`<div class="beastCard"><a href="${details(b)}">${picture(b)}<div class="meta">${phaseIcon(b)}<h2>${b.zh}</h2>${names(b)}</div></a>
      <div class="titleline"><small>${b.tags.join('　·　')}</small>${actions(b)}</div></div>`
    const table=items=>`<div class="wide"><table class="beastTable"><thead><tr><th>神兽</th><th>五行 / 篇章</th><th>召唤</th><th>共鸣</th><th>加护摘选</th><th>对比</th></tr></thead>
      <tbody>${items.map(b=>`<tr><th>${link(b)}${names(b)}</th><td>${phaseIcon(b)}</td><td>${b.summon}</td><td>${b.resonate||unknown}</td><td>${b.favor}</td><td>${actions(b)}</td></tr>`).join('')}</tbody></table></div>`
    function paint(){
      const results=search(rows,{type:'beast',query:p.q,scope:p.scope})
      const items=beasts.filter(b=>results.includes(by(b.id))&&(!p.phase||p.phase===(b.phase||'unknown'))&&(!p.use||b.tags.includes(p.use)))
      $('#howmany').textContent=items.length+' / '+beasts.length+' 只　·　'+(p.mode==='table'?'社区资料，待实机验证':'AI 神话示意插画')
      all('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===(p.mode||''))))
      $('#cards').innerHTML=!items.length?'<p>没有匹配的神兽，请调整筛选或重置。</p>':p.mode==='table'?table(items):'<div class="beastGrid">'+items.map(card).join('')+'</div>'
      tray()
    }
    function update(changes){
      Object.assign(p,changes)
      history.replaceState(null,'',url({}))
      paint()
    }
    for(const [key,id] of Object.entries({q:'bQuery',scope:'bScope',phase:'phase',use:'usage'}))$('#'+id).oninput=e=>update({[key]:e.target.value})
    $('#reset').onclick=()=>{history.replaceState(null,'',reset());Object.assign(p,{q:'',phase:'',scope:'',use:'',mode:''});grid()}
    all('[data-mode]').forEach(btn=>btn.onclick=()=>update({mode:btn.dataset.mode}))
    paint()
    if(lastGrid?.key===gridKey()){
      window.scrollTo(0,lastGrid.top)
      const wide=$('#cards .wide')
      if(wide)wide.scrollLeft=lastGrid.left
    }
    lastGrid=null
  }
  function gridKey(){return JSON.stringify([p.phase||'',p.q||'',p.scope||'',p.use||'',p.mode||''])}
  function toggle(id){
    if(picks.includes(id))picks=picks.filter(k=>k!==id)
    else if(picks.length<4&&by(id)?.beast)picks.push(id)
    history.replaceState(null,'',url({}))
    if(p.compare)matrix()
    else {
      tray()
      for(const a of all('#cards a,.viewbar a')){
        const dest=new URLSearchParams(a.hash.slice(1))
        if(dest.get('view')==='beasts')a.href=url({id:dest.get('id'),compare:''})
      }
    }
  }
  app.onclick=event=>{
    if(!p.compare&&!p.id&&event.target.closest('#cards a,#tray a')){
      lastGrid={key:gridKey(),top:window.scrollY,left:$('#cards .wide')?.scrollLeft||0}
    }
    const btn=event.target.closest('[data-pick]')
    if(btn)toggle(btn.dataset.pick)
  }
  if(p.compare)matrix()
  else if(target)profile(target)
  else if(p.id)app.innerHTML='<p>未找到神兽档案。<a href="#view=beasts">返回画廊</a></p>'
  else grid()
}
