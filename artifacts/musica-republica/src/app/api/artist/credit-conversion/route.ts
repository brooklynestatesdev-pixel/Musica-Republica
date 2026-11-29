import {NextRequest,NextResponse} from 'next/server'
import {getPaymentUser} from '@/lib/payment-user'
import {PaymentError} from '@/lib/payment-errors'
import {conversionSnapshot,quoteConversion,confirmConversion} from '@/lib/membership/conversion'
export const dynamic='force-dynamic'
export async function GET(){
  const u=await getPaymentUser()
  if(u?.role!=='artist') return NextResponse.json({error:'Artist sign-in required.'},{status:401})
  return NextResponse.json(await conversionSnapshot(u.id),{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(req:NextRequest){
  const u=await getPaymentUser()
  if(u?.role!=='artist') return NextResponse.json({error:'Artist sign-in required.'},{status:401})
  try{
    const b=await req.json()
    if(b.action==='quote') return NextResponse.json({success:true,quote:await quoteConversion(u.id,b.gbpMinor)})
    if(b.action==='confirm') return NextResponse.json({success:true,result:await confirmConversion(u.id,b.quoteId,b.confirmed===true)})
    throw new PaymentError('Unknown conversion action.')
  }catch(e){return NextResponse.json({error:e instanceof PaymentError?e.message:'Could not process credit conversion.'},{status:e instanceof PaymentError?e.status:400})}
}
