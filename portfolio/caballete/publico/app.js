// Pantalla de Caballete. Pide los datos al servidor y pinta; las reglas se deciden allí.
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
const euros=c=>(c/100).toLocaleString('es-ES',{style:'currency',currency:'EUR'})
const fecha=(s,o={weekday:'long',day:'numeric',month:'long'})=>{const [a,m,d]=s.slice(0,10).split('-');const t=new Date(a,m-1,d).toLocaleDateString('es-ES',o);return t[0].toUpperCase()+t.slice(1)}
const cuando=s=>fecha(s,{day:'numeric',month:'short'}).toLowerCase()+', '+s.slice(11,16)
const dura=m=>m<60?m+' min':m/60+(m===60?' hora':' horas')
const tel=t=>t.replace(/(\d{3})(?=\d)/g,'$1 ')
let ini,trabajos=[],abierto=null
async function api(metodo,ruta,cuerpo){
 let r;try{r=await fetch('/api/'+ruta,{method:metodo,...(cuerpo||metodo==='POST'?{headers:{'Content-Type':'application/json'},body:JSON.stringify(cuerpo||{})}:{})})}catch{throw Error('La aplicación no responde. Comprueba que sigue encendida; lo guardado no se ha perdido.')}
 const d=await r.json();if(!r.ok)throw Object.assign(Error(d.error),{campos:d.campos||{}});return d
}
const FLECHA='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>'
// La confirmación sale dentro de la ficha, en su propio hueco: un aviso flotante tapaba los botones.
function dice(texto,deshacer){const p=$('#paso');if(!p)return aviso(texto);p.querySelector('.hecho')?.remove();const h=document.createElement('p');h.className='hecho';h.setAttribute('role','status');p.prepend(h);h.textContent=texto+' ';if(deshacer){const b=document.createElement('button');b.type='button';b.className='texto';b.textContent='Deshacer';b.onclick=deshacer;h.append(b)}}
// Lo que se está escribiendo en un presupuesto se conserva aunque se abra otro trabajo.
const borrador={k:id=>'caballete.'+id,lee(id){try{return JSON.parse(sessionStorage.getItem(this.k(id)))}catch{return null}},pon(id,l){try{sessionStorage.setItem(this.k(id),JSON.stringify(l))}catch{}},quita(id){try{sessionStorage.removeItem(this.k(id))}catch{}}}
// --- Lista
const GRUPOS=[['hoy','Hoy',1],['presupuesto','Preparar presupuesto',1],['enviar','Enviar presupuesto',1],['dar-cita','Dar cita',1],['preguntar','Preguntar si se deciden',1],['avisar','Avisar de que está lista',1],['cita','Con cita',0],['taller','En el taller',0],['espera','Esperando respuesta',0]]
const citaHoy=t=>(t.tarde?'Tenía cita: ':'')+(t.cita.slice(0,10)===ini.hoy?(t.tarde?'hoy, ':'Hoy, '):cuando(t.cita).split(',')[0]+', ')+t.cita.slice(11)
function pintaLista(){
 const act=abierto&&location.hash==='#'+abierto.id?abierto.id:null,q=$('#busca').value.trim()
 const fila=(t,toca)=>'<li class="'+(toca?'toca':'')+'"><a href="#'+t.id+'"'+(t.id===act?' aria-current="page"':'')+'><span class="num">'+t.id+'</span><b>'+esc(t.nombre)+'</b><small>'+(t.urgente&&t.siguiente!=='fin'?'<span class="urge">Urgente</span> · ':'')+esc(t.siguiente==='hoy'?citaHoy(t):t.siguiente==='cita'?cuando(t.cita):t.bici)+'</small></a></li>'
 const fin=trabajos.filter(t=>t.siguiente==='fin').reverse()
 $('#lista').innerHTML=GRUPOS.map(([k,n,toca])=>{const l=trabajos.filter(t=>t.siguiente===k);if(k==='cita'||k==='hoy')l.sort((a,b)=>a.cita<b.cita?-1:1);return l.length?'<section class="grupo"><h2>'+n+'<span>'+l.length+'</span></h2><ul>'+l.map(t=>fila(t,toca)).join('')+'</ul></section>':''}).join('')+(fin.length?'<details class="grupo"'+(q||fin.some(t=>t.id===act)?' open':'')+'><summary>Terminados, '+fin.length+FLECHA+'</summary><ul>'+fin.map(t=>fila(t)).join('')+'</ul></details>':'')||'<p class="vacio">'+(q?'Nada con «'+esc(q)+'».':'Aún no hay trabajos. Apunta la primera solicitud.')+'</p>'
}
async function carga(){trabajos=await api('GET','trabajos?busca='+encodeURIComponent($('#busca').value));pintaLista()}
// --- Ficha: arriba lo que pidió, después solo el paso que toca
const cuentas=t=>'<table class="cuentas"><thead class="oculto"><tr><th>Concepto</th><th>Importe</th></tr></thead><tbody>'+t.lineas.map(l=>'<tr><td>'+esc(l.concepto)+(l.cantidad>1?' × '+l.cantidad:'')+'</td><td>'+euros(l.cantidad*l.centimos)+'</td></tr>').join('')+'</tbody><tfoot><tr><th>Sin IVA</th><td>'+euros(t.base)+'</td></tr><tr><th>IVA, 21 %</th><td>'+euros(t.iva)+'</td></tr><tr><th>Total</th><td>'+euros(t.total)+'</td></tr></tfoot></table>'
const mensaje=t=>({hoy:t.cita&&(t.tarde?'Hola, '+t.nombre.split(' ')[0]+'. Te esperaba '+(t.cita.slice(0,10)===ini.hoy?'hoy':'el '+fecha(t.cita).toLowerCase())+' a las '+t.cita.slice(11)+' con la bici. ¿Te busco otro hueco?':'Hola, '+t.nombre.split(' ')[0]+'. Te recuerdo que hoy te espero a las '+t.cita.slice(11)+' con la bici.'),enviar:'Hola, '+t.nombre.split(' ')[0]+'. El arreglo de tu bici ('+t.bici+') sale por '+euros(t.total)+' con IVA:\n'+t.lineas.map(l=>'· '+l.concepto+(l.cantidad>1?' × '+l.cantidad:'')).join('\n')+'\n¿Te parece bien? En cuanto me digas, te doy cita.',preguntar:'Hola, '+t.nombre.split(' ')[0]+'. ¿Pudiste mirar el presupuesto de '+euros(t.total)+' de tu bici? Si te encaja, te busco hueco esta semana.',cita:t.cita&&'Hola, '+t.nombre.split(' ')[0]+'. Te espero el '+fecha(t.cita).toLowerCase()+' a las '+t.cita.slice(11)+' con la bici.',avisar:'Hola, '+t.nombre.split(' ')[0]+'. Tu bici está lista. Son '+euros(t.total)+'. Puedes pasar de 10 a 14 o de 17 a 20.'})[t.siguiente]
const bot=(h,n,c='')=>'<button type="button" class="boton '+c+'" data-haz="'+h+'">'+n+'</button>'
function paso(t){
 const m=t.texto_||mensaje(t),copia=m?'<p class="mensaje" id="mensaje">'+esc(m)+'</p>':'',b=(...x)=>'<div class="acciones">'+x.join('')+'</div>'
 return {presupuesto:()=>formPresupuesto(t),
  enviar:()=>'<h2>Envía el presupuesto</h2><p>Copia el mensaje y mándalo tú. Al marcarlo empiezan a contar tres días.</p>'+copia+b(bot('copiar','Copiar mensaje','fuerte'),bot('enviado','Ya lo he enviado'),'<button type="button" class="texto" data-haz="editar">Cambiar presupuesto</button>')+cuentas(t),
  espera:()=>'<h2>Esperando su respuesta</h2><p>'+(t.dias?'Hace '+t.dias+(t.dias===1?' día':' días')+'.':'Desde hoy.')+' Si en tres días no contesta, subirá arriba.</p>'+cuentas(t)+b(bot('si','Acepta'),bot('no','No acepta'),'<button type="button" class="texto" data-haz="editar">Cambiar presupuesto</button>'),
  preguntar:()=>'<h2>Lleva '+t.dias+' días sin contestar</h2><p>Copia el mensaje y envíalo tú. Al marcarlo, vuelve a contar tres días.</p>'+copia+b(bot('copiar','Copiar mensaje','fuerte'),bot('enviado','Ya he preguntado'),bot('si','Acepta'),bot('no','No acepta'))+cuentas(t),
  'dar-cita':()=>formCita(t),
  hoy:()=>paso({...t,siguiente:'cita',titulo:citaHoy(t),texto_:m}),
  cita:()=>'<h2>'+esc(t.titulo||fecha(t.cita)+', '+t.cita.slice(11))+'</h2><p>'+dura(t.minutos)+' de trabajo.</p>'+copia+b(bot('avanza','Ha llegado la bici','fuerte'),bot('copiar','Copiar mensaje'),'<button type="button" class="texto" data-haz="otracita">Cambiar cita</button>')+cuentas(t),
  taller:()=>'<h2>En el taller</h2>'+cuentas(t)+b(bot('avanza','Marcar como terminada','fuerte')),
  avisar:()=>'<h2>Lista para recoger</h2>'+copia+b(bot('copiar','Copiar mensaje','fuerte'),bot('avanza','Entregada'))+cuentas(t),
  fin:()=>'<h2>'+esc(ini.estados[t.estado])+'</h2>'+(t.lineas.length?cuentas(t):'')}[t.siguiente]()
}
function pinta(t,{mueve=false,dentro}={}){
 abierto=t;document.title=t.nombre+' · Caballete'
 $('#ficha').innerHTML='<a class="volver" href="#trabajos">Todos los trabajos</a><div class="tope"><div class="quien"><h1>'+esc(t.nombre)+'</h1><p>'+esc(t.bici)+'</p><p class="tel"><a href="tel:+34'+t.telefono+'">'+tel(t.telefono)+'</a>'+(t.ejemplo?' inventado':'')+'</p></div><div class="cuelga'+(mueve?' mueve':'')+'"><div class="etiqueta"><b>'+t.id+'</b><span>'+esc(t.siguiente==='enviar'?'Sin enviar':ini.estados[t.estado])+'</span></div></div></div><p class="dicho">«'+esc(t.texto)+'»</p><div class="clase">'+(t.urgente?'<span class="urge">Urgente</span>':'')+'<span>'+esc(ini.tipos[t.tipo])+(t.motivos.length?', por «'+t.motivos.map(esc).join('», «')+'»':'')+'</span><button type="button" class="texto" data-haz="clase">Cambiar</button></div><div class="paso" id="paso">'+(dentro||paso(t))+'</div><details class="pasado"><summary>Lo que ha pasado'+FLECHA+'</summary><ol>'+t.historial.map(h=>'<li><time>'+cuando(h.cuando)+'</time><span>'+esc(h.que)+'</span></li>').join('')+'</ol>'+(t.puedeDeshacer?'<button type="button" class="texto" data-haz="deshacer">Deshacer lo último</button>':'')+'</details>'
 pintaLista();preparaForm()
}
async function abre(id){try{pinta(await api('GET','trabajos/'+id))}catch(e){$('#ficha').innerHTML='<a class="volver" href="#trabajos">Todos los trabajos</a><p class="vacio">'+esc(e.message)+'</p>'}}
// Guarda, mueve la etiqueta, avisa y ofrece deshacer.
async function guarda(ruta,cuerpo,hecho){
 const id=abierto.id,t=await api('POST','trabajos/'+id+'/'+ruta,cuerpo);await carga();pinta(t,{mueve:true});$('#paso h2')?.setAttribute('tabindex','-1');$('#paso h2')?.focus({preventScroll:true})
 dice(hecho,async()=>{try{if(ruta==='presupuesto')borrador.pon(id,cuerpo.lineas);const v=await api('POST','trabajos/'+id+'/deshacer');await carga();if(location.hash==='#'+id)pinta(v,{mueve:true})}catch(e){aviso(e.message)}})
}
// --- Formularios
const filaLinea=(l={},i)=>'<div class="linea"><label class="cc"><span>Concepto</span><input class="concepto" name="concepto-'+i+'" aria-label="Concepto" placeholder="Pastillas de freno" maxlength="90" value="'+esc(l.concepto||'')+'"></label><label><span>Cantidad</span><input class="num2" name="cantidad-'+i+'" aria-label="Cantidad" inputmode="numeric" maxlength="2" value="'+esc(l.cantidad??1)+'"></label><label><span>Precio sin IVA</span><input class="precio" name="precio-'+i+'" aria-label="Precio sin IVA" inputmode="decimal" maxlength="8" placeholder="0,00" value="'+esc(l.precio??(l.centimos!=null?(l.centimos/100).toFixed(2).replace('.',','):''))+'"></label><button type="button" class="fuera" data-haz="menos" aria-label="Quitar línea"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg></button></div>'
const formPresupuesto=t=>'<h2>'+(t.lineas.length?'Cambiar presupuesto':'Prepara el presupuesto')+'</h2><form id="fp" novalidate><div class="linea titulos" aria-hidden="true"><span>Concepto</span><span>Cantidad</span><span>Precio sin IVA</span></div><div id="lineas">'+(borrador.lee(t.id)||(t.lineas.length?t.lineas:[{}])).map(filaLinea).join('')+'</div><button type="button" class="texto" data-haz="mas">Añadir línea</button><p class="error" role="alert"></p><div class="total"><span>Total con IVA</span><b id="total">0,00 €</b></div><div class="acciones"><button class="boton fuerte">Guardar presupuesto</button>'+(t.lineas.length?bot('cancelar','Dejarlo como estaba'):'')+'</div></form>'
const formCita=t=>'<h2>'+(t.cita?'Cambiar la cita':'Dale una cita')+'</h2><form id="fc"><fieldset class="campo"><legend>¿Cuánto trabajo es?</legend><div class="opciones">'+ini.duraciones.map(m=>'<label><input type="radio" name="minutos" value="'+m+'"'+(m===(t.minutos||60)?' checked':'')+'>'+dura(m)+'</label>').join('')+'</div></fieldset><fieldset class="campo"><legend>Día</legend><div class="opciones">'+ini.dias.map((d,i)=>'<label><input type="radio" name="dia" value="'+d+'"'+((t.cita?t.cita.slice(0,10)===d:!i)?' checked':'')+'>'+(d===ini.hoy?'Hoy':fecha(d,{weekday:'short',day:'numeric'}))+'</label>').join('')+'</div></fieldset><fieldset class="campo"><legend>Hora</legend><div class="opciones" id="huecos" aria-live="polite"></div></fieldset><p class="error" role="alert"></p><div class="acciones"><button class="boton fuerte">Guardar cita</button>'+(t.cita?bot('cancelar','Dejarla como estaba'):'')+'</div></form>'+(t.cita?'':cuentas(t))
const leeLineas=()=>[...document.querySelectorAll('#lineas .linea')].map(f=>({concepto:f.querySelector('.concepto').value,cantidad:f.querySelector('.num2').value.trim(),precio:f.querySelector('.precio').value}))
const suma=()=>{const base=leeLineas().reduce((s,l)=>{const p=/^\d{1,5}([.,]\d{1,2})?$/.test(l.precio.trim())?Math.round(Number(l.precio.trim().replace(',','.'))*100):0;return s+p*(/^\d{1,2}$/.test(l.cantidad)?+l.cantidad:0)},0);$('#total').textContent=euros(base+Math.round(base*21/100))}
async function pideHuecos(){
 const f=new FormData($('#fc')),d=f.get('dia'),m=f.get('minutos'),h=$('#huecos');if(!d){h.innerHTML='<p>Elige un día.</p>';return}
 try{const l=await api('GET','huecos?dia='+d+'&minutos='+m+'&trabajo='+abierto.id),mia=abierto.cita===d+'T'+abierto.cita?.slice(11)?abierto.cita?.slice(11):'';if($('#huecos')===h)h.innerHTML=l.map(x=>'<label><input type="radio" name="hora" value="'+x+'"'+(x===mia?' checked':'')+'>'+x+'</label>').join('')||'<p>No queda ningún hueco tan largo ese día. Prueba con otro.</p>'}catch(e){h.textContent=e.message}
}
function preparaForm(){
 if($('#fp')){suma();$('#fp').oninput=()=>{suma();borrador.pon(abierto.id,leeLineas())};$('#fp').onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{await guarda('presupuesto',{lineas:leeLineas()},'Presupuesto guardado.');borrador.quita(abierto.id)}catch(x){falla(e.target,x)}b.disabled=false}}
 if($('#fc')){pideHuecos();$('#fc').onchange=e=>{if(e.target.name!=='hora')pideHuecos()};$('#fc').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);if(!f.get('hora'))return falla(e.target,Error('Elige una hora.'));try{await guarda('cita',Object.fromEntries(f),'Cita guardada.')}catch(x){falla(e.target,x);pideHuecos()}}}
}
function falla(form,e){
 form.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));form.querySelectorAll('.campo .error').forEach(x=>x.textContent='')
 let suelto=true,primero;for(const [k,v] of Object.entries(e.campos||{})){const c=form.elements[k];if(!c)continue;c.setAttribute('aria-invalid','true');const p=c.closest('.campo')?.querySelector('.error');if(p){p.textContent=v;p.id='e-'+k;c.setAttribute('aria-describedby',p.id);suelto=false}primero??=c}
 primero?.focus()
 form.querySelector('.error[role=alert]').textContent=suelto?e.message:''
}
function nueva(){
 abierto=null;document.title='Nueva solicitud · Caballete'
 const c=(n,t,x)=>'<div class="campo"><label for="'+n+'">'+t+'</label>'+x+'<p class="error"></p></div>'
 $('#ficha').innerHTML='<a class="volver" href="#trabajos">Todos los trabajos</a><div class="quien"><h1>Nueva solicitud</h1><p>Rellénala tú o gira la pantalla y que la escriba quien trae la bici.</p></div><form id="fn" novalidate>'+c('nombre','Nombre','<input id="nombre" name="nombre" maxlength="60" autocomplete="off">')+c('telefono','Teléfono','<input id="telefono" name="telefono" inputmode="tel" maxlength="16" autocomplete="off">')+c('bici','¿Qué bici es?','<input id="bici" name="bici" maxlength="80" placeholder="Marca, color o tipo">')+c('texto','¿Qué le pasa?','<textarea id="texto" name="texto" maxlength="800"></textarea>')+'<p class="error" role="alert"></p><div class="acciones"><button class="boton fuerte">Guardar solicitud</button></div></form>'
 $('#fn').onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const t=await api('POST','trabajos',Object.fromEntries(new FormData(e.target)));await carga();location.hash='#'+t.id;aviso('Guardada con el número '+t.id)}catch(x){falla(e.target,x)}b.disabled=false}
 pintaLista();if(innerWidth>860)$('#nombre').focus()
}
async function agenda(){
 abierto=null;document.title='Agenda · Caballete';const a=await api('GET','agenda')
 $('#ficha').innerHTML='<div class="quien"><h1>Agenda</h1><p>Próximos días abiertos. De lunes a viernes, de 10 a 14 y de 17 a 20.</p></div><ul class="dias">'+a.map(d=>'<li><h2>'+(d.dia===ini.hoy?'Hoy':fecha(d.dia,{weekday:'long',day:'numeric'}))+'</h2>'+(d.citas.length?'<ul>'+d.citas.map(c=>'<li><a href="#'+c.id+'"><span>'+c.cita.slice(11)+', '+dura(c.minutos)+'</span><span><b>'+esc(c.nombre)+'</b> <small>'+esc(c.bici)+'</small></span></a></li>').join('')+'</ul>':'<small>Libre</small>')+'</li>').join('')+'</ul>';pintaLista()
}
function cambiarClase(){
 const t=abierto,p=$('.clase');p.innerHTML='<form id="ft" class="acciones"><select name="tipo" aria-label="Tipo de trabajo" style="width:auto">'+Object.entries(ini.tipos).map(([k,n])=>'<option value="'+k+'"'+(k===t.tipo?' selected':'')+'>'+n+'</option>').join('')+'</select><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" name="urgente" style="width:22px;min-height:22px;margin:0"'+(t.urgente?' checked':'')+'>Urgente</label><button class="boton">Guardar</button></form>'
 $('#ft').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{await guarda('tipo',{tipo:f.get('tipo'),urgente:!!f.get('urgente')},'Clasificación guardada.')}catch(x){aviso(x.message)}};p.querySelector('select').focus()
}
// --- Eventos y rutas
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-haz]');if(!b)return;const h=b.dataset.haz
 try{
  if(h==='copiar'){try{await navigator.clipboard.writeText($('#mensaje').textContent);dice('Mensaje copiado.')}catch{getSelection().selectAllChildren($('#mensaje'));dice('Está seleccionado: pulsa Ctrl+C.')}}
  if(h==='mas'){const i=Date.now();$('#lineas').insertAdjacentHTML('beforeend',filaLinea({},i));$('#lineas').lastElementChild.querySelector('input').focus();renumera()}
  if(h==='menos'){const l=b.closest('.linea');if($('#lineas').children.length>1)l.remove();else l.querySelectorAll('input').forEach((x,i)=>x.value=i===1?1:'');renumera();suma();borrador.pon(abierto.id,leeLineas());$('#lineas input').focus()}
  if(h==='editar')pinta(abierto,{dentro:formPresupuesto(abierto)})
  if(h==='otracita')pinta(abierto,{dentro:formCita(abierto)})
  if(h==='cancelar'){borrador.quita(abierto.id);pinta(abierto)}
  if(h==='clase')cambiarClase()
  if(h==='si')await guarda('respuesta',{acepta:true},'Presupuesto aceptado.')
  if(h==='no')await guarda('respuesta',{acepta:false},'Guardado: no sigue adelante.')
  if(h==='enviado')await guarda('enviado',{},'Cuentan tres días desde hoy.')
  if(h==='avanza')await guarda('avanza',{},{hoy:'La bici ya está en el taller.',cita:'La bici ya está en el taller.',taller:'Marcada como terminada.',avisar:'Entregada.'}[abierto.siguiente])
  if(h==='deshacer'){const t=await api('POST','trabajos/'+abierto.id+'/deshacer');await carga();pinta(t,{mueve:true});dice('Deshecho.')}
 }catch(x){aviso(x.message,{ms:6000})}
})
const renumera=()=>[...$('#lineas').children].forEach((f,i)=>{for(const n of ['concepto','cantidad','precio'])f.querySelector('.'+(n==='cantidad'?'num2':n)).name=n+'-'+i})
$('#quitar').onclick=async()=>{if(!confirm('¿Quitar los '+ini.ejemplos+' trabajos inventados? Los que hayas creado tú se quedan.'))return;try{await api('DELETE','ejemplos');ini.ejemplos=0;$('#ejemplos').hidden=true;await carga();location.hash='#nueva'}catch(e){aviso(e.message)}}
let espera;$('#busca').oninput=()=>{clearTimeout(espera);espera=setTimeout(()=>carga().catch(e=>aviso(e.message)),180)}
async function ruta(primera){
 const h=location.hash.slice(1);document.body.classList.toggle('dentro',h==='nueva'||h==='agenda'||/^\d+$/.test(h))
 for(const a of document.querySelectorAll('nav a'))a.toggleAttribute('aria-current',a.hash===(h==='agenda'?'#agenda':'#trabajos'))
 try{if(h==='nueva')nueva();else if(h==='agenda')await agenda();else if(/^\d+$/.test(h))await abre(h)
  else{document.title='Caballete · Trabajos del taller';const t=GRUPOS.map(([k])=>trabajos.find(t=>t.siguiente===k)).find(Boolean);if(t&&innerWidth>860){history.replaceState(null,'','#'+t.id);return ruta(primera)}abierto=null;$('#ficha').innerHTML='<p class="vacio">Elige un trabajo de la lista.</p>';pintaLista()}
  if(!primera){scrollTo(0,0);if(innerWidth<=860&&document.body.classList.contains('dentro'))$('#ficha').focus({preventScroll:true})}
 }catch(e){aviso(e.message,{ms:6000})}
}
addEventListener('hashchange',()=>ruta())
;(async()=>{try{ini=await api('GET','inicio');$('#ejemplos').hidden=!ini.ejemplos;await carga();await ruta(true)}catch(e){$('#ficha').innerHTML='<p class="vacio">'+esc(e.message)+'</p>'}})()
