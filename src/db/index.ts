import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'

import * as schema from './schema'

const databaseUrl = process.env.DATABASE_URL!

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set in .env.local')
}

// `neon()` is the stateless HTTP driver: one HTTP request per query, no
// persistent socket to hold open. That is what you want on the serverless /
// edge runtime TanStack Start deploys to.
//
// Note: the HTTP driver has no transactions — `db.transaction()` throws. If you
// ever need Better Auth to run its multi-write operations (sign-up writes a
// `user` row and an `account` row) atomically, move to
// `drizzle-orm/neon-serverless` with a `Pool`/websocket client and flip
// `transaction: true` on the drizzle adapter in `#/lib/auth`.
const sql = neon(databaseUrl)

export const db = drizzle({ client: sql, schema, casing: 'snake_case' })

export { schema }
