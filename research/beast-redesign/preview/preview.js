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
const artLabel=([,name,source])=>source+' / '+name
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
    </div><div class="ribbon" id="obtain" tabindex="-1">${dUnlock}</div>`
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
    <div class="film">${gallery.map(([id,name],i)=>`<button data-art="${i}" aria-label="${name}"><img src="${local[id]}" alt=""><span>${name}</span></button>`).join('')}</div>`,true)
  showArtwork(index)
}
modal.addEventListener('keydown',e=>{
  if(modal.querySelector('.jadeSwitch')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    const current=Number($('.jadeSwitch [aria-pressed=true]').dataset.jade)
    openJade((current+wearers.length+(e.key==='ArrowRight'?1:-1))%wearers.length)
    return
  }
  if(!modal.querySelector('.film')||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  showArtwork(currentArt+(e.key==='ArrowRight'?1:-1))
  modal.querySelector('[aria-pressed="true"]').focus()
})
const picture=`<button class="plate" data-zoom aria-label="放大朱雀示意插画">${img(z)}<span>AI 神话示意插画</span><i>${icon('expand')}</i></button>`
const title=`<div class="naming"><div class="kicker">卧龙　 /　 神兽</div><h1>朱雀</h1><em>Zhuque</em>${attr(z)}</div>`
const summary=`<p class="summary">召唤时，火浪从你所在的位置向四周散开。共鸣时，为自己和同伴的攻击附加炎属性。</p>`
const unlock=`<details class="unlock"><summary>首次获得 <b>本篇 · 第三节</b><span>查看战场</span></summary><p>${z.unlock}　${ext('http://127.0.0.1:4173/#type=field&id=eunuch','战场详情')}<br>具体触发时点待实机确认。 ${ref('beJa','获取依据')}</p></details><div class="extra">追加加护 <b>第五节 · 濮水烽烟起</b></div>`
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
 <article><h3>被动加护</h3><div><p>${z.favor}</p><small>效果摘选</small></div>${ref('bePhase','依据')}</article>
 </div></section>`
const myth=`<section id="myth" tabindex="-1"><div class="sectionHead"><h2>神话原型</h2><small>南方　 /　 朱鸟</small></div>
 <div class="essay"><div><h3>${z.title}</h3><p>${z.story}</p>${ref(z.book)}</div>
 <div><h3>${z.moreLore[0].title}</h3><p>${z.moreLore[0].text}</p>${ref('southSky')}</div></div>
 <small>古籍与游戏形象对读　 ·　 ${ext('https://www.metmuseum.org/art/collection/search/49529','延伸图证 · 西汉四神纹瓦当')}</small></section>`
// Research copy only. See README for editions and passage locators.
const four='https://www.dpm.org.cn/lemmas/244012.html'
const mansions='https://www.dpm.org.cn/lemmas/239601.html'
const well='https://gaj.beijing.gov.cn/jcbwg/zgdc/gjdjc/202007/t20200710_1945169.html'
// D only: research notes. Keep this independent of the published catalog.
const manualCN='https://www.gamecity.com.tw/manual/wolong/sc/'
const guideCN='https://www.gamersky.com/handbook/202302/1571115_'
const textCN='https://zh.wikisource.org/zh-hans/'
const extraDocs={
 controls:['官方说明书 · 动作详情',manualCN+'3000.html','简中 · 完全版','神兽召唤／神兽共鸣的操作表与消耗'],
 meter:['官方说明书 · 游戏系统',manualCN+'4000.html','简中 · 完全版','战斗画面中的神兽量表，四种累积方式'],
 flag:['官方说明书 · 牙旗选单',manualCN+'5000.html','简中 · 完全版','备战中的变更神兽与结义'],
 specs:['Game8 · 朱雀', 'https://game8.jp/wolong/516142','日语 · 2025-11-21','性能と効果、解放条件と加護追加'],
 jadeBook:['GAMECITY · 卧龙美术设定集','https://shop.gamecity.ne.jp/sp/goods/305425313600003001.htm','日语 · 2023-07-13','第二章「神獣・妖魔目録」简介，朱雀寄宿于玉'],
 bonds:['Team NINJA · 游戏系统','https://teamninja-studio.com/wolong/sch/system/','简中 · 本篇官网','神兽一节，与武将结义获得神兽'],
 journey:['游民星空 · 同行',guideCN+'22.shtml','简中 · 2023-03-02','第三节，救出甄宓后的同行者'],
 first:['游民星空 · 第三节',guideCN+'23.shtml','简中 · 2023-03-02','恶宦终伏诛，首领战末尾的解锁提示'],
 rescue:['游民星空 · 濮阳救援',guideCN+'52.shtml','简中 · 2023-03-02','濮水烽烟起开场，援救被困的夏侯惇'],
 fourth:['游民星空 · 第五节',guideCN+'55.shtml','简中 · 2023-03-02','濮水烽烟起，首领战前后与追加加护'],
 oath:['攻略データ · 第三节','https://dswiipspwikips3.jp/game-walkthroughs/wo-long-fallen-dynasty/missions/chapter3-3.html','日语 · 2024-10-29','王朝の澱み，关底奖励与结义成就'],
 oath2:['攻略データ · 第五节','https://dswiipspwikips3.jp/game-walkthroughs/wo-long-fallen-dynasty/missions/chapter5-1.html','日语 · 2023-05-09','水都に潜む暗流，首领战结尾的加护'],
 palace:['《后汉书·何进传》',textCN+'後漢書/卷69','古汉语 · 维基文库','卷六十九，何苗、袁绍屯兵朱雀阙下'],
 eye:['《三国志·夏侯惇传》',textCN+'三國志/卷09','古汉语 · 维基文库','卷九，太祖自徐州还段，左目负伤'],
 tailFeathers:['《梦溪笔谈》卷七','https://zh.wikisource.org/wiki/夢溪筆談_(四庫全書本)/卷07','古汉语 · 四库全书本','四方取象段，沈括讨论朱鸟的喙、嗉、翼和尾'],
 four:['故宫博物院 · 四神',four,'简中 · 馆方词条','四方、五行与守护寓意'],
 stars:['故宫博物院 · 四神将',mansions,'简中 · 馆方词条','南方朱雀七宿的次序'],
 well:['北京警察博物馆 · 戒火东井陶井栏',well,'简中 · 馆方说明','东汉陶井栏复制品，前壁图案与东井释义']
}
function doc(key){
  if(extraDocs[key])return extraDocs[key]
  const s=sources[key]
  return [s.title,s.url,s.language+' · '+s.edition,s.locator]
}
const cite=(key,label)=>ext(doc(key)[1],label||doc(key)[0])
const dChapters=[
 ['obtain','获取方式','获取'],['skills','战斗能力','战斗'],['favor','神兽加护','加护'],['story','故事背景','故事'],
 ['myth','神话原型','原型'],['patches','官方调整','调整'],['refs','资料来源','来源']
]
const dNav=`<div class="path chapters" role="navigation" aria-label="朱雀章节">
 <a href="#D/list">${icon('back')}神兽图鉴</a>
 <div>${dChapters.map(([id,label,short])=>`<button data-jump="${id}" aria-label="${label}"><span>${label}</span><i>${short}</i></button>`).join('')}</div></div>`
const dUnlock=`<details class="unlock"><summary>首次获得 <b>第三节 · 恶宦终伏诛</b></summary>
 <p>击败张让，与曹操结义后获得朱雀。在牙旗选择「备战 → 变更神兽」即可装备。</p>
 <div>${ext('http://127.0.0.1:4173/#type=field&id='+z.field,'战场详情')} ${cite('first','流程攻略')}</div></details>
 <details class="unlock"><summary>追加加护 <b>第五节 · 濮水烽烟起</b></summary>
 <p>唤醒夏侯惇，与夏侯兄弟结义后解锁第四项加护。绝技命中时获得威力提升。</p>
 <div><button class="external" data-jump="favor">查看加护 ↓</button> ${cite('fourth','流程攻略')}</div></details>`
const pads={'键鼠':['Z','X'],'PS':['△ + ○','□ + ×'],'Xbox':['Y + B','X + A']}
let controller='键鼠'
function combatGuide(){
 return `<section id="skills" tabindex="-1">
 <div class="sectionHead"><h2>战斗能力</h2>
 <div class="inputs" role="group" aria-label="查看不同平台的默认按键"><small>默认按键</small>${Object.keys(pads).map(key=>`<button data-pad="${key}" aria-pressed="${key===controller}">${key}</button>`).join('')}</div></div>
 <div class="meter"><p>神兽量表蓄满后，可选<strong>召唤或共鸣</strong>，两者都会清空量表。</p>${videoLink}</div>
 <div class="choices">
 <article><div><h3>神兽召唤</h3><kbd aria-live="polite">${pads[controller][0]}</kbd></div>
 <h4>陷入包围时，用火浪扫过四周</h4>
 <p>火浪从你所在的位置向外扩散，能同时打到身前和身后的敌人。</p>
 <p class="effect"><b>士气 ≥ 10</b>触发追加攻击。低士气也能召唤。</p></article>
 <article><div><h3>神兽共鸣</h3><kbd aria-live="polite">${pads[controller][1]}</kbd></div>
 <h4>准备连续进攻时，为全队附炎</h4>
 <p>你和友军武将的武器获得炎属性。趁敌人露出破绽时发动，接下来的连续攻击都能受益。</p>
 <p class="effect"><b>共鸣期间</b>提高对敌人的体力伤害，加快异常状态累积。</p></article>
 </div>
 <details class="mechanics"><summary>怎么装备朱雀、积累神兽量表？</summary>
 <p>在牙旗打开「备战 → 变更神兽」，选择朱雀。攻击命中、被击中、击败敌人或成功发动绝脉都能积累神兽量表。</p>
 <p>朱雀的召唤与共鸣均不会被五行相克抵消。</p>
 <div class="citations">${cite('flag','变更神兽')} ${cite('meter','量表规则')} ${cite('controls','操作说明')} ${cite('specs','士气与共鸣')} ${ref('beEn','五行相克')}</div></details></section>`
}
// Display a single set of community values. Research comparisons stay in zhuque-review.md.
const favors=[
 ['施放火行奇术','气势消耗','−3% 至 −6%'],
 ['普通攻击命中','气势获得量','+3.5%'],
 ['攻击动作中','承受的气势伤害','−3.5%'],
 ['绝技命中','第五节追加','威力上升']
]
const dFavor=`<section id="favor" tabindex="-1">
 <div class="sectionHead"><h2>神兽加护</h2>${cite('specs','Game8 · 加护数据')}</div>
 <p class="hint">装备朱雀即可获得前三项加护。通关第五节「濮水烽烟起」后，绝技命中还能触发威力上升。</p>
 <ul class="favorList">${favors.map(([when,effect,value],i)=>`<li class="favorLine"><span><i>0${i+1}</i>${when}</span><span>${effect}</span><strong>${value}</strong></li>`).join('')}</ul></section>`
// Portrait window and pendant centre are in the original artbook pixel coordinates.
const wearers=[
 {id:'cao',name:'曹操',file:'045',frame:[198,56,600,415],point:[506,605,90],place:'白珠串下，垂在衣摆前',desc:'顺着腰带上的红绳往下看，白珠串下方悬着一枚朱红色玉佩。'},
 {id:'dun',name:'夏侯惇',file:'048',frame:[261,47,580,401],point:[553,457,77],place:'腰带交叠处，红绳上方',desc:'两条腰带在身前交叠，玉佩贴在腰带上，红绳从下方垂落。'},
 {id:'yuan',name:'夏侯渊',file:'051',study:'yuanStudy',frame:[197,52,600,415],point:[209,497,62],place:'正面设定图中，系在腰侧',desc:'立绘中手臂遮住了腰间。看设定图左侧的正面造型，红绳系着玉佩，旁边垂着蓝色的绳结。'}
].filter(p=>local[p.id]&&local[p.study||p.id])
function jadeView(p,type){
 const [x,y,size]=p.point
 const portrait=type==='face',study=!portrait&&p.study
 const [w,h]=study?[1600,900]:[1024,1080]
 const box=portrait?p.frame:type==='detail'?[x-size/2,y-size/2,size,size]:[0,0,w,h]
 const pointer=type==='full'?`<circle cx="${x}" cy="${y}" r="${size*.52}" fill="none" stroke="#ffdb8c" stroke-width="3"/>`:''
 return `<svg class="j-${type}" aria-hidden="true" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid ${type==='full'?'meet':'slice'}"><image width="${w}" height="${h}" href="${local[study||p.id]}"/>${pointer}</svg>`
}
const jadeCrest=local.crest?`<img src="${local.crest}" alt="朱雀纹章">`:''
const jadeStudy=wearers.length?`<div class="wearers">${wearers.map((p,i)=>`<button data-jade="${i}" aria-label="查看${p.name}的玉佩位置"><span class="j-figure">${jadeView(p,'face')}${jadeView(p,'detail')}</span>
 <span class="j-name">${p.name} ${icon('expand')}</span><small>${p.place}</small></button>`).join('')}</div>`:''
