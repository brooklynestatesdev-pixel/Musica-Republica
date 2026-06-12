import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  uuid,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull().default(''),
  fullName: text('full_name').notNull(),
  role: text('role').notNull().default('fan'),
  provider: text('provider').notNull().default('credentials'),
  providerAccountId: text('provider_account_id').notNull().default(''),
  avatarUrl: text('avatar_url').notNull().default(''),
  needsProfileComplete: boolean('needs_profile_complete').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const artists = pgTable('artists', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  artistName: text('artist_name').notNull(),
  slug: text('slug').notNull().unique(),
  bio: text('bio').default(''),
  genre: text('genre').default(''),
  avatarUrl: text('avatar_url').default(''),
  referralCode: text('referral_code').notNull().unique(),
  referredBy: uuid('referred_by'),
  totalEarnings: integer('total_earnings').notNull().default(0),
  stripeConnectAccountId: text('stripe_connect_account_id').default(''),
  stripeConnectOnboarded: boolean('stripe_connect_onboarded').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const tracks = pgTable('tracks', {
  id: uuid('id').primaryKey().defaultRandom(),
  artistId: uuid('artist_id').notNull().references(() => artists.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description').default(''),
  genre: text('genre').default(''),
  priceCents: integer('price_cents').notNull().default(99),
  fileUrl: text('file_url').notNull(),
  coverUrl: text('cover_url').default(''),
  duration: integer('duration').default(0),
  playCount: integer('play_count').notNull().default(0),
  salesCount: integer('sales_count').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  downloadsEnabled: boolean('downloads_enabled').notNull().default(true),
  featured: boolean('featured').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const purchases = pgTable('purchases', {
  id: uuid('id').primaryKey().defaultRandom(),
  trackId: uuid('track_id').notNull().references(() => tracks.id),
  buyerUserId: uuid('buyer_user_id').references(() => users.id),
  buyerEmail: text('buyer_email').notNull(),
  amountCents: integer('amount_cents').notNull(),
  platformFeeCents: integer('platform_fee_cents').default(0),
  artistPayoutCents: integer('artist_payout_cents').default(0),
  stripePaymentId: text('stripe_payment_id').default(''),
  stripeSessionId: text('stripe_session_id').default(''),
  stripeConnectTransferId: text('stripe_connect_transfer_id').default(''),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const referrals = pgTable('referrals', {
  id: uuid('id').primaryKey().defaultRandom(),
  referrerArtistId: uuid('referrer_artist_id').notNull().references(() => artists.id),
  referredUserId: uuid('referred_user_id').references(() => users.id),
  referralCode: text('referral_code').notNull(),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  used: boolean('used').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export type User = typeof users.$inferSelect
export type Artist = typeof artists.$inferSelect
export type Track = typeof tracks.$inferSelect
export type Purchase = typeof purchases.$inferSelect
export type Referral = typeof referrals.$inferSelect
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect
