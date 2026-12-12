// Run from any directory with Node 22.9+. This research preview is separate from dist.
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
const records='const rows='+JSON.stringify(rows)+', sources='+JSON.stringify(Object.fromEntries(Array.from(keys,k=>[k,data.sources[k]])))+';'
const assets=new Map(rows.map(b=>[b.id+'.webp',join(root,'dist',b.id+'.webp')]))
for(const s of ['index.html','style.css','preview.js',...['A','B','C'].flatMap(m=>[m+'-list.jpg',m+'-zhuque.jpg'])])assets.set(s,join(here,s))
const types={html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg',webp:'image/webp'}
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
    if((key!=='records.js'&&!assets.has(key))||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end()
    try{
      const content=key==='records.js'?records:await readFile(assets.get(key))
      res.writeHead(200,{'Content-Type':types[key.split('.').pop()],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(req.method==='HEAD'?undefined:content)
    }catch{res.writeHead(404).end()}
  })
  server.listen(Number(process.env.PORT||4174),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
}
