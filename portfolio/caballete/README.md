# Caballete

Aplicación local para un taller de bicis. Recoge las solicitudes, las clasifica, prepara presupuestos con IVA, da citas sin que se pisen y dice qué toca hacer ahora con cada trabajo. Es un proyecto de portfolio con **datos inventados**: no hay clientes reales.

## Abrirla

Necesita Node 24 o posterior. No hay que instalar nada más.

```
node servidor.mjs
```

El servidor muestra `LISTO http://127.0.0.1:4800`. Abre esa dirección. Para usar otro puerto, cambia la variable `PORT`. En Windows también vale con hacer doble clic en `ABRIR.cmd`.

## Cómo está organizada

| Archivo | Qué hace |
|---|---|
| `servidor.mjs` | Abre la base y conecta cada ruta con su función |
| `servidor-base.mjs` | Servidor HTTP: rutas, JSON, archivos, errores y seguridad |
| `nucleo/taller.mjs` | Las reglas del negocio y los estados de un trabajo |
| `nucleo/clasificar.mjs` | Clasificación por palabras, siempre explicada |
| `nucleo/dinero.mjs` | Céntimos e IVA |
| `nucleo/agenda.mjs` | Horario y huecos libres |
| `nucleo/base.mjs` | SQLite, versiones de la estructura y transacciones |
| `nucleo/csv.mjs` | Exportación para Excel en español |
| `publico/` | La pantalla: HTML, CSS y JavaScript sin librerías |
| `datos/caballete.db` | Tus datos. Copia este archivo para guardarlos |

Un trabajo pasa por: nueva, presupuestada (primero sin enviar y luego esperando respuesta), aceptada, en el taller, lista y entregada. También puede acabar rechazada.

## Probarla

```
node pruebas.mjs
```

Usa una base en memoria y un reloj fijo, así que no toca tus datos.

## Decisiones

- **El dinero va en céntimos enteros.** Con decimales aparecen errores de redondeo.
- **El hueco se comprueba dos veces.** Una al enseñarlo y otra al guardar, por si otra ventana lo ocupa.
- **La clasificación son reglas y no inteligencia artificial.** Es gratis, funciona sin conexión y dice por qué. Se corrige a mano.
- **Preparar no es enviar.** Los tres días sin respuesta cuentan desde que marcas el presupuesto como enviado.
- **Todo cambio se puede deshacer.** El historial guarda cómo estaba el trabajo antes de cada paso.

## Seguridad

Solo escucha en `127.0.0.1`. Rechaza peticiones de otras webs, valida en el servidor, usa consultas preparadas, escapa lo que pinta y neutraliza fórmulas en el CSV. **No tiene usuarios ni contraseñas**: antes de publicarla en internet harían falta acceso con cuenta, HTTPS y copias de seguridad.

## Límites

- No envía mensajes: los prepara para que los copies.
- Hay un solo puesto de trabajo y un horario fijo en `nucleo/agenda.mjs`. No conoce los festivos.
- El presupuesto no es una factura legal.
- El formulario se rellena en el propio taller. Los clientes no pueden abrirlo desde su casa.

La letra es Hanken Grotesk, con licencia SIL OFL 1.1 (`publico/hanken-grotesk-OFL.txt`).
