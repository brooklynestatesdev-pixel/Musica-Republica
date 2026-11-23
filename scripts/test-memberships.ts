import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import bcrypt from 'bcryptjs'
import {pool} from '../src/lib/db'
import {defaultSettings,monthlyEnd,validateSettings} from '../src/lib/membership/domain'
import {ensureMembership} from '../src/lib/membership/store'
import {membershipSnapshot,saveConfig,featureAllowed,exportMembershipHistory} from '../src/lib/membership/read'
import {startInvoice,artistInvoiceAction,reviewInvoice,reverseInvoice} from '../src/lib/membership/invoices'
import {approveReward} from '../src/lib/membership/rewards'
import {queueMembershipReminders,dispatchMembershipOutbox} from '../src/lib/membership/jobs'
import {submitArtistMembershipReceipt,reviewArtistMembership} from '../src/lib/artist-membership'
const {runMembershipBrowser}=require('./lib/membership-browser.cjs')

async function main(){
  const run=randomUUID(),scope=`qa-${run}`,base=`https://${process.env.REPLIT_DEV_DOMAIN}`,password=randomUUID()
  const ids=Array.from({length:7},()=>randomUUID()),as=Array.from({length:6},()=>randomUUID())
  const email=(n:number)=>`membership-${run}-${n}@example.invalid`
  let checks=0,browserChecks=0
  const check=(v:unknown,m:string)=>{assert(v,m);checks++}
  async function denied(fn:()=>Promise<unknown>,m:string){let blocked=false;try{await fn()}catch{blocked=true}check(blocked,m)}
  class Client{
    cookies=new Map<string,string>()
    capture(r:Response){for(const c of r.headers.getSetCookie()){const first=c.split(';')[0],i=first.indexOf('=');this.cookies.set(first.slice(0,i),first.slice(i+1))}}
    async api(path:string,method='GET',body?:unknown){
      const r=await fetch(base+path,{method,redirect:'manual',signal:AbortSignal.timeout(90000),headers:{Cookie:[...this.cookies].map(([k,v])=>`${k}=${v}`).join('; '),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})
      this.capture(r);return{status:r.status,data:await r.json()}
    }
    async login(n:number){
      const csrf=await this.api('/api/auth/csrf')
      const r=await fetch(`${base}/api/auth/callback/credentials`,{method:'POST',redirect:'manual',headers:{Cookie:[...this.cookies].map(([k,v])=>`${k}=${v}`).join('; '),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({csrfToken:csrf.data.csrfToken,email:email(n),password,json:'true',callbackUrl:base})})
      this.capture(r);check((await this.api('/api/auth/session')).data.user?.email===email(n),'Legitimate fixture login.')
    }
  }
  const anon=new Client(),admin=new Client(),parent=new Client(),child=new Client(),legacy=new Client()
  const before=(await pool.query('SELECT count(*)::integer AS n FROM tracks')).rows[0].n
  try{
    const hash=await bcrypt.hash(password,10)
    for(let i=0;i<ids.length;i++)await pool.query("INSERT INTO users(id,email,password_hash,full_name,role) VALUES($1,$2,$3,'Membership QA',$4)",[ids[i],email(i),hash,i===0?'admin':'artist'])
    for(let i=0;i<as.length;i++)await pool.query("INSERT INTO artists(id,user_id,artist_name,slug,referral_code,membership_cohort) VALUES($1,$2,$3,$4,$4,$5)",[as[i],ids[i+1],`Membership QA ${i}`,`member-${run}-${i}`,i===2?'legacy':'new'])
    for(const id of as){await ensureMembership(id);await pool.query('UPDATE artist_memberships SET config_scope=$1 WHERE artist_id=$2',[scope,id])}
    await pool.query('UPDATE artists SET referred_by=$1 WHERE id=$2',[as[0],as[1]])
    await pool.query('UPDATE artists SET referred_by=$1 WHERE id=$2',[as[0],as[3]])
    await pool.query("INSERT INTO referrals(referrer_artist_id,referred_user_id,referral_code,status) VALUES($1,$2,$3,'registered'),($1,$4,$3,'registered')",[as[0],ids[2],`member-${run}-0`,ids[4]])
    await pool.query("INSERT INTO referral_commissions(recipient_artist_id,triggering_user_id,level,amount_pence,currency,status) VALUES($1,$2,1,1500,'GBP','pending')",[as[0],ids[2]])
    check(monthlyEnd(new Date('2027-01-31T12:34:00Z'),31).toISOString()==='2027-02-28T12:34:00.000Z','Short month clamps the billing anchor.')
    check(monthlyEnd(new Date('2028-01-31T12:34:00Z'),31).toISOString()==='2028-02-29T12:34:00.000Z','Leap years are supported.')
    check(monthlyEnd(new Date('2027-02-28T12:34:00Z'),31).toISOString()==='2027-03-31T12:34:00.000Z','Original day returns after February.')
    const initial=await membershipSnapshot(ids[1])
    check(initial.price.currency==='EUR'&&initial.price.amountMinor===1000,'Actual monthly price is EUR10, not GBP10.')
    check(initial.membership.daysRemaining===7&&initial.membership.status==='trial_active','New artist gets a real seven-day trial.')
    await ensureMembership(as[0])
    check(new Date((await membershipSnapshot(ids[1])).membership.trialEndsAt).getTime()===new Date(initial.membership.trialEndsAt).getTime(),'Repeated access cannot restart the trial.')
    check(!(await membershipSnapshot(ids[3])).membership.trialStartedAt,'Existing artist has no manufactured trial.')
    check(initial.membership.currentAccess&&!initial.membership.cashCheckoutReady,'Access is retained while billing is unready.')
    check(initial.balances.every(b=>b.availableMinor===0)&&initial.legacy.commissions.length===1,'Historical pending GBP proposal is preserved but not spendable.')
    await denied(()=>startInvoice(ids[1],0,randomUUID(),null),'No EUR checkout is fabricated from the founder Tide link.')
    const invalid=structuredClone(defaultSettings);invalid.checkout.enabled=true;invalid.checkout.currency='EUR'
    await denied(async()=>validateSettings(invalid),'Tide cannot be configured as a EUR provider.')
    const cfg=structuredClone(defaultSettings)
    cfg.terms='Synthetic owner-approved test terms; no live activation'
    cfg.creditsApproved=true
    cfg.checkout={enabled:true,provider:'manual_external',currency:'EUR',minimumMinor:100,approval:'Synthetic merchant/currency/amount verification only',links:[{amountMinor:1000,url:'https://example.com/qa-eur-1000'},{amountMinor:500,url:'https://example.com/qa-eur-500'}]}
    cfg.referral={enabled:true,accountingApproved:true,rules:[{kind:'monthly',currency:'EUR',rates:[500],holdDays:0,minimumCashMinor:1000,recurring:true},{kind:'founder',currency:'GBP',rates:[1500,500,200],holdDays:0,minimumCashMinor:2500,recurring:false}]}
    await denied(()=>saveConfig(ids[1],cfg,'not an administrator',true,scope),'Artists cannot approve rules.')
    await saveConfig(ids[0],cfg,'Isolated synthetic configuration, not live',true,scope)
    for(const [client,n]of [[admin,0],[parent,1],[child,2],[legacy,3]] as const)await client.login(n)
    check((await anon.api('/api/artist/membership')).status===401,'Anonymous membership API is denied.')
    check((await parent.api('/api/admin/memberships')).status===403,'Artist cannot access administration.')
    check((await parent.api('/api/admin/memberships','POST',{action:'save_config',settings:cfg,reason:'forged approval',approved:true})).status===403,'Client approval flags do not confer admin rights.')
    async function pay(userId:string,credit=0){
      const snap=await membershipSnapshot(userId),invoice=await startInvoice(userId,credit,randomUUID(),snap.membership.periodEnd?new Date(snap.membership.periodEnd).toISOString():null)
      if(invoice.cash_minor){await artistInvoiceAction(userId,invoice.id,'submit',`qa-${randomUUID()}`);await reviewInvoice(ids[0],invoice.id,true,invoice.cash_minor,'EUR',true)}
      return invoice
    }
    const first=await pay(ids[2])
    async function trialPreserved(userId:string,invoiceId:string,kind:string){
      const state=await membershipSnapshot(userId),invoice=state.invoices.find((i:any)=>i.id===invoiceId)
      const end=new Date(state.membership.trialEndsAt),start=new Date(invoice.period_start)
      check(start.getTime()===end.getTime(),`${kind} during trial schedules the paid month after all seven free days.`)
      check(new Date(invoice.period_end).getTime()===monthlyEnd(end,end.getUTCDate()).getTime(),`${kind} receives a full calendar month after trial.`)
      const before=await membershipSnapshot(userId,new Date(end.getTime()-1)),after=await membershipSnapshot(userId,end)
      check(before.membership.status==='trial_active'&&before.membership.currentAccess&&!before.membership.hasPaidPeriod,`${kind} preserves free access until the trial boundary.`)
      check(after.membership.status==='active'&&after.membership.currentAccess&&after.membership.hasPaidPeriod,`${kind} has continuous paid access from the exact trial boundary.`)
    }
    await trialPreserved(ids[2],first.id,'Verified cash payment')
    let snap=await membershipSnapshot(ids[1])
    check(snap.referrals.qualified===1&&snap.rewards.length===1,'Only a verified qualifying payment qualifies the artist referral.')
    check(snap.balances[0].pendingMinor===500&&snap.balances[0].availableMinor===0,'Pending commissions cannot be spent.')
    await denied(()=>startInvoice(ids[1],500,randomUUID(),null),'Pending commission spending is rejected.')
    await Promise.all([approveReward(ids[0],snap.rewards[0].id),approveReward(ids[0],snap.rewards[0].id)])
    check((await membershipSnapshot(ids[1])).balances[0].availableMinor===500,'Concurrent commission approval grants exactly once.')
    const second=await pay(ids[2]);snap=await membershipSnapshot(ids[1])
    await approveReward(ids[0],snap.rewards.find((r:any)=>r.source_key===second.id).id)
    check((await membershipSnapshot(ids[1])).balances[0].availableMinor===1000,'Approved recurring rule creates a second real reward.')
    const key=randomUUID()
    const concurrent=await Promise.all([startInvoice(ids[1],1000,key,null),startInvoice(ids[1],1000,key,null)])
    check(concurrent[0].id===concurrent[1].id&&concurrent[0].status==='completed','Same-key concurrent full-credit renewal is idempotent.')
    check(concurrent[0].provider==='internal_credit'&&concurrent[0].cash_minor===0&&!concurrent[0].receipt_reference,'Credit-only renewal fabricates no Tide transaction.')
    snap=await membershipSnapshot(ids[1])
    check(snap.membership.currentAccess&&snap.balances[0].availableMinor===0&&snap.balances[0].usedMinor===1000,'Credit-funded membership is scheduled and spending is recorded without removing trial access.')
    await trialPreserved(ids[1],concurrent[0].id,'Credit-only payment')
    await denied(()=>startInvoice(ids[1],0,randomUUID(),null),'Stale period intent cannot accidentally buy another month.')
    const third=await pay(ids[2]);snap=await membershipSnapshot(ids[1]);await approveReward(ids[0],snap.rewards.find((r:any)=>r.source_key===third.id).id)
    const period=new Date((await membershipSnapshot(ids[1])).membership.periodEnd).toISOString()
    const split=await startInvoice(ids[1],500,randomUUID(),period)
    check(split.cash_minor===500&&split.credit_minor===500&&split.status==='pending','Split invoice holds exact credits and cash remainder.')
    check(new Date((await membershipSnapshot(ids[1])).membership.periodEnd).toISOString()===period,'Unverified split payment does not extend membership.')
    check((await child.api('/api/artist/membership','POST',{action:'submit_receipt',invoiceId:split.id,reference:`qa-${run}`})).status===404,'Another authenticated artist cannot submit someone else’s receipt.')
    await artistInvoiceAction(ids[1],split.id,'submit',`split-${run}`)
    await denied(()=>reviewInvoice(ids[1],split.id,true,500,'EUR',true),'Artists cannot approve their own money.')
    await denied(()=>reviewInvoice(ids[0],split.id,true,500,'GBP',true),'GBP evidence cannot activate a EUR invoice.')
    await denied(()=>reviewInvoice(ids[0],split.id,true,499,'EUR',true),'Wrong cash amount is rejected.')
    await reviewInvoice(ids[0],split.id,false)
    check((await membershipSnapshot(ids[1])).balances[0].availableMinor===500,'Rejected payment returns the exact reserved credit.')
    const successfulSplit=await pay(ids[1],500)
    const renewed=await membershipSnapshot(ids[1])
    check(new Date(renewed.membership.periodEnd)>new Date(period),'Verified partial payment renews from the previous end date.')
    await reviewInvoice(ids[0],successfulSplit.id,true,500,'EUR',true)
    check(new Date((await membershipSnapshot(ids[1])).membership.periodEnd).getTime()===new Date(renewed.membership.periodEnd).getTime(),'Repeated verification does not add another month.')
    await reverseInvoice(ids[0],first.id,'Synthetic verified refund evidence',true)
    snap=await membershipSnapshot(ids[1])
    check(snap.balances[0].availableMinor===0&&snap.balances[0].recoveryMinor===500&&snap.membership.billingHold,'Spent reversed commission creates recovery, never a negative balance.')
    await denied(()=>startInvoice(ids[1],0,randomUUID(),new Date(snap.membership.periodEnd).toISOString()),'Unresolved recovery prevents further spending.')
    const fourth=await pay(ids[2]);snap=await membershipSnapshot(ids[1]);await approveReward(ids[0],snap.rewards.find((r:any)=>r.source_key===fourth.id).id)
    check((await membershipSnapshot(ids[1])).balances[0].recoveryMinor===0,'Future approved earnings repay recorded recovery.')
    const fifth=await pay(ids[2]);snap=await membershipSnapshot(ids[1]);await approveReward(ids[0],snap.rewards.find((r:any)=>r.source_key===fifth.id).id)
    await reverseInvoice(ids[0],fifth.id,'Synthetic unspent refund evidence',true);await reverseInvoice(ids[0],fifth.id,'Same verified evidence retry',true)
    check((await membershipSnapshot(ids[1])).balances[0].availableMinor===0,'Unspent reversal and retries cannot debit twice.')
    await submitArtistMembershipReceipt(ids[4],`founder-${run}`)
    await reviewArtistMembership(ids[0],as[3],true,2500)
    check((await membershipSnapshot(ids[4])).artist.founderVerified,'Verified GBP25 founder payment remains supported.')
    check((await exportMembershipHistory(ids[4])).founderMembership.receiptReference===`founder-${run}`,'The founder’s own one-time payment evidence is included in complete history.')
    await denied(()=>startInvoice(ids[4],0,randomUUID(),null),'Verified founder is never charged a monthly founder fee.')
    await denied(()=>submitArtistMembershipReceipt(ids[4],`duplicate-${run}`),'Repeat founder payment submissions are blocked.')
    snap=await membershipSnapshot(ids[1]);const gbp=snap.rewards.find((r:any)=>r.currency==='GBP');await approveReward(ids[0],gbp.id)
    check((await membershipSnapshot(ids[1])).balances.find(b=>b.currency==='GBP')!.availableMinor===1500,'GBP founder referral rewards remain GBP.')
    await denied(async()=>startInvoice(ids[1],1000,randomUUID(),new Date((await membershipSnapshot(ids[1])).membership.periodEnd).toISOString()),'GBP credits cannot pay EUR membership.')
    await pool.query("UPDATE artist_memberships SET trial_started_at=now()-interval '8 days',trial_ends_at=now()-interval '1 day' WHERE artist_id=$1",[as[4]])
    check((await membershipSnapshot(ids[5])).membership.currentAccess,'Expiry alone cannot enable unapproved restrictions.')
    cfg.enforcement={newArtists:true,existingArtists:false,features:['upload']}
    await saveConfig(ids[0],cfg,'Synthetic feature access approval only',true,scope)
    check(!(await membershipSnapshot(ids[5])).membership.currentAccess&&!(await featureAllowed(as[4],'upload')),'Approved new-artist expiry blocks the designated feature.')
    const expired=new Client();await expired.login(5)
    check((await expired.api('/api/tracks','POST',{})).status===403,'Expired approved feature is also blocked at the write API.')
    check((await expired.api('/api/artist/membership')).status===200&&(await expired.api('/api/artist/me')).status===200,'Billing and account views stay accessible after an approved feature restriction.')
    check(await featureAllowed(as[4],'profile'),'Ungated profile/account access remains available.')
    check((await membershipSnapshot(ids[3])).membership.currentAccess,'Existing cohort access remains preserved.')
    const noRoute=structuredClone(cfg);noRoute.checkout.links=[]
    await denied(async()=>validateSettings(noRoute),'Restriction cannot be enabled with an unusable payment path.')
    const limited=structuredClone(cfg);limited.checkout.links=[{amountMinor:1000,url:'https://example.com/qa-eur-1000'}]
    await saveConfig(ids[0],limited,'Synthetic remainder capability check',true,scope)
    // Create another confirmed EUR reward for the actual browser credit flow.
    const sixth=await pay(ids[2]);snap=await membershipSnapshot(ids[1]);await approveReward(ids[0],snap.rewards.find((r:any)=>r.source_key===sixth.id).id)
    const pEnd=new Date((await membershipSnapshot(ids[1])).membership.periodEnd).toISOString()
    await denied(()=>startInvoice(ids[1],500,randomUUID(),pEnd),'Unsupported split remainder fails without consuming credits.')
    check((await membershipSnapshot(ids[1])).balances[0].availableMinor===500,'Failed checkout preserves the credit balance.')
    await saveConfig(ids[0],cfg,'Restore isolated full and partial test routes',true,scope)
    const cancelled=await startInvoice(ids[1],500,randomUUID(),pEnd);await artistInvoiceAction(ids[1],cancelled.id,'cancel')
    check((await membershipSnapshot(ids[1])).balances[0].availableMinor===500,'Cancellation releases reservations.')
    const seventh=await pay(ids[2]);snap=await membershipSnapshot(ids[1]);await approveReward(ids[0],snap.rewards.find((r:any)=>r.source_key===seventh.id).id)
    const priorOutbox=(await pool.query('SELECT count(*)::integer n FROM membership_outbox WHERE user_id=ANY($1::uuid[])',[ids])).rows[0].n
    await queueMembershipReminders(as);await queueMembershipReminders(as)
    const keys=(await pool.query('SELECT event_key,count(*) n FROM membership_outbox WHERE user_id=ANY($1::uuid[]) GROUP BY event_key HAVING count(*)>1',[ids])).rows
    check(keys.length===0&&priorOutbox>0,'Notifications persist with unique event keys across repeated reminder jobs.')
    const deliveredBefore=(await pool.query('SELECT count(*)::integer n FROM notifications WHERE recipient_user_id=ANY($1::uuid[])',[ids])).rows[0].n
    const failed=await dispatchMembershipOutbox(100,ids,async()=>false)
    check(failed.failed>0,'Failed mail remains queued instead of reporting success.')
    await pool.query('UPDATE membership_outbox SET next_attempt_at=now() WHERE user_id=ANY($1::uuid[])',[ids])
    let escaped=true
    const sent=await dispatchMembershipOutbox(100,ids,async mail=>{escaped&&=!mail.html.includes('<script>');return true})
    check(sent.sent>0&&escaped,'Mock transport confirms notification assembly and retry persistence, not real inbox delivery.')
    const deliveredAfter=(await pool.query('SELECT count(*)::integer n FROM notifications WHERE recipient_user_id=ANY($1::uuid[])',[ids])).rows[0].n
    await dispatchMembershipOutbox(100,ids,async()=>true)
    check((await pool.query('SELECT count(*)::integer n FROM notifications WHERE recipient_user_id=ANY($1::uuid[])',[ids])).rows[0].n===deliveredAfter&&deliveredAfter>deliveredBefore,'Notification retry does not duplicate dashboard messages.')
    anon.cookies.set('mr_ref',`member-${run}-0`)
    const signup=await anon.api('/api/signup','POST',{email:email(99),password,fullName:'Membership QA Signup',artistName:`QA Trial ${run}`,role:'artist'})
    check(signup.status===200,'Real registration accepts a normal artist without payment.')
    const created=(await pool.query('SELECT a.* FROM artists a JOIN users u ON u.id=a.user_id WHERE u.email=$1',[email(99)])).rows[0]
    check((await pool.query('SELECT trial_started_at,trial_ends_at FROM artist_memberships WHERE artist_id=$1',[created.id])).rows[0].trial_ends_at,'Registration persists actual trial dates.')
    check(!(await pool.query('SELECT id FROM referral_commissions WHERE triggering_user_id=$1',[created.user_id])).rows.length,'Registration does not invent unapproved commissions.')
    check(created.referred_by===as[0]&&(await pool.query("SELECT id FROM referrals WHERE referred_user_id=$1 AND status='registered'",[created.user_id])).rows.length===1,'Artist signup genuinely attributes the referral cookie without claiming a paid qualification.')
    browserChecks=await runMembershipBrowser({base,cookies:[...parent.cookies],adminCookies:[...admin.cookies]})
    checks+=browserChecks
    await denied(()=>submitArtistMembershipReceipt(ids[6],`split-${run}`),'A monthly receipt cannot also unlock founder membership.')
    const inverse=await startInvoice(ids[6],0,randomUUID(),null)
    await denied(()=>artistInvoiceAction(ids[6],inverse.id,'submit',`founder-${run}`),'A founder receipt cannot also unlock monthly membership.')
    await artistInvoiceAction(ids[6],inverse.id,'cancel')
    const held=structuredClone(cfg);held.referral.rules[0].holdDays=2
    await saveConfig(ids[0],held,'Isolated two-day commission holding period',true,scope)
    const holdPayment=await pay(ids[2]);snap=await membershipSnapshot(ids[1])
    const heldReward=snap.rewards.find((r:any)=>r.source_key===holdPayment.id)
    await denied(()=>approveReward(ids[0],heldReward.id),'Even an admin cannot prematurely release a held commission.')
    const once=structuredClone(cfg);once.referral.rules[0].recurring=false
    await saveConfig(ids[0],once,'Isolated once-per-artist reward policy',true,scope)
    const rewardCount=(await pool.query('SELECT count(*)::integer n FROM membership_rewards WHERE artist_id=$1',[as[0]])).rows[0].n
    await pay(ids[2])
    check((await pool.query('SELECT count(*)::integer n FROM membership_rewards WHERE artist_id=$1',[as[0]])).rows[0].n===rewardCount,'Once-per-artist rules cannot repeatedly award the same referral.')
    await saveConfig(ids[0],cfg,'Isolated self-referral fraud case',true,scope)
    await pool.query('UPDATE artists SET referred_by=id WHERE id=$1',[as[1]])
    await pool.query("INSERT INTO referrals(referrer_artist_id,referred_user_id,referral_code,status) VALUES($1,$2,$3,'registered')",[as[1],ids[2],`member-${run}-1`])
    const loopPayment=await pay(ids[2])
    check(!(await pool.query('SELECT id FROM membership_rewards WHERE source_key=$1',[loopPayment.id])).rows.length,'Self-referrals and attribution cycles do not create rewards.')
    await pool.query("UPDATE artist_memberships SET trial_started_at=now()-interval '6 days',trial_ends_at=now()+interval '23 hours' WHERE artist_id=$1",[as[5]])
    await queueMembershipReminders(as)
    check((await pool.query("SELECT id FROM membership_outbox WHERE user_id=$1 AND event_key LIKE '%:one-day'",[ids[6]])).rows.length===1,'Actual one-day trial reminders are durably queued.')
    check((await pool.query("SELECT id FROM membership_outbox WHERE user_id=$1 AND event_key LIKE '%:expired'",[ids[5]])).rows.length===1,'Actual trial expiry is notified once.')
    const balanceBeforeRefund=(await membershipSnapshot(ids[1])).balances[0].availableMinor
    await reverseInvoice(ids[0],concurrent[0].id,'Synthetic internal-credit membership reversal',true)
    check((await membershipSnapshot(ids[1])).balances[0].availableMinor===balanceBeforeRefund+1000,'Credit-funded reversal returns internal credit without inventing a cash refund.')
    await pool.query('UPDATE artists SET referred_by=$1 WHERE id=$2',[as[0],as[5]])
    await pool.query("INSERT INTO referrals(referrer_artist_id,referred_user_id,referral_code,status) VALUES($1,$2,$3,'registered')",[as[0],ids[6],`member-${run}-0`])
    const lastQualifying=await pay(ids[6])
    check((await pool.query("SELECT id FROM referrals WHERE referred_user_id=$1 AND status='qualified_paid'",[ids[6]])).rows.length===1,'A new genuinely paid source is qualified.')
    await reverseInvoice(ids[0],lastQualifying.id,'Synthetic last qualifying payment reversal',true)
    check(!(await pool.query("SELECT id FROM referrals WHERE referred_user_id=$1 AND status='qualified_paid'",[ids[6]])).rows.length,'Reversing the last qualifying payment removes the paid qualification.')
    check((await pool.query('SELECT count(*)::integer n FROM tracks')).rows[0].n===before,'Existing uploaded-track count was preserved.')
    const exported=await parent.api('/api/artist/membership?download=history')
    check(exported.status===200&&exported.data.invoices.length===(await pool.query('SELECT count(*)::integer n FROM membership_invoices WHERE artist_id=$1',[as[0]])).rows[0].n,'Complete billing history is exportable beyond the recent-screen limit.')
    check(exported.data.invoices.every((i:any)=>i.artist_id===as[0])&&(await anon.api('/api/artist/membership?download=history')).status===401,'History export remains owner-only and authenticated.')
    const live=(await pool.query("SELECT settings FROM membership_config_versions WHERE scope='live' ORDER BY id DESC LIMIT 1")).rows[0]
    check(!live||live.settings.checkout.enabled===false,'Synthetic approvals never enabled live billing.')
    console.log(`PASS ${checks} membership/trial/referral/credit checks, including ${browserChecks} real Chromium UI checks. Isolated synthetic rules; no real checkout, charge, refund or email delivery.`)
  }finally{
    const allUsers=(await pool.query('SELECT id FROM users WHERE email LIKE $1',[`membership-${run}-%@example.invalid`])).rows.map(r=>r.id)
    const allArtists=(await pool.query('SELECT id FROM artists WHERE user_id=ANY($1::uuid[])',[allUsers])).rows.map(r=>r.id)
    await pool.query('DELETE FROM membership_credit_ledger WHERE artist_id=ANY($1::uuid[])',[allArtists])
    await pool.query('DELETE FROM membership_credit_recovery WHERE artist_id=ANY($1::uuid[])',[allArtists])
    await pool.query('DELETE FROM membership_rewards WHERE artist_id=ANY($1::uuid[]) OR source_artist_id=ANY($1::uuid[])',[allArtists])
    await pool.query('DELETE FROM membership_invoices WHERE artist_id=ANY($1::uuid[])',[allArtists])
    await pool.query('DELETE FROM membership_events WHERE artist_id=ANY($1::uuid[]) OR actor_id=ANY($2::uuid[])',[allArtists,allUsers])
    await pool.query('DELETE FROM membership_config_versions WHERE scope=$1',[scope])
    await pool.query('DELETE FROM notifications WHERE recipient_user_id=ANY($1::uuid[])',[allUsers])
    await pool.query('DELETE FROM referral_commissions WHERE recipient_artist_id=ANY($1::uuid[]) OR triggering_user_id=ANY($2::uuid[])',[allArtists,allUsers])
    await pool.query('DELETE FROM referrals WHERE referrer_artist_id=ANY($1::uuid[]) OR referred_user_id=ANY($2::uuid[])',[allArtists,allUsers])
    await pool.query('DELETE FROM artists WHERE id=ANY($1::uuid[])',[allArtists])
    await pool.query('DELETE FROM users WHERE id=ANY($1::uuid[])',[allUsers])
    await pool.end()
  }
}
main().catch(e=>{console.error('Membership regression failed:',e.message);process.exitCode=1})
