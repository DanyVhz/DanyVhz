// Caballete: arranca la base de datos y publica las rutas. Las reglas están en nucleo/taller.mjs.
import path from 'node:path'
import fs from 'node:fs'
import {crear,archivo} from './servidor-base.mjs'
import {abrir} from './nucleo/base.mjs'
import {crearTaller,ESTADOS} from './nucleo/taller.mjs'
import {TIPOS} from './nucleo/clasificar.mjs'
import {proximos,dia,DURACIONES} from './nucleo/agenda.mjs'
import {cargarEjemplo} from './nucleo/ejemplo.mjs'
const datos=process.env.DATOS||'datos';fs.mkdirSync(datos,{recursive:true})
const base=path.join(datos,'caballete.db'),estrena=!fs.existsSync(base),db=abrir(base),t=crearTaller(db)
// Sin esperar al disco en cada línea: si se corta aquí, solo se pierden ejemplos.
if(estrena){db.exec('PRAGMA synchronous=OFF');cargarEjemplo(db,crearTaller);db.exec('PRAGMA synchronous=FULL')}
await crear({carpeta:'publico',rutas:{
 'GET /api/inicio':()=>({tipos:TIPOS,estados:ESTADOS,duraciones:DURACIONES,dias:proximos(new Date()),hoy:dia(new Date()),ejemplos:t.ejemplos()}),
 'GET /api/trabajos':({busca})=>t.lista({busca:busca.get('busca')||'',estado:busca.get('estado')||''}),
 'POST /api/trabajos':({cuerpo})=>t.solicitar(cuerpo),
 'GET /api/trabajos/:id':({params})=>t.detalle(params.id),
 'POST /api/trabajos/:id/tipo':({params,cuerpo})=>t.clasificar(params.id,cuerpo),
 'POST /api/trabajos/:id/presupuesto':({params,cuerpo})=>t.presupuestar(params.id,cuerpo),
 'POST /api/trabajos/:id/respuesta':({params,cuerpo})=>t.responder(params.id,cuerpo),
 'POST /api/trabajos/:id/enviado':({params})=>t.enviado(params.id),
 'POST /api/trabajos/:id/cita':({params,cuerpo})=>t.citar(params.id,cuerpo),
 'POST /api/trabajos/:id/avanza':({params})=>t.avanzar(params.id),
 'POST /api/trabajos/:id/deshacer':({params})=>t.deshacer(params.id),
 'GET /api/huecos':({busca})=>t.huecos({dia:busca.get('dia'),minutos:busca.get('minutos'),trabajo:busca.get('trabajo')}),
 'GET /api/agenda':()=>t.agenda(),
 'GET /api/exportar':()=>archivo(t.exportar(),'caballete-trabajos.csv'),
 'DELETE /api/ejemplos':()=>t.quitarEjemplos(),
}})