function openJade(index){
 const p=wearers[index]
 const title=p.name+' · '+(p.study?'造型设定':'游戏立绘')
 const content=`<div class="jadeInspect">
 <div class="jadeOriginal">${jadeView(p,'full')}</div>
 <div class="jadeInfo"><small>数字画集 / ${title}</small><h3>${p.name}的佩玉</h3>
 <p>${p.desc}</p>
 <div class="jadePair"><div>${jadeView(p,'detail')}佩玉局部</div>${jadeCrest?`<div>${jadeCrest}朱雀纹章</div>`:''}</div>
 <div class="jadeSwitch">${wearers.map((other,i)=>`<button data-jade="${i}" aria-pressed="${i===index}">${other.name}</button>`).join('')}</div></div></div>`
 if(modal.open){
   $('dialog article').innerHTML=content
   $('.jadeSwitch [aria-pressed=true]').focus({preventScroll:true})
 }else popup(content)
 modal.setAttribute('aria-label',p.name+'的佩玉与朱雀纹章')
}
modal.addEventListener('close',()=>modal.setAttribute('aria-label','图像与档案预览'))
function artInset(id,caption){
 const index=gallery.findIndex(row=>row[0]===id)
 if(!localHero||index<0)return ''
 return `<button class="insetArt" data-gallery="${index}" aria-label="放大朱雀${gallery[index][1]}"><img src="${local[id]}" alt="朱雀 · ${gallery[index][1]}"><span>${caption} ${icon('expand')}</span></button>`
}
const dStory=`<section id="story" tabindex="-1">
 <div class="sectionHead"><h2>故事背景</h2>${cite('jadeBook','美术设定集')}</div>
 <div class="jadeLead">${jadeCrest}<div><h3>曹操腰间的朱雀</h3>
 <p>《卧龙》里的神兽寄宿在玉中。曹操腰间的白珠串下，悬着一枚朱雀玉佩。与他结义后，你便能召唤朱雀。</p>
 <p>夏侯惇、夏侯渊的佩玉也有同样的展翅鸟纹。与两人结义后，朱雀会赋予你新的加护。${jadeStudy?'点开人物，查看佩玉的位置与纹样。':''}</p></div></div>
 ${jadeStudy}
 <div class="chronicle">
 ${artInset('scene','场景原画')}
 <div><h3>两次结义</h3><small>展开查看关卡剧情与史书记载</small>
 <details><summary><b>第三节</b>追查妖丹，与曹操结义</summary>
 <p>救出甄宓后，袁绍护送她离开。你与曹操继续追查妖丹，深入张让府邸。击败张让后，你与曹操结义，朱雀也从此能为你助战。</p>
 <aside><b>史书里的「朱雀」</b>《后汉书·何进传》写到何苗、袁绍领兵讨伐宦官，曾在朱雀阙下驻军。这里的「朱雀」是宫阙名，和游戏中出现的神兽同名。</aside>
 <div class="citations">${ext('http://127.0.0.1:4173/#type=person&id=cao','曹操档案')} ${cite('oath','结义与朱雀')} ${cite('palace')}</div></details>
 <details><summary><b>第五节</b>濮阳城中的一箭</summary>
 <p>夏侯惇孤军深入，被困濮阳。你和夏侯渊进城救他，却发现他被带有魔气的箭射中眼睛，已经失去神志。你不得不与他交手，击败他后才将他唤醒。战后，你与夏侯惇、夏侯渊结义，朱雀的第四项加护随之开启。</p>
 <aside><b>史书里的眼伤</b>《三国志》记载，夏侯惇跟随曹操征讨吕布时，被流矢射伤左眼。游戏保留了这处眼伤，又让箭上的魔气引出了这场战斗。</aside>
 <div class="citations">${cite('rescue','入城救援')} ${cite('oath2','结义与加护')} ${cite('eye')}</div></details></div>
 </div></section>`
