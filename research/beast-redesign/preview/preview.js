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
const icon=(name)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65"><path d="${({expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',search:'M18 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0m-2 6 6 6',back:'M20 12H4m7-7-7 7 7 7',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',go:'M3 12h17m-7-7 7 7-7 7'})[name]}"/></svg>`
let mode,page,filter='',query='',chapter='',listScroll=0
const route=(m,p)=>'#'+m+'/'+p
const link=(m,p,text,active=false)=>`<a href="${route(m,p)}" ${active?'aria-current="page"':''}>${text}</a>`
function header(){
  const links=Object.keys(schemes).map(m=>link(m,page==='qinglong'&&m!=='D'?'zhuque':page,`<b>${m}</b><span>${schemes[m]}</span>`,mode===m)).join('')
  $('#bar').innerHTML=`<div class="nav"><a class="logo" href="${route('all',page==='qinglong'?'zhuque':page)}"><i>卧</i><strong>WolongHub</strong></a>
    <nav>${link('all',page==='qinglong'?'zhuque':page,icon('grid')+'总览',mode==='all')}${links}</nav>
    <div class="toggle">${link(mode,'list','图鉴列表',page==='list')}${link(mode,'zhuque',mode==='D'?'朱雀':'朱雀详情',page==='zhuque')}${mode==='D'?link(mode,'qinglong','青龙',page==='qinglong'):''}</div></div>`
}
function overview(){
  main.innerHTML=`<div class="wrap"><div class="overTitle"><div><div class="kicker">WOLONGHUB　 /　 设计评审</div>
  <h1>神兽图鉴 <span>·</span> ${page==='list'?'列表页':'朱雀篇'}</h1></div><p>选择一版进入体验，顶部可随时切换。</p></div>
  <a class="feature" href="${route('D',page)}">${cover(z)}<div><small>本轮方案</small><h2>D　暗金典藏</h2></div><span>暗金横幅 · 玩法速查 · 原型总览</span>${icon('go')}</a>
  <div class="overGrid">${Object.entries(schemes).filter(([m])=>m!=='D').map(([m,title])=>`<a class="sample" href="${route(m,page)}">
   <div><b>${m}</b><h2>${title}</h2>${icon('go')}</div><img src="${art(m+'-'+page+'.jpg')}" alt="${title}首屏预览">
   <p>${aim[m]}</p></a>`).join('')}</div>
   <div class="overFoot"><span>${artNotice?'D 版'+artNotice:'四版共用现有 AI 示意插画与档案'}</span>${link('all',page==='list'?'zhuque':'list',page==='list'?'对照朱雀详情 →':'对照图鉴列表 →')}</div></div>`
}
function list(){
  main.innerHTML=`<div class="wrap library">
  <div class="shelf"><div><div class="kicker">WO LONG　 /　 DIVINE BEASTS</div><h1>神兽图鉴</h1></div>
  <small>本篇与三部 DLC　 ·　 ${mode==='D'&&artNotice?artNotice:'AI 神话示意插画'}</small></div>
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
    query.toLowerCase().trim().split(/\s+/).every(w=>[b.zh,b.ja,b.en,b.tags.join(' '),b.unlock,b.favor,b.summon,b.resonate,b.boost,b.story,b.note,b.phase&&phase[b.phase]+'行',short[b.id],mode==='D'?editions[b.id]?.search:'',b.id==='xiezhi'?'解豸':''].join(' ').toLowerCase().includes(w)))
  $('#total').textContent=items.length+' / '+rows.length
  const cards=items.map(b=>{
    const name=`<div class="cardName"><h2>${b.zh}</h2><small>${b.en}</small></div>`
    const inner=mode==='B'?`<div class="rowTitle">${img(b)}${name}</div>${attr(b)}<span>${chap(b)}</span><span>${short[b.id]}</span><span>${b.resonate?.split(' · ')[0]||'待核'}</span><span>${b.favor.split('。')[0]}</span>`:
    `${mode==='D'?cover(b):img(b)}<div class="cardText"><div>${name}${attr(b)}</div><p>${short[b.id]}</p><small>${scope[b.scope]}${b.scope==='本篇'?' · '+chap(b):''}</small>${icon('go')}</div>`
    return b===z||mode==='D'&&editions[b.id]?`<a class="entry" href="${route(mode,b.id)}">${inner}</a>`:`<button class="entry" data-peek="${b.id}" aria-label="速览${b.zh}">${inner}</button>`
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
const dragon=rows.find(r=>r.id==='qinglong')
const assets=window.localZhuque||{}
const covers={zhuque:assets.flight,qinglong:assets.dragon}
const illustrated=rows.filter(b=>covers[b.id]).map(b=>b.zh)
const artNotice=illustrated.length?illustrated.join('、')+'为画集原画，其余为 AI 示意':''
function cover(b){
  return covers[b.id]?`<img class="nativeCover ${b.id}" src="${covers[b.id]}" alt="${b.zh} · 数字画集 / 游戏立绘">`:img(b)
}
const illustration=b=>`<button class="plate" data-zoom aria-label="放大${b.zh}示意插画">${img(b)}<span>AI 神话示意插画</span><i>${icon('expand')}</i></button>`
const picture=illustration(z)
const title=`<div class="naming"><div class="kicker">卧龙　 /　 神兽</div><h1>朱雀</h1><em>Zhuque</em>${attr(z)}</div>`
const summary=`<p class="summary">召唤时，火浪从你所在的位置向四周散开。共鸣时，为自己和同伴的攻击附加炎属性。</p>`
const unlock=`<details class="unlock"><summary>首次获得 <b>本篇 · 第三节</b><span>查看战场</span></summary><p>${z.unlock}　${ext('http://127.0.0.1:4173/#type=field&id=eunuch','战场详情')}<br>具体触发时点待实机确认。</p></details><div class="extra">追加加护 <b>第五节 · 濮水烽烟起</b></div>`
const mythLink=`<button class="mythLink" data-jump="myth">朱鸟与朱雀，有何渊源？ ${icon('go')}</button>`
const tinyNav=`<div class="path"><a href="#scheme/list">${icon('back')} 神兽图鉴</a><div>
  <button data-jump="skills">战斗能力</button><button data-jump="myth">神话原型</button><button data-jump="patches">官方调整</button></div></div>`
const abilities=`<section id="skills" tabindex="-1">
 <div class="sectionHead"><h2>战斗能力</h2></div>
 <div class="rule">量表蓄满后，可选择召唤或共鸣，发动后清空量表。</div>
 <div class="skills">
 <article><h3>神兽召唤</h3><div><p>${z.summon}</p><p class="boost"><b>士气 ≥ 10</b>${z.boost}</p></div></article>
 <article><h3>神兽共鸣</h3><div><p>为自己与同伴的武器附加<strong>炎属性</strong>。</p><p>提高造成的伤害，加快敌人的异常状态累积。</p></div></article>
 <article><h3>被动加护</h3><div><p>${z.favor}</p><small>效果摘选</small></div></article>
 </div></section>`
const myth=`<section id="myth" tabindex="-1"><div class="sectionHead"><h2>神话原型</h2><small>南方　 /　 朱鸟</small></div>
 <div class="essay"><div><h3>${z.title}</h3><p>${z.story}</p></div>
 <div><h3>${z.moreLore[0].title}</h3><p>${z.moreLore[0].text}</p></div></div>
</section>`
const relatedBeast=`<footer><button data-peek="xiezhi">同为火行 · 獬豸 →</button></footer>`
const pads={'键鼠':['Z','X'],'PS':['△ + ○','□ + ×'],'Xbox':['Y + B','X + A']}
let controller='键鼠'
modal.addEventListener('close',()=>modal.setAttribute('aria-label','图像与档案预览'))
let current
modal.addEventListener('keydown',e=>current?.keydown(e))

// Keep the art, chapter list and viewer state local to the selected entry.
function makeDossier(beast,local,entry){
const name=beast.zh
const gallery=entry.gallery.filter(([id])=>local[id])
const artLabel=([,name,source])=>source+' / '+name
const localHero=local.flight
const jadeCrest=local.crest?`<img src="${local.crest}" alt="${name}纹章">`:''
function panorama(){
  const heading=`<div class="naming">
    <div class="calligraphy"><h1>${name}</h1><span class="phaseSeal">${phase[beast.phase]}行</span></div>
    <div class="heroSignature"><em lang="en">${beast.en}</em>${jadeCrest}</div></div>`
  const layer=localHero?`<button class="plate flight" data-zoom aria-label="打开${name}原画图集，共 ${gallery.length} 张">
    ${local.backdrop?`<img class="mist" src="${local.backdrop}" alt="">`:''}${cover(beast)}
    <span>${icon('grid')} 画集原图 · ${gallery.length} 张</span><i>${icon('expand')}</i></button>`:illustration(beast)
  return `<div class="hero">${layer}
    <div class="inscription">${heading}
      <dl class="heroMoves"><dt>召唤</dt><dd>${entry.moves[0]}</dd><dt>共鸣</dt><dd>${entry.moves[1]}</dd></dl>
      <button data-jump="skills">查阅能力 ↓</button>
    </div>
    </div><div class="ribbon" id="obtain" tabindex="-1">${dUnlock}</div>`
}
let currentArt=0
function showArtwork(index){
  currentArt=(index+gallery.length)%gallery.length
  const [id]=gallery[currentArt]
  const label=artLabel(gallery[currentArt])
  const photo=$('.artstage img')
  photo.src=local[id]
  photo.alt=name+' · '+label
  photo.className=id
  $('.caption').textContent=label+'　 '+(currentArt+1)+' / '+gallery.length
  modal.querySelectorAll('[data-art]').forEach((item,i)=>item.setAttribute('aria-pressed',i===currentArt))
}
function openGallery(index=0){
  popup(`<div class="artstage"><img alt=""></div><div class="caption" aria-live="polite"></div>
    <div class="film">${gallery.map(([id,name],i)=>`<button data-art="${i}" aria-label="${name}"><img src="${local[id]}" alt=""><span>${name}</span></button>`).join('')}</div>`,true)
  showArtwork(index)
}
function keydown(e){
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
}
const dChapters=[
 ['obtain','获取方式','获取'],['skills','战斗能力','战斗'],['favor','神兽加护','加护'],['story','故事背景','故事'],
 ['myth','神话原型','原型'],['patches','官方调整','调整']
].filter(([key])=>key!=='patches'||beast.balance)
const dNav=`<div class="path chapters" role="navigation" aria-label="${name}章节">
 <a href="#D/list">${icon('back')}神兽图鉴</a>
 <div>${dChapters.map(([id,label,short])=>`<button data-jump="${id}" aria-label="${label}"><span>${label}</span><i>${short}</i></button>`).join('')}</div></div>`
const dUnlock=`<details class="unlock"><summary>首次获得 <b>${beast.unlock}</b></summary>
 <p>${entry.first}在牙旗选择「备战 → 变更神兽」即可装备。</p>
 <div>${ext('http://127.0.0.1:4173/#type=field&id='+beast.field,'战场详情')}</div></details>
 <details class="unlock"><summary>第四项加护 <b>${entry.extra.join(" · ")}</b></summary>
 <p>${entry.reward}</p>
 <div><button class="external" data-jump="favor">查看加护 ↓</button></div></details>`
function combatGuide(){
 return `<section id="skills" tabindex="-1">
 <div class="sectionHead"><h2>战斗能力</h2>
 <div class="inputs" role="group" aria-label="查看不同平台的默认按键"><small>默认按键</small>${Object.keys(pads).map(key=>`<button data-pad="${key}" aria-pressed="${key===controller}">${key}</button>`).join('')}</div></div>
 <div class="meter"><p>神兽量表蓄满后，<strong>召唤与共鸣二选一</strong>。发动后量表清空。</p></div>
 <div class="choices">
 ${entry.choices.map(([title,action,detail,label,effect],i)=>`<article><div><h3>${title}</h3><kbd aria-live="polite">${pads[controller][i]}</kbd></div>
 <h4>${action}</h4><p>${detail}</p>
 <p class="effect"><b>${label}</b> ${effect}</p></article>`).join('')}
 </div>
 <details class="mechanics"><summary>怎么装备${name}、积累神兽量表？</summary>
 <p>在牙旗打开「备战 → 变更神兽」，选择${name}。攻击命中、被击中、击败敌人或成功发动绝脉都能积累神兽量表。</p>
 <p>${name}的召唤与共鸣均不会被五行相克抵消。</p>
</details></section>`
}
const dFavor=`<section id="favor" tabindex="-1">
 <div class="sectionHead"><h2>神兽加护</h2></div>
 <p class="hint">装备${name}后，前三项加护即可生效，无需发动召唤或共鸣。通关${entry.extra[0]}「${entry.extra[1]}」后解锁第四项。</p>
 <ul class="favorList">${entry.favors.map(([when,effect,value],i)=>`<li class="favorLine"><span><i>0${i+1}</i>${when}</span><span>${effect}</span><strong>${value}</strong></li>`).join('')}</ul></section>`
// Portrait window and pendant centre are in the original artbook pixel coordinates.
const wearers=entry.people.filter(p=>local[p.id]&&local[p.study||p.id])
function jadeView(p,type){
 const [x,y,size]=p.point
 const portrait=type==='face',study=!portrait&&p.study
 const [w,h]=study?[1600,900]:p.dim||[1024,1080]
 const box=portrait?p.frame:type==='detail'?[x-size/2,y-size/2,size,size]:[0,0,w,h]
 const pointer=type==='full'?`<circle cx="${x}" cy="${y}" r="${size*.52}" fill="none" stroke="#ffdb8c" stroke-width="3"/>`:''
 return `<svg class="j-${type}" aria-hidden="true" viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid ${type==='full'?'meet':'slice'}"><image width="${w}" height="${h}" href="${local[study||p.id]}"/>${pointer}</svg>`
}
const jadeStudy=wearers.length?`<div class="wearers">${wearers.map((p,i)=>`<button data-jade="${i}" aria-label="查看${p.name}的玉佩位置"><span class="j-figure">${jadeView(p,'face')}${jadeView(p,'detail')}</span>
 <span class="j-name">${p.name} ${icon('expand')}</span><small>${p.place}</small></button>`).join('')}</div>`:''
