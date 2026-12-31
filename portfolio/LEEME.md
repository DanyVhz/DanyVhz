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

## Comprobaciones antes de publicar
- Con Node 24 o superior usa `npm ci`, `node caballete/pruebas.mjs` y `npm run build`.
- El ZIP de Caballete solo contiene los archivos de la lista de `bloques.mjs`. Nunca se copia la carpeta de datos. La demostración web importa las reglas de agenda y dinero con un lunes de ejemplo. Para usar la API y SQLite hay que ejecutar el ZIP en local.
- Los PDF en `static` corresponden a los enlaces en castellano e inglés. Al editar el CV, revisa también los enlaces del README.
- Las vistas 2D por sabor proceden del repositorio POP-Fizz. Las imágenes de los proyectos se cargan al acercarse a cada sección.
- Para cambiar los formularios de Heyner, comprueba el orden de CAMPOS en HEYNER-RUTAS/web/app.js. El destino viaja en el fragmento del enlace del diseñador. WhatsApp solo abre un borrador.
- Prueba la portada sin app.js, sin n1.glb y sin WebGL. El nombre y los enlaces deben seguir visibles. El fallo de un objeto conserva su imagen y permite usar los otros tres.
- En la demostración, reserva un turno y cambia la duración. Ningún hueco debe pisar el anterior. Comprueba también el botón de reinicio y la exportación de un cartel a 1080 × 1080.
