import pg, { type Pool } from 'pg'
pg.types.setTypeParser(20, value => Number.parseInt(value, 10))
let pool: Pool | undefined
export function db() {
  const config = useRuntimeConfig()
  if (!config.databaseUrl) throw createError({ statusCode:503, statusMessage:'Не задан DATABASE_URL. Настройте подключение PostgreSQL.' })
  pool ??= new pg.Pool({ connectionString: config.databaseUrl, max:10, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized:false } : undefined })
  return pool
}
