// Ramo de BLOOM: cada tallo es un recorte plano con su propio ángulo y profundidad.
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

const BASE = [0.842, 0.207, 0.5, 0.498, 0.5, 0.498, 0.498, 0.5, 0.492, 0.47]; // dónde toca suelo cada tallo en su celda
const RECETAS = [
  [0, 3, 8, 1, 4, 3, 2, 8, 0], // calas, ranúnculo, peonía
  [6, 5, 2, 6, 4, 9, 5, 6, 2], // espuela, guisante, rosa
  [9, 7, 8, 9, 7, 4, 9, 8, 7], // amapola, peonía, mimosa
];
export function crearRamo(tex, lazoTex, aniso) {
  for (const t of [tex, lazoTex]) { t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; }
  const mat = new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, alphaTest: 0.02 });
  const grupo = new Group();
  const N = 9, NUDO = -0.27, tallos = [];
  for (let i = 0; i < N; i++) {
    const g = new PlaneGeometry(0.44, 0.88);
    const eje = new Group();
    const m = new Mesh(g, mat);
    eje.add(m);
    const u = i / (N - 1) - 0.5;
    const fondo = i % 2; // dos filas: las de atrás suben más
    const o = { eje, m, g, ang: -u * 1.25 + (fondo ? 0.06 : 0), z: fondo ? -0.12 : 0.1 - Math.abs(u) * 0.12, sube: fondo ? 0.12 : 0.0 - Math.abs(u) * 0.05 };
    m.renderOrder = fondo ? i : 20 + (N - Math.abs(i - 4) * 2);
    eje.position.set(0, NUDO, 0);
    grupo.add(eje);
    tallos.push(o);
  }
  const lazo = new Mesh(new PlaneGeometry(0.4, 0.215), new MeshBasicMaterial({ map: lazoTex, transparent: true, depthWrite: false, toneMapped: false }));
  lazo.position.set(0.01, NUDO - 0.0, 0.16);
  lazo.renderOrder = 60;
  grupo.add(lazo);

  let r = -1;
  function siguiente() {
    r = (r + 1) % RECETAS.length;
    tallos.forEach((o, i) => {
      const k = RECETAS[r][i], cx = k % 5, cy = Math.floor(k / 5), uv = o.g.attributes.uv;
      for (let j = 0; j < 4; j++) uv.setXY(j, (cx + (j % 2)) / 5, 1 - (cy + (j < 2 ? 0 : 1)) / 2);
      uv.needsUpdate = true;
      o.dx = (0.5 - BASE[k]) * 0.44;
    });
  }
  siguiente();
  /** suelto: 0 atado, 1 tallos por el aire */
  function pose(suelto, giro) {
    tallos.forEach((o, i) => {
      const u = i / (N - 1) - 0.5;
      o.eje.rotation.z = o.ang * (1 + suelto * 0.55) + giro * o.z * 0.9;
      o.eje.position.set(u * suelto * 0.55, NUDO + suelto * (0.1 + ((i * 7) % 5) * 0.05), 0);
      o.m.position.set(o.dx, 0.2 + o.sube, o.z);
      o.m.rotation.z = suelto * Math.sin(i * 2.4) * 0.5;
    });
    lazo.scale.setScalar(Math.max(0.001, 1 - suelto * 0.9));
    lazo.rotation.z = suelto * 0.6;
  }
  pose(0, 0);
  return { grupo, siguiente, pose };
}