const dMyth=`<section id="myth" tabindex="-1">
 <div class="sectionHead"><h2>神话原型</h2><small>四象　 /　 南方</small></div>
 <article class="lead">
 <h3>朱雀，南方的守护神</h3>
 <p>朱雀是中国古代四象之一，与青龙、白虎、玄武分守四方。古人将南方七宿连成鸟形，称作「朱鸟」。《淮南子·天文训》把朱鸟与南方、夏季和火写在一起。《卧龙》里的朱雀属火，召唤时向四周放出火浪，也呼应了这层联系。</p>
 <div class="citations">${cite('four')} ${cite('stars')} ${ref('sky')}</div></article>
 <div class="feathers">${artInset('sketch','造型设定')}
 <article><small>从游戏造型看古人的疑问</small><h3>朱雀就是凤凰吗？</h3>
 <p>${localHero&&local.sketch?'画中的朱雀拖着长长的尾羽，弯出一道弧线。':''}宋代沈括记下过把朱鸟看作凤鸟的说法，却恰好对尾巴起了疑心。</p>
 <p>他在《梦溪笔谈》里写道，南方七宿有喙、有嗉、有翼，偏偏看不见尾巴。他由此猜想，古人取象的会不会是鹌鹑？单凭长尾和羽色，很难断定古人说的朱鸟就是凤凰。</p>
 ${cite('tailFeathers','沈括《梦溪笔谈》卷七')}</article></div>
 <div class="lodges"><span>南方七宿</span><ol aria-label="南方七宿，按次序排列">${[...'井鬼柳星张翼轸'].map((x,i)=>`<li>${x}<small>${['','','鸟喙','鸟颈','嗉囊','飞羽',''][i]}</small></li>`).join('')}</ol></div>
 <div class="essay">
 <article><small>星宿　 /　 天官书</small><h3>从鸟喙到双翼</h3>
 <p>《史记·天官书》把这片天空叫作「南宫朱鸟」。书中的「七星」就是上图的星宿，对应鸟颈，翼宿则对应飞羽。《索隐》又引《尔雅》解释，柳是鸟喙，张是储存食物的嗉囊。</p>${ref('southSky','《史记·天官书》及《索隐》')}</article>
 <article><small>器物　 /　 东汉</small><h3>属火的朱雀，为什么在救火图里？</h3>
 <p>北京警察博物馆展出的一件东汉陶井栏复制品上，朱雀站在提水救火的人身旁。七宿之首的井宿又叫「东井」。按馆方的解释，人们在属火的朱雀身上找到一口天井，寄托了以水制火的愿望。</p>${cite('well')}</article>
 </div></section>`
