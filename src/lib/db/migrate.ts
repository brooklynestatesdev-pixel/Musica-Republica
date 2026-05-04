import { Pool } from 'pg'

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
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'fan',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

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
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS purchases (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        track_id UUID NOT NULL REFERENCES tracks(id),
        buyer_user_id UUID REFERENCES users(id),
        buyer_email TEXT NOT NULL,
        amount_cents INTEGER NOT NULL,
        stripe_payment_id TEXT DEFAULT '',
        stripe_session_id TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS referrals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        referrer_artist_id UUID NOT NULL REFERENCES artists(id),
        referred_user_id UUID REFERENCES users(id),
        referral_code TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `)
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
