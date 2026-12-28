import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {pathToFileURL} from 'node:url'
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'}
export const serve=(port=4173)=>new Promise((resolve,reject)=>{
 const server=http.createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  const file=path==='/'?'index.html':path.slice(1)
  if(!/^[a-z0-9.-]+$/.test(file)||!types[extname(file)])return res.writeHead(404).end()
  try{
   const body=await readFile('dist/'+file)
   res.writeHead(200,{'content-type':types[extname(file)],'cache-control':'no-cache','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'; object-src 'none'; base-uri 'none'"}).end(body)
  }catch{res.writeHead(404).end()}
 })
 server.on('error',reject).listen(port,'127.0.0.1',()=>resolve(server))
})
if(import.meta.url===pathToFileURL(process.argv[1]).href){const s=await serve(Number(process.env.PORT||4173));console.log('Common Ground at http://127.0.0.1:'+s.address().port)}