const books=[
 ['操作与战斗',['controls','meter','flag','beEn','videoBase']],
 ['神兽加护',['specs']],
 ['神兽与佩玉',['jadeBook','bonds','beJa']],
 ['战场与结义',['journey','first','oath','rescue','fourth','oath2']],
 ['史书与神话',['palace','eye','sky','southSky','tailFeathers','four','stars','well']],
 ['形象与属性',['beCn','artzhuque']]
]
const dEnd=`<section id="patches" tabindex="-1"><div class="sectionHead"><h2>官方调整</h2>${ref('balancecn','Team NINJA 公告')}</div>
 <div class="patchRow"><b>Ver. ${z.balance.version}</b><time>${z.balance.date}</time><span>神兽召唤释放的羽毛数量增加。</span></div></section>
 <section id="refs" tabindex="-1"><div class="sectionHead"><h2>资料来源</h2><small>按主题查阅</small></div>
 <p class="hint">操作依据完全版官方说明书。关卡与加护参考玩家攻略，尚未实机复核。攻略日期为文章发布或更新日期。</p>
 ${books.map(([name,keys])=>`<details><summary>${name}</summary>${keys.map(key=>`<div class="record">${cite(key)} <small>${doc(key)[2]}<br>${doc(key)[3]}</small></div>`).join('')}</details>`).join('')}
 ${localHero?`<details><summary>朱雀画集与立绘</summary>${gallery.map((item,i)=>`<div class="record"><button class="external" data-gallery="${i}">${artLabel(item)} ⤢</button><small>${item[3]}</small></div>`).join('')}${wearers.map((p,i)=>`<div class="record"><button class="external" data-jade="${i}">${p.name} · 佩玉对照 ⤢</button><small>art_${p.file}.png${p.study?'、art_053.png':''}</small></div>`).join('')}<p><small>原画仅供本机预览。${local.backdrop?'横幅的城景来自 art_040.png，仅作装饰。':''}场景原画不对应特定剧情节点。</small></p></details>`:'<small>本站插画为 AI 神话示意。</small>'}
 </section>
 <footer><button data-peek="xiezhi">同为火行 · 獬豸 →</button>${ext('http://127.0.0.1:4173/#view=beasts&compare=1&pick=zhuque,xiezhi','对比朱雀与獬豸')}</footer>`
