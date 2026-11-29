const fs=require('node:fs')
const assert=require('node:assert/strict')
const {pool}=require('../src/lib/db')
;(async()=>{
  try{
    const path='generated-artifacts/membership/'
    const before=JSON.parse(fs.readFileSync(path+'pre-migration-counts.json','utf8')),after={}
    for(const table of ['users','artists','tracks','referrals','referral_commissions','purchases']){
      after[table]=Number((await pool.query(`SELECT count(*) FROM ${table}`)).rows[0].count)
      assert(after[table]>=before[table],`Original ${table} count decreased.`)
    }
    const live=(await pool.query("SELECT id,settings FROM membership_config_versions WHERE scope='live' ORDER BY id DESC LIMIT 1")).rows[0]
    assert(!live || !live.settings.checkout.enabled,'Live cash billing must remain disabled.')
    assert(!live||(!live.settings.enforcement.newArtists&&!live.settings.enforcement.existingArtists),'Access restrictions must remain disabled.')
    if(live&&(live.settings.creditsApproved||live.settings.referral.enabled||live.settings.conversion?.enabled)){
      const approved=(await pool.query("SELECT 1 FROM membership_events WHERE action='workspace_owner_referral_activation' AND detail->>'versionId'=$1 AND detail->>'scope'='live'",[String(live.id)])).rows.length
      assert(approved,'Financial activation requires the explicit owner-approval audit event.')
      assert(live.settings.creditsApproved&&live.settings.conversion?.enabled&&live.settings.referral.enabled,'Approved credits, referrals and quoted conversion must be consistently configured.')
      assert.deepEqual(live.settings.referral.rules,[{kind:'founder',currency:'GBP',rates:[1500,500,200],holdDays:0,minimumCashMinor:2500,recurring:false}],'Only approved once-per-paid-founder GBP rewards may be active.')
    }
    const result={before,after,noOriginalRowCountDecreased:true,liveCashBillingEnabled:false,ownerApprovedReferralCreditsEnabled:!!live?.settings.creditsApproved,
      note:'Aggregate development checks, not a customer-data backup or a production database audit.'}
    fs.writeFileSync(path+'preservation.json',JSON.stringify(result,null,2))
    console.log('PASS Original account/music/referral/earnings/purchase row counts preserved; live cash billing stayed disabled.')
  }finally{await pool.end()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
