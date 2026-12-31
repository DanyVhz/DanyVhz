// El dinero se guarda siempre en céntimos enteros. Con decimales, 0,1 + 0,2 no da 0,3.
export const IVA=21
export function aCentimos(v){
 const s=String(v??'').trim().replace(/\s|€/g,''),n=/^\d{1,5}([.,]\d{1,2})?$/.test(s)?Number(s.replace(',','.')):NaN
 return Number.isFinite(n)?Math.round(n*100):null
}
// Los precios se escriben sin IVA. El impuesto se calcula una vez, sobre la suma.
export function totales(lineas){
 const base=lineas.reduce((s,l)=>s+l.cantidad*l.centimos,0),iva=Math.round(base*IVA/100)
 return {base,iva,total:base+iva}
}
