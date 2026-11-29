import { PaymentError } from '@/lib/payment-errors'
import { isUuid } from '@/lib/payments'
import { money, monthlyEnd } from './domain'
import { admin, artistFor, available, config, ensureTx, event, financial, ledger, message, type Tx } from './store'
import { qualify, releaseInvoice, reverseRewards, reconcileReferralStatus } from './rewards'

const founder=(a:any)=>a.membership_payment_status==='paid' && a.membership_verified_by && a.membership_verified_at
export async function startInvoice(userId:string,creditMinor:unknown,key:unknown,expectedPeriodEnd:unknown){
  money(creditMinor,1000)
  if(typeof key!=='string' || key.length<8 || key.length>120) throw new PaymentError('A valid idempotency key is required.')
  return financial(async tx=>{
    const a=await artistFor(tx,userId), m=await ensureTx(tx,a.id)
    if(founder(a)) throw new PaymentError('Your Founding Artist membership is one-time. No monthly founder fee is due.',409)
    const existing=(await tx.query('SELECT * FROM membership_invoices WHERE artist_id=$1 AND idempotency_key=$2',[a.id,key])).rows[0]
    if(existing) return existing
    if(expectedPeriodEnd!==(m.period_end ? new Date(m.period_end).toISOString():null)) throw new PaymentError('Membership dates changed. Refresh before confirming a renewal.',409)
    const cfg=await config(tx,m.config_scope), s=cfg.settings
    if(m.billing_hold || (await tx.query('SELECT 1 FROM membership_credit_recovery WHERE artist_id=$1 AND outstanding_minor>0',[a.id])).rows.length) throw new PaymentError('Billing requires recovery review before another payment or credit allocation.',409)
    if((await tx.query("SELECT 1 FROM membership_invoices WHERE artist_id=$1 AND status IN ('pending','submitted')",[a.id])).rows.length) throw new PaymentError('You already have an open invoice. Review or cancel it first.',409)
    if(creditMinor && (!s.creditsApproved || (creditMinor as number)>await available(tx,a.id,'EUR'))) throw new PaymentError('Only available, approved EUR credits can fund this subscription.',409)
    const cash=1000-(creditMinor as number)
    const link=s.checkout.links.find(l=>l.amountMinor===cash)
    if(cash && (!s.checkout.enabled || s.checkout.currency!=='EUR' || s.checkout.provider!=='manual_external' || cash<s.checkout.minimumMinor || !link)) throw new PaymentError('An approved, exact-amount EUR checkout is not ready for this cash remainder. Tide is GBP-only. Your credits were not spent.',409)
    const inv=(await tx.query(`INSERT INTO membership_invoices(artist_id,idempotency_key,config_version,settings,currency,amount_minor,credit_minor,cash_minor,provider,checkout_url)
      VALUES($1,$2,$3,$4,'EUR',1000,$5,$6,$7,$8) RETURNING *`,[a.id,key,cfg.id,JSON.stringify(s),creditMinor,cash,cash?'manual_external':'internal_credit',cash?link!.url:''])).rows[0]
    if(creditMinor) {
      await ledger(tx,a.id,'EUR',-(creditMinor as number),'credit_reserved',`reserve:${inv.id}`,inv.id)
      await message(tx,a.user_id,`reserved:${inv.id}`,'Subscription credits reserved',`EUR ${((creditMinor as number)/100).toFixed(2)} was reserved for invoice ${inv.id}. ${cash ? `The remaining EUR ${(cash/100).toFixed(2)} must be verified before activation.`:'This renewal is entirely credit-funded; no Tide payment is created.'}`)
    }
    await event(tx,a.id,userId,'invoice_created',{invoiceId:inv.id,creditMinor,cashMinor:cash,currency:'EUR'})
    if(!cash) await complete(tx,inv,null)
    return (await tx.query('SELECT * FROM membership_invoices WHERE id=$1',[inv.id])).rows[0]
  })
}
async function complete(tx:Tx,inv:any,reviewer:string|null){
  const m=await ensureTx(tx,inv.artist_id), now=new Date()
  const previous=m.period_end?new Date(m.period_end):null
  const trial=m.trial_ends_at?new Date(m.trial_ends_at):null
  const start=new Date(Math.max(now.getTime(),previous?.getTime()||0,trial?.getTime()||0))
  const anchor=previous?.getTime()===start.getTime()?m.anchor_day:start.getUTCDate()
  const end=monthlyEnd(start,anchor)
  await tx.query("UPDATE membership_invoices SET status='completed',reviewed_by=$1,reviewed_at=now(),period_start=$2,period_end=$3 WHERE id=$4",[reviewer,start,end,inv.id])
  await tx.query('UPDATE artist_memberships SET period_start=$1,period_end=$2,anchor_day=$3 WHERE artist_id=$4',[start,end,anchor,inv.artist_id])
  if(inv.credit_minor) await ledger(tx,inv.artist_id,'EUR',0,'credit_spent',`spent:${inv.id}`,inv.id)
  const a=(await tx.query('SELECT user_id FROM artists WHERE id=$1',[inv.artist_id])).rows[0]
  await tx.query("UPDATE membership_outbox SET cancelled_at=now() WHERE user_id=$1 AND email_sent_at IS NULL AND event_key LIKE 'trial:%'",[a.user_id])
  await message(tx,a.user_id,`active:${inv.id}`,'Monthly membership activated',`Your €10 EUR monthly membership payment is recorded. Covered period: ${start.toISOString()} to ${end.toISOString()}. Credits: EUR ${(inv.credit_minor/100).toFixed(2)}; externally verified cash: EUR ${(inv.cash_minor/100).toFixed(2)}. This is a manual renewal, not an automatic debit or a provider receipt.`)
  await event(tx,inv.artist_id,reviewer,'membership_activated',{invoiceId:inv.id,start,end})
  await qualify(tx,inv.artist_id,inv.id,'monthly','EUR',inv.cash_minor,{id:inv.config_version,settings:inv.settings})
}
export async function artistInvoiceAction(userId:string,id:string,action:'submit'|'cancel',reference?:unknown){
  if(!isUuid(id)) throw new PaymentError('Invalid invoice.')
  return financial(async tx=>{
    const a=await artistFor(tx,userId)
    const inv=(await tx.query('SELECT * FROM membership_invoices WHERE id=$1 AND artist_id=$2',[id,a.id])).rows[0]
    if(!inv) throw new PaymentError('Invoice not found.',404)
    if(action==='cancel'){
      if(inv.status!=='pending') throw new PaymentError('Submitted payments require administrator review before cancellation.',409)
      await releaseInvoice(tx,inv,'cancelled')
      await message(tx,a.user_id,`cancelled:${id}`,'Subscription invoice cancelled','Reserved credits were released. Do not send payment for this cancelled invoice. Contact support if you already paid.')
    }else{
      const owner=(await tx.query('SELECT * FROM artists WHERE id=$1',[inv.artist_id])).rows[0]
      if(founder(owner)) throw new PaymentError('This artist now has one-time Founding Artist membership. Reconcile any duplicate monthly payment before proceeding.',409)
      if(!['pending','submitted'].includes(inv.status) || !inv.cash_minor) throw new PaymentError('This invoice cannot accept a cash receipt.',409)
      if(typeof reference!=='string' || reference.trim().length<3 || reference.trim().length>120) throw new PaymentError('Enter the payment reference (3–120 characters).')
      const normalized=reference.trim().toLowerCase()
      await tx.query('SELECT pg_advisory_xact_lock(hashtext($1))',[normalized])
      const used=(await tx.query(`SELECT id FROM membership_invoices WHERE lower(receipt_reference)=$1 AND id<>$2
       UNION ALL SELECT id FROM artists WHERE lower(membership_receipt_reference)=$1
       UNION ALL SELECT id FROM purchases WHERE lower(receipt_reference)=$1`,[normalized,id])).rows
      if(used.length) throw new PaymentError('This payment reference is already assigned to another payment.',409)
      await tx.query("UPDATE membership_invoices SET receipt_reference=$1,status='submitted' WHERE id=$2",[reference.trim(),id])
    }
    await event(tx,a.id,userId,`invoice_${action}`,{invoiceId:id})
  })
}
export async function reviewInvoice(actorId:string,id:string,approve:boolean,amount?:unknown,currency?:unknown,verified=false){
  if(!isUuid(id)) throw new PaymentError('Invalid invoice.')
  return financial(async tx=>{
    await admin(tx,actorId)
    const inv=(await tx.query('SELECT * FROM membership_invoices WHERE id=$1',[id])).rows[0]
    if(!inv) throw new PaymentError('Invoice not found.',404)
    if(inv.status==='completed' && approve) return
    if(!['pending','submitted'].includes(inv.status)) throw new PaymentError('This invoice is already closed.',409)
    if(!approve){
      await releaseInvoice(tx,inv,'rejected')
      const a=(await tx.query('SELECT user_id FROM artists WHERE id=$1',[inv.artist_id])).rows[0]
      await message(tx,a.user_id,`failed:${id}`,'Subscription payment not verified','This invoice was rejected; reserved credits were released. No refund was automatically issued. Contact support with your receipt if you sent money. Your account and uploaded music remain preserved.')
    }else{
      const owner=(await tx.query('SELECT * FROM artists WHERE id=$1',[inv.artist_id])).rows[0]
      if(founder(owner)) throw new PaymentError('This artist now has one-time founder membership. Reconcile any duplicate monthly payment before approval.',409)
      if(!verified || inv.status!=='submitted' || !inv.receipt_reference || amount!==inv.cash_minor || currency!=='EUR' || inv.provider!=='manual_external' || !inv.settings.checkout.enabled || inv.settings.checkout.currency!=='EUR') throw new PaymentError('Verify the successful external EUR receipt, payer and exact cash remainder before approval.')
      await complete(tx,inv,actorId)
    }
    await event(tx,inv.artist_id,actorId,approve?'payment_verified':'payment_rejected',{invoiceId:id,amountMinor:inv.cash_minor,currency:'EUR'})
  })
}
export async function reverseInvoice(actorId:string,id:string,reason:unknown,verified:boolean){
  if(!isUuid(id) || typeof reason!=='string' || reason.trim().length<5 || reason.length>500 || !verified) throw new PaymentError('Confirm a verified refund/reversal and explain the evidence; this action does not issue money.')
  return financial(async tx=>{
    await admin(tx,actorId)
    const inv=(await tx.query('SELECT * FROM membership_invoices WHERE id=$1',[id])).rows[0]
    if(!inv) throw new PaymentError('Invoice not found.',404)
    if(inv.status==='reversed') return
    if(inv.status!=='completed') throw new PaymentError('Only completed invoices can be reversed.',409)
    await reverseRewards(tx,id,actorId)
    if(inv.credit_minor) await ledger(tx,inv.artist_id,'EUR',inv.credit_minor,'subscription_credit_refund',`refund:${id}`,id)
    await tx.query("UPDATE membership_invoices SET status='reversed',reversal_reason=$1 WHERE id=$2",[reason.trim(),id])
    await reconcileReferralStatus(tx,inv.artist_id)
    const last=(await tx.query("SELECT period_start,period_end FROM membership_invoices WHERE artist_id=$1 AND status='completed' ORDER BY period_end DESC LIMIT 1",[inv.artist_id])).rows[0]
    await tx.query('UPDATE artist_memberships SET period_start=$1,period_end=$2 WHERE artist_id=$3',[last?.period_start||null,last?.period_end||null,inv.artist_id])
    await event(tx,inv.artist_id,actorId,'payment_reversal_recorded',{invoiceId:id,reason})
    const a=(await tx.query('SELECT user_id FROM artists WHERE id=$1',[inv.artist_id])).rows[0]
    await message(tx,a.user_id,`refund:${id}`,'Subscription reversal recorded','A verified reversal was recorded and related referral rewards were reconciled. Check billing history and credit recovery. This message is not proof that the platform sent a bank refund; keep the provider receipt.')
  })
}
