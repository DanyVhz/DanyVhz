// CSV para Excel en español: punto y coma, coma decimal y BOM para que se lean las tildes.
// Una celda que empieza por = + - @ podría ejecutarse como fórmula al abrirla: se le pone delante un apóstrofo.
const celda=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[;"\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s}
export const csv=(cabecera,filas)=>'\ufeff'+[cabecera,...filas].map(f=>f.map(celda).join(';')).join('\r\n')+'\r\n'
