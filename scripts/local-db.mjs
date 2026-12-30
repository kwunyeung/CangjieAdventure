import {DatabaseSync} from 'node:sqlite'
import {readdirSync,readFileSync} from 'node:fs'

// Minimal adapter for the D1 calls used by the Worker. Each preview/test has its own database.
export function localDB() {
  const db = new DatabaseSync(':memory:')
  for (const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())
    db.exec(readFileSync('drizzle/'+file,'utf8'))
  return {
    sqlite:db,
    prepare(sql) {
      const stmt=db.prepare(sql)
      return {bind: (...args)=>({
        async first(){return stmt.get(...args) ?? null},
        async all(){return {results:stmt.all(...args)}},
        async run(){return {meta:stmt.run(...args)}}
      })}
    }
  }
}
