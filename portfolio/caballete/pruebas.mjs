// node pruebas.mjs · Prueba las reglas con una base de datos en memoria y un reloj fijo. No toca tus datos.
import assert from 'node:assert/strict'
import {abrir} from './nucleo/base.mjs'
import {crearTaller} from './nucleo/taller.mjs'
import {clasificar} from './nucleo/clasificar.mjs'
import {aCentimos,totales} from './nucleo/dinero.mjs'
import {huecos} from './nucleo/agenda.mjs'
import {csv} from './nucleo/csv.mjs'
import {cargarEjemplo} from './nucleo/ejemplo.mjs'
let ahora=new Date(2026,0,12,9,0) // lunes
const nuevo=()=>crearTaller(abrir(':memory:'),{reloj:()=>ahora}),S={nombre:'Ana Prueba',telefono:'000 000 001',bici:'Azul',texto:'No frena bien y suena la cadena'}
const falla=(f,re,codigo)=>assert.throws(f,e=>re.test(e.message)&&(!codigo||e.codigo===codigo))
const pruebas={
 'Clasifica y explica por qué'(){const c=clasificar('La bici NO FRENA, creo que son las pastillas');assert.equal(c.tipo,'frenos');assert.equal(c.urgente,true);assert.ok(c.motivos.includes('pastillas'));assert.deepEqual(clasificar('Una REVISIÓN').motivos,['revisión']);assert.equal(clasificar('Una revisión, sin prisa. La dejo cualquier día por la mañana').urgente,false);assert.equal(clasificar('Puedo llevarla por la mañana').urgente,false);assert.equal(clasificar('La necesito mañana por la mañana').urgente,true);assert.deepEqual(clasificar('Hola, tengo una duda'),{tipo:'otro',urgente:false,motivos:[]})},
 'Dinero en céntimos, con coma o punto'(){assert.equal(aCentimos('12,50'),1250);assert.equal(aCentimos('0.1')+aCentimos('0.2'),aCentimos('0,3'));for(const x of ['','-3','1.234,5','abc','1e3'])assert.equal(aCentimos(x),null);assert.deepEqual(totales([{cantidad:2,centimos:120},{cantidad:1,centimos:2000}]),{base:2240,iva:470,total:2710})},
 'Un trabajo entero, de la solicitud a la entrega'(){
  const t=nuevo(),id=t.solicitar(S).id;assert.equal(t.detalle(id).siguiente,'presupuesto')
  const p=t.presupuestar(id,{lineas:[{concepto:'Pastillas',cantidad:2,precio:'16'}]});assert.equal(p.total,3872);assert.equal(p.siguiente,'enviar','preparar no es enviar');assert.equal(t.enviado(id).siguiente,'espera');falla(()=>t.citar(id,{dia:'2026-01-13',hora:'10:00',minutos:60}),/aceptar/,409)
  t.responder(id,{acepta:true});falla(()=>t.avanzar(id),/no toca/,409);t.citar(id,{dia:'2026-01-13',hora:'10:00',minutos:60});for(const e of ['taller','lista','entregada'])assert.equal(t.avanzar(id).estado,e);assert.equal(t.detalle(id).siguiente,'fin')
 },
 'Dos citas no se pisan y no hay huecos en fin de semana ni en el pasado'(){
  const t=nuevo(),listo=()=>{const id=t.solicitar(S).id;t.presupuestar(id,{lineas:[{concepto:'Algo',cantidad:1,precio:'10'}]});t.responder(id,{acepta:true});return id},a=listo(),b=listo()
  t.citar(a,{dia:'2026-01-13',hora:'10:30',minutos:60});falla(()=>t.citar(b,{dia:'2026-01-13',hora:'10:00',minutos:60}),/libre/,409);const h=t.huecos({dia:'2026-01-13',minutos:30});assert.ok(h.includes('10:00')&&!h.includes('11:00')&&h.includes('11:30')&&!h.includes('14:00'))
  assert.deepEqual(huecos('2026-01-17',30,[],ahora),[]);assert.deepEqual(huecos('2026-01-09',30,[],ahora),[]);assert.deepEqual(huecos('2026-02-30',30,[],ahora),[])
 },
 'El día de la cita sube arriba y avisa si se ha pasado la hora'(){const t=nuevo(),id=t.solicitar(S).id;t.presupuestar(id,{lineas:[{concepto:'Algo',cantidad:1,precio:'10'}]});t.responder(id,{acepta:true});t.citar(id,{dia:'2026-01-13',hora:'10:00',minutos:60});assert.equal(t.detalle(id).siguiente,'cita');const a=ahora;ahora=new Date(2026,0,13,9,0);assert.equal(t.detalle(id).siguiente,'hoy');assert.equal(t.detalle(id).tarde,false);ahora=new Date(2026,0,13,11,0);assert.equal(t.detalle(id).tarde,true);ahora=a},
 'A los tres días sin respuesta toca preguntar'(){const t=nuevo(),id=t.solicitar(S).id;t.presupuestar(id,{lineas:[{concepto:'Algo',cantidad:1,precio:'10'}]});t.enviado(id);assert.equal(t.detalle(id).siguiente,'espera');const a=ahora;ahora=new Date(2026,0,15,8,0);assert.equal(t.detalle(id).siguiente,'preguntar');assert.equal(t.enviado(id).siguiente,'espera');ahora=a},
 'Deshacer devuelve estado, líneas y cita, y no pisa a nadie'(){
  const t=nuevo(),id=t.solicitar(S).id;t.presupuestar(id,{lineas:[{concepto:'Uno',cantidad:1,precio:'10'}]});t.presupuestar(id,{lineas:[{concepto:'Dos',cantidad:1,precio:'20'}]});assert.equal(t.deshacer(id).lineas[0].concepto,'Uno');assert.equal(t.deshacer(id).estado,'nueva');falla(()=>t.deshacer(id),/nada que deshacer/,409)
 },
 'Los datos malos se rechazan y señalan el campo'(){
  const t=nuevo();for(const [k,v] of [['nombre',''],['telefono','123'],['bici',' '],['texto','roto']])assert.throws(()=>t.solicitar({...S,[k]:v}),e=>!!e.campos[k]);assert.throws(()=>t.solicitar({}),e=>Object.keys(e.campos).length===4);const id=t.solicitar(S).id
  falla(()=>t.presupuestar(id,{lineas:[{concepto:'Algo',cantidad:1,precio:'x'}]}),/precio/);falla(()=>t.presupuestar(id,{lineas:[{concepto:'Algo',cantidad:0,precio:'1'}]}),/cantidad/);falla(()=>t.presupuestar(id,{lineas:[]}),/líneas/);falla(()=>t.detalle("1' OR 1=1"),/no existe/,404);assert.equal(t.detalle(id).estado,'nueva','un error no deja nada a medias')
 },
 'Las comillas y etiquetas se guardan tal cual, sin romper la base'(){const t=nuevo(),n="O'Hara <b>\"x\"</b>; DROP TABLE trabajos";assert.equal(t.solicitar({...S,nombre:n}).nombre,n);assert.equal(t.lista({busca:'o\'hara'}).length,1)},
 'CSV para Excel, sin fórmulas escondidas'(){assert.equal(csv(['a'],[['=1+1'],['x;y'],['di "hola"']]),'\ufeffa\r\n\'=1+1\r\n"x;y"\r\n"di ""hola"""\r\n')},
 'Los ejemplos están marcados y se quitan sin tocar lo tuyo'(){for(const d of [new Date(2026,0,12,9,0),new Date(2026,0,17,23,30),new Date(2026,0,16,19,45)]){const db=abrir(':memory:');cargarEjemplo(db,crearTaller,d);const t=crearTaller(db,{reloj:()=>d});assert.equal(t.ejemplos(),7);assert.ok(t.lista().every(x=>x.telefono.startsWith('0')));t.solicitar(S);assert.equal(t.quitarEjemplos().quitados,7);assert.equal(t.lista().length,1)}},
}
let mal=0;for(const [n,f] of Object.entries(pruebas))try{f();console.log('bien  '+n)}catch(e){mal++;console.log('MAL   '+n+'\n      '+(e.stack||e))}
console.log((Object.keys(pruebas).length-mal)+' de '+Object.keys(pruebas).length+' pruebas pasan');process.exitCode=mal?1:0
