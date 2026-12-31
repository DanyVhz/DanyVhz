// Una sola escena para los cuatro objetos. Cada uno sigue a su hueco en la página.
import { BufferAttribute, BufferGeometry, Color, Group, NoColorSpace, PerspectiveCamera, Points, RepeatWrapping, Scene, ShaderMaterial, TextureLoader, WebGLRenderer, AgXToneMapping } from 'three';
import { crearAuriculares, SLOT } from './3d/auriculares.js';
import { crearLata } from './3d/lata.js';
import { crearRotulo } from './3d/rotulo.js';
import { crearRamo } from './3d/ramo.js';

const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (a, b, x) => { x = limita((x - a) / (b - a)); return x * x * (3 - 2 * x); };

export async function arrancar({ base, calma, gsap, alSabor, alAbrir }) {
  const lienzo = document.querySelector('.lienzo canvas');
  const huecos = {};
  document.querySelectorAll('[data-obj]').forEach((el) => (huecos[el.dataset.obj] ||= []).push(el));
  const renderer = new WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = 1.18;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const escena = new Scene();
  const FOV = 22, cam = new PerspectiveCamera(FOV, 1, 10, 20000);

  /* tamaño: en táctil el lienzo es más alto que la pantalla para que el scroll nativo no lo recorte */
  const tactil = matchMedia('(pointer:coarse)').matches;
  let W, H, vh, margen, dpr = Math.min(devicePixelRatio, tactil ? 1.75 : 2), sucio = 4;
  function medir() {
    W = document.documentElement.clientWidth;
    vh = innerHeight;
    margen = tactil ? Math.round(vh * 0.14) : 0;
    H = vh + margen * 2;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    lienzo.style.width = W + 'px';
    lienzo.style.height = H + 'px';
    cam.aspect = W / H;
    cam.position.z = H / 2 / Math.tan((FOV * Math.PI) / 360);
    cam.near = cam.position.z * 0.3;
    cam.far = cam.position.z * 2;
    cam.updateProjectionMatrix();
    sucio = 4;
  }
  medir();
  let anchoAntes = innerWidth;
  addEventListener('resize', () => { if (tactil && innerWidth === anchoAntes) return; anchoAntes = innerWidth; medir(); });

  /* objetos: solo se cargan los que la página usa */
  const cargador = new TextureLoader();
  const objetos = {};
  const nuevo = (id, grupo, escala, extra) => {
    const marco = new Group();
    grupo.scale.setScalar(escala);
    marco.add(grupo);
    marco.visible = false;
    escena.add(marco);
    objetos[id] = { id, marco, yaw: 0, vy: 0, pitch: 0, vp: 0, ax: 0, ay: 0, entra: calma ? 1 : 0, fuerza: 0, pulsa: false, ...extra };
  };

  const tareas = {
    async rotulo() {
      const r = await crearRotulo(aniso);
      nuevo('rotulo', r.grupo, 1, { rot: [0.02, -0.32, 0.05], libre: true, poner: r.poner });
    },
    async auriculares() {
      const a = await crearAuriculares(renderer, escena, base + 'n1.glb');
      nuevo('auriculares', a.grupo, 1 / 1.95, {
        rot: [0.1, -0.5, 0], libre: true, abre: 0, k: 0.54,
        pose(o) {
          const e = o.abre;
          a.shared.uExp.value = limita(e);
          for (const k in a.parts) a.parts[k].position.x = SLOT[k] * e * 0.92;
          a.left.children.forEach((m, i) => (m.position.x = a.right.children[i].position.x));
          a.grupo.position.y = 0.02;
          a.grupo.scale.setScalar(o.k * (1 - 0.49 * limita(e)));
        },
      });
    },
    async lata() {
      const etiquetas = [];
      const pide = (i) => (etiquetas[i] ||= cargador.loadAsync(`${base}img/lata${i}.webp`).then((t) => { t.colorSpace = NoColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = aniso; return t; }));
      const l = crearLata(await pide(0));
      nuevo('lata', l.grupo, 1 / 3.75, {
        rot: [0.2, 0.0, -0.3], libre: true, presion: 0, golpe: 0, sabor: 0,
        pose(o) {
          l.pose(o);
          const t = o.presion * o.presion;
          l.grupo.position.x = t * 0.022 * Math.sin(o.reloj * 71);
          l.grupo.position.y = t * 0.018 * Math.sin(o.reloj * 83) - o.golpe * 0.06;
        },
        async sigue(o) { o.sabor = (o.sabor + 1) % 4; const i = o.sabor; let t;
          try { t = await pide(i); }
          catch { etiquetas[i] = null; return; }
           if (i === o.sabor) { l.poner(t); alSabor?.(i); sucio = 4; } },
      });
    },
    async ramo() {
      const [t, z] = await Promise.all(['tallos', 'lazo'].map((n) => cargador.loadAsync(`${base}img/${n}.webp`)));
      const r = crearRamo(t, z, aniso);
      nuevo('ramo', r.grupo, 1, { rot: [0, 0, 0], libre: false, suelto: 0, siguiente: r.siguiente, pose: (o) => r.pose(o.suelto, o.yaw) });
    },
  };
  // Una descarga fallida conserva su propia ilustración sin bloquear el resto.
  const ids = Object.keys(huecos);
  const carga = await Promise.allSettled(ids.map(id => tareas[id]()));
  carga.forEach((r, i) => {
    if (r.status === 'rejected') console.warn('Modelo no disponible', ids[i], r.reason);
  });
  if (!Object.keys(objetos).length) { renderer.dispose(); throw Error('Sin modelos'); }

  /* espuma */
  const N = 220, pos = new Float32Array(N * 3), dat = new Float32Array(N * 2), vel = [];
  const gs = new BufferGeometry().setAttribute('position', new BufferAttribute(pos, 3)).setAttribute('dato', new BufferAttribute(dat, 2));
  const espuma = new Points(gs, new ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { px: { value: 1 }, tono: { value: new Color('#ffffff') } },
    vertexShader: 'attribute vec2 dato;varying float a;uniform float px;void main(){a=dato.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=dato.x*px;}',
    fragmentShader: 'varying float a;uniform vec3 tono;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5||a<=0.)discard;float b=smoothstep(.5,.44,d);float brillo=smoothstep(.2,.0,length(c+vec2(.14,.16)));gl_FragColor=vec4(mix(tono,vec3(1.),brillo),b*min(1.,a*2.)*mix(.55,1.,smoothstep(.3,.5,d)));}',
  }));
  espuma.frustumCulled = false; espuma.renderOrder = 99;
  escena.add(espuma);
  let vivas = 0;
  function reventar(o, fuerza) {
    const s = o.marco.scale.x, n = Math.round(60 + 160 * fuerza);
    for (let i = 0; i < n; i++) {
      const a = (o.rot[2] + Math.PI / 2) + (Math.random() - 0.5) * 1.1, v = s * (1.1 + Math.random() * 2.6) * (0.5 + fuerza * 0.6);
      pos[i * 3] = o.marco.position.x + s * 0.14 + (Math.random() - 0.5) * s * 0.1;
      pos[i * 3 + 1] = o.marco.position.y + s * 0.46;
      pos[i * 3 + 2] = s * 0.3;
      vel[i] = [Math.cos(a) * v, Math.sin(a) * v];
      dat[i * 2] = 4 + Math.pow(Math.random(), 3) * s * 0.075;
      dat[i * 2 + 1] = 0.8 + Math.random() * 0.8;
    }
    vivas = 1.6;
  }

  /* gestos */
  const seccion = (id) => { const h = huecos[id]; return h && h[h.length - 1].closest('[data-campo]'); };
  const gestos = {
    auriculares(o, abrir = o.meta !== 1) { o.meta = abrir ? 1 : 0; alAbrir?.(abrir); calma ? (o.abre = o.meta) : gsap.to(o, { abre: o.meta, duration: abrir ? 1.3 : 0.9, ease: abrir ? 'expo.out' : 'power3.inOut' }); sucio = 3; },
    ramo(o) {
      if (o.ocupado) return;
      if (calma) { o.siguiente(); sucio = 3; return; }
      o.ocupado = true;
      gsap.timeline({ onComplete: () => (o.ocupado = false) })
        .to(o, { suelto: 1, duration: 0.45, ease: 'power3.out' })
        .add(() => o.siguiente())
        .to(o, { suelto: 0, duration: 1.2, ease: 'elastic.out(1,.6)' });
    },
    rotulo(o) { if (!calma) gsap.to(o, { giro: (o.giro || 0) + Math.PI * 2, duration: 1.4, ease: 'expo.out' }); },
    lata(o) { // desde el botón: carga y suelta sola
      if (calma) { o.sigue(o); return; }
      if (o.pulsa) return;
      o.pulsa = true; setTimeout(() => soltar(o, true), 750);
    },
  };
  function soltar(o, revienta) {
    if (!o.pulsa) return;
    o.pulsa = false;
    const p = o.presion; o.presion = 0;
    if (!revienta || p < 0.12) return;
    o.golpe = 1; reventar(o, p); o.vy += 5 * p; o.vp -= 3 * p; o.sigue(o);
  }

  for (const id in objetos) {
    const o = objetos[id];
    for (const el of huecos[id]) {
      let x0, y0, t0, lx, movido;
      el.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        x0 = lx = e.clientX; y0 = e.clientY; t0 = e.timeStamp; movido = false;
        el.setPointerCapture(e.pointerId); o.agarra = true;
        if (id === 'lata' && !calma) o.pulsa = true;
      });
      el.addEventListener('pointermove', (e) => {
        if (!o.agarra) { if (!tactil && !calma) { const r = el.getBoundingClientRect(); o.ax = ((e.clientX - r.left) / r.width - 0.5) * 0.5; o.ay = ((e.clientY - r.top) / r.height - 0.5) * 0.3; sucio = 2; } return; }
        const dx = (e.clientX - lx) / Math.max(180, el.offsetWidth) * 3.4; lx = e.clientX;
        if (Math.hypot(e.clientX - x0, e.clientY - y0) > 7) movido = true;
        o.yaw += dx; o.vy = dx * 30; if (id === 'lata') o.presion = limita(o.presion + Math.abs(dx) * 0.12);
        sucio = 2;
      });
      const fin = (e) => {
        if (!o.agarra) return; o.agarra = false;
        if (id === 'lata') { calma ? e.type === 'pointerup' && o.sigue(o) : soltar(o, e.type === 'pointerup'); return; }
        if (e.type === 'pointerup' && !movido && e.timeStamp - t0 < 500) gestos[id](o);
      };
      el.addEventListener('pointerup', fin);
      el.addEventListener('pointercancel', fin);
      el.addEventListener('pointerleave', () => { o.ax = o.ay = 0; sucio = 2; });
    }
  }

  /* bucle */
  let yAntes = -1, lento = 0, cuenta = 0, reloj = 0;
  const activa = (o) => o.agarra || o.pulsa || o.golpe > 0.002 || Math.abs(o.pitch) > 0.002 || Math.abs(o.vy) > 0.004 || Math.abs(o.vp) > 0.004 || (o.marco.visible && o.entra < 1) || Math.abs(o.fuerza - (o.abre || 0)) > 0.004 || gsap.isTweening(o) || o.ocupado || Math.abs(o.sx - o.ax) > 0.002 || Math.abs(o.sy - o.ay) > 0.002 || (!o.agarra && Math.abs(o.yaw - (o.libre ? Math.round(o.yaw / 6.2832) * 6.2832 : 0)) > 0.004);
  function cuadro(_, msDelta) {
    const dt = Math.min(0.033, (msDelta || 16) / 1000);
    const y = scrollY;
    if (y !== yAntes) sucio = Math.max(sucio, 2);
    let mueve = vivas > 0;
    for (const id in objetos) if (activa(objetos[id])) mueve = true;
    if (document.hidden || (!mueve && sucio <= 0)) return;
    sucio--; yAntes = y; reloj += dt;
    let alguno = vivas > 0;
    // de la portada a la sección: nunca empieza antes de que alguien se desplace
    const viaje = (alto) => suave(Math.max(0, alto - vh * 0.95), Math.max(1, alto - vh * 0.3), y);
    for (const id in objetos) {
      const o = objetos[id], hs = huecos[id];
      const a = hs[0].getBoundingClientRect(), b = hs[hs.length - 1].getBoundingClientRect();
      let r = b, enFrase = 0; // en la frase manda la altura del renglón
      if (hs.length > 1 && a.bottom > -a.height * 0.6) {
        // solo el primero viaja de la portada a su sección: los demás esperan en ella
        const t = id === 'rotulo' ? viaje(seccion(id).getBoundingClientRect().top + y) : 0;
        enFrase = 1 - t;
        const m = (p, q) => p + (q - p) * t;
        r = { left: m(a.left, b.left), top: m(a.top, b.top), width: m(a.width, b.width), height: m(a.height, b.height) };
      }
      const corto = Math.min(r.width, r.height), s = corto + (r.height * 1.06 - corto) * enFrase, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const visto = cy > -s * 0.8 - margen && cy < vh + s * 0.8 + margen;
      o.marco.visible = visto;
      o.reloj = reloj;
      /* resortes */
      if (o.pulsa) o.presion = limita(o.presion + dt * 1.15);
      if (o.golpe) o.golpe *= Math.exp(-dt * 4);
      if (calma && !o.agarra) o.yaw = o.vy = 0; // vuelve a su sitio sin rebotar
      else if (!o.agarra) {
        const meta = o.libre ? Math.round(o.yaw / 6.2832) * 6.2832 : 0;
        o.vy += ((meta - o.yaw) * 26 - o.vy * 5.2) * dt;
        o.yaw += o.vy * dt;
      }
      if (!o.libre) o.yaw = limita(o.yaw, -0.6, 0.6);
      o.vp += (-o.pitch * 40 - o.vp * 6) * dt; o.pitch += o.vp * dt;
      o.sx = (o.sx || 0) + (o.ax - (o.sx || 0)) * Math.min(1, dt * 7);
      o.sy = (o.sy || 0) + (o.ay - (o.sy || 0)) * Math.min(1, dt * 7);
      if (o.entra < 1 && visto) o.entra = Math.min(1, o.entra + dt / 0.9);
      /* la fuerza del gesto ensancha el título de su sección */
      const f = limita(Math.max(Math.abs(o.vy) * 0.09, o.abre || 0, o.presion || 0, o.golpe || 0, o.suelto || 0));
      o.fuerza += (f - o.fuerza) * Math.min(1, dt * 12);
      if (Math.abs(o.fuerza - f) < 0.003) o.fuerza = f;
      const sec = seccion(id);
      if (sec && Math.abs((o.puesta ?? -1) - o.fuerza) > 0.002) { o.puesta = o.fuerza; sec.style.setProperty('--f', o.fuerza.toFixed(3)); }
      if (!visto) continue;
      alguno = true;
      const e = 1 - Math.pow(1 - o.entra, 4);
      o.marco.position.set(cx - W / 2, vh / 2 - cy + (1 - e) * s * 0.35, 0);
      o.marco.scale.setScalar(s * (0.6 + 0.4 * e));
      o.marco.rotation.set(o.rot[0] + o.pitch + o.sy, o.rot[1] + o.yaw + (o.giro || 0) + o.sx + (1 - e) * 1.2, o.rot[2]);
      o.pose?.(o);
    }
    if (vivas > 0) {
      vivas -= dt;
      const s = vh;
      for (let i = 0; i < N; i++) {
        if (dat[i * 2 + 1] <= 0) continue;
        const v = vel[i]; if (!v) continue;
        v[1] -= s * 1.5 * dt; v[0] *= 1 - dt * 0.8;
        pos[i * 3] += v[0] * dt; pos[i * 3 + 1] += v[1] * dt; dat[i * 2 + 1] -= dt;
      }
      if (vivas <= 0) for (let i = 0; i < N; i++) dat[i * 2 + 1] = 0;
      gs.attributes.position.needsUpdate = gs.attributes.dato.needsUpdate = true;
    }
    espuma.material.uniforms.px.value = dpr;
    lienzo.style.transform = `translate3d(0,${y - margen}px,0)`;
    if (!alguno && !lienzo.dataset.lleno) return;
    lienzo.dataset.lleno = alguno ? '1' : '';
    renderer.render(escena, cam);
    /* si el equipo no llega, baja la resolución antes que la fluidez */
    if (mueve && msDelta < 200) { lento += msDelta; if (++cuenta === 40) { if (lento / 40 > 26 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.78); medir(); } lento = cuenta = 0; } }
  }
  gsap.ticker.add(cuadro);
  lienzo.addEventListener('webglcontextlost', () => {
    gsap.ticker.remove(cuadro);
    document.querySelectorAll('.en3d').forEach(el => el.classList.remove('en3d'));
    document.documentElement.classList.add('sin3d');
  }, { once: true });
  return {
    gesto: (id) => objetos[id] && gestos[id](objetos[id]),
    destino: (t) => { objetos.rotulo?.poner(t); if (objetos.rotulo && !calma) objetos.rotulo.vy += 0.9; sucio = 3; },
    objetos,
  };
}
