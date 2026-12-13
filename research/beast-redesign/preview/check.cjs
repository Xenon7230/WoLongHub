const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const sharp=require('sharp')
const base=process.argv[2]||'http://127.0.0.1:4174/'
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push('ERR '+e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push('ERR '+r.url())})
 page.setDefaultTimeout(3000)
 const l=s=>page.locator(s)
 await page.goto(base+'#A/zhuque')
 const visit=async(m,p)=>{
  await page.goto(base+'#'+m+'/'+p)
  await l('body.'+m+' '+(m==='all'?'.sample':p==='list'?'.shelf':'.dossier')).first().waitFor()
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),m+p+' overflow '+page.viewportSize().width)
 }
 for(const width of [949,390,320,720,721,768,861,981,1024,1366]){
  await page.setViewportSize({width,height:width===949?930:844})
  for(const m of ['A','B','C','D'])for(const p of ['zhuque','list']){
    await visit(m,p)
    if(width===949){
     const height=990
     await page.setViewportSize({width,height:height+65})
     await page.mouse.move(0,0)
     await page.screenshot({path:m+'-'+p+'.jpg',type:'jpeg',quality:91,clip:{x:0,y:65,width,height}})
     await page.setViewportSize({width,height:930})
    }
    if(width===390||width===320)await page.screenshot({path:width+m+'-'+p+'.jpg',type:'jpeg',quality:85})
    if(p==='zhuque'){
     await l('[data-zoom]').click()
     await l('dialog[open]').waitFor()
     if(m==='D'&&await l('.flight').count()){
       const photos=await l('.film button').count()
       const labels=await l('.film button').allTextContents()
       assert.equal(labels[0],'游戏立绘')
       assert.match(await l('.caption').innerText(),/^数字画集 \/ 游戏立绘\s+1 \/ /)
       assert.ok(await l('.film button:first-child').evaluate(el=>el.scrollWidth<=el.clientWidth))
       assert.doesNotMatch(await l('dialog').innerText(),/展翼原画|神兽立绘/)
       assert.equal(new Set(labels).size,photos)
       assert.ok(photos<=3)
       assert.equal(await l('.film img[src="portrait.png"]').count(),0)
       assert.equal(await l('.film button:first-child img').getAttribute('src'),await l('.flight .nativeCover').getAttribute('src'))
       for(let i=0;i<photos;i++){
         await l('[data-art]').nth(i).click()
         await l('.artstage img').evaluate(im=>im.decode())
         assert.equal((await l('.caption').innerText()).replace(/\s+/g,' '),'数字画集 / '+labels[i]+' '+(i+1)+' / '+photos)
         assert.equal(await l('[data-art]').nth(i).getAttribute('aria-label'),labels[i])
         assert.equal(await l('[data-art]').nth(i).getAttribute('aria-pressed'),'true')
         if(i===0&&[949,320].includes(width))await page.screenshot({path:width+'D-gallery.jpg',quality:92})
       }
       await page.keyboard.press('ArrowRight')
       assert.equal(await l('[data-art]').first().getAttribute('aria-pressed'),'true')
       assert.ok(await l('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
     }
     await page.keyboard.press('Escape')
     await l('.unlock summary').first().click()
     assert.match(await l('.unlock').first().innerText(),/恶宦终伏诛/)
     if(m==='D'){
       assert.match(await l('.unlock').first().innerText(),/张让/)
       await l('.unlock summary').last().click()
       assert.match(await l('.unlock').last().innerText(),/濮水烽烟起[\s\S]*夏侯惇/)
       const jump=async id=>{
         await l('.chapters [data-jump='+id+']').click()
         assert.equal(await page.evaluate(()=>document.activeElement.id),id)
         await l('.chapters [data-jump='+id+'][aria-current]').waitFor()
         assert.ok(await page.evaluate(id=>{
           const bar=document.querySelector('#bar').getBoundingClientRect()
           const menu=document.querySelector('.chapters').getBoundingClientRect()
           const top=document.getElementById(id).getBoundingClientRect().top
           return Math.abs(bar.bottom-menu.top)<=1&&top>=menu.bottom-1&&top<innerHeight&&document.documentElement.scrollWidth<=innerWidth
         },id),'chapter layout '+id+' '+width)
       }
       await jump('obtain')
       await jump('skills')
       for(const [pad,keys] of [['PS',['△ + ○','□ + ×']],['Xbox',['Y + B','X + A']],['键鼠',['Z','X']]]){
         await l('[data-pad="'+pad+'"]').click()
         assert.deepEqual(await l('.choices kbd').allTextContents(),keys)
       }
       await l('.mechanics summary').click()
       assert.match(await l('.mechanics').innerText(),/变更神兽/)
       await jump('favor')
       assert.equal(await l('.favorLine').count(),4)
       assert.deepEqual(await l('.favorLine strong').allTextContents(),['−3% 至 −6%','+3.5%','−3.5%','威力上升'])
       assert.doesNotMatch(await l('.dossier').textContent(),/分歧|另有木术|神ゲー攻略|争议/)
       await jump('story')
       assert.match(await l('.jadeLead').innerText(),/玉中[\s\S]*曹操[\s\S]*夏侯惇、夏侯渊/)
       const portraits=l('.wearers button')
       if(process.env.CHECK_JADE==='1')assert.equal(await portraits.count(),3)
       if(await portraits.count()===3){
         await portraits.first().click()
         for(const [name,id] of [['曹操','cao'],['夏侯惇','dun'],['夏侯渊','yuanStudy']]){
           assert.equal(await l('.jadeInfo h3').innerText(),name+'的佩玉')
           assert.equal(await l('.j-full image').getAttribute('href'),id+'.png')
           assert.equal(await l('.jadePair image').getAttribute('href'),id+'.png')
           assert.ok(await l('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth))
           await page.keyboard.press('ArrowRight')
         }
         await page.keyboard.press('Escape')
       }
       assert.equal(await l('.chronicle details[open]').count(),0)
       for(const item of await l('.chronicle summary').all())await item.click()
       assert.match(await l('.chronicle').innerText(),/朱雀阙[\s\S]*夏侯渊[\s\S]*左眼/)
       for(const item of await l('.insetArt').all()){
         await item.click()
         assert.equal(await l('.artstage img').getAttribute('src'),await item.locator('img').getAttribute('src'))
         await page.keyboard.press('Escape')
       }
       await jump('patches')
       await jump('refs')
       for(const item of await l('#refs summary').all())await item.click()
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     }
     await l('.path [data-jump=myth]').click()
     assert.equal(await page.evaluate(()=>document.activeElement.id),'myth')
     if(m==='D'){
       assert.equal(await l('.lodges li').count(),7)
       assert.match(await l('.lead').innerText(),/古代四象/)
       assert.ok(await page.evaluate(()=>document.querySelector('.lead').getBoundingClientRect().bottom<=document.querySelector('.essay').getBoundingClientRect().top))
       await page.reload()
       await l('#myth').waitFor()
       assert.ok(await l('#myth').evaluate(el=>Math.abs(el.getBoundingClientRect().top-document.querySelector('.chapters').getBoundingClientRect().bottom)<=16))
       if([390,949].includes(width))await page.screenshot({path:width+'D-myth.jpg',quality:93})
     }
     assert.doesNotMatch(await l('main').innerText(),/分歧/)
    }else{
     assert.equal(await l('.entry').count(),13)
     await l('[data-phase=fire]').click()
     assert.equal(await l('.entry').count(),2)
     await l('[data-peek=xiezhi]').click()
     await l('dialog[open]').waitFor()
     await l('.close').click()
     await l('input').fill('范围')
     assert.equal(await l('.entry').count(),1)
     await l('a.entry').click()
     await l('.dossier').waitFor()
     await l('.path a').click()
     await l('.shelf').waitFor()
     assert.equal(await l('input').inputValue(),'范围')
     await l('input').fill('')
     await l('[data-phase=""]').click()
    }
  }
  for(const p of ['zhuque','list'])await visit('all',p)
  if(width===949)await page.screenshot({path:'overview.jpg'})
  console.log(width,errors)
 }
 assert.deepEqual(errors,[])
 for(const p of ['zhuque','list']){
  let tiles=await Promise.all(['A','B','C'].map(async (m,i)=>({input:await sharp(m+'-'+p+'.jpg').resize(465).toBuffer(),left:i*480,top:0})))
  await sharp({create:{width:1425,height:486,channels:3,background:'#dedace'}}).composite(tiles).jpeg({quality:90}).toFile('check-'+p+'.jpg')
 }
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})