// aviso('Cita borrada',{deshacer:()=>…}): mensaje breve que se anuncia al lector de pantalla y no roba el foco.
// Con «deshacer» dura 8 segundos y se detiene si el puntero o el foco están encima.
const aviso=(()=>{let caja,t;return (texto,{deshacer,etiqueta='Deshacer',ms}={})=>{
 if(!caja){caja=document.createElement('div');caja.className='aviso';caja.setAttribute('role','status');document.body.append(caja);const s=document.createElement('style');s.textContent='.aviso{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));translate:-50% 0;display:flex;align-items:center;gap:14px;max-width:min(92vw,460px);width:max-content;padding:6px 8px 6px 16px;min-height:48px;border-radius:12px;background:var(--aviso-fondo,#1c1d1f);color:var(--aviso-tinta,#fff);box-shadow:0 8px 24px #0003;z-index:20;transition:opacity .18s,translate .18s}.aviso:empty{opacity:0;translate:-50% 8px;pointer-events:none;padding:0;min-height:0}.aviso span{padding:8px 8px 8px 0}.aviso button{min-height:40px;padding:0 12px;border:0;border-radius:8px;background:#ffffff24;color:inherit;font:inherit;font-weight:600;cursor:pointer}@media(prefers-reduced-motion:reduce){.aviso{transition:none}}';document.head.append(s)}
 const cierra=()=>caja.replaceChildren(),cuenta=()=>{clearTimeout(t);t=setTimeout(cierra,ms||(deshacer?8000:3500))}
 const s=document.createElement('span');s.textContent=texto;caja.replaceChildren(s)
 if(deshacer){const b=document.createElement('button');b.type='button';b.textContent=etiqueta;b.onclick=()=>{cierra();deshacer()};caja.append(b)}
 caja.onpointerenter=caja.onfocusin=()=>clearTimeout(t);caja.onpointerleave=caja.onfocusout=cuenta;cuenta()
}})()
