import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const allowed={'beasts.mjs':'text/javascript','atlas.css':'text/css','index.html':'text/html','app.mjs':'text/javascript','wolong1.mjs':'text/javascript','site.css':'text/css','catalog.json':'application/json','mountains.svg':'image/svg+xml','icons.svg':'image/svg+xml'}
for(const id of 'qinglong zhuque baihu xuanwu qilin baize tengshe xiezhi bixie yinglong feilian kunpeng cheng'.split(' '))allowed[id+'.webp']='image/webp'
export const server=createServer(async(req,res)=>{
  const key=req.url.split('?')[0].slice(1)||'index.html'
  if(!Object.hasOwn(allowed,key)||!['HEAD','GET'].includes(req.method))return res.writeHead(404).end()
  try{
    const body=await readFile(new URL('./dist/'+key,import.meta.url))
    res.writeHead(200,{'content-type':allowed[key]+'; charset=utf-8','cache-control':'no-cache','x-content-type-options':'nosniff'})
    res.end(req.method==='HEAD'?undefined:body)
  }catch{res.writeHead(404).end()}
})
server.listen(Number(process.env.PORT??4173),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
