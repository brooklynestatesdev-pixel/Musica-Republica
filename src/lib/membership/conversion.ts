import { PaymentError } from '@/lib/payment-errors'
import { isUuid } from '@/lib/payments'
import { money } from './domain'
import { artistFor,available,config,ensureTx,event,financial,ledger,message,type Tx } from './store'

export const REFERENCE_SOURCE='Frankfurter / ECB daily reference; internal credit valuation only'
const RATE_URL='https://api.frankfurter.dev/v1/latest?base=GBP&symbols=EUR'
export type ReferenceRate={rate:string;date:string;source:string}
export function validateReference(r:ReferenceRate,now=new Date()){
  if(!r || !/^\d{1,2}(?:\.\d{1,8})?$/.test(r.rate) || Number(r.rate)<0.1 || Number(r.rate)>10 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || r.source!==REFERENCE_SOURCE) throw new PaymentError('A valid supported reference rate is unavailable.',503)
  const day=new Date(`${r.date}T00:00:00.000Z`).getTime(),today=new Date(now.toISOString().slice(0,10)).getTime()
  if(!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==r.date||day>today||today-day>7*86400000) throw new PaymentError('The reference rate is stale or invalid. No credits were changed.',503)
  return r
}
export function euroMinor(gbpMinor:number,rate:string){
  money(gbpMinor)
  const [whole,fraction='']=rate.split('.')
  const result=BigInt(gbpMinor)*BigInt(whole+fraction)/(BigInt(10)**BigInt(fraction.length))
  if(result<=BigInt(0)||result>BigInt(10000000)) throw new PaymentError('This amount cannot produce a valid EUR credit.')
  return Number(result)
}
export async function fetchReference():Promise<ReferenceRate>{
  try{
    const response=await fetch(RATE_URL,{cache:'no-store',signal:AbortSignal.timeout(8000),redirect:'error'})
    if(!response.ok) throw Error('rate unavailable')
    const body=await response.json()
    if(body.base!=='GBP'||body.amount!==1||typeof body.rates?.EUR!=='number') throw Error('invalid rate')
    return validateReference({rate:String(body.rates.EUR),date:body.date,source:REFERENCE_SOURCE})
  }catch{throw new PaymentError('The reference-rate service is unavailable or stale. No credits were changed.',503)}
}
async function checked(tx:Tx,userId:string,gbpMinor?:number){
  const a=await artistFor(tx,userId),m=await ensureTx(tx,a.id),cfg=await config(tx,m.config_scope)
  if(!cfg.settings.creditsApproved||!cfg.settings.conversion?.enabled||!cfg.id) throw new PaymentError('GBP-to-EUR credit conversion is not enabled.',409)
  if(m.billing_hold||(await tx.query('SELECT 1 FROM membership_credit_recovery WHERE artist_id=$1 AND outstanding_minor>0',[a.id])).rows.length) throw new PaymentError('Credit recovery requires review before conversion.',409)
  if(gbpMinor!==undefined&&gbpMinor>await available(tx,a.id,'GBP')) throw new PaymentError('Only available, approved GBP credit can be converted.',409)
  return {a,cfg}
}
export async function conversionSnapshot(userId:string){
  return financial(async tx=>{
    const a=await artistFor(tx,userId),m=await ensureTx(tx,a.id),cfg=await config(tx,m.config_scope)
    return {enabled:!!cfg.settings.conversion?.enabled&&cfg.settings.creditsApproved,
      billingHold:m.billing_hold||(await tx.query('SELECT 1 FROM membership_credit_recovery WHERE artist_id=$1 AND outstanding_minor>0',[a.id])).rows.length>0,
      availableGbpMinor:await available(tx,a.id,'GBP'),availableEurMinor:await available(tx,a.id,'EUR'),
      quotes:(await tx.query("SELECT *,CASE WHEN status='quoted' AND expires_at<=now() THEN 'expired' ELSE status END AS status FROM membership_fx_quotes WHERE artist_id=$1 ORDER BY created_at DESC LIMIT 100",[a.id])).rows}
  })
}
export async function quoteConversion(userId:string,amount:unknown,provider:()=>Promise<ReferenceRate>=fetchReference){
  const gbpMinor=money(amount)
  if(!gbpMinor) throw new PaymentError('Enter a positive GBP credit amount.')
  const preflight=async(tx:Tx)=>{
    const state=await checked(tx,userId,gbpMinor)
    if(Number((await tx.query("SELECT count(*) AS n FROM membership_fx_quotes WHERE artist_id=$1 AND created_at>now()-interval '1 minute'",[state.a.id])).rows[0].n)>=10) throw new PaymentError('Too many quotes. Wait a minute before trying again.',429)
    return state
  }
  await financial(preflight)
  // The slow public data request must not hold the financial transaction lock.
  const reference=validateReference(await provider()),eurMinor=euroMinor(gbpMinor,reference.rate)
  return financial(async tx=>{
    const {a,cfg}=await preflight(tx)
    const gbpBefore=await available(tx,a.id,'GBP'),eurBefore=await available(tx,a.id,'EUR')
    if(eurBefore+eurMinor>2147483647) throw new PaymentError('This conversion exceeds the supported EUR balance.',409)
    return (await tx.query(`INSERT INTO membership_fx_quotes(artist_id,config_version,gbp_minor,eur_minor,rate,rate_date,source,expires_at,gbp_before_minor,eur_before_minor)
      VALUES($1,$2,$3,$4,$5,$6,$7,now()+interval '10 minutes',$8,$9) RETURNING *`,[a.id,cfg.id,gbpMinor,eurMinor,reference.rate,reference.date,reference.source,gbpBefore,eurBefore])).rows[0]
  })
}
export async function confirmConversion(userId:string,id:unknown,confirmed:boolean){
  if(!isUuid(id)||!confirmed) throw new PaymentError('Explicitly confirm your quoted conversion.')
  return financial(async tx=>{
    const a=await artistFor(tx,userId)
    const q=(await tx.query('SELECT * FROM membership_fx_quotes WHERE id=$1 AND artist_id=$2',[id,a.id])).rows[0]
    if(!q) throw new PaymentError('Conversion quote not found.',404)
    if(q.status==='consumed') return q // Retry returns the original allocation, never another debit.
    if(q.status!=='quoted'||new Date(q.expires_at)<=new Date()) throw new PaymentError('This quote has expired or was reversed. Request a new quote.',409)
    const {cfg}=await checked(tx,userId,q.gbp_minor)
    if(String(cfg.id)!==String(q.config_version)) throw new PaymentError('Approved terms changed. Request a new quote.',409)
    if(!Number.isSafeInteger(q.gbp_before_minor)||!Number.isSafeInteger(q.eur_before_minor)||
      q.gbp_before_minor!==await available(tx,a.id,'GBP')||q.eur_before_minor!==await available(tx,a.id,'EUR')){
      throw new PaymentError('Your balances changed or this quote needs refreshing. Request a new quote to review the resulting balances.',409)
    }
    validateReference({rate:q.rate,date:q.rate_date,source:q.source})
    const detail={quoteId:q.id,gbpMinor:q.gbp_minor,eurMinor:q.eur_minor,rate:q.rate,date:q.rate_date,source:q.source,rounding:'EUR cents rounded down',feeMinor:0,
      before:{GBP:q.gbp_before_minor,EUR:q.eur_before_minor},after:{GBP:q.gbp_before_minor-q.gbp_minor,EUR:q.eur_before_minor+q.eur_minor}}
    await ledger(tx,a.id,'GBP',-q.gbp_minor,'fx_gbp_debit',`fx-gbp:${q.id}`,null,null,detail)
    await ledger(tx,a.id,'EUR',q.eur_minor,'fx_eur_credit',`fx-eur:${q.id}`,null,null,detail)
    const result=(await tx.query("UPDATE membership_fx_quotes SET status='consumed',consumed_at=now() WHERE id=$1 RETURNING *",[id])).rows[0]
    await event(tx,a.id,userId,'credit_conversion_confirmed',detail)
    await message(tx,userId,`fx:${q.id}`,'Referral credits converted',`GBP ${(q.gbp_minor/100).toFixed(2)} internal credit was converted to EUR ${(q.eur_minor/100).toFixed(2)} at ${q.rate} EUR per GBP, reference date ${q.rate_date}. Zero added fee; EUR cents rounded down. Quote ${q.id}. This is internal credit, not a bank transfer or Tide payment.`)
    return result
  })
}
// Undo complete, still-unspent conversions before removing a refunded GBP reward.
// Part-used conversions instead create the original-currency recovery hold below.
export async function unwindUnspentConversions(tx:Tx,artistId:string,neededGbp:number,actorId:string){
  const quotes=(await tx.query("SELECT * FROM membership_fx_quotes WHERE artist_id=$1 AND status='consumed' ORDER BY consumed_at DESC",[artistId])).rows
  for(const q of quotes){
    if(await available(tx,artistId,'GBP')>=neededGbp) break
    if(await available(tx,artistId,'EUR')<q.eur_minor) continue
    const detail={quoteId:q.id,reason:'Qualifying referral funding reversed',gbpMinor:q.gbp_minor,eurMinor:q.eur_minor,originalRate:q.rate}
    await ledger(tx,artistId,'EUR',-q.eur_minor,'fx_reversed_eur',`fx-unwind-eur:${q.id}`,null,null,detail)
    await ledger(tx,artistId,'GBP',q.gbp_minor,'fx_reversed_gbp',`fx-unwind-gbp:${q.id}`,null,null,detail)
    await tx.query("UPDATE membership_fx_quotes SET status='reversed',reversed_at=now() WHERE id=$1",[q.id])
    await event(tx,artistId,actorId,'credit_conversion_unwound',detail)
  }
}