function openJade(index){
 const p=wearers[index]
 const title=p.name+' · '+(p.study?'造型设定':'游戏立绘')
 const content=`<div class="jadeInspect">
 <div class="jadeOriginal">${jadeView(p,'full')}</div>
 <div class="jadeInfo"><small>数字画集 / ${title}</small><h3>${p.name}的佩玉</h3>
 <p>${p.desc}</p>
 <div class="jadePair"><div>${jadeView(p,'detail')}佩玉局部</div>${jadeCrest?`<div>${jadeCrest}${name}纹章</div>`:''}</div>
 <div class="jadeSwitch">${wearers.map((other,i)=>`<button data-jade="${i}" aria-pressed="${i===index}">${other.name}</button>`).join('')}</div></div></div>`
 if(modal.open){
   $('dialog article').innerHTML=content
   $('.jadeSwitch [aria-pressed=true]').focus({preventScroll:true})
 }else popup(content)
 modal.setAttribute('aria-label',p.name+'的佩玉与'+name+'纹章')
}
function artInset(id,caption){
 const index=gallery.findIndex(row=>row[0]===id)
 if(!localHero||index<0)return ''
 return `<button class="insetArt" data-gallery="${index}" aria-label="放大${name}${gallery[index][1]}"><img src="${local[id]}" alt="${name} · ${gallery[index][1]}"><span>${caption} ${icon('expand')}</span></button>`
}
const dStory=`<section id="story" tabindex="-1">
 <div class="sectionHead"><h2>故事背景</h2></div>
 <div class="jadeLead">${jadeCrest}<div><h3>结义武将</h3>
 <p>${entry.oaths}</p>
 <p>${entry.jade}${jadeStudy?'点开人物，查看佩玉的位置与纹样。':''}</p></div></div>
 ${jadeStudy}
 <div class="chronicle">
 ${artInset('scene','场景原画')}
 <div><h3>两次结义</h3><small>展开查看关卡剧情</small>
 ${entry.events.map(([part,heading,story,note])=>`<details><summary><b>${part}</b>${heading}</summary>
 <p>${story}</p>${note?`<aside><b>${note[0]}</b>${note[1]}</aside>`:''}</details>`).join('')}</div>
 </div></section>`
