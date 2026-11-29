// Workspace-operator service, deliberately not exposed by any HTTP route.
// Actor NULL means project-owner instruction, never an impersonated app admin.
import {defaultSettings,validateSettings} from './domain'
import {config,event,financial} from './store'
export async function activateOwnerApprovedFounderCredits(scope='live'){
  return financial(async tx=>{
    const previous=await config(tx,scope),settings=structuredClone(previous.settings||defaultSettings)
    const before={checkout:settings.checkout,enforcement:settings.enforcement}
    if(settings.referral.enabled && settings.referral.rules.some(r=>r.kind!=='founder')) throw Error('An existing programme needs explicit reconciliation; no settings changed.')
    settings.terms='Owner-approved: £25 paid-founder referrals pay £15/£5/£2 GBP once, after verification and approval. Quoted GBP-to-EUR internal credits may fund €10 monthly membership; zero added conversion fee; no cash withdrawals.'
    settings.creditsApproved=true
    settings.conversion={enabled:true}
    settings.referral={enabled:true,accountingApproved:true,rules:[{kind:'founder',currency:'GBP',rates:[1500,500,200],holdDays:0,minimumCashMinor:2500,recurring:false}]}
    const clean=validateSettings(settings)
    if(previous.id&&(await tx.query('SELECT settings=$1::jsonb AS same FROM membership_config_versions WHERE id=$2',[JSON.stringify(clean),previous.id])).rows[0]?.same) return {versionId:previous.id,unchanged:true}
    const reason='Project owner explicitly approved £15/£5/£2 verified paid-founder credits and artist-confirmed GBP-to-EUR internal conversion. Workspace-operator action; no app administrator impersonated. No cash payouts or EUR cash checkout enabled.'
    const row=(await tx.query('INSERT INTO membership_config_versions(scope,settings,approved_by,reason) VALUES($1,$2,NULL,$3) RETURNING id,created_at',[scope,JSON.stringify(clean),reason])).rows[0]
    await event(tx,null,null,'workspace_owner_referral_activation',{versionId:row.id,scope,approvalSource:'explicit_project_owner_instruction',target:'current workspace database',ratesGbpMinor:[1500,500,200],conversion:true,unchangedCapabilities:before})
    return {versionId:row.id,effectiveAt:row.created_at,unchanged:false}
  })
}
