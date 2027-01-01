import gsap from 'gsap';
import Lenis from 'lenis';

const $$ = (s, d = document) => [...d.querySelectorAll(s)];
const raiz = document.documentElement;
const base = document.body.dataset.base;
raiz.classList.replace('sinjs','js');
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const tactil = matchMedia('(pointer:coarse)').matches;

/* un solo bucle: Lenis y la escena 3D cuelgan del reloj de GSAP */
let lenis;
if (!calma && !tactil) {
  lenis = new Lenis({ lerp: 0.12, anchors: true });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* fondo, tinta y botón de cada sabor de POP! Fizz */
const SABORES = [['#daf525', '#000000', '#daf525'], ['#ff7a3d', '#000000', '#ff7a3d'], ['#270901', '#fff3df', '#270901'], ['#ff8fb0', '#000000', '#ff8fb0']];

// La portada nunca depende del módulo ni de la carga de las fuentes.
if (!calma) {
  gsap.from('.linea', { y: 20, duration: .68, ease: 'power3.out', stagger: .065, clearProps: 'transform' });
}
function alSabor(i) {
        const s = document.querySelector('.proyecto.pop'), [campo, tinta, sobre] = SABORES[i];
        s.querySelector('.lectura').textContent = ['Acid Lime','Bitter Citrus','Carbon Black','Sour Tonic'][i];
        s.style.setProperty('--campo', campo); s.style.setProperty('--tinta', tinta); s.style.setProperty('--acento', tinta); s.style.setProperty('--sobre', sobre);
      }
let escena, saborPlano=0;
function alternativa() {
  const boton = document.querySelector('.pop:not(.en3d) [data-gesto="lata"]');
  if(!boton) return;
  boton.textContent = document.documentElement.lang==='es'?'Cambiar sabor':'Change flavour';
  boton.classList.add('plano');
}
document.querySelector('.lienzo canvas')?.addEventListener('webglcontextlost',()=>setTimeout(alternativa,0));

const destino = document.getElementById('destino');
function personaliza() {
  const t = destino.value.toLocaleUpperCase('es').replace(/[^\p{L}\p{N} .·ª-]/gu, '').trim();
  escena?.destino(t || 'USAQUÉN');
  const enlace = destino.closest('.texto').querySelector('.ir');
  const datos = ['12B','',t,'K.15','C.100','CHAPINERO\nEL LAGO\nTEUSAQUILLO','renglones','mezcla','clasica','#97241d','#efe8d6','#e8b023','#1d1b1a','nueva'];
  const token = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(datos)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  enlace.hash = t ? 't='+token : '';
  enlace.firstChild.textContent = t ? (document.documentElement.lang === 'es' ? 'Seguir diseñando ' : 'Keep designing ') : (document.documentElement.lang === 'es' ? 'Ver web ' : 'Visit site ');
}
destino?.addEventListener('input', personaliza);
$$('[data-gesto]').forEach(b => b.addEventListener('click', () => {
  if(b.classList.contains('plano')){
    saborPlano=(saborPlano+1)%4;
    alSabor(saborPlano);
    const img = document.querySelector('.pop .p-lata img');
    img.src = base + 'img/shot-front' + saborPlano + '.webp';
    return;
  }
  escena?.gesto(b.dataset.gesto);
  if (b.dataset.gesto === 'ramo') {
    const n = (Number(b.dataset.n || 1) % 3) + 1;
    b.dataset.n = n;
    b.closest('.texto').querySelector('.lectura').textContent = (document.documentElement.lang === 'es' ? 'Ramo ' : 'Bouquet ') + n + ' / 3';
  }
}));
$$('[data-copia]').forEach((b) => {
  const antes = b.textContent;
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copia); b.textContent = b.dataset.hecho; setTimeout(() => (b.textContent = antes), 2200); }
    catch { location.href = 'mailto:' + b.dataset.copia; }
  });
});

/* los vídeos solo corren a la vista, y nunca con movimiento reducido */
if (!calma) {
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.4 });
  $$('video').forEach((v) => io.observe(v));
}

/* 3D: después del primer pintado, y solo si el equipo y la conexión acompañan */
async function tresD() {
  const red = navigator.connection;
  if (!document.querySelector('[data-obj]') || red?.saveData || /2g/.test(red?.effectiveType || '')) return sin3D();
  try {
    const c = document.createElement('canvas').getContext('webgl2');
    if (!c) return sin3D();
    c.getExtension('WEBGL_lose_context')?.loseContext();
    const { arrancar } = await import('./escena.js');
    escena = await arrancar({
      base, calma, gsap,
      alSabor,
      alAbrir(si) { $$('[data-abre]').forEach((b) => (b.textContent = si ? b.dataset.cierra : b.dataset.abre)); },
    });
    raiz.classList.add('listo');
    for (const id of Object.keys(escena.objetos)) {
      $$(`[data-obj="${id}"]`).forEach(el => {
        el.classList.add('en3d');
        el.closest('.proyecto')?.classList.add('en3d');
      });
    }
    alternativa();
    if (destino?.value) personaliza();
    if (/[?&]prueba/.test(location.search)) window.escena = escena;
  } catch (err) { console.warn('3D no disponible:', err); sin3D(); }
}
function sin3D() { raiz.classList.add('sin3d'); alternativa(); }
const luego = window.requestIdleCallback || ((f) => setTimeout(f, 200));
if (document.readyState === 'complete') luego(tresD); else addEventListener('load', () => luego(tresD));

import {demo,tipo} from './experimentos.js';
if(document.getElementById('averia')) demo();
if(document.getElementById('cartel')) tipo();
// Arrastrar un objeto no navega. Mantenerlo pulsado sí, salvo en la lata 3D, donde es el gesto de cargar presión.
for (const a of $$('.hero a.pieza')) {
  let x=0, y=0, inicio=0;
  a.addEventListener('pointerdown', e=>{x=e.clientX;y=e.clientY;inicio=e.timeStamp;});
  a.addEventListener('click', e=>{
    if (e.detail && (Math.hypot(e.clientX-x,e.clientY-y)>6 || (!calma && a.matches('.p-lata.en3d') && e.timeStamp-inicio>700))) {
      e.preventDefault(); e.stopPropagation();
    }
  });
}
