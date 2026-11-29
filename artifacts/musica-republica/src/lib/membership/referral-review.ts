import {PaymentError} from '@/lib/payment-errors'
import {isUuid} from '@/lib/payments'
import {admin,config,ensureTx,event,financial} from './store'
import {qualify,approveReward,reverseRewards} from './rewards'
function evidence(reason:unknown,verified:boolean){
  if(!verified||typeof reason!=='string'||reason.trim().length<10||reason.length>500) throw new PaymentError('Independently verify the payment evidence and record a reason (10–500 characters).')
  return reason.trim()
}
export async function reviewLegacyCommission(actorId:string,id:unknown,reason:unknown,verified:boolean){
  if(!isUuid(id)) throw new PaymentError('Invalid legacy commission.')
  const explanation=evidence(reason,verified)
  const rewardId=await financial(async tx=>{
    await admin(tx,actorId)
    const existing=(await tx.query('SELECT reward_id FROM membership_legacy_reviews WHERE legacy_commission_id=$1',[id])).rows[0]
    if(existing) return existing.reward_id
    const old=(await tx.query("SELECT * FROM referral_commissions WHERE id=$1 AND status='pending'",[id])).rows[0]
    if(!old||old.currency!=='GBP') throw new PaymentError('Only an individually verified pending GBP record can be reviewed.',409)
    const source=(await tx.query('SELECT * FROM artists WHERE user_id=$1',[old.triggering_user_id])).rows[0]
    if(!source||source.membership_payment_status!=='paid'||!source.membership_verified_by||!source.membership_verified_at||!source.membership_receipt_reference) throw new PaymentError('The original referred artist needs genuine verified founder-payment evidence first.',409)
    const m=await ensureTx(tx,source.id),cfg=await config(tx,m.config_scope)
    if(!cfg.settings.creditsApproved||!cfg.settings.referral.enabled) throw new PaymentError('Approved referral credits are disabled.',409)
    const key=`founder:${source.id}`
    if((await tx.query('SELECT 1 FROM membership_referral_reversals WHERE source_key=$1',[key])).rows.length) throw new PaymentError('This qualifying payment was reversed.',409)
    await qualify(tx,source.id,key,'founder','GBP',2500,cfg)
    const reward=(await tx.query('SELECT * FROM membership_rewards WHERE source_key=$1 AND artist_id=$2 AND level=$3',[key,old.recipient_artist_id,old.level])).rows[0]
    if(!reward||reward.currency!==old.currency||reward.amount_minor!==old.amount_pence) throw new PaymentError('Legacy amount or referral relationship does not match verified approved rules.',409)
    if((await tx.query('SELECT 1 FROM membership_legacy_reviews WHERE reward_id=$1',[reward.id])).rows.length) throw new PaymentError('This paid referral was already reconciled through another historical row.',409)
    await tx.query('INSERT INTO membership_legacy_reviews(legacy_commission_id,reward_id,actor_id,reason) VALUES($1,$2,$3,$4)',[id,reward.id,actorId,explanation])
    await event(tx,old.recipient_artist_id,actorId,'legacy_commission_reconciled',{legacyId:id,rewardId:reward.id,sourceKey:key,reason:explanation})
    return reward.id
  })
  // Approval remains idempotent and rechecks current authorisation/holds.
  await approveReward(actorId,rewardId)
  return {rewardId}
}
export async function reverseFounderReferralFunding(actorId:string,sourceArtistId:unknown,reason:unknown,verified:boolean){
  if(!isUuid(sourceArtistId)) throw new PaymentError('Invalid referred artist.')
  const explanation=evidence(reason,verified),key=`founder:${sourceArtistId}`
  return financial(async tx=>{
    await admin(tx,actorId)
    if((await tx.query('SELECT 1 FROM membership_referral_reversals WHERE source_key=$1',[key])).rows.length) return {alreadyRecorded:true}
    const source=(await tx.query('SELECT * FROM artists WHERE id=$1',[sourceArtistId])).rows[0]
    if(!source||source.membership_payment_status!=='paid'||!source.membership_verified_at||!source.membership_verified_by) throw new PaymentError('Verified founder-payment evidence is required.',409)
    await tx.query('INSERT INTO membership_referral_reversals(source_key,actor_id,reason) VALUES($1,$2,$3)',[key,actorId,explanation])
    await reverseRewards(tx,key,actorId)
    await tx.query("UPDATE referrals SET status='payment_reversed' WHERE referred_user_id=$1",[source.user_id])
    await event(tx,sourceArtistId,actorId,'founder_referral_funding_reversed',{sourceKey:key,reason:explanation,bankRefundExecuted:false,founderRecognitionPreserved:true})
    return {alreadyRecorded:false}
  })
}
