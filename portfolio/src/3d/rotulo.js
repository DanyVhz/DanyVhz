// Tabla de ruta de Heyner Rutas: madera recortada y rotulada en un lienzo.
// El reparto de renglones es el mismo que usa la web del proyecto.
import { CanvasTexture, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, Shape, SRGBColorSpace } from 'three';

const LETRA = { plantilla: ['Plantilla', 0.688], egipcia: ['Egipcia', 0.778], cartel: ['Cartel', 0.8594] };
const HUESO = '#efe8d6', MIEL = '#e8b023', NEGRO = '#1d1b1a', FONDO = '#97241d';
const ALTO = 1262, TIRA = 60; // la tira de abajo guarda el color de la madera

export async function crearRotulo(aniso) {
  await Promise.all(Object.values(LETRA).map(([f]) => document.fonts.load(`40px ${f}`, 'AÑK7')));
  const c = document.createElement('canvas');
  c.width = 1000; c.height = ALTO + TIRA;
  const x = c.getContext('2d');
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = aniso;

  const ancho = (t, f) => { x.font = `100px ${LETRA[f][0]}`; return x.measureText(t).width / 100 / LETRA[f][1] || 1; };
  function renglon({ t, f, c: tinta, b }, px, py, w, h) {
    if (b) { x.fillStyle = b; x.fillRect(px, py, w, h); const m = h * 0.13; px += m * 1.2; w -= m * 2.4; py += m; h -= m * 2; }
    const cap = /[ÁÉÍÓÚÑÜ]/.test(t) ? h * 0.83 : h;
    x.save();
    x.translate(px, py + h);
    x.scale(w / (ancho(t, f) * cap), 1);
    x.font = `${cap / LETRA[f][1]}px ${LETRA[f][0]}`;
    x.fillStyle = tinta;
    x.fillText(t, 0, 0);
    x.restore();
  }
  function poner(destino) {
    x.fillStyle = FONDO; x.fillRect(0, 0, 1000, ALTO);
    x.fillStyle = '#c9a26b'; x.fillRect(0, ALTO, 1000, TIRA);
    const filas = [
      { t: destino, f: 'cartel', c: HUESO, p: 1.5 },
      { t: 'K.15 · C.100', f: 'plantilla', c: MIEL, b: NEGRO, p: 1 },
      { t: 'CHAPINERO', f: 'cartel', c: MIEL, p: 0.95 },
      { t: 'EL LAGO', f: 'egipcia', c: HUESO, p: 1 },
      { t: 'TEUSAQUILLO', f: 'cartel', c: HUESO, p: 0.95 },
    ];
    const pesos = filas.map((r) => Math.pow(908 / ancho(r.t, r.f), 0.62) * r.p);
    const suma = pesos.reduce((a, b) => a + b), libre = 908 - 20 * 4;
    let y = 308;
    filas.forEach((r, i) => { const h = (libre * pesos[i]) / suma; renglon(r, 46, y, 908, h); y += h + 20; });
    renglon({ t: '12B', f: 'plantilla', c: HUESO }, 372, 88, 256, 170);
    x.fillStyle = '#00000088';
    x.beginPath(); x.arc(500, 40, 9, 0, 7); x.fill();
    tex.needsUpdate = true;
  }
  poner('USAQUÉN');

  const s = new Shape(), Y = (v) => ALTO - v;
  s.moveTo(34, Y(262)); s.lineTo(262, Y(262));
  s.bezierCurveTo(262, Y(262), 268, Y(0), 500, Y(0));
  s.bezierCurveTo(732, Y(0), 738, Y(262), 738, Y(262));
  s.lineTo(966, Y(262)); s.quadraticCurveTo(1000, Y(262), 1000, Y(296));
  s.lineTo(1000, Y(1228)); s.quadraticCurveTo(1000, Y(1262), 966, Y(1262));
  s.lineTo(34, Y(1262)); s.quadraticCurveTo(0, Y(1262), 0, Y(1228));
  s.lineTo(0, Y(296)); s.quadraticCurveTo(0, Y(262), 34, Y(262));
  const geo = new ExtrudeGeometry(s, { depth: 34, bevelEnabled: true, bevelSize: 4, bevelThickness: 4, bevelSegments: 2, curveSegments: 28 });
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const H = ALTO + TIRA;
    if (n.getZ(i) > 0.9) uv.setXY(i, p.getX(i) / 1000, (p.getY(i) + TIRA) / H);
    else uv.setXY(i, 0.5, TIRA / 2 / H);
  }
  geo.translate(-500, -ALTO / 2, -17);
  geo.scale(1 / ALTO, 1 / ALTO, 1 / ALTO);
  const cara = new MeshBasicMaterial({ map: tex, toneMapped: false });
  const canto = new MeshBasicMaterial({ color: '#b48a55', toneMapped: false });
  const grupo = new Group();
  grupo.add(new Mesh(geo, [cara, canto]));
  return { grupo, poner };
}
