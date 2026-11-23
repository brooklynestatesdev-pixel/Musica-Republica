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
  emailVerifiedAt: timestamp('email_verified_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const artists = pgTable('artists', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  artistName: text('artist_name').notNull(),
  slug: text('slug').notNull().unique(),
  bio: text('bio').default(''),
  location: text('location').notNull().default(''),
  country: text('country').notNull().default(''),
  artistType: text('artist_type').notNull().default('independent'),
  bannerUrl: text('banner_url').notNull().default(''),
  genre: text('genre').default(''),
  avatarUrl: text('avatar_url').default(''),
  referralCode: text('referral_code').notNull().unique(),
  referredBy: uuid('referred_by'),
  totalEarnings: integer('total_earnings').notNull().default(0),
  membershipPaymentStatus: text('membership_payment_status').notNull().default('unpaid'),
  membershipReceiptReference: text('membership_receipt_reference'),
  membershipVerifiedBy: uuid('membership_verified_by').references(() => users.id),
  membershipVerifiedAt: timestamp('membership_verified_at'),
  verifiedFoundingNumber: integer('verified_founding_number'),
  membershipCohort: text('membership_cohort').notNull().default('new'),
  stripeConnectAccountId: text('stripe_connect_account_id').default(''),
  stripeConnectOnboarded: boolean('stripe_connect_onboarded').notNull().default(false),
  // Founding Artist Programme
  foundingArtist: boolean('founding_artist').notNull().default(false),
  foundingArtistNumber: integer('founding_artist_number'),
  foundingArtistStatus: text('founding_artist_status').default(''),
  // Social / platform links
  socialInstagram: text('social_instagram').default(''),
  socialFacebook: text('social_facebook').default(''),
  socialTwitter: text('social_twitter').default(''),
  socialTiktok: text('social_tiktok').default(''),
  youtubeUrl: text('youtube_url').default(''),
  spotifyUrl: text('spotify_url').default(''),
  appleMusicUrl: text('apple_music_url').default(''),
  websiteUrl: text('website_url').default(''),
  soundcloudUrl: text('soundcloud_url').default(''),
  bandcampUrl: text('bandcamp_url').default(''),
  patreonUrl: text('patreon_url').default(''),
  discordUrl: text('discord_url').default(''),
  twitchUrl: text('twitch_url').default(''),
  mixcloudUrl: text('mixcloud_url').default(''),
  beatportUrl: text('beatport_url').default(''),
  reverbnationUrl: text('reverbnation_url').default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const tracks = pgTable('tracks', {
  id: uuid('id').primaryKey().defaultRandom(),
  artistId: uuid('artist_id').notNull().references(() => artists.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description').default(''),
  genre: text('genre').default(''),
  priceCents: integer('price_cents').notNull().default(99),
  currency: text('currency').notNull().default('USD'),
  fileUrl: text('file_url').notNull(),
  // Preview system (P18)
  previewUrl: text('preview_url'),
  previewDurationSeconds: integer('preview_duration_seconds').default(60),
  fullAudioUrl: text('full_audio_url'),
  coverUrl: text('cover_url').default(''),
  duration: integer('duration').default(0),
  playCount: integer('play_count').notNull().default(0),
  salesCount: integer('sales_count').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  isDemo: boolean('is_demo').notNull().default(false),
  downloadsEnabled: boolean('downloads_enabled').notNull().default(true),
  featured: boolean('featured').notNull().default(false),
  // Platform links
  youtubeUrl: text('youtube_url').default(''),
  spotifyUrl: text('spotify_url').default(''),
  appleMusicUrl: text('apple_music_url').default(''),
  tiktokUrl: text('tiktok_url').default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const purchases = pgTable('purchases', {
  id: uuid('id').primaryKey().defaultRandom(),
  trackId: uuid('track_id').notNull().references(() => tracks.id),
  buyerUserId: uuid('buyer_user_id').references(() => users.id),
  buyerEmail: text('buyer_email').notNull(),
  amountCents: integer('amount_cents').notNull(),
  currency: text('currency').notNull().default('USD'),
  paymentProvider: text('payment_provider').notNull().default('legacy'),
  tideCheckoutUrl: text('tide_checkout_url').notNull().default(''),
  receiptReference: text('receipt_reference'),
  reviewedBy: uuid('reviewed_by').references(() => users.id),
  reviewedAt: timestamp('reviewed_at'),
  platformFeeCents: integer('platform_fee_cents').default(0),
  artistPayoutCents: integer('artist_payout_cents').default(0),
  stripePaymentId: text('stripe_payment_id').default(''),
  stripeSessionId: text('stripe_session_id').default(''),
  stripeConnectTransferId: text('stripe_connect_transfer_id').default(''),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Only an administrator can attach a verified, price-matched reusable link.
export const tideTrackCheckouts = pgTable('tide_track_checkouts', {
  trackId: uuid('track_id').primaryKey().references(() => tracks.id, { onDelete: 'cascade' }),
  amountPence: integer('amount_pence').notNull(),
  checkoutUrl: text('checkout_url').notNull(),
  verifiedBy: uuid('verified_by').notNull().references(() => users.id),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const referrals = pgTable('referrals', {
  id: uuid('id').primaryKey().defaultRandom(),
  referrerArtistId: uuid('referrer_artist_id').notNull().references(() => artists.id),
  referredUserId: uuid('referred_user_id').references(() => users.id),
  referralCode: text('referral_code').notNull(),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Multi-level referral commissions (artist acquisition only)
export const referralCommissions = pgTable('referral_commissions', {
  id: uuid('id').primaryKey().defaultRandom(),
  referralId: uuid('referral_id').references(() => referrals.id),
  recipientArtistId: uuid('recipient_artist_id').notNull().references(() => artists.id),
  triggeringUserId: uuid('triggering_user_id').references(() => users.id),
  level: integer('level').notNull(),
  amountPence: integer('amount_pence').notNull(),
  currency: text('currency').notNull().default('GBP'),
  status: text('status').notNull().default('pending'),
  stripeTransferId: text('stripe_transfer_id').default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  paidAt: timestamp('paid_at'),
})

// Mailing list
export const mailingList = pgTable('mailing_list', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  email: text('email').notNull().unique(),
  userType: text('user_type').notNull().default('fan'),
  source: text('source').notNull().default('signup'),
  subscribed: boolean('subscribed').notNull().default(true),
  unsubscribeToken: text('unsubscribe_token').notNull().default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Fan follows
export const follows = pgTable('follows', {
  id: uuid('id').primaryKey().defaultRandom(),
  fanUserId: uuid('fan_user_id').notNull().references(() => users.id),
  artistId: uuid('artist_id').notNull().references(() => artists.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// In-app notifications
export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipientUserId: uuid('recipient_user_id').notNull().references(() => users.id),
  type: text('type').notNull().default('info'),
  message: text('message').notNull(),
  relatedUrl: text('related_url').default(''),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Artist announcements
export const announcements = pgTable('announcements', {
  id: uuid('id').primaryKey().defaultRandom(),
  artistId: uuid('artist_id').notNull().references(() => artists.id),
  content: text('content').notNull(),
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

// Pending Founding Artist registrations (pre-payment)
export const pendingFoundingArtists = pgTable('pending_founding_artists', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name').notNull(),
  artistName: text('artist_name').notNull(),
  genre: text('genre').default(''),
  bio: text('bio').default(''),
  location: text('location').default(''),
  musicType: text('music_type').default(''),
  links: text('links').default(''),
  referralCode: text('referral_code').default(''),
  stripeSessionId: text('stripe_session_id').default(''),
  status: text('status').notNull().default('awaiting_payment'),
  autoLoginToken: text('auto_login_token').default(''),
  autoLoginTokenExpiry: timestamp('auto_login_token_expiry'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Partner inquiries (promoters, investors, partners) — P19
export const partnerInquiries = pgTable('partner_inquiries', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  company: text('company').notNull(),
  email: text('email').notNull(),
  type: text('type').notNull(),
  message: text('message').notNull(),
  source: text('source').default(''),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export type User = typeof users.$inferSelect
export type Artist = typeof artists.$inferSelect
export type Track = typeof tracks.$inferSelect
export type Purchase = typeof purchases.$inferSelect
export type Referral = typeof referrals.$inferSelect
export type ReferralCommission = typeof referralCommissions.$inferSelect
export type MailingList = typeof mailingList.$inferSelect
export type Follow = typeof follows.$inferSelect
export type Notification = typeof notifications.$inferSelect
export type Announcement = typeof announcements.$inferSelect
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect
export type PendingFoundingArtist = typeof pendingFoundingArtists.$inferSelect
export type PartnerInquiry = typeof partnerInquiries.$inferSelect
