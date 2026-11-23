import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import bcrypt from 'bcryptjs'
import {pool} from '../src/lib/db'
import {ensureMembership,config,financial,ledger} from '../src/lib/membership/store'
import {activateOwnerApprovedFounderCredits} from '../src/lib/membership/activation'
import {REFERENCE_SOURCE,validateReference,euroMinor,quoteConversion,confirmConversion,conversionSnapshot} from '../src/lib/membership/conversion'
import {qualify,approveReward} from '../src/lib/membership/rewards'
import {reviewLegacyCommission,reverseFounderReferralFunding} from '../src/lib/membership/referral-review'
import {membershipSnapshot,exportMembershipHistory} from '../src/lib/membership/read'
import {startInvoice} from '../src/lib/membership/invoices'
const {runCreditConversionBrowser}=require('./lib/credit-conversion-browser.cjs')
async function main(){
  const run=randomUUID(),scope=`conversion-qa-${run}`,users=Array.from({length:8},()=>randomUUID()),artists=Array.from({length:7},()=>randomUUID()),password=randomUUID()
  const base=`https://${process.env.REPLIT_DEV_DOMAIN}`,email=(i:number)=>`conversion-${run}-${i}@example.invalid`
  const reference={rate:'1.1942',date:new Date().toISOString().slice(0,10),source:REFERENCE_SOURCE}
  let checks=0,browser=0
  const check=(v:unknown,m:string)=>{assert(v,m);checks++}
  async function denied(fn:()=>Promise<unknown>,m:string){let blocked=false;try{await fn()}catch{blocked=true}check(blocked,m)}
  const liveBefore=JSON.stringify(await financial(tx=>config(tx)))
  class Client{
    cookies=new Map<string,string>()
    capture(r:Response){for(const c of r.headers.getSetCookie()){const p=c.split(';')[0],i=p.indexOf('=');this.cookies.set(p.slice(0,i),p.slice(i+1))}}
    async api(path:string,body?:unknown){const r=await fetch(base+path,{method:body?'POST':'GET',redirect:'manual',signal:AbortSignal.timeout(90000),headers:{Cookie:[...this.cookies].map(([k,v])=>`${k}=${v}`).join('; '),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});this.capture(r);return{status:r.status,data:await r.json()}}
    async login(i:number){const csrf=await this.api('/api/auth/csrf'),r=await fetch(base+'/api/auth/callback/credentials',{method:'POST',redirect:'manual',headers:{Cookie:[...this.cookies].map(([k,v])=>`${k}=${v}`).join('; '),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({csrfToken:csrf.data.csrfToken,email:email(i),password,json:'true',callbackUrl:base})});this.capture(r);check((await this.api('/api/auth/session')).data.user?.email===email(i),'Fixture authentication')}
  }
  const parent=new Client(),admin=new Client(),outsider=new Client(),anon=new Client()
  async function fundedSource(n:number){
    await pool.query("UPDATE artists SET referred_by=$1,membership_payment_status='paid',membership_verified_at=now(),membership_verified_by=$2,membership_receipt_reference=$3 WHERE id=$4",[artists[1],users[0],`synthetic-${run}-${n}`,artists[n]])
    await pool.query("INSERT INTO referrals(referrer_artist_id,referred_user_id,referral_code,status) VALUES($1,$2,$3,'registered')",[artists[1],users[n+1],`conversion-${run}-1`])
    await financial(async tx=>qualify(tx,artists[n],`founder:${artists[n]}`,'founder','GBP',2500,await config(tx,scope)))
    const rewards=(await pool.query('SELECT * FROM membership_rewards WHERE source_artist_id=$1 ORDER BY level',[artists[n]])).rows
    check(rewards.map(r=>r.amount_minor).join(',')==='1500,500,200','Exact three-level paid-founder rewards')
    for(const reward of rewards)await approveReward(users[0],reward.id)
    return rewards
  }
  try{
    const hash=await bcrypt.hash(password,10)
    for(let i=0;i<users.length;i++)await pool.query("INSERT INTO users(id,email,password_hash,full_name,role) VALUES($1,$2,$3,'Conversion QA',$4)",[users[i],email(i),hash,i===0?'admin':'artist'])
    for(let i=0;i<artists.length;i++){await pool.query("INSERT INTO artists(id,user_id,artist_name,slug,referral_code,membership_cohort) VALUES($1,$2,'Conversion QA',$3,$3,'new')",[artists[i],users[i+1],`conversion-${run}-${i}`]);await ensureMembership(artists[i]);await pool.query('UPDATE artist_memberships SET config_scope=$1 WHERE artist_id=$2',[scope,artists[i]])}
    await pool.query('UPDATE artists SET referred_by=$1 WHERE id=$2',[artists[2],artists[1]])
    await pool.query('UPDATE artists SET referred_by=$1 WHERE id=$2',[artists[3],artists[2]])
    await denied(()=>quoteConversion(users[2],100,async()=>reference),'Disabled conversions cannot be quoted')
    await activateOwnerApprovedFounderCredits(scope)
    check((await activateOwnerApprovedFounderCredits(scope)).unchanged,'Owner activation is idempotent')
    const configured=await financial(tx=>config(tx,scope))
    check(!configured.settings.checkout.enabled&&!configured.settings.enforcement.newArtists&&!configured.settings.enforcement.existingArtists,'Activation leaves checkout and access enforcement off')
    check(configured.settings.referral.rules.length===1&&configured.settings.referral.rules[0].kind==='founder'&&!configured.settings.referral.rules[0].recurring,'No unsupported monthly commissions')
    check(euroMinor(1,'1.1942')===1&&euroMinor(1500,'1.1942')===1791,'Exact integer multiplication and downward cent rounding')
    await denied(async()=>validateReference({...reference,date:'2020-01-01'}),'Stale reference data fails closed')
    await denied(async()=>validateReference({...reference,date:'2099-01-01'}),'Future reference data fails closed')
    await denied(async()=>validateReference({...reference,rate:'NaN'}),'Malformed reference rate rejected')
    const first=await fundedSource(0)
    await financial(async tx=>qualify(tx,artists[0],`founder:${artists[0]}`,'founder','GBP',2500,await config(tx,scope)))
    check(Number((await pool.query('SELECT count(*) n FROM membership_rewards WHERE source_artist_id=$1',[artists[0]])).rows[0].n)===3,'Repeated verified-payment processing cannot duplicate commissions')
    check((await conversionSnapshot(users[2])).availableGbpMinor===1500,'Approved GBP becomes available, without currency relabelling')
    await denied(()=>approveReward(users[2],first[0].id),'Artist cannot release commissions')
    await denied(()=>quoteConversion(users[2],1501,async()=>reference),'Insufficient GBP rejected')
    await denied(()=>quoteConversion(users[2],1.1,async()=>reference),'Fractional pence rejected')
    await denied(()=>quoteConversion(users[2],100,async()=>{throw Error('rate outage')}),'Rate outage creates no debit')
    const q1=await quoteConversion(users[2],1000,async()=>reference),q2=await quoteConversion(users[2],1000,async()=>reference)
    check(q1.gbp_before_minor===1500&&q1.eur_before_minor===0&&q1.gbp_before_minor-q1.gbp_minor===500&&q1.eur_before_minor+q1.eur_minor===1194,'Quote records exact before and resulting balances')
    await financial(tx=>ledger(tx,artists[1],'EUR',1,'synthetic_balance_change',`qa-credit:${run}`))
    await denied(()=>confirmConversion(users[2],q1.id,true),'Changed balances require a fresh quote before confirmation')
    await financial(tx=>ledger(tx,artists[1],'EUR',-1,'synthetic_balance_change_reversed',`qa-credit-reset:${run}`))
    check((await conversionSnapshot(users[2])).availableGbpMinor===1500,'Unconfirmed quotes do not reserve or debit funds')
    await denied(()=>confirmConversion(users[5],q1.id,true),'Another artist cannot use a quote')
    await denied(()=>confirmConversion(users[2],q1.id,false),'Explicit confirmation is required')
    const expired=await quoteConversion(users[2],100,async()=>reference)
    await pool.query("UPDATE membership_fx_quotes SET expires_at=now()-interval '1 second' WHERE id=$1",[expired.id])
    await denied(()=>confirmConversion(users[2],expired.id,true),'Expired quote cannot move funds')
    const oldTerms=await quoteConversion(users[2],100,async()=>reference)
    await pool.query('INSERT INTO membership_config_versions(scope,settings,reason) VALUES($1,$2,$3)',[scope,JSON.stringify(configured.settings),'Synthetic new version to check stale-terms rejection'])
    await denied(()=>confirmConversion(users[2],oldTerms.id,true),'Quote cannot be used after its approved terms change')
    await parent.login(2);await admin.login(0);await outsider.login(5)
    check((await anon.api('/api/artist/credit-conversion')).status===401,'Conversion API requires sign-in')
    check((await parent.api('/api/admin/memberships',{action:'review_legacy_commission',legacyId:randomUUID(),reason:'not an admin',verified:true})).status===403,'Admin reconciliation endpoint rejects artists')
    check((await outsider.api('/api/artist/credit-conversion',{action:'confirm',quoteId:q1.id,confirmed:true})).status===404,'HTTP quote ownership enforced')
    browser=await runCreditConversionBrowser({base,cookies:[...parent.cookies],adminCookies:[...admin.cookies]});checks+=browser
    const converted=(await conversionSnapshot(users[2])).quotes.find((q:any)=>q.status==='consumed')
    check(converted&&converted.gbp_minor===1500,'Real browser conversion allocated exactly the confirmed GBP')
    await Promise.all([confirmConversion(users[2],converted.id,true),confirmConversion(users[2],converted.id,true)])
    check(Number((await pool.query("SELECT count(*) n FROM membership_credit_ledger WHERE event_key IN ($1,$2)",[`fx-gbp:${converted.id}`,`fx-eur:${converted.id}`])).rows[0].n)===2,'Concurrent replay makes exactly two currency entries')
    await denied(()=>confirmConversion(users[2],q1.id,true),'Older quote cannot overspend converted balance')
    await denied(()=>confirmConversion(users[2],q2.id,true),'Competing quote cannot overspend')
    await denied(()=>reverseFounderReferralFunding(users[2],artists[0],'Synthetic verified refund evidence',true),'Only administrator can record funding reversals')
    await denied(()=>reverseFounderReferralFunding(users[0],artists[0],'missing proof',false),'Refund evidence must be explicitly verified')
    await reverseFounderReferralFunding(users[0],artists[0],'Synthetic verified refund evidence, no real bank transfer',true)
    const unwound=await conversionSnapshot(users[2])
    check(unwound.availableGbpMinor===0&&unwound.availableEurMinor===0&&!unwound.billingHold,'Entirely unspent conversion unwinds before GBP reward reversal')
    check(unwound.quotes.find((q:any)=>q.id===converted.id).status==='reversed','Unwind is retained in quote history')
    check((await reverseFounderReferralFunding(users[0],artists[0],'Repeated verified synthetic refund',true)).alreadyRecorded,'Refund recording is idempotent')
    await denied(()=>confirmConversion(users[2],converted.id,true),'Unwound quote cannot be reconfirmed')
    await fundedSource(5)
    const racing=await Promise.all([quoteConversion(users[3],500,async()=>reference),quoteConversion(users[3],500,async()=>reference)])
    const race=await Promise.allSettled(racing.map(q=>confirmConversion(users[3],q.id,true)))
    check(race.filter(r=>r.status==='fulfilled').length===1,'Concurrent competing quotes cannot spend the same GBP')
    check((await conversionSnapshot(users[3])).availableGbpMinor===0,'Concurrent conversion never creates a negative GBP balance')
    const used=await quoteConversion(users[2],1500,async()=>reference)
    await confirmConversion(users[2],used.id,true)
    const trial=(await membershipSnapshot(users[2])).membership.trialEndsAt
    const invoice=await startInvoice(users[2],1000,randomUUID(),null)
    check(invoice.status==='completed'&&invoice.provider==='internal_credit'&&invoice.cash_minor===0&&!invoice.receipt_reference,'Converted credit funds EUR10 without a fabricated Tide receipt')
    check(new Date(invoice.period_start).getTime()===new Date(trial).getTime(),'Credit payment preserves all remaining trial time')
    await reverseFounderReferralFunding(users[0],artists[5],'Synthetic verified refund after credit-funded renewal',true)
    check((await conversionSnapshot(users[2])).billingHold,'Part-used converted funding creates a recovery hold')
    await denied(()=>quoteConversion(users[2],1,async()=>reference),'Recovery hold blocks further conversion')
    await denied(()=>startInvoice(users[2],0,randomUUID(),invoice.period_end),'Recovery hold blocks further spending')
    // Historical paid founder: explicit per-row review, never a signup sweep.
    await pool.query("UPDATE artists SET referred_by=$1,membership_payment_status='paid',membership_verified_at=now()-interval '1 day',membership_verified_by=$2,membership_receipt_reference=$3 WHERE id=$4",[artists[1],users[0],`old-synthetic-${run}`,artists[6]])
    await pool.query("INSERT INTO referrals(referrer_artist_id,referred_user_id,referral_code,status) VALUES($1,$2,$3,'registered')",[artists[1],users[7],`conversion-${run}-1`])
    const legacy=randomUUID(),ghost=randomUUID()
    await pool.query("INSERT INTO referral_commissions(id,recipient_artist_id,triggering_user_id,level,amount_pence,currency,status) VALUES($1,$2,$3,1,1500,'GBP','pending'),($4,$2,$5,1,1500,'GBP','pending')",[legacy,artists[1],users[7],ghost,users[5]])
    await denied(()=>reviewLegacyCommission(users[0],ghost,'Synthetic signup has no paid evidence',true),'Signup-only historical commission remains unspendable')
    await reviewLegacyCommission(users[0],legacy,'Individually checked synthetic paid-founder evidence',true)
    await reviewLegacyCommission(users[0],legacy,'Repeat review must not duplicate the grant',true)
    check(!(await conversionSnapshot(users[2])).billingHold,'New approved reward repays recorded recovery before releasing further credit')
    check((await pool.query('SELECT status FROM referral_commissions WHERE id=$1',[legacy])).rows[0].status==='pending','Original historical row is preserved, not overwritten')
    const exported=await exportMembershipHistory(users[2])
    check(exported.conversions.length>=6&&exported.legacyReviews.length===1&&exported.ledger.some((r:any)=>r.kind==='recovery_applied'),'Export includes full two-currency and recovery history')
    check(exported.conversions.every((q:any)=>q.artist_id===artists[1]),'Financial export remains owner-only')
    check(JSON.stringify(await financial(tx=>config(tx)))===liveBefore,'Synthetic tests do not change live configuration')
    console.log(`PASS ${checks} founder/GBP-EUR conversion checks, including ${browser} real Chromium UI checks. Synthetic fixtures only; no cash charge/refund, provider receipt or email delivery.`)
  }finally{
    await pool.query('DELETE FROM membership_legacy_reviews WHERE actor_id=ANY($1::uuid[])',[users])
    await pool.query('DELETE FROM membership_referral_reversals WHERE actor_id=ANY($1::uuid[])',[users])
    await pool.query('DELETE FROM membership_credit_ledger WHERE artist_id=ANY($1::uuid[])',[artists])
    await pool.query('DELETE FROM membership_credit_recovery WHERE artist_id=ANY($1::uuid[])',[artists])
    await pool.query('DELETE FROM membership_fx_quotes WHERE artist_id=ANY($1::uuid[])',[artists])
    await pool.query('DELETE FROM membership_rewards WHERE artist_id=ANY($1::uuid[]) OR source_artist_id=ANY($1::uuid[])',[artists])
    await pool.query('DELETE FROM membership_invoices WHERE artist_id=ANY($1::uuid[])',[artists])
    await pool.query('DELETE FROM membership_events WHERE artist_id=ANY($1::uuid[]) OR actor_id=ANY($2::uuid[]) OR detail->>\'scope\'=$3',[artists,users,scope])
    await pool.query('DELETE FROM membership_config_versions WHERE scope=$1',[scope])
    await pool.query('DELETE FROM referral_commissions WHERE recipient_artist_id=ANY($1::uuid[]) OR triggering_user_id=ANY($2::uuid[])',[artists,users])
    await pool.query('DELETE FROM referrals WHERE referrer_artist_id=ANY($1::uuid[]) OR referred_user_id=ANY($2::uuid[])',[artists,users])
    await pool.query('DELETE FROM notifications WHERE recipient_user_id=ANY($1::uuid[])',[users])
    await pool.query('DELETE FROM artists WHERE id=ANY($1::uuid[])',[artists])
    await pool.query('DELETE FROM users WHERE id=ANY($1::uuid[])',[users])
    await pool.end()
  }
}
main().catch(e=>{console.error('Credit conversion regression failed:',e.message);process.exitCode=1})
