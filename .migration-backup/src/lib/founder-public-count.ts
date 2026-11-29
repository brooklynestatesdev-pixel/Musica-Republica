// Owner confirmed 150 paid Founding Artists on 2026-11-23.
// This is a reporting baseline, not evidence for individual account entitlements.
export const OWNER_CONFIRMED_PAID_FOUNDERS = 150
export function publicFoundingStats(stats:{verifiedCount:number;remaining:number;limit:number}){
  // Records may overlap the owner's total: never blindly add both datasets.
  const paidCount=Math.max(OWNER_CONFIRMED_PAID_FOUNDERS,stats.verifiedCount)
  return {...stats,paidCount,
    publicRemaining:Math.max(0,stats.limit-Math.max(paidCount,stats.limit-stats.remaining)),
    ownerConfirmedPaidCount:OWNER_CONFIRMED_PAID_FOUNDERS,
    ownerConfirmedOn:'2026-11-23',
    reportingBasis:stats.verifiedCount>OWNER_CONFIRMED_PAID_FOUNDERS?'recorded_verifications':'owner_confirmed'}
}
