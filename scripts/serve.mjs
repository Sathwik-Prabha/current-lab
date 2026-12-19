import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'../dist');
const files=new Map([['/','index.html'],['/index.html','index.html'],['/styles.css','styles.css'],['/src/app.js','src/app.js'],['/src/motion.js','src/motion.js'],['/vendor/three.module.js','vendor/three.module.js'],['/vendor/three.core.js','vendor/three.core.js'],['/vendor/LICENSE-three.txt','vendor/LICENSE-three.txt'],['/LICENSE','LICENSE']]);
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',txt:'text/plain; charset=utf-8'};
createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  const file=files.get((req.url||'/').split('?')[0]);if(!file){res.writeHead(404).end();return;}
  try{
    const data=await readFile(resolve(root,file));
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()]||types.txt,'Content-Length':data.length,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(404).end();}
}).listen(4173,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:4173'));
