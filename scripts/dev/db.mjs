import EmbeddedPostgres from 'embedded-postgres'
import { existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const dir = path.resolve(process.env.DB_DATA_DIR ?? '.pgdata')
const port = Number(process.env.DB_PORT ?? 5433)
const database = process.env.DB_NAME ?? 'lilians'
const user = process.env.DB_USER ?? 'lilians'
const password = process.env.DB_PASSWORD ?? 'lilians'
const mode = process.argv[2] ?? 'start'

const instance = new EmbeddedPostgres({
  databaseDir: dir,
  user: 'postgres',
  password: 'postgres',
  port,
  // UTF8 explícito: en Windows initdb usaría WIN1252 por defecto y los
  // acentos y la "ñ" de los formularios no se podrían guardar.
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  persistent: true,
  onError: console.error,
  onLog: () => {},
})

const ensureDatabase = async () => {
  const client = new pg.Client({
    host: '127.0.0.1',
    port,
    user: 'postgres',
    password: 'postgres',
    database: 'postgres',
  })
  await client.connect()
  const safe = (value) => {
    if (!/^[a-zA-Z0-9_]+$/.test(value)) throw new Error(`Identificador no válido: ${value}`)
    return value
  }
  const role = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [user])
  if (role.rowCount === 0) {
    await client.query(`CREATE ROLE "${safe(user)}" LOGIN PASSWORD '${password.replace(/'/g, "''")}'`)
  }
  const exists = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [database])
  if (exists.rowCount === 0) {
    await client.query(`CREATE DATABASE "${safe(database)}" OWNER "${safe(user)}"`)
  }
  await client.end()
}

if (mode === 'stop') {
  await instance.stop().catch(() => {})
  console.log('Postgres embebido detenido.')
  process.exit(0)
}

if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
if (!existsSync(path.join(dir, 'PG_VERSION'))) {
  console.log('Inicializando el clúster Postgres local en', dir)
  await instance.initialise()
}
await instance.start()
await ensureDatabase()

if (mode === 'status') {
  console.log(`Postgres embebido activo en 127.0.0.1:${port} (base de datos: ${database})`)
  await instance.stop()
  process.exit(0)
}

console.log(`Postgres embebido escuchando en 127.0.0.1:${port} (base de datos: ${database})`)
const shutdown = async () => {
  try {
    await instance.stop()
  } catch {
    // already stopped
  }
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
setInterval(() => {}, 1 << 30)
