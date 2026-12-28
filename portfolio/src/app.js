import gsap from 'gsap';
import Lenis from 'lenis';

const $$ = (s, d = document) => [...d.querySelectorAll(s)];
const raiz = document.documentElement;
const base = document.body.dataset.base;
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

/* entrada: la frase sube renglón a renglón y los huecos esperan a sus objetos */
const h1 = document.querySelector('.portada .hero h1');
if (h1 && !calma) {
  for (const n of [...h1.childNodes, ...(h1.querySelector('.nombre')?.childNodes || [])]) {
    if (n.nodeType !== 3) continue;
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((w) => {
      if (!w.trim()) return f.append(w);
      const s = document.createElement('span'); s.className = 'pal';
      const d = document.createElement('span'); d.textContent = w; s.append(d); f.append(s);
    });
    n.replaceWith(f);
  }
  document.fonts.load('600 60px Mona').finally(() => {
    raiz.classList.add('entra');
    gsap.fromTo('.pal>span', { yPercent: 105 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.07, clearProps: 'transform' });
  });
} else raiz.classList.add('entra');

/* controles */
let escena;
const espera = []; // gestos pedidos antes de que cargue el 3D
const pide = (f) => (escena ? f(escena) : espera.push(f));
$$('[data-gesto]').forEach((b) => b.addEventListener('click', () => pide((s) => s.gesto(b.dataset.gesto))));
const destino = document.getElementById('destino');
destino?.addEventListener('input', () => {
  const t = destino.value.toLocaleUpperCase('es').replace(/[^\p{L}\p{N} .·ª-]/gu, '').trim();
  pide((s) => s.destino(t || 'USAQUÉN'));
});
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
      alSabor(i) {
        const s = document.querySelector('.proyecto.pop'), [campo, tinta, sobre] = SABORES[i];
        s.style.setProperty('--campo', campo); s.style.setProperty('--tinta', tinta); s.style.setProperty('--acento', tinta); s.style.setProperty('--sobre', sobre);
      },
      alAbrir(si) { $$('[data-abre]').forEach((b) => (b.textContent = si ? b.dataset.cierra : b.dataset.abre)); },
    });
    raiz.classList.add('listo');
    espera.splice(0).forEach((f) => f(escena));
    if (/[?&]prueba/.test(location.search)) window.escena = escena;
  } catch (err) { console.warn('3D no disponible:', err); sin3D(); }
}
function sin3D() { raiz.classList.add('sin3d'); }
const luego = window.requestIdleCallback || ((f) => setTimeout(f, 200));
if (document.readyState === 'complete') luego(tresD); else addEventListener('load', () => luego(tresD));
