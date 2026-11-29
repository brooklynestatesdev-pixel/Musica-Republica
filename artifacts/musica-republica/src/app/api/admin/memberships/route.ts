import { NextRequest,NextResponse } from 'next/server'
import { getPaymentUser } from '@/lib/payment-user'
import { PaymentError } from '@/lib/payment-errors'
import { adminSnapshot,saveConfig } from '@/lib/membership/read'
import { reviewInvoice,reverseInvoice } from '@/lib/membership/invoices'
import { approveReward } from '@/lib/membership/rewards'
import {reviewLegacyCommission,reverseFounderReferralFunding} from '@/lib/membership/referral-review'
import { queueMembershipReminders,dispatchMembershipOutbox } from '@/lib/membership/jobs'
export const dynamic='force-dynamic'
export async function GET(){
  const u=await getPaymentUser()
  if(u?.role!=='admin') return NextResponse.json({error:'Administrator access required.'},{status:403})
  return NextResponse.json(await adminSnapshot(u.id),{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(req:NextRequest){
  const u=await getPaymentUser()
  if(u?.role!=='admin') return NextResponse.json({error:'Administrator access required.'},{status:403})
  try{
    const b=await req.json();let result
    if(b.action==='save_config') result=await saveConfig(u.id,b.settings,b.reason,b.approved===true)
    else if(b.action==='approve_invoice'||b.action==='reject_invoice') result=await reviewInvoice(u.id,b.invoiceId,b.action==='approve_invoice',b.amountMinor,b.currency,b.verified===true)
    else if(b.action==='reverse_invoice') result=await reverseInvoice(u.id,b.invoiceId,b.reason,b.verified===true)
    else if(b.action==='approve_reward') result=await approveReward(u.id,b.rewardId)
    else if(b.action==='review_legacy_commission') result=await reviewLegacyCommission(u.id,b.legacyId,b.reason,b.verified===true)
    else if(b.action==='reverse_founder_referral_funding') result=await reverseFounderReferralFunding(u.id,b.sourceArtistId,b.reason,b.verified===true)
    else if(b.action==='run_reminders') result=await queueMembershipReminders()
    else if(b.action==='dispatch_outbox') result=await dispatchMembershipOutbox()
    else throw new PaymentError('Unknown administration action.')
    return NextResponse.json({success:true,result})
  }catch(e){
    return NextResponse.json({error:e instanceof PaymentError?e.message:'Could not update membership administration.'},{status:e instanceof PaymentError?e.status:400})
  }
}
