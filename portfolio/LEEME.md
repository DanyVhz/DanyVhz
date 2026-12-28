# Portfolio de Daniel Navarro

Web en español e inglés con los cuatro proyectos. Los objetos de la portada son los modelos reales de cada uno, en una sola escena 3D.

## Publicarla
La web ya compilada está en `../docs`. En GitHub: Settings, Pages, rama `main`, carpeta `/docs`, Save. Queda en https://danyvhz.github.io/DanyVhz/

## Cambiar textos o añadir un proyecto
Todo está en `contenido.mjs`: textos en los dos idiomas, enlaces, colores y casos. Después:

```bash
npm install
npm run build   # genera ../docs
npm run ver     # la abre en http://localhost:8000
```

Un proyecto nuevo necesita un objeto en `src/3d/`, su entrada en `tareas` y `gestos` de `src/escena.js`, y una imagen `static/img/pieza-NOMBRE.webp` para los equipos sin 3D.

Si cambia la dirección de la web, actualiza `SITIO` en `contenido.mjs`.

## Archivos
| Archivo | Contenido |
|---|---|
| `contenido.mjs` | Textos, enlaces y colores |
| `build.mjs` | Genera las páginas |
| `src/app.js` | Entrada, controles, vídeos y carga del 3D |
| `src/escena.js` | Escena compartida, gestos y espuma |
| `src/3d/` | Rótulo, auriculares, lata y ramo |
| `src/estilo.css` | Estilos |
| `static/` | Imágenes, vídeos, fuentes y modelo |

## Qué hace si algo falla
- Sin WebGL, con ahorro de datos o con una conexión muy lenta quedan imágenes fijas.
- Sin JavaScript se lee todo.
- Con movimiento reducido no hay entrada, rebotes ni vídeos automáticos.
- Si los fotogramas van lentos, baja la resolución del 3D.

## Créditos
Mona Sans y las letras de los rótulos usan la SIL Open Font License (`static/fonts`). Three.js y Lenis son MIT. GSAP usa su [licencia estándar](https://gsap.com/standard-license). Las flores son imágenes generadas con IA para BLOOM.
