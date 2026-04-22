import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

let _db: ReturnType<typeof drizzle> | null = null
let _client: ReturnType<typeof postgres> | null = null

export function useDb() {
  if (_db) return _db

  const databaseUrl = process.env.DATABASE_URL || 'postgres://hrd_user:hrd_password@localhost:5434/hrd_system'

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set in environment variables')
  }

  _client = postgres(databaseUrl, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  })

  _db = drizzle(_client, { schema })
  return _db
}
