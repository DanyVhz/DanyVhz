// Servidor mínimo para aplicaciones locales: rutas, JSON, archivos estáticos y errores claros. Sin dependencias.
// Uso:  import {crear} from './servidor-base.mjs'
//       crear({carpeta:'publico',rutas:{'GET /api/citas':()=>lista(),'POST /api/citas':({cuerpo})=>guarda(cuerpo),'DELETE /api/citas/:id':({params})=>borra(params.id)}})
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const MIME={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon'}
// Un error con mensaje para la persona. Los demás errores se registran y se responden con un texto genérico.
export class Aviso extends Error{constructor(texto,codigo=400,campos){super(texto);this.codigo=codigo;this.campos=campos}}
export const archivo=(contenido,nombre,tipo='text/csv; charset=utf-8')=>({__archivo:true,contenido,nombre,tipo})
export function crear({carpeta='publico',rutas={},puerto=+process.env.PORT||4800,maximo=200000}={}){
 const raiz=path.resolve(carpeta),tabla=Object.entries(rutas).map(([k,f])=>{const [metodo,ruta]=k.split(' '),nombres=[];const re=new RegExp('^'+ruta.replace(/:(\w+)/g,(_,n)=>{nombres.push(n);return '([^/]+)'})+'$');return {metodo,re,nombres,f}})
 const srv=http.createServer(async(q,r)=>{
  const local='127.0.0.1:'+srv.address().port
  r.setHeader('X-Content-Type-Options','nosniff');r.setHeader('Referrer-Policy','no-referrer');r.setHeader('X-Frame-Options','SAMEORIGIN')
  r.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'")
  const json=(c,o)=>{r.writeHead(c,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});r.end(JSON.stringify(o))}
  try{
   // Solo este ordenador: otra web abierta en el navegador no puede dar órdenes a la aplicación.
   if(![local,'localhost:'+srv.address().port].includes(q.headers.host))return json(403,{error:'Acceso local únicamente.'})
   const u=new URL(q.url,'http://'+local),ruta=decodeURIComponent(u.pathname)
   if(ruta.startsWith('/api/')){
    if(q.method!=='GET'){
     if(q.headers.origin&&new URL(q.headers.origin).host!==q.headers.host)return json(403,{error:'Origen no permitido.'})
     if(!/^application\/json/.test(q.headers['content-type']||'')&&q.method!=='DELETE')return json(415,{error:'Se esperaba JSON.'})
    }
    const t=tabla.map(t=>({t,m:ruta.match(t.re)})).filter(x=>x.m)
    if(!t.length)return json(404,{error:'No existe esa ruta.'})
    const x=t.find(x=>x.t.metodo===q.method);if(!x)return json(405,{error:'Método no permitido.'})
    let cuerpo={};if(!['GET','DELETE'].includes(q.method)){let s='';q.setEncoding('utf8');for await(const p of q){s+=p;if(s.length>maximo){json(413,{error:'Demasiados datos.'});return q.destroy()}}try{cuerpo=JSON.parse(s||'{}')}catch{throw new Aviso('Los datos no llegaron bien.')}if(!cuerpo||typeof cuerpo!=='object')throw new Aviso('Los datos no llegaron bien.')}
    const o=await x.t.f({cuerpo,params:Object.fromEntries(x.t.nombres.map((n,i)=>[n,x.m[i+1]])),busca:u.searchParams})
    if(o?.__archivo){r.writeHead(200,{'Content-Type':o.tipo,'Content-Disposition':'attachment; filename="'+o.nombre+'"'});return r.end(o.contenido)}
    return json(q.method==='POST'?201:200,o??{ok:true})
   }
   if(q.method!=='GET')return json(405,{error:'Método no permitido.'})
   let f=path.join(raiz,ruta==='/'?'index.html':ruta);if(!f.startsWith(raiz+path.sep))return json(403,{error:'Fuera de la carpeta.'})
   if(!fs.existsSync(f)||!fs.statSync(f).isFile()||!MIME[path.extname(f)]){r.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return r.end('No está esa página.')}
   r.writeHead(200,{'Content-Type':MIME[path.extname(f)],'Cache-Control':'no-cache'});r.end(fs.readFileSync(f))
  }catch(e){if(e instanceof Aviso)return json(e.codigo,{error:e.message,campos:e.campos});console.error(e);if(!r.headersSent)json(500,{error:'Algo ha fallado en el servidor. Tus datos guardados siguen ahí.'})}
 })
 return new Promise((ok,mal)=>{srv.once('error',mal);srv.listen(puerto,'127.0.0.1',()=>{console.log('LISTO http://127.0.0.1:'+srv.address().port);ok(srv)})})
}
