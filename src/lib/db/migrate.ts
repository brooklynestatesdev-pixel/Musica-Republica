import { Pool } from 'pg'
import { membershipSchemaSql } from '../membership/schema'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
})

async function migrate() {
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL DEFAULT '',
        full_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'fan',
        provider TEXT NOT NULL DEFAULT 'credentials',
        provider_account_id TEXT NOT NULL DEFAULT '',
        avatar_url TEXT NOT NULL DEFAULT '',
        needs_profile_complete BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      ALTER TABLE users ALTER COLUMN password_hash SET DEFAULT '';
      ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;

      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='provider') THEN
          ALTER TABLE users ADD COLUMN provider TEXT NOT NULL DEFAULT 'credentials';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='provider_account_id') THEN
          ALTER TABLE users ADD COLUMN provider_account_id TEXT NOT NULL DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='avatar_url') THEN
          ALTER TABLE users ADD COLUMN avatar_url TEXT NOT NULL DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='needs_profile_complete') THEN
          ALTER TABLE users ADD COLUMN needs_profile_complete BOOLEAN NOT NULL DEFAULT false;
        END IF;
      END $$;

      CREATE TABLE IF NOT EXISTS artists (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        artist_name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        bio TEXT DEFAULT '',
        genre TEXT DEFAULT '',
        avatar_url TEXT DEFAULT '',
        referral_code TEXT NOT NULL UNIQUE,
        referred_by UUID,
        total_earnings INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      -- Idempotent artist column additions
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='stripe_connect_account_id') THEN
          ALTER TABLE artists ADD COLUMN stripe_connect_account_id TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='stripe_connect_onboarded') THEN
          ALTER TABLE artists ADD COLUMN stripe_connect_onboarded BOOLEAN NOT NULL DEFAULT false;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='founding_artist') THEN
          ALTER TABLE artists ADD COLUMN founding_artist BOOLEAN NOT NULL DEFAULT false;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='founding_artist_number') THEN
          ALTER TABLE artists ADD COLUMN founding_artist_number INTEGER;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='founding_artist_status') THEN
          ALTER TABLE artists ADD COLUMN founding_artist_status TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='social_instagram') THEN
          ALTER TABLE artists ADD COLUMN social_instagram TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='social_facebook') THEN
          ALTER TABLE artists ADD COLUMN social_facebook TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='social_twitter') THEN
          ALTER TABLE artists ADD COLUMN social_twitter TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='social_tiktok') THEN
          ALTER TABLE artists ADD COLUMN social_tiktok TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='youtube_url') THEN
          ALTER TABLE artists ADD COLUMN youtube_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='spotify_url') THEN
          ALTER TABLE artists ADD COLUMN spotify_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='apple_music_url') THEN
          ALTER TABLE artists ADD COLUMN apple_music_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='website_url') THEN
          ALTER TABLE artists ADD COLUMN website_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='soundcloud_url') THEN
          ALTER TABLE artists ADD COLUMN soundcloud_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='bandcamp_url') THEN
          ALTER TABLE artists ADD COLUMN bandcamp_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='patreon_url') THEN
          ALTER TABLE artists ADD COLUMN patreon_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='discord_url') THEN
          ALTER TABLE artists ADD COLUMN discord_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='twitch_url') THEN
          ALTER TABLE artists ADD COLUMN twitch_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='mixcloud_url') THEN
          ALTER TABLE artists ADD COLUMN mixcloud_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='beatport_url') THEN
          ALTER TABLE artists ADD COLUMN beatport_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='reverbnation_url') THEN
          ALTER TABLE artists ADD COLUMN reverbnation_url TEXT DEFAULT '';
        END IF;
      END $$;

      CREATE TABLE IF NOT EXISTS tracks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT DEFAULT '',
        genre TEXT DEFAULT '',
        price_cents INTEGER NOT NULL DEFAULT 99,
        file_url TEXT NOT NULL,
        cover_url TEXT DEFAULT '',
        duration INTEGER DEFAULT 0,
        play_count INTEGER NOT NULL DEFAULT 0,
        sales_count INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT true,
        downloads_enabled BOOLEAN NOT NULL DEFAULT true,
        featured BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='downloads_enabled') THEN
          ALTER TABLE tracks ADD COLUMN downloads_enabled BOOLEAN NOT NULL DEFAULT true;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='featured') THEN
          ALTER TABLE tracks ADD COLUMN featured BOOLEAN NOT NULL DEFAULT false;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='is_demo') THEN
          ALTER TABLE tracks ADD COLUMN is_demo BOOLEAN NOT NULL DEFAULT false;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='youtube_url') THEN
          ALTER TABLE tracks ADD COLUMN youtube_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='spotify_url') THEN
          ALTER TABLE tracks ADD COLUMN spotify_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='apple_music_url') THEN
          ALTER TABLE tracks ADD COLUMN apple_music_url TEXT DEFAULT '';
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='tiktok_url') THEN
          ALTER TABLE tracks ADD COLUMN tiktok_url TEXT DEFAULT '';
        END IF;
      END $$;
      -- P18: Preview system columns
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='preview_url') THEN
          ALTER TABLE tracks ADD COLUMN preview_url TEXT;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='preview_duration_seconds') THEN
          ALTER TABLE tracks ADD COLUMN preview_duration_seconds INTEGER DEFAULT 60;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='full_audio_url') THEN
          ALTER TABLE tracks ADD COLUMN full_audio_url TEXT;
        END IF;
      END $$;

      CREATE TABLE IF NOT EXISTS purchases (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        track_id UUID NOT NULL REFERENCES tracks(id),
        buyer_user_id UUID REFERENCES users(id),
        buyer_email TEXT NOT NULL,
        amount_cents INTEGER NOT NULL,
        platform_fee_cents INTEGER DEFAULT 0,
        artist_payout_cents INTEGER DEFAULT 0,
        stripe_payment_id TEXT DEFAULT '',
        stripe_session_id TEXT DEFAULT '',
        stripe_connect_transfer_id TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='platform_fee_cents') THEN
          ALTER TABLE purchases ADD COLUMN platform_fee_cents INTEGER DEFAULT 0;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='artist_payout_cents') THEN
          ALTER TABLE purchases ADD COLUMN artist_payout_cents INTEGER DEFAULT 0;
        END IF;
      END $$;
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='stripe_connect_transfer_id') THEN
          ALTER TABLE purchases ADD COLUMN stripe_connect_transfer_id TEXT DEFAULT '';
        END IF;
      END $$;

      CREATE TABLE IF NOT EXISTS referrals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        referrer_artist_id UUID NOT NULL REFERENCES artists(id),
        referred_user_id UUID REFERENCES users(id),
        referral_code TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS referral_commissions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        referral_id UUID REFERENCES referrals(id),
        recipient_artist_id UUID NOT NULL REFERENCES artists(id),
        triggering_user_id UUID REFERENCES users(id),
        level INTEGER NOT NULL,
        amount_pence INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'GBP',
        status TEXT NOT NULL DEFAULT 'pending',
        stripe_transfer_id TEXT DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        paid_at TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_referral_commissions_recipient ON referral_commissions(recipient_artist_id);
      CREATE INDEX IF NOT EXISTS idx_referral_commissions_status ON referral_commissions(status);
      CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_artist_id);

      CREATE TABLE IF NOT EXISTS mailing_list (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        email TEXT NOT NULL UNIQUE,
        user_type TEXT NOT NULL DEFAULT 'fan',
        source TEXT NOT NULL DEFAULT 'signup',
        subscribed BOOLEAN NOT NULL DEFAULT true,
        unsubscribe_token TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS follows (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        fan_user_id UUID NOT NULL REFERENCES users(id),
        artist_id UUID NOT NULL REFERENCES artists(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(fan_user_id, artist_id)
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        recipient_user_id UUID NOT NULL REFERENCES users(id),
        type TEXT NOT NULL DEFAULT 'info',
        message TEXT NOT NULL,
        related_url TEXT DEFAULT '',
        is_read BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS announcements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        artist_id UUID NOT NULL REFERENCES artists(id),
        content TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token TEXT NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        used BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS pending_founding_artists (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        artist_name TEXT NOT NULL,
        genre TEXT DEFAULT '',
        bio TEXT DEFAULT '',
        location TEXT DEFAULT '',
        music_type TEXT DEFAULT '',
        links TEXT DEFAULT '',
        referral_code TEXT DEFAULT '',
        stripe_session_id TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'awaiting_payment',
        auto_login_token TEXT DEFAULT '',
        auto_login_token_expiry TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_pending_fa_session ON pending_founding_artists(stripe_session_id);
      CREATE INDEX IF NOT EXISTS idx_pending_fa_email ON pending_founding_artists(email);

      -- P19: Partner inquiries table (promoters, investors, technology/venue/brand partners)
      CREATE TABLE IF NOT EXISTS partner_inquiries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        company TEXT NOT NULL,
        email TEXT NOT NULL,
        type TEXT NOT NULL,
        message TEXT NOT NULL,
        source TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_partner_inquiries_email ON partner_inquiries(email);
      CREATE INDEX IF NOT EXISTS idx_partner_inquiries_type ON partner_inquiries(type);
      CREATE INDEX IF NOT EXISTS idx_partner_inquiries_status ON partner_inquiries(status);

      -- Persistent file storage in DB (survives redeployment)
      CREATE TABLE IF NOT EXISTS file_blobs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        data BYTEA NOT NULL,
        mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
        original_name TEXT NOT NULL DEFAULT '',
        size_bytes INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_file_blobs_created ON file_blobs(created_at);
    `)
    // Keep legacy USD amounts unchanged. Only explicitly priced new/updated tracks use GBP.
    await client.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tracks' AND column_name='currency') THEN
          ALTER TABLE tracks ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='currency') THEN
          ALTER TABLE purchases ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='payment_provider') THEN
          ALTER TABLE purchases ADD COLUMN payment_provider TEXT NOT NULL DEFAULT 'legacy';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='tide_checkout_url') THEN
          ALTER TABLE purchases ADD COLUMN tide_checkout_url TEXT NOT NULL DEFAULT '';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='receipt_reference') THEN
          ALTER TABLE purchases ADD COLUMN receipt_reference TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='reviewed_by') THEN
          ALTER TABLE purchases ADD COLUMN reviewed_by UUID REFERENCES users(id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='purchases' AND column_name='reviewed_at') THEN
          ALTER TABLE purchases ADD COLUMN reviewed_at TIMESTAMP;
        END IF;
      END $$;
      CREATE UNIQUE INDEX IF NOT EXISTS purchases_tide_receipt_unique
        ON purchases (lower(receipt_reference)) WHERE payment_provider = 'tide' AND receipt_reference IS NOT NULL;
      CREATE TABLE IF NOT EXISTS tide_track_checkouts (
        track_id UUID PRIMARY KEY REFERENCES tracks(id) ON DELETE CASCADE,
        amount_pence INTEGER NOT NULL CHECK (amount_pence BETWEEN 500 AND 300000),
        checkout_url TEXT NOT NULL,
        verified_by UUID NOT NULL REFERENCES users(id),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `)
    // Never infer paid membership from a role, founder badge or client request.
    await client.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='membership_payment_status') THEN
          ALTER TABLE artists ADD COLUMN membership_payment_status TEXT NOT NULL DEFAULT 'unpaid';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='membership_receipt_reference') THEN
          ALTER TABLE artists ADD COLUMN membership_receipt_reference TEXT;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='membership_verified_by') THEN
          ALTER TABLE artists ADD COLUMN membership_verified_by UUID REFERENCES users(id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='membership_verified_at') THEN
          ALTER TABLE artists ADD COLUMN membership_verified_at TIMESTAMP;
        END IF;
      END $$;
      CREATE UNIQUE INDEX IF NOT EXISTS artists_membership_receipt_unique
        ON artists (lower(membership_receipt_reference))
        WHERE membership_receipt_reference IS NOT NULL;
    `)
    await client.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='artists' AND column_name='verified_founding_number') THEN
          ALTER TABLE artists ADD COLUMN verified_founding_number INTEGER;
        END IF;
      END $$;
      CREATE UNIQUE INDEX IF NOT EXISTS artists_verified_founder_number_unique
        ON artists(verified_founding_number) WHERE verified_founding_number IS NOT NULL;
      DO $$ BEGIN
        PERFORM pg_advisory_xact_lock(24861025);
        WITH existing AS (
          SELECT coalesce(max(verified_founding_number),0) AS last_number FROM artists
        ), eligible AS (
          SELECT id, row_number() OVER (ORDER BY membership_verified_at,id) AS ordinal
          FROM artists WHERE membership_payment_status='paid'
            AND membership_verified_by IS NOT NULL AND membership_verified_at IS NOT NULL
            AND verified_founding_number IS NULL
        )
        UPDATE artists SET verified_founding_number = (existing.last_number + eligible.ordinal)::integer
        FROM eligible, existing WHERE artists.id=eligible.id
          AND existing.last_number + eligible.ordinal <= 1000;
      END $$;
    `)
    await client.query(`
      ALTER TABLE file_blobs ADD COLUMN IF NOT EXISTS owner_user_id UUID REFERENCES users(id);
      ALTER TABLE file_blobs ADD COLUMN IF NOT EXISTS purpose TEXT NOT NULL DEFAULT 'legacy';
      ALTER TABLE file_blobs ADD COLUMN IF NOT EXISTS source_blob_id UUID REFERENCES file_blobs(id) ON DELETE CASCADE;
      CREATE INDEX IF NOT EXISTS file_blobs_source_preview ON file_blobs(source_blob_id) WHERE purpose='preview';
    `)
    await client.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMP;
      ALTER TABLE artists ADD COLUMN IF NOT EXISTS location TEXT NOT NULL DEFAULT '';
      ALTER TABLE artists ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT '';
      ALTER TABLE artists ADD COLUMN IF NOT EXISTS artist_type TEXT NOT NULL DEFAULT 'independent';
      ALTER TABLE artists ADD COLUMN IF NOT EXISTS banner_url TEXT NOT NULL DEFAULT '';
      CREATE TABLE IF NOT EXISTS email_verification_tokens (
        user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE, expires_at TIMESTAMP NOT NULL
      );
      CREATE TABLE IF NOT EXISTS contact_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT NOT NULL,
        company TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'support',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `)
    await client.query(membershipSchemaSql)
    console.log('Migration complete')
  } catch (err) {
    console.error('Migration error:', err)
    throw err
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()