const dMyth=entry.myth(artInset,!!(localHero&&local.sketch))
const patch=beast.balance?`<section id="patches" tabindex="-1"><div class="sectionHead"><h2>官方调整</h2></div>
 <div class="patchRow"><b>Ver. ${beast.balance.version}</b><time>${beast.balance.date}</time><span>${entry.patch}</span></div></section>`:''
const dEnd=patch+`<footer>${link('D',entry.next.id,entry.next.zh+' →')}${entry.related||''}</footer>`
return {
  beast,localHero,dChapters,keydown,openGallery,showArtwork,openJade,
  search:[...entry.extra,...entry.people.map(p=>p.name),...entry.favors.flat()].join(' '),
  html:()=>`<div class="wrap dossier">${dNav}${panorama()}${combatGuide()}${dFavor}${dStory}${dMyth}${dEnd}</div>`
}
}

const vermilion={
 gallery:[
  ['flight','游戏立绘','数字画集','art_131.png'],
  ['sketch','造型设定','数字画集','art_132.png'],
  ['scene','场景原画','数字画集','art_005.png']
 ],
 moves:['火浪扫过四周','全队武器附炎'],
 first:'击败张让，与曹操结义后获得朱雀。',
 extra:['第五节','濮水烽烟起'],
 reward:'唤醒夏侯惇，与夏侯兄弟结义后解锁第四项加护。绝技命中时获得威力提升。',
 choices:[
  ['神兽召唤','陷入包围时，用火浪扫过四周','以自身为中心释放火浪，攻击周围的敌人。','士气 ≥ 10','触发追加攻击。'],
  ['神兽共鸣','准备连续进攻时，为全队附炎','为自身和友军武将的武器附加炎属性。','共鸣期间','提高对敌人的体力伤害，加快异常状态累积。']
 ],
 favors:[
 ['施放火行奇术','气势消耗','−3% 至 −6%'],
 ['普通攻击命中','气势获得量','+3.5%'],
 ['攻击动作中','承受的气势伤害','−3.5%'],
 ['绝技命中','第五节解锁','威力上升']
 ],
 people:[
 {id:'cao',name:'曹操',file:'045',frame:[198,56,600,415],point:[506,605,90],place:'白珠串下，垂在衣摆前',desc:'顺着腰带上的红绳往下看，白珠串下方悬着一枚朱红色玉佩。'},
 {id:'dun',name:'夏侯惇',file:'048',frame:[261,47,580,401],point:[553,457,77],place:'腰带交叠处，红绳上方',desc:'两条腰带在身前交叠，玉佩贴在腰带上，红绳从下方垂落。'},
 {id:'yuan',name:'夏侯渊',file:'051',study:'yuanStudy',frame:[197,52,600,415],point:[209,497,62],place:'正面设定图中，系在腰侧',desc:'立绘中手臂遮住了腰间。看设定图左侧的正面造型，红绳系着玉佩，旁边垂着蓝色的绳结。'}
 ],
 oaths:'朱雀的结义武将有曹操、夏侯惇和夏侯渊。与曹操结义可召唤朱雀，再与夏侯兄弟结义可解锁第四项加护。',
 jade:'《卧龙》里的神兽寄宿在玉中。曹操腰间的白珠串下悬着一枚朱雀玉佩，夏侯兄弟的佩玉上也能看到同样的展翅鸟纹。',
 events:[
  ['第三节','追查妖丹，与曹操结义','救出甄宓后，袁绍护送她离开。你与曹操继续追查妖丹，深入张让府邸。击败张让后，你与曹操结义，朱雀也从此能为你助战。'],
  ['第五节','濮阳城中的一箭','夏侯惇孤军深入，被困濮阳。你和夏侯渊进城救他，却发现他被带有魔气的箭射中眼睛，已经失去神志。你不得不与他交手，击败他后才将他唤醒。战后，你与夏侯惇、夏侯渊结义，朱雀的第四项加护随之开启。',
   ['史书里的眼伤','《三国志·夏侯惇传》记载，夏侯惇跟随曹操征讨吕布时，被流矢射伤左眼。游戏保留了这处眼伤，又让箭上的魔气引出了这场战斗。']]
 ],
 patch:'神兽召唤释放的羽毛数量增加。',
 next:dragon,
 related:'<button data-peek="xiezhi">同为火行 · 獬豸 →</button>',
 myth:(artInset,hasSketch)=>`<section id="myth" tabindex="-1">
 <div class="sectionHead"><h2>神话原型</h2><small>四象　 /　 南方</small></div>
 <article class="lead">
 <h3>朱雀，南方的守护神</h3>
 <p>朱雀是中国古代四象之一，与青龙、白虎、玄武分守四方。古人将南方七宿连成鸟形，称作「朱鸟」。《淮南子·天文训》在讲述南方与夏季时写道「南方，火也」，又说「其兽朱鸟」。《卧龙》中的朱雀也属火，召唤时会向四周放出火浪。</p>
</article>
 <div class="feathers">${artInset('sketch','造型设定')}
 <article><small>从游戏造型看古人的疑问</small><h3>朱雀就是凤凰吗？</h3>
 <p>${hasSketch?'画中的朱雀拖着长长的尾羽，弯出一道弧线。':''}宋代沈括在《梦溪笔谈》卷七记下过把朱鸟看作凤鸟的说法，却恰好对尾巴起了疑心。</p>
 <p>他写道，南方七宿有喙、有嗉、有翼，偏偏看不见尾巴。他由此猜想，古人取象的会不会是鹌鹑？单凭长尾和羽色，很难断定古人说的朱鸟就是凤凰。</p>
</article></div>
 <div class="lodges"><span>南方七宿</span><ol aria-label="南方七宿，按次序排列">${[...'井鬼柳星张翼轸'].map((x,i)=>`<li>${x}<small>${['','','鸟喙','鸟颈','嗉囊','飞羽',''][i]}</small></li>`).join('')}</ol></div>
 <div class="essay">
 <article><small>星宿　 /　 天官书</small><h3>从鸟喙到双翼</h3>
 <p>《史记·天官书》把这片天空叫作「南宫朱鸟」。书中的「七星」就是上图的星宿，对应鸟颈，翼宿则对应飞羽。《索隐》又引《尔雅》解释，柳是鸟喙，张是储存食物的嗉囊。</p></article>
 <article><small>器物　 /　 东汉</small><h3>属火的朱雀，为什么在救火图里？</h3>
 <p>北京警察博物馆展出的一件东汉陶井栏复制品上，朱雀站在提水救火的人身旁。七宿之首的井宿又叫「东井」。按馆方的解释，人们在属火的朱雀身上找到一口天井，寄托了以水制火的愿望。</p></article>
 </div></section>`
}

