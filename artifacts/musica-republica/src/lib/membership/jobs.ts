import { pool } from '@/lib/db'
import { escapeHtml, sendMail } from '@/lib/email'
import { ensureTx, financial, message } from './store'
import { qualify } from './rewards'
import { defaultSettings } from './domain'

export async function queueMembershipReminders(onlyArtistIds?:string[]){
    const artists=(await pool.query(`SELECT a.*,m.trial_ends_at,m.period_end,m.config_scope
     FROM artists a LEFT JOIN artist_memberships m ON m.artist_id=a.id
     WHERE ($1::uuid[] IS NULL OR a.id=ANY($1))`,[onlyArtistIds||null])).rows
    for(const a of artists) await financial(async tx=>{
      const m=await ensureTx(tx,a.id)
      if(a.membership_payment_status==='paid' && a.membership_verified_by && a.membership_verified_at){
        await tx.query("UPDATE membership_outbox SET cancelled_at=now() WHERE user_id=$1 AND email_sent_at IS NULL AND (event_key LIKE 'trial:%' OR event_key LIKE 'renewal:%')",[a.user_id])
        // Use the programme that was approved when the payment was verified,
        // never retroactively award old founders under a newly enabled scheme.
        const version=(await tx.query('SELECT id,settings FROM membership_config_versions WHERE scope=$1 AND created_at<=$2 ORDER BY id DESC LIMIT 1',[m.config_scope,a.membership_verified_at])).rows[0]
        await qualify(tx,a.id,`founder:${a.id}`,'founder','GBP',2500,version||{id:null,settings:defaultSettings})
        await message(tx,a.user_id,`founder-active:${a.id}`,'Founding Artist Membership — Active','Your verified Founding Artist membership fee is £25 GBP, paid once. Payment type: One-Time. Founding Artist renewal fee: None. Approved benefits remain attached to your existing account.')
        return
      }
      for(const [kind,date] of [['trial',m.trial_ends_at],['renewal',m.period_end]] as const){
        if(!date) continue
        if(kind==='trial' && (await tx.query("SELECT 1 FROM membership_invoices WHERE artist_id=$1 AND status='completed' LIMIT 1",[a.id])).rows.length) continue
        const delta=new Date(date).getTime()-Date.now()
        const phase=delta<=0?'expired':delta<=86400000?'one-day':delta<=3*86400000?'three-days':null
        if(phase) await message(tx,a.user_id,`${kind}:${a.id}:${new Date(date).toISOString()}:${phase}`,
          kind==='trial'?(phase==='expired'?'Your artist trial has ended':'Your trial is ending soon'):(phase==='expired'?'Monthly membership renewal is due':'Your monthly renewal is approaching'),
          `${kind==='trial'?'Your seven-day trial ends':'Your recorded monthly period ends'} on ${new Date(date).toISOString()}. Normal membership is €10 EUR per month. Check Manage Subscription for current access and payment readiness. No automatic debit will be made; your account and music are preserved.`)
      }
    })
    return {artistsChecked:artists.length}
}
export async function dispatchMembershipOutbox(limit=50,onlyUserIds?:string[],transport:typeof sendMail=sendMail){
  let sent=0,failed=0
  for(let i=0;i<Math.min(limit,200);i++){
    const client=await pool.connect()
    let row:any
    try{
      await client.query('BEGIN')
      row=(await client.query(`SELECT o.*,u.email FROM membership_outbox o JOIN users u ON u.id=o.user_id
       WHERE o.email_sent_at IS NULL AND o.cancelled_at IS NULL AND o.next_attempt_at<=now() AND (o.leased_until IS NULL OR o.leased_until<now())
       AND ($1::uuid[] IS NULL OR o.user_id=ANY($1)) ORDER BY o.created_at FOR UPDATE OF o SKIP LOCKED LIMIT 1`,[onlyUserIds||null])).rows[0]
      if(!row){await client.query('COMMIT');break}
      if(!row.dashboard_sent_at){
        await client.query("INSERT INTO notifications(recipient_user_id,type,message,related_url) VALUES($1,'membership',$2,$3)",[row.user_id,row.message,row.related_url])
        await client.query('UPDATE membership_outbox SET dashboard_sent_at=now() WHERE id=$1',[row.id])
      }
      await client.query("UPDATE membership_outbox SET leased_until=now()+interval '5 minutes',attempts=attempts+1 WHERE id=$1",[row.id])
      await client.query('COMMIT')
    }catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}
    const delivered=await transport({to:row.email,subject:row.subject,html:`<h1>${escapeHtml(row.subject)}</h1><p>${escapeHtml(row.message)}</p><p>Open Manage Subscription from your Musica Republica account.</p>`})
    await pool.query(`UPDATE membership_outbox SET email_sent_at=CASE WHEN $2 THEN now() ELSE NULL END,
     next_attempt_at=now()+interval '1 hour',leased_until=NULL WHERE id=$1`,[row.id,delivered])
    delivered?sent++:failed++
  }
  return {sent,failed,note:'SMTP acceptance is not proof of inbox delivery. Unsent messages remain queued. Dashboard notifications are deduplicated; SMTP delivery is at-least-once after a worker crash.'}
}
