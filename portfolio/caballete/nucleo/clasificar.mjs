// Clasifica una solicitud por las palabras que escribe el cliente. Son reglas, no inteligencia artificial:
// siempre dice qué palabras ha visto y la persona del taller puede corregirlo.
export const TIPOS={frenos:'Frenos',cambio:'Cambio y transmisión',rueda:'Ruedas',electrica:'Eléctrica',revision:'Revisión',otro:'Otro'}
const REGLAS={
 frenos:['freno','frena','pastilla','zapata','disco'],
 cambio:['cambio','marcha','cadena','piñon','plato','desviador','pedalier','pedal'],
 rueda:['rueda','pincha','camara','cubierta','radio','llanta'],
 electrica:['bateria','motor','electrica','pantalla','carga'],
 revision:['revision','puesta a punto','mantenimiento','ajuste general'],
}
// Palabras que obligan a mirarla antes: puede haber peligro o la persona la necesita ya.
const PRISA=['no frena','urgente','hoy mismo','mañana','partid','para trabajar','golpe','accidente']
export const llano=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
// Devuelve la palabra tal como la escribió el cliente: al quitar tildes el texto conserva su longitud letra a letra.
const busca=(texto,llana,p)=>{const m=new RegExp('\\b'+llano(p)+'\\w*').exec(llana);return m&&texto.slice(m.index,m.index+m[0].length).toLowerCase()}
const todas=(texto,llana,l)=>[...new Set(l.map(p=>busca(texto,llana,p)).filter(Boolean))]
// «Por la mañana» es una hora, no una prisa. Y si dice que no corre prisa, se le cree.
const SIN_PRISA=/\b(sin (ninguna )?prisa|no (es|me es|corre|tengo) (urgente|prisa))\b/,HORA=/\b(por|de|a) la manana\b|\bmananas\b/g
export function clasificar(entrada){
 const texto=String(entrada).normalize('NFC'),t=llano(texto),vistas={}
 for(const [tipo,palabras] of Object.entries(REGLAS))vistas[tipo]=todas(texto,t,palabras)
 const [tipo,motivo]=Object.entries(vistas).sort((a,b)=>b[1].length-a[1].length)[0]
 const prisa=SIN_PRISA.test(t)?[]:todas(texto,t.replace(HORA,x=>' '.repeat(x.length)),PRISA)
 return {tipo:motivo.length?tipo:'otro',urgente:prisa.length>0,motivos:[...new Set([...prisa,...motivo.filter(m=>!prisa.some(p=>p.includes(m)))])]}
}
