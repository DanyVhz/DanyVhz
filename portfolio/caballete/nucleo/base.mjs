import {DatabaseSync} from 'node:sqlite'
// Una versión por cada cambio de estructura. Al abrir, se aplican solo las que falten.
const CAMBIOS=[`
 CREATE TABLE trabajos(id INTEGER PRIMARY KEY AUTOINCREMENT,nombre TEXT NOT NULL,telefono TEXT NOT NULL,bici TEXT NOT NULL,texto TEXT NOT NULL,
  tipo TEXT NOT NULL,urgente INTEGER NOT NULL DEFAULT 0,motivos TEXT NOT NULL DEFAULT '[]',estado TEXT NOT NULL DEFAULT 'nueva',
  enviado TEXT,cita TEXT,minutos INTEGER,creado TEXT NOT NULL,ejemplo INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE lineas(trabajo INTEGER NOT NULL REFERENCES trabajos(id) ON DELETE CASCADE,orden INTEGER NOT NULL,concepto TEXT NOT NULL,cantidad INTEGER NOT NULL,centimos INTEGER NOT NULL,PRIMARY KEY(trabajo,orden));
 CREATE TABLE historial(id INTEGER PRIMARY KEY AUTOINCREMENT,trabajo INTEGER NOT NULL REFERENCES trabajos(id) ON DELETE CASCADE,cuando TEXT NOT NULL,que TEXT NOT NULL,antes TEXT);
 CREATE INDEX trabajos_estado ON trabajos(estado);
 CREATE INDEX historial_trabajo ON historial(trabajo);
`]
export function abrir(archivo){
 const db=new DatabaseSync(archivo);db.exec('PRAGMA foreign_keys=ON;PRAGMA journal_mode=DELETE')
 let v=db.prepare('PRAGMA user_version').get().user_version
 for(;v<CAMBIOS.length;v++)juntos(db,()=>db.exec(CAMBIOS[v]+';PRAGMA user_version='+(v+1)))
 return db
}
// O se guarda todo o no se guarda nada.
export function juntos(db,f){db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}
