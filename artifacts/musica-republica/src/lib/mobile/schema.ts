import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { users } from '@/lib/db/schema'
// Additive native-only tables. Never replace the existing account schema.
export const nativeSessions = pgTable('native_sessions', {
  tokenHash: text('token_hash').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  passwordVersion: text('password_version').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
})
export const nativeAuthCodes = pgTable('native_auth_codes', {
  codeHash: text('code_hash').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  challenge: text('challenge').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
})