function highlightChapter(){
 if(mode!=='D'||page!=='zhuque')return
 const edge=$('.chapters').getBoundingClientRect().bottom+24
 const active=dChapters.filter(([key])=>document.getElementById(key).getBoundingClientRect().top<=edge).at(-1)
 const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2
 const key=atEnd?(document.activeElement.id==='patches'?'patches':'refs'):active?.[0]
 for(const btn of document.querySelectorAll('.chapters button')){
  if(btn.dataset.jump===key)btn.setAttribute('aria-current','location')
  else btn.removeAttribute('aria-current')
 }
}
addEventListener('scroll',highlightChapter,{passive:true})
new ResizeObserver(([entry])=>{
 document.body.style.setProperty('--bar-height',entry.target.offsetHeight+'px')
 highlightChapter()
}).observe($('#bar'))
const comparisonTail=()=>`<section id="patches" tabindex="-1"><div class="sectionHead"><h2>官方调整</h2>${ref('balancecn','官方公告')}</div>
 <p><b>Ver. ${z.balance.version}</b>　<small>${z.balance.date}</small>　${z.balance.summary}</p></section>
 <section id="refs" tabindex="-1"><div class="sectionHead"><h2>资料来源</h2></div>

 ${[['形象与属性',z.refs.identity],['首次获得',z.refs.unlock],['召唤与共鸣',['beManual','beEn']],['加护摘选',['beJa']],['神话原型',[z.book,'southSky']]].map(([s,keys])=>`<details><summary>${s}</summary>${keys.map(k=>`<div>${ref(k)} <small>${sources[k].language} · ${sources[k].edition}</small></div>`).join('')}</details>`).join('')}
 <p><small>玩法按社区资料整理，尚待实机验证。本站插画为 AI 神话示意。演示链接为玩家视频，版本未知。</small></p></section>
 <footer><button data-peek="xiezhi">同为火行 · 獬豸 →</button>${ext('http://127.0.0.1:4173/#view=beasts&compare=1&pick=zhuque,xiezhi','在原站对比两只神兽')}</footer>`
