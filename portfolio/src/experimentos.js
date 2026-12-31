import {huecos} from '../caballete/nucleo/agenda.mjs';
import {totales} from '../caballete/nucleo/dinero.mjs';

const $ = id => document.getElementById(id);
const en = document.documentElement.lang === 'en';
const t = (es,eng) => en ? eng : es;

export function demo() {
  const precios = [1290,2200,4500], minutos = [30,60,120];
  const euros = n => (n/100).toLocaleString(en?'en-IE':'es-ES',{style:'currency',currency:'EUR'});
  const fecha='2026-01-12', reloj=new Date(2026,0,12,9);
  let citas=[], hora='';
  function pinta() {
    const i=Number($('averia').value);
    const {base,iva,total}=totales([{cantidad:1,centimos:precios[i]}]);
    $('importe').textContent = minutos[i]+' min · '+euros(base)+' + '+euros(iva)+t(' IVA',' VAT')+' = '+euros(total);
    const lista=document.querySelector('.horas');
    lista.replaceChildren();
    hora='';
    $('reservar').disabled=true;
    for(const h of huecos(fecha,minutos[i],citas,reloj)) {
      const b=document.createElement('button');
      b.textContent=h;
      b.setAttribute('aria-pressed','false');
      b.onclick=()=>{
        hora=h;
        lista.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
        $('reservar').disabled=false;
      };
      lista.append(b);
    }
    if (!lista.children.length) lista.textContent=t('Sin huecos para esta duración.','No slots for this duration.');
  }
  $('reservar').onclick=()=>{
    if(!hora) return;
    const min=minutos[Number($('averia').value)];
    citas.push({cita:fecha+'T'+hora,minutos:min});
    $('turno').textContent=t('Turno asignado a las ','Slot booked at ')+hora+' · '+min+' min';
    pinta();
  };
  $('reinicia').onclick=()=>{ citas=[]; $('averia').value='0'; $('turno').textContent=''; pinta(); };
  $('averia').onchange=()=>{ $('turno').textContent=''; pinta(); };
  pinta();
}

export function tipo() {
  const canvas=$('cartel'), ctx=canvas.getContext('2d');
  const colores=[['#d7fc32','#121411'],['#2538db','#e8f3ff'],['#ff694d','#290d21']];
  let paleta=0;
  function pinta(){
    const [fondo,tinta]=colores[paleta];
    const palabra=$('palabra').value.trim().toUpperCase()||'DN';
    const a=Number($('amplitud').value), f=Number($('fase').value)*Math.PI/50;
    ctx.fillStyle=fondo; ctx.fillRect(0,0,1080,1080);
    ctx.fillStyle=ctx.strokeStyle=tinta;
    ctx.textAlign='left';ctx.font='600 25px Mona, sans-serif';
    ctx.fillText('DN  /  TYPE WAVES',42,57);
    ctx.textAlign='right';ctx.fillText('0'+(paleta+1)+'   ✳',1038,57);
    ctx.fillRect(42,80,996,3);ctx.fillRect(42,996,996,3);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='900 160px Mona, sans-serif';ctx.lineWidth=2;
    const w=ctx.measureText(palabra).width;
    for(let i=0;i<9;i++){
      const n=Math.sin(f+i*.73);
      ctx.save();
      ctx.translate(540+n*a,144+i*100);
      ctx.scale((970-a*2)/w,.78);
      if (i===4 || i===5) ctx.strokeText(palabra,0,0);
      else ctx.fillText(palabra,0,0);
      ctx.restore();
    }
    ctx.font='600 25px Mona, sans-serif';
    ctx.fillText('MADRID    ×    BOGOTÁ',540,1037);
    ctx.textBaseline='alphabetic';
    canvas.setAttribute('aria-label',t('Cartel de ','Poster for ')+palabra);
  }
  for(const id of ['amplitud','fase','palabra']) $(id).oninput=pinta;
  const botones=document.querySelectorAll('[data-tinta]');
  botones.forEach((b,i)=>b.onclick=()=>{
    botones.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    paleta=i;pinta();
  });
  const arrastra=e=>{
    const r=canvas.getBoundingClientRect();
    $('fase').value=100*(e.clientX-r.left)/r.width;
    $('amplitud').value=90*(e.clientY-r.top)/r.height;
    pinta();
  };
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId); arrastra(e);};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)) arrastra(e);};
  $('png').onclick=()=>{
    const a=document.createElement('a');
    a.download='DN-Type.png'; a.href=canvas.toDataURL(); a.click();
  };
  pinta();
  document.fonts.ready.then(pinta);
}
