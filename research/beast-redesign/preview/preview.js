const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const schemes={A:'艺术图鉴',B:'游戏速查',C:'综合典藏',D:'暗金典藏'}
const aim={A:'从形象与传说读起',B:'先查获取条件和能力',C:'看图辨认，查阅玩法与原型'}
const phase={wood:'木',fire:'火',metal:'金',water:'水',earth:'土'}
const scope={本篇:'本篇',DLC1:'逐鹿中原',DLC2:'称霸江东',DLC3:'风起荆襄'}
const z=rows.find(r=>r.id==='zhuque')
const short={qinglong:'恢复全队体力，留场持续治疗',zhuque:'从自身向四周释放火浪',baihu:'短暂随行，协助追击敌人',xuanwu:'持续释放寒气，向近敌发射冰弹',qilin:'在前方升起多根岩柱',baize:'探知附近敌人，向目标发射冰柱',tengshe:'向周围散毒，施加异常状态',xiezhi:'跟随你移动，短暂参战',bixie:'留在原地，反复降雷',yinglong:'主动横扫，或保留满量表复生',feilian:'用旋风聚拢敌人，随后追击',kunpeng:'吸取附近敌人的气势，再掀巨浪',cheng:'骑乘疾驰，暂时提高体力上限'}
const art=key=>window.art?.[key]||key
const img=(b,c='')=>`<img class="${c}" src="${art(b.id+'.webp')}" alt="${b.zh} · AI 神话示意插画">`
const attr=b=>`<span class="element ${b.phase||''}">${phase[b.phase]?phase[b.phase]+'行':'五行待核'}</span>`
const chap=b=>b.scope==='本篇'?b.unlock.split(' · ')[0]:scope[b.scope]
const ext=(u,t)=>`<a class="external" href="${u}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`
const ref=(key,t=sources[key].title)=>ext(sources[key].url,t)
const icon=(name)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65"><path d="${({expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',search:'M18 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0m-2 6 6 6',back:'M20 12H4m7-7-7 7 7 7',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',go:'M3 12h17m-7-7 7 7-7 7'})[name]}"/></svg>`
let mode,page,filter='',query='',chapter='',listScroll=0
const route=(m,p)=>'#'+m+'/'+p
const link=(m,p,text,active=false)=>`<a href="${route(m,p)}" ${active?'aria-current="page"':''}>${text}</a>`
function header(){
  const links=Object.keys(schemes).map(m=>link(m,page,`<b>${m}</b><span>${schemes[m]}</span>`,mode===m)).join('')
  $('#bar').innerHTML=`<div class="nav"><a class="logo" href="${route('all',page)}"><i>卧</i><strong>WolongHub</strong></a>
    <nav>${link('all',page,icon('grid')+'总览',mode==='all')}${links}</nav>
    <div class="toggle">${link(mode,'list','图鉴列表',page==='list')}${link(mode,'zhuque','朱雀详情',page==='zhuque')}</div></div>`
}
function overview(){
  main.innerHTML=`<div class="wrap"><div class="overTitle"><div><div class="kicker">WOLONGHUB　 /　 设计评审</div>
  <h1>神兽图鉴 <span>·</span> ${page==='list'?'列表页':'朱雀篇'}</h1></div><p>选择一版进入体验，顶部可随时切换。</p></div>
  <a class="feature" href="${route('D',page)}">${cover(z)}<div><small>本轮方案</small><h2>D　暗金典藏</h2></div><span>暗金横幅 · 玩法速查 · 原型总览</span>${icon('go')}</a>
  <div class="overGrid">${Object.entries(schemes).filter(([m])=>m!=='D').map(([m,title])=>`<a class="sample" href="${route(m,page)}">
   <div><b>${m}</b><h2>${title}</h2>${icon('go')}</div><img src="${art(m+'-'+page+'.jpg')}" alt="${title}首屏预览">
   <p>${aim[m]}</p></a>`).join('')}</div>
   <div class="overFoot"><span>${localHero?'D 版朱雀使用本机画集，其他预览保留 AI 示意插画':'四版共用现有 AI 示意插画与档案'}</span>${link('all',page==='list'?'zhuque':'list',page==='list'?'对照朱雀详情 →':'对照图鉴列表 →')}</div></div>`
}
function list(){
  main.innerHTML=`<div class="wrap library">
  <div class="shelf"><div><div class="kicker">WO LONG　 /　 DIVINE BEASTS</div><h1>神兽图鉴</h1></div>
  <small>本篇与三部 DLC　 ·　 ${mode==='D'&&localHero?'朱雀为画集原画，其余为 AI 示意':'AI 神话示意插画'}</small></div>
  <div class="controls"><label>${icon('search')}<input aria-label="查找神兽" type="search" placeholder="查名称、特性或战场"></label>
  <div class="phases">${['',...Object.keys(phase),'unknown'].map(k=>`<button data-phase="${k}">${phase[k]||(!k?'全部':'待核')}</button>`).join('')}</div>
  <select aria-label="选择篇章"><option value="">全部篇章</option>${Object.entries(scope).map(([k,s])=>`<option value="${k}">${s}</option>`).join('')}</select>
  <small id="total" aria-live="polite"></small></div><div id="results"></div></div>`
  $('input').value=query
  $('select').value=chapter
  $('input').oninput=e=>{query=e.target.value;paint()}
  $('select').onchange=e=>{chapter=e.target.value;paint()}
  paint()
}
function paint(){
  document.querySelectorAll('[data-phase]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.phase===filter))
  const items=rows.filter(b=>(!filter||filter===(b.phase||'unknown'))&&(!chapter||chapter===b.scope)&&
    query.toLowerCase().trim().split(/\s+/).every(w=>[b.zh,b.ja,b.en,b.tags.join(' '),b.unlock,b.favor,b.summon,b.resonate,b.boost,b.story,b.note,b.phase&&phase[b.phase]+'行',short[b.id],b.id==='xiezhi'?'解豸':''].join(' ').toLowerCase().includes(w)))
  $('#total').textContent=items.length+' / '+rows.length
  const cards=items.map(b=>{
    const name=`<div class="cardName"><h2>${b.zh}</h2><small>${b.en}</small></div>`
    const inner=mode==='B'?`<div class="rowTitle">${img(b)}${name}</div>${attr(b)}<span>${chap(b)}</span><span>${short[b.id]}</span><span>${b.resonate?.split(' · ')[0]||'待核'}</span><span>${b.favor.split('。')[0]}</span>`:
    `${mode==='D'?cover(b):img(b)}<div class="cardText"><div>${name}${attr(b)}</div><p>${short[b.id]}</p><small>${scope[b.scope]}${b.scope==='本篇'?' · '+chap(b):''}</small>${icon('go')}</div>`
    return b===z?`<a class="entry" href="${route(mode,'zhuque')}">${inner}</a>`:`<button class="entry" data-peek="${b.id}" aria-label="速览${b.zh}">${inner}</button>`
  }).join('')
  $('#results').innerHTML=items.length?`${mode==='B'?'<div class="rowLabels"><span>神兽</span><span>五行</span><span>获取进度</span><span>召唤特性</span><span>共鸣</span><span>加护摘选</span></div>':''}<div class="cards">${cards}</div>`:
    '<div class="empty">没有符合条件的神兽。 <button data-reset>清除筛选</button></div>'
}
function popup(content,full=false){
  modal.className=full?'full':''
  $('dialog article').innerHTML=content
  modal.showModal()
}
function peek(b){
  popup(`${img(b)}<div class="peek"><small>AI 神话示意插画</small><h2>${b.zh}　${attr(b)}</h2><p>${b.summon}</p><p>共鸣　${b.resonate||'效果待核'}</p><p>加护摘选　${b.favor}</p><details><summary>获取线索 · 含关卡信息</summary>${b.unlock}</details>${ext('http://127.0.0.1:4173/#view=beasts&id='+b.id,'打开现有完整档案')}</div>`)
}
const local=window.localZhuque||{}
const gallery=[
  ['flight','游戏立绘','数字画集','art_131.png'],
  ['sketch','造型设定','数字画集','art_132.png'],
  ['scene','场景原画','数字画集','art_005.png']
].filter(([id])=>local[id])
const artLabel=([,name,source])=>source+'/'+name
const thumbLabel=item=>item[0]==='flight'?artLabel(item):item[1]
const localHero=local.flight
function cover(b){
  if(b!==z||!localHero)return img(b)
  return `<img class="nativeCover" src="${localHero}" alt="朱雀 · ${artLabel(gallery[0])}">`
}
function panorama(){
  const crest=local.crest?`<img class="crest" src="${local.crest}" alt="朱雀纹章">`:''
  const fire=local.fire?`<img src="${local.fire}" alt="">`:''
  const heading=`<div class="naming"><div class="kicker">卧龙　 /　 神兽</div>
    <div class="calligraphy"><h1>朱雀</h1>${crest}</div><em>Zhuque</em>
    <span class="element fire">${fire}火行</span></div>`
  const layer=localHero?`<button class="plate flight" data-zoom aria-label="打开朱雀原画图集，共 ${gallery.length} 张">
    ${local.backdrop?`<img class="mist" src="${local.backdrop}" alt="">`:''}${cover(z)}
    <span>${icon('grid')} 画集原图 · ${gallery.length} 张</span><i>${icon('expand')}</i></button>`:picture
  return `<div class="hero">${layer}
    <div class="inscription">${heading}<p>${short.zhuque}</p><button data-jump="skills">查阅能力 ↓</button></div>
    </div><div class="ribbon">${unlock}</div>`
}
let currentArt=0
function showArtwork(index){
  currentArt=(index+gallery.length)%gallery.length
  const [id]=gallery[currentArt]
  const label=artLabel(gallery[currentArt])
  const photo=$('.artstage img')
  photo.src=local[id]
  photo.alt='朱雀 · '+label
  photo.className=id
  $('.caption').textContent=label+'　 '+(currentArt+1)+' / '+gallery.length
  modal.querySelectorAll('[data-art]').forEach((item,i)=>item.setAttribute('aria-pressed',i===currentArt))
}
function openGallery(index=0){
  popup(`<div class="artstage"><img alt=""></div><div class="caption" aria-live="polite"></div>
    <div class="film">${gallery.map((item,i)=>`<button data-art="${i}" aria-label="${thumbLabel(item)}"><img src="${local[item[0]]}" alt=""><span>${thumbLabel(item)}</span></button>`).join('')}</div>`,true)
  showArtwork(index)
}
modal.addEventListener('keydown',e=>{
  if(!modal.querySelector('.film')||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  showArtwork(currentArt+(e.key==='ArrowRight'?1:-1))
  modal.querySelector('[aria-pressed="true"]').focus()
})
const picture=`<button class="plate" data-zoom aria-label="放大朱雀示意插画">${img(z)}<span>AI 神话示意插画</span><i>${icon('expand')}</i></button>`
const title=`<div class="naming"><div class="kicker">卧龙　 /　 神兽</div><h1>朱雀</h1><em>Zhuque</em>${attr(z)}</div>`
const summary=`<p class="summary">召唤时，火浪从你所在的位置向四周散开。共鸣时，为自己和同伴的攻击附加炎属性。</p>`
const unlock=`<details class="unlock"><summary>首次获得 <b>本篇 · 第三节</b><span>查看战场</span></summary><p>${z.unlock}　${ext('http://127.0.0.1:4173/#type=field&id=eunuch','战场详情')}<br>具体触发时点待实机确认。 ${ref('beJa','获取依据')}</p></details><div class="extra">追加加护 <b>解锁条件待核</b></div>`
const mythLink=`<button class="mythLink" data-jump="myth">朱鸟与朱雀，有何渊源？ ${icon('go')}</button>`
const tinyNav=`<div class="path"><a href="#scheme/list">${icon('back')} 神兽图鉴</a><div>
  <button data-jump="skills">战斗能力</button><button data-jump="myth">神话原型</button><button data-jump="patches">官方调整</button><button data-jump="refs">资料来源</button></div></div>`
const video=z.media.find(m=>m.start!==undefined)
const videoLink=ext(sources[video.source].url+'&t='+video.start+'s','玩家演示 03:44')
const abilities=`<section id="skills" tabindex="-1">
 <div class="sectionHead"><h2>战斗能力</h2>${videoLink}</div>
 <div class="rule">量表蓄满后，可选择召唤或共鸣，发动后清空量表。 ${ref('beManual','官方手册')}</div>
 <div class="skills">
 <article><h3>神兽召唤</h3><div><p>${z.summon}</p><p class="boost"><b>士气 ≥ 10</b>${z.boost}</p></div>${ref('beEn','依据')}</article>
 <article><h3>神兽共鸣</h3><div><p>为自己与同伴的武器附加<strong>炎属性</strong>。</p><p>提高造成的伤害，加快敌人的异常状态累积。</p></div>${ref('beJa','依据')}</article>
 <article><h3>被动加护</h3><div><p>${z.favor}</p><small>效果摘选　·　<button data-jump="dispute">数值和术系有分歧</button></small></div>${ref('bePhase','依据')}</article>
 </div></section>`
const myth=`<section id="myth" tabindex="-1"><div class="sectionHead"><h2>神话原型</h2><small>南方　 /　 朱鸟</small></div>
 <div class="essay"><div><h3>${z.title}</h3><p>${z.story}</p>${ref(z.book)}</div>
 <div><h3>${z.moreLore[0].title}</h3><p>${z.moreLore[0].text}</p>${ref('southSky')}</div></div>
 <small>古籍与游戏形象对读　 ·　 ${ext('https://www.metmuseum.org/art/collection/search/49529','延伸图证 · 西汉四神纹瓦当')}</small></section>`
// Research copy only. See README for editions and passage locators.
const four='https://www.dpm.org.cn/lemmas/244012.html'
const mansions='https://www.dpm.org.cn/lemmas/239601.html'
const well='https://gaj.beijing.gov.cn/jcbwg/zgdc/gjdjc/202007/t20200710_1945169.html'
const expandedMyth=`<section id="myth" tabindex="-1" aria-labelledby="mythTitle">
 <div class="sectionHead"><h2 id="mythTitle">神话原型</h2><small>四象　 /　 南方</small></div>
 <article class="lead">
  <h3>朱雀，南方的守护神</h3>
  <p>朱雀是中国古代四象之一，与青龙、白虎、玄武分守四方。古人把南方七宿想象成一只展翅的赤鸟。《淮南子·天文训》称它为「朱鸟」，将它与南方、夏季和火联系在一起。</p>
  <div class="citations">${ext(four,'故宫博物院 · 四神')} ${ext(mansions,'故宫博物院 · 四神将')} ${ref('sky')}</div>
 </article>
 <div class="lodges"><span>南方七宿</span><ol aria-label="南方七宿">${[...'井鬼柳星张翼轸'].map(x=>`<li>${x}</li>`).join('')}</ol></div>
 <div class="essay">
  <article><small>星宿　 /　 天官书</small><h3>天上的朱雀，鸟喙在哪里？</h3>
   <p>沿着七宿从井、鬼数到柳，就找到了朱雀的喙。《史记·天官书》的《索隐》引《尔雅》解释了这层联系。再往后读，正文里的「七星」是鸟颈，翼宿是飞羽。一只鸟的轮廓就这样显现出来。</p>
   ${ref('southSky','《史记·天官书》及《索隐》')}</article>
  <article><small>器物　 /　 东汉</small><h3>朱雀为何出现在救火图里？</h3>
   <p>北京警察博物馆展出的一件东汉陶井栏复制品上，提水救火的人身旁站着朱雀。井栏上的「东井」指七宿之首的井宿。按馆方的解释，古人在属火的朱雀身上找到一口天井，寄托了以水制火的愿望。</p>
   ${ext(well,'北京警察博物馆 · 戒火东井陶井栏')}</article>
 </div>
 </section>`
const tail=()=>`<section id="patches" tabindex="-1"><div class="sectionHead"><h2>官方调整</h2>${ref('balancecn','官方公告')}</div>
 <p><b>Ver. ${z.balance.version}</b>　<small>${z.balance.date}</small>　${z.balance.summary}</p></section>
 <section id="refs" tabindex="-1"><div class="sectionHead"><h2>资料来源</h2></div>
 <p id="dispute" tabindex="-1"><b>加护分歧</b>　${z.note}</p>
 ${[['形象与属性',z.refs.identity],['首次获得',z.refs.unlock],['召唤与共鸣',['beManual',...z.refs.summon]],['加护摘选',z.refs.favor],['神话原型',[z.book,'southSky']]].map(([s,keys])=>`<details><summary>${s}</summary>${keys.map(k=>`<div>${ref(k)} <small>${sources[k].language} · ${sources[k].edition}</small></div>`).join('')}</details>`).join('')}
 ${mode==='D'?'<details><summary>四象与汉代图像</summary><div>'+ext(four,'故宫博物院 · 四神')+'</div><div>'+ext(mansions,'故宫博物院 · 四神将')+'</div><div>'+ext(well,'北京警察博物馆 · 戒火东井陶井栏')+'</div></details>':''}
 ${mode==='D'&&localHero?`<details><summary>朱雀画集与立绘</summary>${local.backdrop?'<div><small>横幅以游戏立绘叠加画集城景（art_040.png）。背景仅作装饰，不指代获取战场。</small></div>':''}${gallery.map((item,i)=>`<div><button class="external" data-gallery="${i}">${artLabel(item)}　⤢</button>　<small>${item[3]}</small></div>`).join('')}</details>`:''}
 <p><small>玩法按社区资料整理，尚待实机验证。${mode==='D'&&localHero?'原画及立绘来自本机素材库，仅作本地预览。':'本站插画为 AI 神话示意。'}演示链接为玩家视频，版本未知。</small></p></section>
 <footer><button data-peek="xiezhi">同为火行 · 獬豸 →</button>${ext('http://127.0.0.1:4173/#view=beasts&compare=1&pick=zhuque,xiezhi','在原站对比两只神兽')}</footer>`
function detail(){
  const head=mode==='A'?`<div class="hero">${picture}<div class="inscription">${title}<p>${short.zhuque}</p><button data-jump="skills">查阅能力 ↓</button></div></div>
  <div class="ribbon">${unlock}</div>${myth}${abilities}`:mode==='B'?
  `<div class="spread"><aside>${picture}${title}${unlock}${mythLink}</aside><div class="quick">${abilities}<div class="decision"><b>实战选择</b><p>${z.tip}</p></div></div></div>${myth}`:
  mode==='D'?`${panorama()}${abilities}${expandedMyth}`:
  `<div class="folio">${picture}<div class="intro">${title}${summary}${unlock}${mythLink}</div></div>${abilities}${myth}`
  main.innerHTML=`<div class="wrap dossier">${tinyNav.replace('#scheme/','#'+mode+'/')}${head}${tail()}</div>`
}
function render(){
  if(modal.open)modal.close()
  if(page==='list'&&mode!=='all')listScroll=scrollY
  const [a,b,anchor]=location.hash.slice(1).split('/')
  if(a!==mode)listScroll=0
  mode=Object.hasOwn(schemes,a)?a:'all'
  page=b==='list'?'list':'zhuque'
  document.body.className=mode==='D'?'D C':mode
  document.title=(schemes[mode]||'四版总览')+' · '+(page==='list'?'神兽图鉴':'朱雀')+' · WolongHub'
  header()
  if(mode==='all')overview()
  else if(page==='list')list()
  else detail()
  window.scrollTo(0,page==='list'&&mode!=='all'?listScroll:0)
  if(page==='zhuque'&&mode!=='all'&&['skills','myth','patches','refs','dispute'].includes(anchor)){
    const section=document.getElementById(anchor)
    section.focus({preventScroll:true})
    section.scrollIntoView()
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(e.target===modal||el?.classList.contains('close'))return modal.close()
  if(!el)return
  const d=el.dataset
  if(d.art!==undefined)return showArtwork(Number(d.art))
  if(d.gallery!==undefined)return openGallery(Number(d.gallery))
  if(d.zoom!==undefined&&mode==='D'&&localHero)return openGallery()
  if(d.jump){
    if(mode==='D')history.replaceState(null,'',route(mode,page)+'/'+d.jump)
    const block=document.getElementById(d.jump)
    block.focus({preventScroll:true})
    block.scrollIntoView({block:'start'})
    block.animate([{backgroundColor:'rgba(204,154,70,.22)'},{backgroundColor:'transparent'}],{duration:1100})
  }else if(d.zoom!==undefined)popup(`${img(z)}<p>朱雀　·　AI 神话示意插画　 ${ref('artzhuque','查看游戏图鉴')}</p>`,true)
  else if(d.phase!==undefined){filter=d.phase;paint()}
  else if(d.peek)peek(rows.find(r=>r.id===d.peek))
  else if(d.reset!==undefined){filter=chapter=query='';list()}
})
history.scrollRestoration='manual'
addEventListener('hashchange',render)
render()
