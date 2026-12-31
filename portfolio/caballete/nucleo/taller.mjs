// Reglas del negocio. No sabe nada de HTTP ni de pantallas, así que se puede probar sola.
import {Aviso} from '../servidor-base.mjs'
import {juntos} from './base.mjs'
import {clasificar,TIPOS,llano} from './clasificar.mjs'
import {aCentimos,totales} from './dinero.mjs'
import {huecos,proximos,momento,dia,diaValido,DURACIONES} from './agenda.mjs'
import {csv} from './csv.mjs'
// nueva → presupuestada → aceptada → taller → lista → entregada. Un presupuesto rechazado acaba en «rechazada».
export const ESTADOS={nueva:'Nueva',presupuestada:'Esperando respuesta',aceptada:'Aceptada',taller:'En el taller',lista:'Lista para recoger',entregada:'Entregada',rechazada:'No sigue adelante'}
export const DIAS_AVISO=3
const texto=(v,min,max,campo,falta)=>{const s=String(v??'').replace(/\s+/g,' ').trim();if(s.length<min)throw new Aviso(falta,400,{[campo]:falta});if(s.length>max)throw new Aviso('Demasiado largo: máximo '+max+' letras.',400,{[campo]:'Máximo '+max+' letras.'});return s}
const diasEntre=(a,b)=>Math.floor((new Date(b.slice(0,10))-new Date(a.slice(0,10)))/864e5)
// Qué toca hacer ahora con este trabajo. La pantalla se ordena con esto.
export function siguiente(t,ahora){
 if(t.estado==='nueva')return 'presupuesto'
 if(t.estado==='presupuestada'&&!t.enviado)return 'enviar'
 if(t.estado==='presupuestada')return diasEntre(t.enviado,momento(ahora))>=DIAS_AVISO?'preguntar':'espera'
 if(t.estado==='aceptada')return !t.cita?'dar-cita':t.cita.slice(0,10)<=dia(ahora)?'hoy':'cita'
 return {taller:'taller',lista:'avisar'}[t.estado]||'fin'
}
export function crearTaller(db,{reloj=()=>new Date()}={}){
 const q=s=>db.prepare(s),ya=()=>momento(reloj())
 const uno=id=>{const t=/^\d{1,9}$/.test(String(id))&&q('SELECT * FROM trabajos WHERE id=?').get(+id);if(!t)throw new Aviso('Ese trabajo no existe.',404);return t}
 const lineasDe=id=>q('SELECT concepto,cantidad,centimos FROM lineas WHERE trabajo=? ORDER BY orden').all(id)
 const vista=t=>{const lineas=lineasDe(t.id);return {...t,urgente:!!t.urgente,ejemplo:!!t.ejemplo,motivos:JSON.parse(t.motivos),lineas,...totales(lineas),siguiente:siguiente(t,reloj()),tarde:!!t.cita&&t.cita<ya(),dias:t.enviado?diasEntre(t.enviado,ya()):null}}
 const detalle=id=>{const t=uno(id),h=q('SELECT id,cuando,que,antes FROM historial WHERE trabajo=? ORDER BY id DESC').all(t.id);return {...vista(t),historial:h.map(({antes,...x})=>x),puedeDeshacer:!!h[0]?.antes}}
 const apunta=(id,que,antes=null)=>q('INSERT INTO historial(trabajo,cuando,que,antes) VALUES(?,?,?,?)').run(id,ya(),que,antes&&JSON.stringify(antes))
 const foto=t=>({estado:t.estado,enviado:t.enviado,cita:t.cita,minutos:t.minutos,tipo:t.tipo,urgente:t.urgente,motivos:t.motivos,lineas:lineasDe(t.id)})
 const cambia=(t,nuevo,que)=>juntos(db,()=>{const antes=foto(t);for(const [k,v] of Object.entries(nuevo))q('UPDATE trabajos SET '+COLUMNAS[k]+'=? WHERE id=?').run(v,t.id);apunta(t.id,que,antes);return detalle(t.id)})
 const COLUMNAS={estado:'estado',enviado:'enviado',cita:'cita',minutos:'minutos',tipo:'tipo',urgente:'urgente',motivos:'motivos'}
 const exige=(t,estados,dice)=>{if(!estados.includes(t.estado))throw new Aviso(dice||'Este trabajo ya ha cambiado. Vuelve a abrirlo.',409)}
 const ponLineas=(id,l)=>{q('DELETE FROM lineas WHERE trabajo=?').run(id);l.forEach((x,i)=>q('INSERT INTO lineas VALUES(?,?,?,?,?)').run(id,i,x.concepto,x.cantidad,x.centimos))}
 const citas=(menos=0)=>q("SELECT id,nombre,bici,cita,minutos,estado FROM trabajos WHERE cita IS NOT NULL AND estado IN('aceptada','taller') AND id<>? ORDER BY cita").all(menos)
 return {
  lista({busca='',estado=''}={}){
   const b=llano(busca).trim(),n=b.replace(/\D/g,'')
   return q('SELECT * FROM trabajos ORDER BY urgente DESC,id').all().map(vista).filter(t=>(!estado||t.estado===estado)&&(!b||llano([t.nombre,t.bici,t.texto,t.id].join(' ')).includes(b)||(n.length>2&&t.telefono.includes(n))))
  },
  detalle,
  solicitar(d,{ejemplo=0}={}){
   const campos={},mira=(...a)=>{try{return texto(...a)}catch(e){Object.assign(campos,e.campos)}}
   const nombre=mira(d.nombre,2,60,'nombre','Escribe tu nombre.'),bici=mira(d.bici,2,80,'bici','Di qué bici es: marca, color o tipo.'),que=mira(d.texto,8,800,'texto','Cuéntanos qué le pasa, con una frase vale.'),telefono=String(d.telefono??'').replace(/[\s.-]/g,'').replace(/^\+34/,'')
   if(!/^\d{9}$/.test(telefono))campos.telefono='Tiene que tener 9 cifras.'
   if(Object.keys(campos).length)throw new Aviso('Revisa los campos marcados.',400,campos)
   const c=clasificar(que)
   return juntos(db,()=>{const id=Number(q('INSERT INTO trabajos(nombre,telefono,bici,texto,tipo,urgente,motivos,creado,ejemplo) VALUES(?,?,?,?,?,?,?,?,?)').run(nombre,telefono,bici,que,c.tipo,+c.urgente,JSON.stringify(c.motivos),ya(),ejemplo).lastInsertRowid);apunta(id,'Llega la solicitud');return detalle(id)})
  },
  clasificar(id,{tipo,urgente}){const t=uno(id);if(!Object.hasOwn(TIPOS,tipo))throw new Aviso('Elige un tipo de la lista.');return cambia(t,{tipo,urgente:urgente?1:0,motivos:'[]'},'Clasificada a mano: '+TIPOS[tipo]+(urgente?', urgente':''))},
  presupuestar(id,{lineas}){
   const t=uno(id);exige(t,['nueva','presupuestada'],'Solo se puede cambiar el presupuesto antes de que lo acepten.')
   if(!Array.isArray(lineas)||!lineas.length||lineas.length>20)throw new Aviso('El presupuesto necesita entre 1 y 20 líneas.')
   const l=lineas.map((x,i)=>{const concepto=texto(x?.concepto,2,90,'concepto-'+i,'Escribe qué es.'),centimos=aCentimos(x.precio),cantidad=+x.cantidad;if(centimos===null)throw new Aviso('Hay un precio mal escrito. Ejemplo: 12,50.',400,{['precio-'+i]:'Ejemplo: 12,50'});if(!Number.isInteger(cantidad)||cantidad<1||cantidad>99)throw new Aviso('La cantidad va de 1 a 99.',400,{['cantidad-'+i]:'De 1 a 99'});return {concepto,cantidad,centimos}})
   if(!totales(l).total)throw new Aviso('El presupuesto no puede ser de 0 €.')
   return juntos(db,()=>{const antes=foto(t);ponLineas(t.id,l);q("UPDATE trabajos SET estado='presupuestada',enviado=NULL WHERE id=?").run(t.id);apunta(t.id,t.estado==='nueva'?'Presupuesto preparado':'Presupuesto cambiado',antes);return detalle(t.id)})
  },
  responder(id,{acepta}){const t=uno(id);exige(t,['presupuestada']);if(typeof acepta!=='boolean')throw new Aviso('Falta la respuesta.');return cambia(t,{estado:acepta?'aceptada':'rechazada'},acepta?'Acepta el presupuesto':'Rechaza el presupuesto')},
  // Preparar no es enviar: los tres días cuentan desde que la persona dice que lo ha mandado.
  enviado(id){const t=uno(id);exige(t,['presupuestada']);return cambia(t,{enviado:ya()},t.enviado?'Se le vuelve a preguntar':'Presupuesto enviado')},
  huecos({dia,minutos,trabajo}){const m=+minutos;if(!diaValido(dia)||!DURACIONES.includes(m))throw new Aviso('Elige día y duración.');return huecos(dia,m,citas(+trabajo||0),reloj())},
  citar(id,{dia,hora,minutos}){
   const t=uno(id);exige(t,['aceptada'],'Primero tiene que aceptar el presupuesto.')
   if(!diaValido(dia)||!DURACIONES.includes(+minutos))throw new Aviso('Elige día y duración.')
   // Se vuelve a mirar aquí: otra ventana puede haber ocupado el hueco mientras tanto.
   if(!huecos(dia,+minutos,citas(t.id),reloj()).includes(hora))throw new Aviso('Ese hueco ya no está libre. Elige otro.',409)
   return cambia(t,{cita:dia+'T'+hora,minutos:+minutos},(t.cita?'Cita cambiada: ':'Cita: ')+dia.split('-').reverse().join('/')+' a las '+hora)
  },
  avanzar(id){const t=uno(id),p={aceptada:['taller','Entra en el taller'],taller:['lista','Terminada'],lista:['entregada','Entregada']}[t.estado];if(!p||(t.estado==='aceptada'&&!t.cita))throw new Aviso('Aún no toca ese paso.',409);return cambia(t,{estado:p[0]},p[1])},
  deshacer(id){
   const t=uno(id),h=q('SELECT * FROM historial WHERE trabajo=? ORDER BY id DESC LIMIT 1').get(t.id);if(!h?.antes)throw new Aviso('No hay nada que deshacer.',409)
   const a=JSON.parse(h.antes)
   if(a.cita&&['aceptada','taller'].includes(a.estado)&&a.cita!==t.cita){const [d,o]=a.cita.split('T'),c=citas(t.id).filter(c=>c.cita.startsWith(d)),mm=s=>+s.slice(0,2)*60+ +s.slice(3);if(c.some(c=>mm(o)<mm(c.cita.slice(11))+c.minutos&&mm(o)+a.minutos>mm(c.cita.slice(11))))throw new Aviso('No se puede volver a esa cita: el hueco ya es de otra persona.',409)}
   return juntos(db,()=>{ponLineas(t.id,a.lineas);for(const k of Object.keys(COLUMNAS))q('UPDATE trabajos SET '+COLUMNAS[k]+'=? WHERE id=?').run(a[k],t.id);q('DELETE FROM historial WHERE id=?').run(h.id);return detalle(t.id)})
  },
  agenda(){const c=citas();return proximos(reloj()).map(d=>({dia:d,citas:c.filter(x=>x.cita.startsWith(d))}))},
  ejemplos:()=>q('SELECT count(*) n FROM trabajos WHERE ejemplo=1').get().n,
  quitarEjemplos(){return juntos(db,()=>({quitados:Number(q('DELETE FROM trabajos WHERE ejemplo=1').run().changes)}))},
  exportar(){
   const e=c=>(c/100).toFixed(2).replace('.',',')
   return csv(['Número','Fecha','Cliente','Teléfono','Bici','Tipo','Urgente','Estado','Base','IVA','Total','Cita','Ejemplo'],q('SELECT * FROM trabajos ORDER BY id').all().map(vista).map(t=>[t.id,t.creado.slice(0,10),t.nombre,t.telefono,t.bici,TIPOS[t.tipo],t.urgente?'Sí':'No',ESTADOS[t.estado],e(t.base),e(t.iva),e(t.total),t.cita?.replace('T',' ')||'',t.ejemplo?'Sí':'No']))
  },
 }
}
