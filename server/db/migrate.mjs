import pg from 'pg'; import { readFile } from 'node:fs/promises';
const url=process.env.DATABASE_URL; if(!url){console.error('Укажите DATABASE_URL');process.exit(1)}
const pool=new pg.Pool({connectionString:url}); try { await pool.query(await readFile(new URL('./schema.sql',import.meta.url),'utf8')); console.log('Схема PostgreSQL создана/обновлена.'); } finally { await pool.end() }
