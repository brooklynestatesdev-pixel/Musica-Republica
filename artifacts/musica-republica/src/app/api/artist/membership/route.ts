import { NextRequest,NextResponse } from 'next/server'
import { getPaymentUser } from '@/lib/payment-user'
import { PaymentError } from '@/lib/payment-errors'
import { membershipSnapshot,exportMembershipHistory } from '@/lib/membership/read'
import { artistInvoiceAction,startInvoice } from '@/lib/membership/invoices'
export const dynamic='force-dynamic'
export async function GET(req:NextRequest){
  const u=await getPaymentUser()
  if(u?.role!=='artist') return NextResponse.json({error:'Artist sign-in required.'},{status:401})
  if(req.nextUrl.searchParams.get('download')==='history') return NextResponse.json(await exportMembershipHistory(u.id),{
    headers:{'Cache-Control':'private, no-store','Content-Disposition':'attachment; filename="musica-membership-history.json"'},
  })
  return NextResponse.json(await membershipSnapshot(u.id),{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(req:NextRequest){
  const u=await getPaymentUser()
  if(u?.role!=='artist') return NextResponse.json({error:'Artist sign-in required.'},{status:401})
  try{
    const b=await req.json()
    let result
    if(b.action==='start_order') result=await startInvoice(u.id,b.creditMinor,b.idempotencyKey,b.expectedPeriodEnd)
    else if(b.action==='submit_receipt') result=await artistInvoiceAction(u.id,b.invoiceId,'submit',b.reference)
    else if(b.action==='cancel_invoice') result=await artistInvoiceAction(u.id,b.invoiceId,'cancel')
    else throw new PaymentError('Unknown membership action.')
    return NextResponse.json({success:true,result})
  }catch(e){
    return NextResponse.json({error:e instanceof PaymentError?e.message:'Could not update membership.'},{status:e instanceof PaymentError?e.status:400})
  }
}
