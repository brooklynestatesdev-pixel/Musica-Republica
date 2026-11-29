import { PaymentError } from '@/lib/payment-errors'
import { admin, available, config, ensureTx, event, financial, ledger, message, type Tx } from './store'
import type { Settings } from './domain'
import { unwindUnspentConversions } from './conversion'

export async function qualify(tx: Tx, sourceArtistId: string, sourceKey: string, kind: 'monthly'|'founder', currency: string, cash: number, version: {id:string|null;settings:Settings}) {
  if (cash <= 0) return // Internal credit spending is not new external revenue.
  if((await tx.query('SELECT 1 FROM membership_referral_reversals WHERE source_key=$1',[sourceKey])).rows.length) return
  const source = (await tx.query('SELECT * FROM artists WHERE id=$1',[sourceArtistId])).rows[0]
  if (!source?.referred_by || source.referred_by===sourceArtistId) return
  const ref = (await tx.query('SELECT * FROM referrals WHERE referred_user_id=$1 AND referrer_artist_id=$2 ORDER BY created_at LIMIT 1',[source.user_id,source.referred_by])).rows[0]
  if (!ref) return
  const s=version.settings
  const rule=s.referral.rules.find(r=>r.kind===kind && r.currency===currency && cash>=r.minimumCashMinor)
  const eligible=s.referral.enabled && s.referral.accountingApproved && !!rule
  await tx.query("UPDATE referrals SET status=CASE WHEN $1 THEN 'qualified_paid' WHEN status='qualified_paid' THEN status ELSE 'paid_awaiting_rules' END WHERE id=$2",[eligible,ref.id])
  if (!eligible || !rule) return
  const seen=new Set([sourceArtistId]); let parentId=source.referred_by
  for(let level=1;level<=rule.rates.length && parentId;level++){
    if(seen.has(parentId)) break
    seen.add(parentId)
    const parent=(await tx.query("SELECT a.* FROM artists a JOIN users u ON u.id=a.user_id WHERE a.id=$1 AND u.role='artist'",[parentId])).rows[0]
    if(!parent || parent.user_id===source.user_id) break
    const member=await ensureTx(tx,parent.id), sourceMember=await ensureTx(tx,sourceArtistId)
    if(member.config_scope!==sourceMember.config_scope) break
    const prior=!rule.recurring && (await tx.query('SELECT id FROM membership_rewards WHERE source_artist_id=$1 AND artist_id=$2 AND source_kind=$3 AND level=$4 LIMIT 1',[sourceArtistId,parent.id,kind,level])).rows.length
    const amount=rule.rates[level-1]
    if(amount && !prior){
      const row=(await tx.query(`INSERT INTO membership_rewards(source_key,source_kind,source_artist_id,artist_id,referral_id,config_version,level,currency,amount_minor,available_after)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,now()+($10*interval '1 day')) ON CONFLICT DO NOTHING RETURNING id`,
      [sourceKey,kind,sourceArtistId,parent.id,ref.id,version.id,level,currency,amount,rule.holdDays])).rows[0]
      if(row) await message(tx,parent.user_id,`qualified:${row.id}`,'A paid referral is awaiting commission approval',
        `A qualifying ${kind} payment was verified. Your ${currency} ${(amount/100).toFixed(2)} Level ${level} commission is pending its holding period and administrator approval. It is not yet available to spend or withdraw.`)
    }
    parentId=parent.referred_by
  }
}
export async function reconcileReferralStatus(tx:Tx,artistId:string){
  const a=(await tx.query('SELECT * FROM artists WHERE id=$1',[artistId])).rows[0]
  const paid=(await tx.query("SELECT settings,cash_minor FROM membership_invoices WHERE artist_id=$1 AND status='completed' AND cash_minor>0",[artistId])).rows
  const eligible=(s:Settings,kind:string,currency:string,cash:number)=>s.referral.enabled&&s.referral.accountingApproved&&s.referral.rules.some(r=>r.kind===kind&&r.currency===currency&&cash>=r.minimumCashMinor)
  let qualifies=paid.some(p=>eligible(p.settings,'monthly','EUR',p.cash_minor))
  if(a.membership_payment_status==='paid'&&a.membership_verified_at&&a.membership_verified_by&&!(await tx.query('SELECT 1 FROM membership_referral_reversals WHERE source_key=$1',[`founder:${artistId}`])).rows.length){
    const m=await ensureTx(tx,artistId)
    const version=(await tx.query('SELECT settings FROM membership_config_versions WHERE scope=$1 AND created_at<=$2 ORDER BY id DESC LIMIT 1',[m.config_scope,a.membership_verified_at])).rows[0]
    qualifies ||= !!version&&eligible(version.settings,'founder','GBP',2500)
  }
  await tx.query("UPDATE referrals SET status=$1 WHERE referred_user_id=$2",[qualifies?'qualified_paid':'payment_reversed',a.user_id])
}
export async function approveReward(actorId:string,rewardId:string){
  return financial(async tx=>{
    await admin(tx,actorId)
    const r=(await tx.query('SELECT r.*,a.user_id FROM membership_rewards r JOIN artists a ON a.id=r.artist_id WHERE r.id=$1',[rewardId])).rows[0]
    if(!r) throw new PaymentError('Commission not found.',404)
    if(r.status==='approved') return
    const m=await ensureTx(tx,r.artist_id), cfg=await config(tx,m.config_scope)
    if(r.status!=='pending' || new Date(r.available_after)>new Date()) throw new PaymentError('This commission is not ready for approval.',409)
    if(!cfg.settings.referral.enabled || !cfg.settings.referral.accountingApproved || !cfg.settings.creditsApproved) throw new PaymentError('Approve the programme and internal-credit accounting before releasing earnings.',409)
    // Repay recorded recovery first; only the remainder becomes spendable.
    let grant=r.amount_minor
    const debts=(await tx.query('SELECT * FROM membership_credit_recovery WHERE artist_id=$1 AND currency=$2 AND outstanding_minor>0 ORDER BY reward_id',[r.artist_id,r.currency])).rows
    for(const debt of debts){
      const recovered=Math.min(grant,debt.outstanding_minor); grant-=recovered
      await tx.query('UPDATE membership_credit_recovery SET outstanding_minor=outstanding_minor-$1 WHERE reward_id=$2',[recovered,debt.reward_id])
      await ledger(tx,r.artist_id,r.currency,0,'recovery_applied',`recovery:${r.id}:${debt.reward_id}`,null,r.id,{recoveredMinor:recovered,debtRewardId:debt.reward_id})
      if(!grant) break
    }
    await ledger(tx,r.artist_id,r.currency,grant,'commission_approved',`grant:${r.id}`,null,r.id,{grossMinor:r.amount_minor,recoveryMinor:r.amount_minor-grant})
    await tx.query("UPDATE membership_rewards SET status='approved',approved_by=$1,approved_at=now() WHERE id=$2",[actorId,r.id])
    await event(tx,r.artist_id,actorId,'commission_approved',{rewardId,amountMinor:r.amount_minor,currency:r.currency,recoveryMinor:r.amount_minor-grant})
    await message(tx,r.user_id,`approved:${r.id}`,'Referral commission approved',`${r.currency} ${(grant/100).toFixed(2)} is now available as internal subscription credit. ${( (r.amount_minor-grant)/100).toFixed(2)} was applied to recorded recoveries. Cash withdrawals are not enabled.`)
  })
}
export async function releaseInvoice(tx:Tx, invoice:any, status:string){
  if(invoice.credit_minor) await ledger(tx,invoice.artist_id,'EUR',invoice.credit_minor,'reservation_released',`release:${invoice.id}`,invoice.id)
  await tx.query('UPDATE membership_invoices SET status=$1 WHERE id=$2',[status,invoice.id])
}
export async function reverseRewards(tx:Tx,sourceKey:string,actorId:string){
  const rewards=(await tx.query("SELECT * FROM membership_rewards WHERE source_key=$1 AND status IN ('pending','approved')",[sourceKey])).rows
  for(const r of rewards){
    if(r.status==='approved'){
      const submitted=(await tx.query("SELECT id FROM membership_invoices WHERE artist_id=$1 AND credit_minor>0 AND status='submitted'",[r.artist_id])).rows
      if(submitted.length) throw new PaymentError('Review the referrer’s submitted split payment before recording this reversal; no changes were made.',409)
      const open=(await tx.query("SELECT * FROM membership_invoices WHERE artist_id=$1 AND status='pending' AND credit_minor>0",[r.artist_id])).rows
      for(const inv of open) await releaseInvoice(tx,inv,'cancelled')
      if(r.currency==='GBP') await unwindUnspentConversions(tx,r.artist_id,r.amount_minor,actorId)
      const unspent=Math.min(r.amount_minor,await available(tx,r.artist_id,r.currency))
      await ledger(tx,r.artist_id,r.currency,-unspent,'commission_reversed',`reverse:${r.id}`,null,r.id)
      await tx.query('INSERT INTO membership_credit_recovery(reward_id,artist_id,currency,outstanding_minor) VALUES($1,$2,$3,$4)',[r.id,r.artist_id,r.currency,r.amount_minor-unspent])
    }
    await tx.query("UPDATE membership_rewards SET status='reversed' WHERE id=$1",[r.id])
    await event(tx,r.artist_id,actorId,'commission_reversed',{rewardId:r.id,sourceKey})
    const owner=(await tx.query('SELECT user_id FROM artists WHERE id=$1',[r.artist_id])).rows[0]
    await message(tx,owner.user_id,`reversed:${r.id}`,'Referral payment reversed','The qualifying payment for a referral commission was reversed. Unspent credit was removed; any already-used or converted portion is recorded for recovery and further spending is held until resolved. Check your ledger. Your music has not been deleted.')
  }
}
