const {chromium}=require('playwright')
const {pathToFileURL}=require('url')
const assert=require('assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1460,height:1010},offline:true})
 const problems=[]
 assert.doesNotMatch(require('fs').readFileSync('offline.html','utf8'),/data:image\/png;base64,|卧龙素材_仅本机/)
 p.on('pageerror',e=>problems.push(e.message))
 p.on('request',r=>{if(r.url().startsWith('http'))problems.push(r.url())})
 p.setDefaultTimeout(4000)
 await p.goto(pathToFileURL('offline.html').href)
 for(const name of ['zhuque','list']){
  await p.locator('.toggle a[href="#all/'+name+'"]').click()
  await p.locator('.sample[href="#A/'+name+'"]').waitFor()
  await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await p.mouse.move(0,0)
  await p.screenshot({path:'compare-'+name+'.jpg',type:'jpeg',quality:94,clip:{x:0,y:0,width:1460,height:948}})
  for(const m of ['A','B','C','D']){
   await p.locator('main a[href="#'+m+'/'+name+'"]').click()
   await p.locator(name==='list'?'.shelf':'.dossier').waitFor()
   await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
   await p.locator('nav a[href="#all/'+name+'"]').click()
  }
 }
 assert.deepEqual(problems,[]); console.log('Offline navigation and image checks passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})