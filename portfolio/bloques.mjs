import {zipSync} from 'fflate';
import fs from 'node:fs';
import {proyectos,negocios as N,DEMOS} from './contenido.mjs';

export function empaquetar(dir) {
  // Lista cerrada. La base de datos del usuario nunca se incluye en el paquete.
  const archivos = ['README.md','servidor.mjs','servidor-base.mjs','pruebas.mjs','ABRIR.cmd','.gitignore',
    ...['agenda','base','clasificar','csv','dinero','ejemplo','taller'].map(k=>'nucleo/'+k+'.mjs'),
    ...['app.js','avisos.js','estilo.css','hanken-grotesk-OFL.txt','hanken-grotesk.woff2','icono.svg','index.html'].map(k=>'publico/'+k)];
  const datos = Object.fromEntries(archivos.map(k=>['Caballete/'+k,fs.readFileSync('caballete/'+k)]));
  fs.writeFileSync(dir+'/Caballete.zip',zipSync(datos,{mtime:new Date(2026,0,1)}));
}

const casos = {
  heyner: [
    ['Oficio y comercio · En desarrollo','Craft and commerce · In development'],
    ['¿Cómo pedir una tabla sin saber de rotulación?', 'How do you order a sign without knowing the craft?'],
    ['El destino se escribe directamente sobre el rótulo. El diseño y las preguntas sobre el encargo viajan juntos en un único mensaje de WhatsApp.', 'Type a destination to preview the lettering. The sign and the questions about the order travel together in a single WhatsApp draft.'],
    ['Un enlace conserva el diseño. El cliente revisa el mensaje antes de enviarlo.', 'A link preserves the design. Customers review the message before sending it.']
  ],
  nocturne: [
    ['Concepto · Producto 3D y sonido','Concept · 3D product and sound'],
    ['¿Cuánto detalle cabe en unos auriculares para móvil?', 'How much detail fits into a mobile 3D model?'],
    ['Las piezas se separan sobre un eje común y el material dibuja el relieve del metal. Los acabados comparten la misma geometría.', 'Parts separate along a common axis. The material draws the metal grooves, and all finishes share the geometry.'],
    ['El modelo GLB ocupa 638 kB. Los cuatro acabados tienen una alternativa en imagen.', 'The GLB weighs 638 kB. All four finishes have still image alternatives.']
  ],
  pop: [
    ['Concepto · Dirección de arte y movimiento','Concept · Art direction and motion'],
    ['¿Cómo mantener la idea si el 3D va lento?', 'What happens when 3D runs slowly?'],
    ['La lata tiene una versión en dos dimensiones. El cambio de sabor sigue controlando el color y la composición de la caja.', 'A two-dimensional version keeps flavour selection, colour changes and the box builder available.'],
    ['En la prueba local documentada a 1366 × 768, el arranque en 2D pasó de 3,8 a 0,7 MB.', 'In the documented 1366 × 768 local test, 2D startup went from 3.8 to 0.7 MB.']
  ],
  bloom: [
    ['Concepto · Editor floral en Canvas', 'Concept · Canvas bouquet editor'],
    ['¿Cómo empezar un ramo sin conocer las flores?', 'How do you start without knowing the flowers?'],
    ['Se puede partir de una ocasión o de una paleta. Una receta precarga el editor y deja cada tallo disponible para moverlo.', 'Choose an occasion or a palette. A recipe loads into the editor and every stem stays movable.'],
    ['Cinco recetas, hasta quince tallos por ramo y una tarjeta que se guarda como PNG.', 'Five recipes, up to fifteen stems per bouquet and a downloadable PNG card.']
  ]
};
export const tipo = (p,l) => casos[p.id][0][l];
export const resumen = (p,l) => {
  const [,q,d,r] = casos[p.id];
  return `<section class="criterio"><h2>${q[l]}</h2><div><h3>${l?'Design decision':'Decisión'}</h3><p>${d[l]}</p></div><div><h3>${l?'Result':'Resultado'}</h3><p>${r[l]}</p></div></section>`;
};
export const cv = (l,base) => `<a class="cv" href="${base}Daniel-Navarro-${l?'EN':'ES'}.pdf" download>${l?'Download CV':'Descargar CV'} <span>PDF ↓</span></a>`;
export const indice = l => `<nav id="proyectos" class="indice" aria-label="${l?'Project index':'Índice de proyectos'}">${[...proyectos,{id:'caballete',nombre:'Caballete'},{id:'negocios',nombre:N.titulo[l]}].map((p,i)=>`<a href="#${p.id}"><small>0${i+1}</small>${p.nombre}<span>↓</span></a>`).join('')}</nav>`;
export function captura(p,l,base) {
  const toma = (k,alt) => `<img loading="lazy" src="${base}img/casos/${k}.webp" alt="${alt}">`;
  const extra = {
    heyner: ['heyner-disena','Diseñador','Sign editor'],
    nocturne: ['nocturne-acabados','Acabados','Finishes'],
    pop: ['pop-caja','Caja de doce','Twelve-pack'],
    bloom: ['bloom-atelier','Editor floral','Bouquet editor']
  }[p.id];
  return `<a href="${p.id}.html" class="captura" aria-label="${l?'Case study':'Ver caso'} · ${p.nombre}">${toma(p.portada[0],p.portada[3][l])}${toma(extra[0],extra[l+1])}</a>`;
}
export const negocios = (l,base) => `<section id="negocios" class="negocios" aria-labelledby="t-negocios">
<div class="cab"><p class="meta">06 / ${l?'Demos and templates':'Demos y plantillas'} · Astro</p><h2 id="t-negocios">${N.titulo[l]}</h2><p class="corto">${N.texto[l]}</p><p class="enlaces"><a class="ir" href="${DEMOS}">${N.todas[l]} ↗</a><a href="https://github.com/DanyVhz/demos-webs">${l?'Code':'Código'}</a></p></div>
<div class="rejilla">${N.lista.map(d=>`<a href="${DEMOS}${d.id}/" style="--campo:${d.campo};--tinta:${d.tinta}"><div><h3>${d.nombre}</h3><p>${d.texto[l]}</p></div><img src="${base}img/negocios/${d.id}.webp" width="960" height="504" alt="" loading="lazy"></a>`).join('')}</div>
</section>`;
export function taller(l,base){
  const t = (a,b) => l?b:a;
  return `<section id="caballete" class="taller">
  <div><p class="meta">05 / ${t('Aplicación local','Local application')} · Node.js + SQLite</p>
  <h2>Caballete</h2><p class="corto">${t('Un taller de bicis con un solo puesto de trabajo. Cada reparación tiene un presupuesto, una cita y un siguiente paso.','A bike shop with one repair stand. Every job has a quote, an appointment and a next step.')}</p>
  <p>${t('El servidor calcula en céntimos y comprueba la disponibilidad al guardar. Si otra ventana ocupa el turno, la segunda reserva se rechaza.', 'The server calculates in cents and checks availability again on save. If another window takes a slot, the second booking is rejected.')}</p>
  <p class="enlaces"><a class="ir" download href="${base}Caballete.zip">${t('Descargar app','Download app')} ↓</a><a href="https://github.com/DanyVhz/DanyVhz/tree/main/portfolio/caballete">${t('Código y pruebas','Code and tests')} ↗</a></p>
  <details><summary>${t('Cómo ejecutarla','Run it locally')}</summary><p>${t('Descomprime el ZIP. Con Node.js 24 o superior, abre ABRIR.cmd en Windows o ejecuta','Extract the ZIP. With Node.js 24 or newer, open ABRIR.cmd on Windows or run')} <code>node servidor.mjs</code> ${t('desde la carpeta Caballete. Abre','from the Caballete folder. Open')} <code>http://127.0.0.1:4800</code>.</p><p><code>node pruebas.mjs</code> · ${t('11 pruebas con una base en memoria.','11 tests using an in-memory database.')}</p></details></div>
  <div class="orden solojs"><div class="ticket"><strong>${t('Orden de taller','Workshop ticket')}</strong><b>№ 007</b></div>
  <label>${t('Reparación','Repair')}<select id="averia"><option value="0">${t('Cambio de cámara','Inner tube replacement')}</option><option value="1">${t('Ajuste de frenos','Brake adjustment')}</option><option value="2">${t('Revisión completa','Full service')}</option></select></label>
  <div id="importe"></div>
  <fieldset><legend>${t('Turnos del lunes','Monday slots')}</legend><div class="horas"></div></fieldset>
  <button class="ir" id="reservar">${t('Asignar turno','Book slot')} ↗</button> <button class="reset" id="reinicia">${t('Reiniciar','Reset')}</button>
  <p role="status" id="turno"></p><small>${t('Simulación en el navegador con datos ficticios. La app descargable guarda los trabajos en SQLite.','Browser simulation with sample data. The downloadable app stores jobs in SQLite.')}</small></div></section>`;
}
export function laboratorio(l){
  const t=(a,b)=>l?b:a;
  return `<section id="lab" class="lab solojs"><div><p class="meta">Playground / 01</p><h2>${t('Tipo en onda','Type wave')}</h2>
  <p>${t('Convierte una palabra en un cartel. Arrastra la onda para cambiar su recorrido.','Turn a word into a poster. Drag the wave to change its path.')}</p>
  <label>${t('Texto','Text')}<input id="palabra" maxlength="14" value="MADRID" autocomplete="off"></label>
  <label>${t('Amplitud','Amplitude')} <input type="range" id="amplitud" value="48" min="0" max="90"></label>
  <label>${t('Fase','Phase')} <input type="range" id="fase" value="24" min="0" max="100"></label>
  <div class="paletas">${['Lima','Cobalto','Coral'].map((k,i)=>`<button data-tinta="${i}" aria-pressed="${!i}">${l?['Lime','Cobalt','Coral'][i]:k}</button>`).join('')}</div>
  <button id="png" class="ir">${t('Guardar cartel','Save poster')} ↓ PNG</button></div>
  <canvas width="1080" height="1080" id="cartel" role="img" aria-label="${t('Cartel tipográfico','Type poster')}"></canvas></section>`;
}
