import { queueMembershipReminders,dispatchMembershipOutbox } from '../src/lib/membership/jobs'
import { pool } from '../src/lib/db'
async function main(){
  try { console.log(await queueMembershipReminders()); console.log(await dispatchMembershipOutbox(100)) }
  finally { await pool.end() }
}
main().catch(()=>{console.error('Membership reminder job failed. Unsent events remain queued.');process.exitCode=1})
