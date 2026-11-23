import { pool } from '@/lib/db'
import { PaymentError } from '@/lib/payment-errors'
import { validateSettings } from './domain'
import { admin, artistFor, config, ensureTx, event, financial } from './store'

export async function membershipSnapshot(userId:string,asOf:Date=new Date()){
  return financial(async tx=>{
    const a=await artistFor(tx,userId), m=await ensureTx(tx,a.id), cfg=await config(tx,m.config_scope)
    const invoices=(await tx.query('SELECT * FROM membership_invoices WHERE artist_id=$1 ORDER BY created_at DESC LIMIT 150',[a.id])).rows
    const rewards=(await tx.query('SELECT * FROM membership_rewards WHERE artist_id=$1 ORDER BY created_at DESC LIMIT 150',[a.id])).rows
    const entries=(await tx.query('SELECT * FROM membership_credit_ledger WHERE artist_id=$1 ORDER BY created_at DESC LIMIT 200',[a.id])).rows
    const legacy=(await tx.query('SELECT id,level,amount_pence,currency,status,created_at FROM referral_commissions WHERE recipient_artist_id=$1 ORDER BY created_at DESC',[a.id])).rows
    const history=(await tx.query(`SELECT r.id,r.status,r.created_at,a.artist_name FROM referrals r
      JOIN artists a ON a.user_id=r.referred_user_id WHERE r.referrer_artist_id=$1 ORDER BY r.created_at DESC`,[a.id])).rows
    const balances=[]
    for(const currency of ['EUR','GBP']){
      const summary=(await tx.query(`SELECT
       (SELECT coalesce(sum(amount_minor),0) FROM membership_credit_ledger WHERE artist_id=$1 AND currency=$2)::integer AS available,
       (SELECT coalesce(sum(amount_minor),0) FROM membership_rewards WHERE artist_id=$1 AND currency=$2 AND status='pending')::integer AS pending,
       (SELECT coalesce(sum(credit_minor),0) FROM membership_invoices WHERE artist_id=$1 AND currency=$2 AND status='completed')::integer AS used,
       (SELECT coalesce(sum(outstanding_minor),0) FROM membership_credit_recovery WHERE artist_id=$1 AND currency=$2)::integer AS recovery,
       0::integer AS withdrawn`,[a.id,currency])).rows[0]
      balances.push({currency,availableMinor:summary.available,pendingMinor:summary.pending,usedMinor:summary.used,recoveryMinor:summary.recovery,withdrawnMinor:summary.withdrawn})
    }
    const now=asOf.getTime(), trialActive=m.trial_ends_at && new Date(m.trial_ends_at).getTime()>now
    const paid=(await tx.query("SELECT 1 FROM membership_invoices WHERE artist_id=$1 AND status='completed' AND period_start<=$2 AND period_end>$2 LIMIT 1",[a.id,asOf])).rows.length>0
    const founder=!!(a.membership_payment_status==='paid'&&a.membership_verified_at&&a.membership_verified_by)
    const hold=!!m.billing_hold || balances.some(b=>b.recoveryMinor>0)
    const enforce=(m.cohort==='legacy'?cfg.settings.enforcement.existingArtists:cfg.settings.enforcement.newArtists) && cfg.settings.checkout.enabled
    const cashReady=cfg.settings.checkout.enabled&&cfg.settings.checkout.currency==='EUR'&&cfg.settings.checkout.links.some(l=>l.amountMinor===1000)
    return {
      artist:{id:a.id,name:a.artist_name,slug:a.slug,referralCode:a.referral_code,legacyFounder:a.founding_artist,founderVerified:founder,founderNumber:a.verified_founding_number},
      price:{amountMinor:1000,currency:'EUR'},
      membership:{cohort:m.cohort,status:founder?'founder_active':hold?'review_required':paid?'active':trialActive?'trial_active':m.trial_ends_at?'trial_expired':'preserved_access',
        trialStartedAt:m.trial_started_at,trialEndsAt:m.trial_ends_at,daysRemaining:trialActive?Math.ceil((new Date(m.trial_ends_at).getTime()-now)/86400000):0,
        periodStart:m.period_start,periodEnd:m.period_end,nextPaymentDate:founder?null:m.period_end,
        currentAccess:founder||!enforce||!!trialActive||(paid&&!hold),billingHold:hold,hasPaidPeriod:paid,terms:cfg.settings.terms,
        creditsEnabled:cfg.settings.creditsApproved,cashCheckoutReady:cashReady,
        blockedReason:cashReady?'Renewals are manual; no automatic debits.':'€10 EUR cash checkout is not connected. Tide UK is GBP-only. Existing access is preserved until approved billing and access terms are enabled.'},
      balances,invoices,rewards,ledger:entries,
      referrals:{totalArtists:history.length,pending:history.filter(r=>r.status!=='qualified_paid').length,qualified:history.filter(r=>r.status==='qualified_paid').length,history},
      legacy:{commissions:legacy},
      programme:{enabled:cfg.settings.referral.enabled,rules:cfg.settings.referral.rules,conversionEnabled:!!cfg.settings.conversion?.enabled,cashWithdrawals:false},
    }
  })
}
export async function featureAllowed(artistId:string,feature:string){
  const owner=(await pool.query('SELECT user_id FROM artists WHERE id=$1',[artistId])).rows[0]
  if(!owner) return false
  const snapshot=await membershipSnapshot(owner.user_id)
  if(snapshot.membership.currentAccess) return true
  const scoped=(await pool.query('SELECT config_scope FROM artist_memberships WHERE artist_id=$1',[artistId])).rows[0]
  const version=(await pool.query('SELECT settings FROM membership_config_versions WHERE scope=$1 ORDER BY id DESC LIMIT 1',[scoped.config_scope])).rows[0]
  return !version?.settings.enforcement.features.includes(feature)
}
export async function exportMembershipHistory(userId:string){
  return financial(async tx=>{
    const a=await artistFor(tx,userId)
    return {generatedAt:new Date().toISOString(),artistId:a.id,
      founderMembership:{amountMinor:2500,currency:'GBP',paymentType:'one_time',status:a.membership_payment_status,receiptReference:a.membership_receipt_reference,verifiedAt:a.membership_verified_at,verifiedNumber:a.verified_founding_number},
      invoices:(await tx.query('SELECT * FROM membership_invoices WHERE artist_id=$1 ORDER BY created_at',[a.id])).rows,
      rewards:(await tx.query('SELECT * FROM membership_rewards WHERE artist_id=$1 ORDER BY created_at',[a.id])).rows,
      ledger:(await tx.query('SELECT * FROM membership_credit_ledger WHERE artist_id=$1 ORDER BY created_at',[a.id])).rows,
      conversions:(await tx.query('SELECT * FROM membership_fx_quotes WHERE artist_id=$1 ORDER BY created_at',[a.id])).rows,
      legacyReviews:(await tx.query('SELECT r.* FROM membership_legacy_reviews r JOIN membership_rewards w ON w.id=r.reward_id WHERE w.artist_id=$1',[a.id])).rows,
      legacyCommissions:(await tx.query('SELECT id,level,amount_pence,currency,status,created_at,paid_at FROM referral_commissions WHERE recipient_artist_id=$1 ORDER BY created_at',[a.id])).rows}
  })
}
export async function saveConfig(actorId:string,settings:unknown,reason:unknown,approved:boolean,scope='live'){
  const clean=validateSettings(settings)
  if(!approved || typeof reason!=='string' || reason.trim().length<5 || reason.length>500) throw new PaymentError('Explicit approval and a recorded business reason are required.')
  return financial(async tx=>{
    await admin(tx,actorId)
    const version=(await tx.query('INSERT INTO membership_config_versions(scope,settings,approved_by,reason) VALUES($1,$2,$3,$4) RETURNING id',[scope,JSON.stringify(clean),actorId,reason.trim()])).rows[0]
    await event(tx,null,actorId,'configuration_approved',{versionId:version.id,scope,reason})
    return version
  })
}
export async function adminSnapshot(actorId:string){
  return financial(async tx=>{
    await admin(tx,actorId)
    return {config:await config(tx),
      versions:(await tx.query("SELECT id,reason,created_at,approved_by FROM membership_config_versions WHERE scope='live' ORDER BY id DESC LIMIT 30")).rows,
      invoices:(await tx.query('SELECT i.*,a.artist_name FROM membership_invoices i JOIN artists a ON a.id=i.artist_id ORDER BY i.created_at DESC LIMIT 200')).rows,
      rewards:(await tx.query('SELECT r.*,a.artist_name FROM membership_rewards r JOIN artists a ON a.id=r.artist_id ORDER BY r.created_at DESC LIMIT 200')).rows,
      conversions:(await tx.query("SELECT q.*,a.artist_name,CASE WHEN q.status='quoted' AND q.expires_at<=now() THEN 'expired' ELSE q.status END AS status FROM membership_fx_quotes q JOIN artists a ON a.id=q.artist_id ORDER BY q.created_at DESC LIMIT 100")).rows,
      legacyCommissions:(await tx.query(`SELECT c.id,c.level,c.amount_pence,c.currency,c.created_at,a.artist_name,s.id AS source_artist_id,s.artist_name AS source_artist_name,
        (s.membership_payment_status='paid' AND s.membership_verified_at IS NOT NULL AND s.membership_verified_by IS NOT NULL AND s.membership_receipt_reference IS NOT NULL
         AND NOT EXISTS(SELECT 1 FROM membership_referral_reversals v WHERE v.source_key='founder:'||s.id::text)) AS source_verified
        FROM referral_commissions c JOIN artists a ON a.id=c.recipient_artist_id LEFT JOIN artists s ON s.user_id=c.triggering_user_id
        WHERE c.status='pending' AND NOT EXISTS(SELECT 1 FROM membership_legacy_reviews r WHERE r.legacy_commission_id=c.id)
        ORDER BY c.created_at DESC LIMIT 100`)).rows,
      fundingReversals:(await tx.query('SELECT * FROM membership_referral_reversals ORDER BY created_at DESC LIMIT 100')).rows,
      recoveries:(await tx.query('SELECT d.*,a.artist_name FROM membership_credit_recovery d JOIN artists a ON a.id=d.artist_id WHERE d.outstanding_minor>0')).rows,
      delivery:(await tx.query('SELECT count(*) FILTER(WHERE email_sent_at IS NULL AND cancelled_at IS NULL)::integer AS pending,count(*) FILTER(WHERE email_sent_at IS NULL AND cancelled_at IS NULL AND attempts>0)::integer AS failed FROM membership_outbox')).rows[0],
      events:(await tx.query('SELECT * FROM membership_events ORDER BY created_at DESC LIMIT 100')).rows}
  })
}
