// Horario del taller y huecos libres. Las horas son las del taller: se guardan como texto, sin zona horaria.
export const HORARIO=[['10:00','14:00'],['17:00','20:00']],PASO=30
export const DURACIONES=[30,60,120,240]
const min=h=>+h.slice(0,2)*60+ +h.slice(3),hora=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
export const dosCifras=n=>String(n).padStart(2,'0')
export const dia=d=>d.getFullYear()+'-'+dosCifras(d.getMonth()+1)+'-'+dosCifras(d.getDate())
export const momento=d=>dia(d)+'T'+dosCifras(d.getHours())+':'+dosCifras(d.getMinutes())
export function diaValido(s){const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return false;const d=new Date(+m[1],m[2]-1,+m[3]);return dia(d)===s}
export const abre=s=>{const [a,m,d]=s.split('-').map(Number);return ![0,6].includes(new Date(a,m-1,d).getDay())}
// Los próximos días abiertos, contando hoy.
export function proximos(ahora,n=6){const l=[],d=new Date(ahora.getFullYear(),ahora.getMonth(),ahora.getDate());while(l.length<n){if(abre(dia(d)))l.push(dia(d));d.setDate(d.getDate()+1)}return l}
// citas=[{cita:'2026-01-07T10:00',minutos:60}]. Solo hay un puesto de trabajo: dos citas no pueden pisarse.
export function huecos(fecha,minutos,citas,ahora){
 if(!diaValido(fecha)||!abre(fecha)||fecha<dia(ahora))return []
 const ya=citas.filter(c=>c.cita.startsWith(fecha)).map(c=>{const i=min(c.cita.slice(11));return [i,i+c.minutos]}),l=[],desde=fecha===dia(ahora)?ahora.getHours()*60+ahora.getMinutes():-1
 for(const [a,b] of HORARIO)for(let i=min(a);i+minutos<=min(b);i+=PASO)if(i>desde&&!ya.some(([x,y])=>i<y&&i+minutos>x))l.push(hora(i))
 return l
}
