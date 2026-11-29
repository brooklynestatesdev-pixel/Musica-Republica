// Additive only. The first migration labels existing artists; subsequent runs
// never restart a trial or reclassify the preserved cohort.
export const membershipSchemaSql = `
ALTER TABLE artists ADD COLUMN IF NOT EXISTS membership_cohort TEXT NOT NULL DEFAULT 'legacy';
ALTER TABLE artists ALTER COLUMN membership_cohort SET DEFAULT 'new';
CREATE TABLE IF NOT EXISTS membership_config_versions (
 id BIGSERIAL PRIMARY KEY, scope TEXT NOT NULL DEFAULT 'live', settings JSONB NOT NULL,
 approved_by UUID REFERENCES users(id) ON DELETE SET NULL, reason TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS artist_memberships (
 artist_id UUID PRIMARY KEY REFERENCES artists(id) ON DELETE CASCADE,
 config_scope TEXT NOT NULL DEFAULT 'live', cohort TEXT NOT NULL,
 trial_started_at TIMESTAMPTZ, trial_ends_at TIMESTAMPTZ,
 period_start TIMESTAMPTZ, period_end TIMESTAMPTZ, anchor_day INTEGER,
 billing_hold BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK ((trial_started_at IS NULL AND trial_ends_at IS NULL) OR trial_ends_at > trial_started_at)
);
CREATE TABLE IF NOT EXISTS membership_invoices (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), artist_id UUID NOT NULL REFERENCES artists(id),
 idempotency_key TEXT NOT NULL, config_version BIGINT REFERENCES membership_config_versions(id),
 settings JSONB NOT NULL, currency TEXT NOT NULL CHECK(currency='EUR'),
 amount_minor INTEGER NOT NULL CHECK(amount_minor=1000),
 credit_minor INTEGER NOT NULL CHECK(credit_minor>=0), cash_minor INTEGER NOT NULL CHECK(cash_minor>=0),
 status TEXT NOT NULL DEFAULT 'pending', provider TEXT NOT NULL, checkout_url TEXT NOT NULL DEFAULT '',
 receipt_reference TEXT, reviewed_by UUID REFERENCES users(id), reviewed_at TIMESTAMPTZ,
 period_start TIMESTAMPTZ, period_end TIMESTAMPTZ, reversal_reason TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(credit_minor+cash_minor=amount_minor), UNIQUE(artist_id,idempotency_key)
);
CREATE UNIQUE INDEX IF NOT EXISTS membership_one_open_invoice ON membership_invoices(artist_id)
 WHERE status IN ('pending','submitted');
CREATE UNIQUE INDEX IF NOT EXISTS membership_unique_receipt ON membership_invoices(lower(receipt_reference))
 WHERE receipt_reference IS NOT NULL;
CREATE TABLE IF NOT EXISTS membership_rewards (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), source_key TEXT NOT NULL, source_kind TEXT NOT NULL,
 source_artist_id UUID NOT NULL REFERENCES artists(id), artist_id UUID NOT NULL REFERENCES artists(id),
 referral_id UUID REFERENCES referrals(id), config_version BIGINT REFERENCES membership_config_versions(id),
 level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 3), currency TEXT NOT NULL CHECK(currency IN ('EUR','GBP')),
 amount_minor INTEGER NOT NULL CHECK(amount_minor>0), status TEXT NOT NULL DEFAULT 'pending',
 available_after TIMESTAMPTZ NOT NULL, approved_by UUID REFERENCES users(id), approved_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(source_key,artist_id,level)
);
CREATE TABLE IF NOT EXISTS membership_credit_ledger (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), artist_id UUID NOT NULL REFERENCES artists(id),
 currency TEXT NOT NULL CHECK(currency IN ('EUR','GBP')), amount_minor INTEGER NOT NULL,
 kind TEXT NOT NULL, event_key TEXT NOT NULL UNIQUE, invoice_id UUID REFERENCES membership_invoices(id),
 reward_id UUID REFERENCES membership_rewards(id), created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS membership_credit_recovery (
 reward_id UUID PRIMARY KEY REFERENCES membership_rewards(id), artist_id UUID NOT NULL REFERENCES artists(id),
 currency TEXT NOT NULL, outstanding_minor INTEGER NOT NULL CHECK(outstanding_minor>=0)
);
CREATE TABLE IF NOT EXISTS membership_events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), artist_id UUID REFERENCES artists(id),
 actor_id UUID REFERENCES users(id) ON DELETE SET NULL, action TEXT NOT NULL, detail JSONB NOT NULL DEFAULT '{}',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS membership_outbox (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), event_key TEXT NOT NULL UNIQUE,
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 subject TEXT NOT NULL, message TEXT NOT NULL, related_url TEXT NOT NULL DEFAULT '/artist/dashboard/membership',
 dashboard_sent_at TIMESTAMPTZ, email_sent_at TIMESTAMPTZ,
 attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 leased_until TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS membership_ledger_artist ON membership_credit_ledger(artist_id,currency);
CREATE INDEX IF NOT EXISTS membership_rewards_artist ON membership_rewards(artist_id);
CREATE INDEX IF NOT EXISTS membership_outbox_due ON membership_outbox(next_attempt_at) WHERE email_sent_at IS NULL;
ALTER TABLE membership_outbox ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;
ALTER TABLE membership_credit_ledger ADD COLUMN IF NOT EXISTS detail JSONB NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS membership_fx_quotes (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), artist_id UUID NOT NULL REFERENCES artists(id),
 config_version BIGINT NOT NULL REFERENCES membership_config_versions(id),
 gbp_minor INTEGER NOT NULL CHECK(gbp_minor>0), eur_minor INTEGER NOT NULL CHECK(eur_minor>0),
 rate TEXT NOT NULL, rate_date TEXT NOT NULL, source TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'quoted' CHECK(status IN ('quoted','consumed','reversed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), expires_at TIMESTAMPTZ NOT NULL,
 consumed_at TIMESTAMPTZ, reversed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS membership_fx_artist ON membership_fx_quotes(artist_id,created_at);
ALTER TABLE membership_fx_quotes ADD COLUMN IF NOT EXISTS gbp_before_minor INTEGER CHECK(gbp_before_minor>=0);
ALTER TABLE membership_fx_quotes ADD COLUMN IF NOT EXISTS eur_before_minor INTEGER CHECK(eur_before_minor>=0);
CREATE TABLE IF NOT EXISTS membership_referral_reversals (
 source_key TEXT PRIMARY KEY, actor_id UUID NOT NULL REFERENCES users(id),
 reason TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS membership_legacy_reviews (
 legacy_commission_id UUID PRIMARY KEY REFERENCES referral_commissions(id),
 reward_id UUID NOT NULL UNIQUE REFERENCES membership_rewards(id),
 actor_id UUID NOT NULL REFERENCES users(id), reason TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;