function detail(){
  if(mode==='D'){
    main.innerHTML=`<div class="wrap dossier">${dNav}${panorama()}${combatGuide()}${dFavor}${dStory}${dMyth}${dEnd}</div>`
    return
  }
  const head=mode==='A'?`<div class="hero">${picture}<div class="inscription">${title}<p>${short.zhuque}</p><button data-jump="skills">查阅能力 ↓</button></div></div>
  <div class="ribbon">${unlock}</div>${myth}${abilities}`:mode==='B'?
  `<div class="spread"><aside>${picture}${title}${unlock}${mythLink}</aside><div class="quick">${abilities}<div class="decision"><b>实战选择</b><p>${z.tip}</p></div></div></div>${myth}`:
  `<div class="folio">${picture}<div class="intro">${title}${summary}${unlock}${mythLink}</div></div>${abilities}${myth}`
  main.innerHTML=`<div class="wrap dossier">${tinyNav.replace('#scheme/','#'+mode+'/')}${head}${comparisonTail()}</div>`
}
function render(){
  if(modal.open)modal.close()
  if(page==='list'&&mode!=='all')listScroll=scrollY
  const [a,b,requested]=location.hash.slice(1).split('/')
  const anchor=requested==='dispute'?(a==='D'?'favor':'refs'):requested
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
  if(page==='zhuque'&&mode!=='all'&&['skills','myth','patches','refs',...(mode==='D'?['story','favor','obtain']:[])].includes(anchor)){
    const section=document.getElementById(anchor)
    section.focus({preventScroll:true})
    section.scrollIntoView()
  }
  highlightChapter()
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(e.target===modal||el?.classList.contains('close'))return modal.close()
  if(!el)return
  const d=el.dataset
  if(d.jade!==undefined)return openJade(Number(d.jade))
  if(d.art!==undefined)return showArtwork(Number(d.art))
  if(d.gallery!==undefined)return openGallery(Number(d.gallery))
  if(d.zoom!==undefined&&mode==='D'&&localHero)return openGallery()
  if(d.pad){
    controller=d.pad
    document.querySelectorAll('[data-pad]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.pad===controller))
    document.querySelectorAll('.choices kbd').forEach((key,i)=>key.textContent=pads[controller][i])
    return
  }
  if(d.jump){
    if(mode==='D')history.replaceState(null,'',route(mode,page)+'/'+d.jump)
    const block=document.getElementById(d.jump)
    block.focus({preventScroll:true})
    block.scrollIntoView({block:'start'})
    highlightChapter()
    block.animate([{backgroundColor:'rgba(204,154,70,.22)'},{backgroundColor:'transparent'}],{duration:1100})
  }else if(d.zoom!==undefined)popup(`${img(z)}<p>朱雀　·　AI 神话示意插画　 ${ref('artzhuque','查看游戏图鉴')}</p>`,true)
  else if(d.phase!==undefined){filter=d.phase;paint()}
  else if(d.peek)peek(rows.find(r=>r.id===d.peek))
  else if(d.reset!==undefined){filter=chapter=query='';list()}
})
history.scrollRestoration='manual'
addEventListener('hashchange',render)
render()
