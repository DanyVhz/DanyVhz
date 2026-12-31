// Datos inventados para que la aplicación no abra vacía. Los teléfonos empiezan por 0: en España no existe ninguno así.
import {momento,proximos} from './agenda.mjs'
export function cargarEjemplo(db,crear,ahora=new Date()){
 const hace=(d,h=11)=>new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate()-d,h,20),dias=proximos(ahora,4)
 const en=(d,f)=>f(crear(db,{reloj:()=>d})),nuevo=(d,nombre,n,bici,texto)=>en(d,t=>t.solicitar({nombre,telefono:'00000000'+n,bici,texto},{ejemplo:1}).id)
 const presu=(id,d,l)=>en(d,t=>{t.presupuestar(id,{lineas:l.map(([concepto,precio,cantidad=1])=>({concepto,precio,cantidad}))});t.enviado(id)})
 let id
 id=nuevo(hace(9),'Rosa Lind',1,'Orbea de paseo, verde','Se sale la cadena cada vez que cambio de plato.');presu(id,hace(8),[['Cadena de 8 velocidades','14,90'],['Ajuste del cambio','18']]);en(hace(7),t=>{t.responder(id,{acepta:true});t.citar(id,{dia:proximos(hace(7),2)[1],hora:'10:00',minutos:60})});en(hace(2),t=>t.avanzar(id));en(hace(1),t=>t.avanzar(id))
 id=nuevo(hace(6),'Bruno Sala',2,'Gravel gris, talla 56','Rueda trasera descentrada y dos radios rotos.');presu(id,hace(5),[['Radio de acero','1,20',2],['Centrar la rueda','20']])
 id=nuevo(hace(4),'Inés Mora',3,'Plegable roja','Quiero una revisión completa antes de volver a usarla.');presu(id,hace(3),[['Revisión completa','45'],['Cámara de 20 pulgadas','6,50']]);en(hace(2),t=>t.responder(id,{acepta:true}))
 id=nuevo(hace(3),'Teo Garay',4,'Eléctrica urbana, blanca','La batería no pasa del 60 % y la pantalla se apaga.');presu(id,hace(1),[['Diagnóstico del sistema eléctrico','35']])
 id=nuevo(hace(3),'Carla Nieto',5,'De montaña, negra','Cambiar las pastillas y sangrar el freno de disco delantero.');presu(id,hace(2),[['Pastillas de disco','16'],['Sangrado del freno','22']]);en(hace(1),t=>{t.responder(id,{acepta:true});const d=dias.find(d=>t.huecos({dia:d,minutos:60}).length);t.citar(id,{dia:d,hora:t.huecos({dia:d,minutos:60})[0],minutos:60})})
 nuevo(hace(1),'Hugo Prat',6,'Fixie azul','No frena bien en las cuestas. La uso para trabajar y la necesito mañana.')
 nuevo(hace(0,9),'Lola Vidal',7,'Infantil, amarilla','He pinchado la rueda de delante y no consigo sacar la cubierta.')
}
