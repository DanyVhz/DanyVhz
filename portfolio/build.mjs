// Genera ../docs: HTML en español e inglés, estilos, código y archivos estáticos.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { ui, proyectos, SITIO, CORREO, GITHUB, LINKEDIN } from './contenido.mjs';

const SALIDA = process.env.SALIDA || '../docs';
const VISTA = !!process.env.VISTA; // vista previa fuera de GitHub Pages
fs.rmSync(SALIDA, { recursive: true, force: true });
fs.cpSync('static', SALIDA, { recursive: true });
await build({ entryPoints: ['src/app.js'], bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: SALIDA + '/js', chunkNames: '[name]-[hash]', legalComments: 'linked' });
const css = (await build({ entryPoints: ['src/estilo.css'], minify: true, write: false, bundle: true, external: ['*.woff2'] })).outputFiles[0].text;
fs.writeFileSync(SALIDA + '/estilo.css', css);

const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const LANG = ['es', 'en'];
const ruta = (l, p) => (l ? 'en/' : '') + (p === 'index' ? (VISTA ? 'index.html' : '') : p + '.html');

function pagina({ l, p, titulo, desc, cuerpo, og, color, clase = '', ld }) {
  const T = (x) => x[l], base = l ? '../' : './';
  const url = SITIO + ruta(l, p), otra = (l ? '../' : 'en/') + (p === 'index' ? (VISTA ? 'index.html' : '') : p + '.html') || './';
  const casa = p === 'index' ? '' : VISTA ? 'index.html' : './';
  const html = `<!doctype html>
<html lang="${LANG[l]}" class="sinjs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(titulo)}</title>
${VISTA ? `<meta name="claude:search" content="${e(desc)}">\n` : ''}<meta name="description" content="${e(desc)}">
<meta name="theme-color" content="${color}">
<link rel="canonical" href="${url}">
${LANG.map((c, i) => `<link rel="alternate" hreflang="${c}" href="${SITIO + ruta(i, p)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITIO + ruta(0, p)}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}">
<meta property="og:image" content="${SITIO}img/${og}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icono.svg">
<link rel="preload" href="${base}fonts/mona.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}estilo.css">
<script>document.documentElement.className='js'</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="${clase}" data-base="${base}">
<a class="salto" href="#contenido">${T(ui.saltar)}</a>
<div class="lienzo" aria-hidden="true"><canvas></canvas></div>
<header class="cabecera"><nav aria-label="${l ? 'Main' : 'Principal'}">
${p === 'index' ? '' : `<a class="yo" href="${casa}">Daniel Navarro</a>`}
<a href="${casa}#proyectos">${T(ui.proyectos)}</a>
<a href="${casa}#sobre">${T(ui.sobre)}</a>
<a href="${p === 'index' ? '' : casa}#contacto">${T(ui.contacto)}</a>
<a class="idioma" lang="${LANG[1 - l]}" hreflang="${LANG[1 - l]}" href="${otra}">${T(ui.otro)}</a>
</nav></header>
<main id="contenido">
${cuerpo}
</main>
<script type="module" src="${base}js/app.js"></script>
</body>
</html>
`;
  const f = path.join(SALIDA, l ? 'en' : '', p + '.html');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

const hueco = (obj, l, base, etq = 'div', perezosa) => `<${etq} class="pieza p-${obj}" data-obj="${obj}"${etq === 'span' ? ' aria-hidden="true"' : ''}><img src="${base}img/pieza-${obj}.webp" width="800" height="800" alt="${etq === 'span' ? '' : e(ui.piezas[obj][l])}" draggable="false"${perezosa ? ' loading="lazy"' : ''}></${etq}>`;
const campo = (p) => `style="--campo:${p.campo};--tinta:${p.tinta};--acento:${p.acento};--sobre:${p.sobre}"`;
const control = (p, l) => {
  const c = p.control, T = (x) => e(x[l]);
  if (c.tipo === 'texto') return `<label class="destino solojs"><span>${T(c.etiqueta)}</span><input id="destino" type="text" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="${T(c.ejemplo)}"></label>`;
  if (c.tipo === 'alterna') return `<button class="gesto solojs" type="button" data-gesto="${p.obj}" data-abre="${T(c.etiqueta)}" data-cierra="${T(c.cierra)}">${T(c.etiqueta)}</button>`;
  return `<button class="gesto solojs" type="button" data-gesto="${p.obj}">${T(c.etiqueta)}</button>`;
};
const contacto = (l) => {
  const T = (x) => x[l];
  return `<section class="contacto" id="contacto"><h2>${T(ui.escribeme)}</h2>
<p class="correo"><a href="mailto:${CORREO}">${CORREO.replace('@', '<wbr>@')}</a></p>
<p class="redes"><button class="copiar solojs" type="button" data-copia="${CORREO}" data-hecho="${T(ui.copiado)}">${T(ui.copiar)}</button><a href="${GITHUB}">GitHub</a><a href="${LINKEDIN}">LinkedIn</a></p></section>`;
};
const yo = { '@type': 'Person', name: 'Daniel Navarro', url: SITIO, sameAs: [GITHUB, LINKEDIN] };

for (const l of [0, 1]) {
  const T = (x) => x[l], base = l ? '../' : './';
  const frase = T(ui.frase).replace(/\{(\w+)\}/g, (_, o) => hueco(o, l, base, 'span')).replace(/^Daniel Navarro/, '<span class="nombre">Daniel Navarro</span>');
  pagina({
    l, p: 'index', titulo: T(ui.titulo), desc: T(ui.desc), og: 'og.jpg', color: '#f1f1f2', clase: 'portada',
    ld: { '@context': 'https://schema.org', ...yo },
    cuerpo: `<section class="hero"><h1>${frase}</h1><p class="pista solojs">${T(ui.pista)}</p></section>
<div id="proyectos">
${proyectos.map((p) => `<section class="proyecto ${p.id}" data-campo ${campo(p)} aria-labelledby="t-${p.id}">
<h2 id="t-${p.id}">${p.nombre}</h2>
${hueco(p.obj, l, base, 'div', true)}
<div class="texto"><p class="corto">${T(p.corto)}</p>
${control(p, l)}
<p class="enlaces"><a class="ir" href="${p.web}">${T(ui.abrir)}</a><a href="${p.id}.html">${T(ui.caso)}</a><a href="${p.repo}">${T(ui.codigo)}</a></p>
<p class="estado">${T(p.ficha.tipo)}. ${T(p.ficha.estado)}.</p></div>
<a class="captura" href="${p.web}" tabindex="-1" aria-hidden="true"><img src="${base}img/casos/${p.portada[0]}-s.webp" width="720" height="${Math.round((p.portada[2] * 720) / p.portada[1])}" alt="" loading="lazy"></a>
</section>`).join('\n')}
</div>
<section class="sobre" id="sobre"><h2>${T(ui.sobre)}</h2><div>${ui.sobreTxt.map((x, i) => `<p${i ? '' : ' class="corto"'}>${T(x)}</p>`).join('')}<p>${T(ui.uso)}</p></div></section>
${contacto(l)}`,
  });

  proyectos.forEach((p, i) => {
    const s = proyectos[(i + 1) % proyectos.length];
    const figura = (b) => b.img
      ? `<figure><img src="${base}img/casos/${b.img[0]}.webp" width="${b.img[1]}" height="${b.img[2]}" alt="${e(T(b.img[3]))}" loading="lazy"></figure>`
      : b.video ? `<figure><video src="${base}video/${b.video[0]}.mp4" poster="${base}video/${b.video[0]}.webp" width="${b.video[1]}" height="${b.video[2]}" aria-label="${e(T(b.video[3]))}" muted loop playsinline controls preload="none"></video></figure>` : '';
    pagina({
      l, p: p.id, titulo: `${p.nombre}. ${l ? 'How it was made' : 'Cómo está hecha'} | Daniel Navarro`, desc: T(p.corto), og: `casos/${p.portada[0]}.webp`, color: p.campo, clase: 'caso',
      ld: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.nombre, url: p.web, description: T(p.corto), author: yo },
      cuerpo: `<article><header class="proyecto apertura ${p.id}" data-campo ${campo(p)}>
<h1>${p.nombre}</h1>
${hueco(p.obj, l, base)}
<div class="texto"><p class="corto">${T(p.corto)}</p>
${control(p, l)}
<p class="enlaces"><a class="ir" href="${p.web}">${T(ui.abrir)}</a><a href="${p.repo}">${T(ui.codigo)}</a></p></div>
</header>
<dl class="ficha">${Object.entries(ui.ficha).map(([k, n]) => `<div><dt>${T(n)}</dt><dd>${T(p.ficha[k])}</dd></div>`).join('')}</dl>
<figure class="ancha"><a href="${p.web}"><img src="${base}img/casos/${p.portada[0]}.webp" width="${p.portada[1]}" height="${p.portada[2]}" alt="${e(T(p.portada[3]))}" loading="lazy"></a></figure>
${p.caso.map((b) => `<section class="tramo${b.img || b.video ? '' : ' solo'}"><div><h2>${T(b.t)}</h2>${b.p.map((x) => `<p>${T(x)}</p>`).join('')}</div>${figura(b)}</section>`).join('\n')}
</article>
<a class="siguiente" href="${s.id}.html" ${campo(s)}><span>${T(ui.siguiente)}</span><strong>${s.nombre}</strong></a>
${contacto(l)}`,
    });
  });
}
pagina({ l: 0, p: '404', titulo: `${ui.no[0]} | Daniel Navarro`, desc: ui.noTxt[0], og: 'og.jpg', color: '#f1f1f2', clase: 'perdida', ld: { '@context': 'https://schema.org', ...yo }, cuerpo: `<section class="hero"><h1>${ui.no[0]}</h1><p class="pista">${ui.noTxt[0]} <a href="${SITIO}">${ui.inicio[0]}</a></p></section>` });
{ // GitHub sirve la 404 desde cualquier dirección: sus rutas tienen que ser absolutas
  const f = SALIDA + '/404.html';
  if (VISTA) fs.rmSync(f); else fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll('"./', `"${SITIO}`).replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, '').replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"'));
}
fs.writeFileSync(SALIDA + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[0, 1].flatMap((l) => ['index', ...proyectos.map((p) => p.id)].map((p) => `<url><loc>${SITIO + ruta(l, p)}</loc></url>`)).join('')}</urlset>\n`);
fs.writeFileSync(SALIDA + '/.nojekyll', '');
console.log('Lista en', SALIDA);