// Sources, scope and local artwork notes live in qinglong-review.md.
const azure={
 gallery:[
  ['flight','游戏立绘','数字画集','art_129.png'],
  ['sketch','造型设定','数字画集','art_130.png']
 ],
 moves:['留场持续治疗','全队武器附雷'],
 first:'击败张宝，与关羽、张飞结义后获得青龙。',
 extra:['第六节','横刀望白马'],
 reward:'击败魔化的刘备，与他结义后解锁第四项加护，仙气获得量提升。',
 choices:[
  ['神兽召唤','全队负伤时，聚在青龙身边','召唤时立即为你和同伴恢复体力。青龙会留在原地，站在它身边就能持续回血。','士气 ≥ 10','治疗范围扩大，追加强化效果，并使等待救援的同伴重返战斗。'],
  ['神兽共鸣','连续进攻时，为全队附雷','为你和同伴的武器附加雷属性。','共鸣期间','攻击获得的气势增加，受到的伤害减少。']
 ],
 favors:[
  ['施放木行奇术','气势消耗','−3% 至 −6%'],
  ['装备青龙','体力','+18'],
  ['恢复体力时','体力回复量','+2.4%'],
  ['仙气获得量','第六节解锁','+9.6%']
 ],
 people:[
  {id:'guan',name:'关羽',frame:[402,48,600,415],point:[719,507,76],place:'腰带下方，垂带旁',desc:'从长髯下方的腰带往下看，垂带旁露出一枚深青色的佩玉。'},
  {id:'zhang',name:'张飞',dim:[1200,1080],frame:[412,40,600,415],point:[688,266,72],place:'胸甲内侧，粗绳上方',desc:'沿着斜跨胸前的粗绳向上看，左侧的深色佩玉紧挨着胸甲边缘。'},
  {id:'liu',name:'刘备',study:'liuStudy',dim:[600,1080],frame:[35,45,541,374],point:[170,465,65],place:'正面设定图中，白色流苏上方',desc:'在正面设定图中，沿白色流苏向上看，腰带下方系着一枚青色佩玉。'}
 ],
 oaths:'青龙的结义武将有关羽、张飞和刘备。你先与关羽、张飞结义，获得青龙。直到白马一战后与刘备结义，青龙的第四项加护才会解锁。',
 jade:'《卧龙》里的神兽寄宿在玉中。关羽和刘备把佩玉系在腰间，张飞却将它佩在胸前，紧靠着胸甲。',
 events:[
  ['第二节','鬼哭谷中，与关羽、张飞同行','一场误会让你与刘备、关羽和张飞交上了手。误会解开后，关羽和张飞陪你穿过山谷，迎战张宝。战后，你与两人结义，青龙从此为你助战。',
   ['刘关张的情谊','《三国志·关羽传》写三人「寝则同床，恩若兄弟」。《卧龙》把主角与他们结义的故事分在两处战场，一处在鬼哭谷，另一处在白马。']],
  ['第六节','白马再会，唤醒刘备','再见刘备时，袁绍已将魔气注入他体内。他手持双剑，腾空向你降下雷球。击败他后，刘备恢复神志。你与他结义，也获得了青龙的第四项加护。']
 ],
 next:z,
 myth:artInset=>`<section id="myth" tabindex="-1">
 <div class="sectionHead"><h2>神话原型</h2><small>四象　 /　 东方</small></div>
 <article class="lead"><h3>青龙，东方的守护神</h3>
 <p>青龙又称苍龙，与朱雀、白虎、玄武合称四象。古人把东方的七组星宿想象成一条长龙。《淮南子·天文训》说「东方，木也」，又说「其兽苍龙」，把这条龙与春天、木行联系在一起。《卧龙》里的青龙也属木行，共鸣时则为武器附上雷属性。</p></article>
 <div class="feathers">${artInset('sketch','造型设定')}
 <article><small>天象　 /　 二月二</small><h3>龙抬头，先看见的是哪一部分？</h3>
 <p>先露出地平线的是一对龙角。早春夜里，角宿一和角宿二从东方升起时，龙身和龙尾还藏在地平线下。人们把这个景象叫作「龙抬头」。</p>
 <p>等得再久些，代表龙颈的亢宿也会升起。顺着七宿的次序往后找，就能从龙角一路认到龙尾。</p></article></div>
 <div class="lodges"><span>东方七宿</span><ol aria-label="东方七宿，按次序排列">${[...'角亢氐房心尾箕'].map((x,i)=>`<li>${x}<small>${['龙角','龙颈','','','龙心','龙尾',''][i]}</small></li>`).join('')}</ol></div>
 <div class="essay"><article><small>星宿　 /　 天官书</small><h3>龙心里为何有「大火」？</h3>
 <p>《史记·天官书》写「东宫苍龙」，接着点出房、心两宿。心宿正落在龙的胸口。其中的心宿二，古人称作「大火」。「七月流火」说的就是这颗星逐渐西沉的景象。</p></article>
 <article><small>观星　 /　 二十八宿</small><h3>七宿就是七颗星吗？</h3>
 <p>古人把日月和行星经常经过的那一带天空分成二十八个区域，每个区域称作一宿。光是一对龙角就有两颗星，却同属一个角宿。</p></article></div></section>`
}
const editions={
 zhuque:makeDossier(z,assets,vermilion),
 qinglong:makeDossier(dragon,{
  flight:assets.dragon,sketch:assets.dragonSketch,crest:assets.dragonCrest,backdrop:assets.grove,
  guan:assets.guan,zhang:assets.zhang,liu:assets.liu,liuStudy:assets.liuStudy
 },azure)
}
function highlightChapter(){
 if(!current)return
 const {dChapters}=current
 const edge=$('.chapters').getBoundingClientRect().bottom+24
 const active=dChapters.filter(([key])=>document.getElementById(key).getBoundingClientRect().top<=edge).at(-1)
 const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2
 const key=atEnd?dChapters.at(-1)[0]:active?.[0]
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
const basicTail=()=>`<section id="patches" tabindex="-1"><div class="sectionHead"><h2>官方调整</h2></div>
 <p><b>Ver. ${z.balance.version}</b>　<small>${z.balance.date}</small>　${z.balance.summary}</p></section>
 ${relatedBeast}`
function detail(){
  if(mode==='D'){
    main.innerHTML=current.html()
    return
  }
  const head=mode==='A'?`<div class="hero">${picture}<div class="inscription">${title}<p>${short.zhuque}</p><button data-jump="skills">查阅能力 ↓</button></div></div>
  <div class="ribbon">${unlock}</div>${myth}${abilities}`:mode==='B'?
  `<div class="spread"><aside>${picture}${title}${unlock}${mythLink}</aside><div class="quick">${abilities}<div class="decision"><b>实战选择</b><p>${z.tip}</p></div></div></div>${myth}`:
  `<div class="folio">${picture}<div class="intro">${title}${summary}${unlock}${mythLink}</div></div>${abilities}${myth}`
  main.innerHTML=`<div class="wrap dossier">${tinyNav.replace('#scheme/','#'+mode+'/')}${head}${basicTail()}</div>`
}
function render(){
  if(modal.open)modal.close()
  if(page==='list'&&mode!=='all')listScroll=scrollY
  const [a,b,requested]=location.hash.slice(1).split('/')
  const anchor=requested==='refs'?'patches':requested==='dispute'?(a==='D'?'favor':'skills'):requested
  if(anchor!==requested&&b==='zhuque')history.replaceState(null,'',route(a,b)+'/'+anchor)
  if(a!==mode)listScroll=0
  mode=Object.hasOwn(schemes,a)?a:'all'
  page=b==='list'?'list':mode==='D'&&b==='qinglong'?b:'zhuque'
  current=mode==='D'?editions[page]:undefined
  document.body.className=mode==='D'?'D C '+page:mode
  document.title=(schemes[mode]||'四版总览')+' · '+(page==='list'?'神兽图鉴':current?.beast.zh||'朱雀')+' · WolongHub'
  header()
  if(mode==='all')overview()
  else if(page==='list')list()
  else detail()
  window.scrollTo(0,page==='list'&&mode!=='all'?listScroll:0)
  if(current?current.dChapters.some(([key])=>key===anchor):page==='zhuque'&&mode!=='all'&&['skills','myth','patches'].includes(anchor)){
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
  if(d.jade!==undefined)return current.openJade(Number(d.jade))
  if(d.art!==undefined)return current.showArtwork(Number(d.art))
  if(d.gallery!==undefined)return current.openGallery(Number(d.gallery))
  if(d.zoom!==undefined&&current?.localHero)return current.openGallery()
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
  }else if(d.zoom!==undefined)popup(`${img(current?.beast||z)}<p>${current?.beast.zh||z.zh}　·　AI 神话示意插画</p>`,true)
  else if(d.phase!==undefined){filter=d.phase;paint()}
  else if(d.peek)peek(rows.find(r=>r.id===d.peek))
  else if(d.reset!==undefined){filter=chapter=query='';list()}
})
history.scrollRestoration='manual'
addEventListener('hashchange',render)
render()
