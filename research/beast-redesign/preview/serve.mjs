// Run from any directory with Node 22.9+. This research preview is separate from dist.
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const here=fileURLToPath(new URL('.',import.meta.url))
const root=process.env.WOLONG_ROOT || join(here,'../../..')
const read=(s)=>readFile(join(here,s))
const data=JSON.parse(await readFile(join(root,'dist','catalog.json'),'utf8'))
const rows=JSON.parse(await readFile(join(root,'data','beasts.json'),'utf8'))
const keys=new Set(['beManual','balancecn','southSky'])
for(const b of rows){
  for(const key of [...Object.values(b.refs).flat(),b.book,...b.media.map(m=>m.source)])keys.add(key)
}
// Only these locally reviewed files may appear in the research preview.
const localArt={
  dragon:['01_数字画集/art_129.png','86fa8d05dc564a49c041268d40c167a9f928cdff427348e9792108f1308273ce'],
  dragonSketch:['01_数字画集/art_130.png','203be51a449eb70a7bcdd2d4b2664293d7aaeef7074c7aacd2bedeaa3dd2a452'],
  grove:['01_数字画集/art_034.png','f9eb7e243c3c47284c53c5d934d81814294ddbb1ed36a7d28576e9fb60c741c1'],
  dragonCrest:['05_神兽/01_06_icon_shinjyu_03.png','ff6793fe5187a26a55cf384797b682f27aaa998c9496fad4b2aaff63683d4c6f'],
  guan:['01_数字画集/art_121.png','1a4b5b5db0f904b6553790182a4154a51cc74e6321b0342605758ab3deecd149'],
  zhang:['01_数字画集/art_042.png','6478b868105263c90b77747bff3eeb9013e0d13ba7f99a142258f01a6d696bc6'],
  liu:['01_数字画集/art_118.png','73aaf58f5c98bfb2a4f43ad446b3750cb32e491cb7d6afdb42e2f55cb53204cf'],
  liuStudy:['01_数字画集/art_120.png','45f53fd57a73f130fa5b4fcf658382c06382b74d3c7dff4017cc63e9b5c15fce'],
  cao:['01_数字画集/art_045.png','51f5cc8c4a3a41a97d7c1e9586d97c1319a37a31efad91b5520ca6f157ff2d2a'],
  dun:['01_数字画集/art_048.png','5b9a9620396c00c93b9b21c446bae798f9b3073b53681e69e8b49ce6fcb129a7'],
  yuan:['01_数字画集/art_051.png','2eb09066c5b40913396b038f1c5d7d11cbd683a63f38b0db909c389384788d1f'],
  yuanStudy:['01_数字画集/art_053.png','d092f2e737ab6bb182b55bc48c2388ab88d957b746f6f62a756163be05af7edb'],
  backdrop:['01_数字画集/art_040.png','17c08c2fb12e282012485ef48d0504954d2877d10eab71ac8aa2d9eef85fe8ba'],
  flight:['01_数字画集/art_131.png','09d86b1a910f2c345facbc08449471d8b502c9c80fdec26abdc93299f71fc4b5'],
  sketch:['01_数字画集/art_132.png','9afe550b5c06423fa5c79211acaa9a698e747d600fadf43aeec70368902d1039'],
  scene:['01_数字画集/art_005.png','673b0f8a9c52948293cdf02573c200a88da2bde3cbde6fb9c3fa2fd263f22dc4'],
  crest:['05_神兽/01_06_icon_shinjyu_04.png','36b72597c905d14fb9b3bac97180a8e4dbe29d0d70a0f21cebe13d71fbfe1505'],
  fire:['22_五行与参数/01_icon_element_0002.png','8061067d515e2cdff69865909b1aa790ce8f376c1a427b500b065c5d83ad38d8']
}
const local=new Map()
if(process.argv[2]!=='--offline'){
  for(const [id,[file,sha]] of Object.entries(localArt)){
    const bytes=await readFile(join(root,'research','卧龙素材_仅本机',file)).catch(()=>null)
    if(bytes&&createHash('sha256').update(bytes).digest('hex')===sha)local.set(id+'.png',bytes)
  }
}
const media=Object.fromEntries([...local.keys()].map(k=>[k.slice(0,-4),k]))
const records='window.localZhuque='+JSON.stringify(media)+';const rows='+JSON.stringify(rows)+', sources='+JSON.stringify(Object.fromEntries(Array.from(keys,k=>[k,data.sources[k]])))+';'
const assets=new Map(rows.map(b=>[b.id+'.webp',join(root,'dist',b.id+'.webp')]))
for(const s of ['index.html','style.css','preview.js',...['A','B','C'].flatMap(m=>[m+'-list.jpg',m+'-zhuque.jpg'])])assets.set(s,join(here,s))
const types={html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg',webp:'image/webp',png:'image/png'}
if(process.argv[2]==='--offline'){
  const uri={}
  for(const [k,path] of assets){
    if(/\.(jpg|webp)$/.test(k))uri[k]='data:'+types[k.split('.').pop()]+';base64,'+(await readFile(path)).toString('base64')
  }
  const code=(await read('preview.js')).toString()
  const html=(await read('index.html')).toString().replace('<link rel="stylesheet" href="style.css">','<style>'+await read('style.css')+'</style>')
    .replace(/<script src="records\.js".*<\/script>/,()=>'<script>'+records.replaceAll('<','\\u003c')+'window.art='+JSON.stringify(uri)+';<\/script>')
  await writeFile(process.argv[3]||join(here,'offline.html'),html.replace('</html>',()=>'<script>'+code+'</script></html>'))
}else{
  const server=createServer(async(req,res)=>{
    const key=req.url.split('?')[0].slice(1)||'index.html'
    if(local.has(key)){
      if(!['GET','HEAD'].includes(req.method)||req.headers.host!=='127.0.0.1:'+server.address().port||
        (req.headers['sec-fetch-site']&&!['same-origin','none'].includes(req.headers['sec-fetch-site'])))return res.writeHead(403).end()
      res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'})
      return res.end(req.method==='HEAD'?undefined:local.get(key))
    }
    if((key!=='records.js'&&!assets.has(key))||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end()
    try{
      const content=key==='records.js'?records:await readFile(assets.get(key))
      res.writeHead(200,{'Content-Type':types[key.split('.').pop()],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(req.method==='HEAD'?undefined:content)
    }catch{res.writeHead(404).end()}
  })
  server.listen(Number(process.env.PORT||4174),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
}
